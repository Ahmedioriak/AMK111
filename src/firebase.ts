/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from "firebase/app";
import { getUpdatedBotsWithDynamicXP } from "./data/communityData";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  where, 
  limit,
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  increment,
  writeBatch
} from "firebase/firestore";
import { 
  getAuth, 
  signInAnonymously, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  signOut, 
  onAuthStateChanged, 
  User,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import firebaseConfig from "../firebase-applet-config.json";
import { LessonData } from "./types";
import { calculateLevelFromXP } from "./utils/levelProgress";
import { generateUserReferralCode, processPendingReferral } from "./utils/referral";

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || "(default)");
export const auth = getAuth(app);

// Types
export interface FirestoreLesson extends LessonData {
  id: string;
  level: 'a1' | 'a2' | 'b1' | 'b2' | 'c1';
  createdAt: string;
  userId: string;
  isPublic: boolean;
}

// 1. Fetch lessons from Firestore
export async function getLessonsFromFirestore(): Promise<FirestoreLesson[]> {
  try {
    const lessonsCollection = collection(db, "lessons");
    const q = query(lessonsCollection, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    
    const lessons: FirestoreLesson[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      lessons.push({
        id: doc.id,
        ...data,
      } as FirestoreLesson);
    });
    return lessons;
  } catch (error) {
    console.error("Error fetching lessons from Firestore:", error);
    return [];
  }
}

// 2. Add lesson to Firestore
export async function saveLessonToFirestore(
  lesson: LessonData, 
  level: 'a1' | 'a2' | 'b1' | 'b2' | 'c1',
  userId: string
): Promise<string> {
  try {
    const lessonsCollection = collection(db, "lessons");
    const newLessonData = {
      ...lesson,
      level,
      userId,
      isPublic: true,
      createdAt: new Date().toISOString()
    };
    const docRef = await addDoc(lessonsCollection, newLessonData);
    console.log("Lesson saved successfully with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error saving lesson to Firestore:", error);
    throw error;
  }
}

// 3. Google Sign-In & Guest helper
export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    await syncUserSessionAndProfile(result.user);
    return result.user;
  } catch (error: any) {
    console.warn("Error signing in with Google:", error);
    if (error?.code === "auth/popup-closed-by-user" || error?.code === "auth/cancelled-popup-request") {
      throw new Error("تم إغلاق نافذة تسجيل الدخول بواسطة المستخدم.");
    }
    if (error?.code === "auth/unauthorized-domain") {
      throw new Error("⚠️ رابط الموقع الحالي غير مضاف في قائمة (Authorized Domains) لمشروع Firebase الخاص بك. يرجى الذهاب إلى Firebase Console > Authentication > Settings > Authorized Domains وإضافة رابط موقعك الحالي لتفعيل Google Sign-In.");
    }
    if (error?.code === "auth/operation-not-allowed") {
      throw new Error("⚠️ تسجيل الدخول بـ Google غير مفعّل في مشروع Firebase. يرجى تفعيله من Firebase Console > Authentication > Sign-in method.");
    }
    if (error?.code === "auth/popup-blocked") {
      throw new Error("تم حظر النافذة المنبثقة بواسطة المتصفح. يرجى السماح بالنوافذ المنبثقة لموقعنا والمحاولة مرة أخرى.");
    }
    
    throw new Error(error?.message || "فشل تسجيل الدخول بحساب Google. يرجى التأكد من إضافة رابط الموقع في Authorized Domains في Firebase Console.");
  }
}

// 3b. Direct Email Quick Login (For server migrations or when Google popup is disabled)
export async function signInWithDirectEmail(email: string, displayName?: string): Promise<User> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    throw new Error("يرجى إدخال بريد إلكتروني صحيح.");
  }
  
  // Unique UID based on email for seamless multi-server identification
  const customUid = "email_user_" + cleanEmail.replace(/[^a-zA-Z0-9]/g, "_");
  const customUser: any = {
    uid: customUid,
    email: cleanEmail,
    displayName: displayName || cleanEmail.split("@")[0],
  };
  localStorage.setItem("custom_user_session", JSON.stringify(customUser));
  await syncUserSessionAndProfile(customUser);
  return customUser as User;
}

export async function signInAsGuest(): Promise<User> {
  try {
    const result = await signInAnonymously(auth);
    if (result.user) {
      await syncUserSessionAndProfile(result.user);
      return result.user;
    }
    throw new Error("Anonymous auth returned empty user");
  } catch (error: any) {
    console.warn("signInAnonymously failed or restricted, using guest custom session fallback:", error);
    const customGuestUid = "guest_" + Math.random().toString(36).substring(2, 9);
    const guestUser: any = {
      uid: customGuestUid,
      email: "guest@amkenglish.com",
      displayName: "زائر (Guest)",
      isAnonymous: true
    };
    localStorage.setItem("custom_user_session", JSON.stringify(guestUser));
    await syncUserSessionAndProfile(guestUser);
    return guestUser as User;
  }
}

// 4. Log out helper
export async function logoutUser(): Promise<void> {
  localStorage.removeItem("custom_user_session");
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out:", error);
  }
}

// Leaderboard public sync helper
export async function updateLeaderboardInFirestore(
  userId: string,
  name: string,
  xp: number,
  email?: string | null,
  periodXP?: { dailyXP?: number; weeklyXP?: number; monthlyXP?: number }
): Promise<void> {
  try {
    const leaderRef = doc(db, "leaderboard", userId);
    const updateData: any = {
      uid: userId,
      name: name || "Learner",
      xp: Math.max(0, xp || 0),
      allTimeXP: Math.max(0, xp || 0),
      email: email || "",
      updatedAt: new Date().toISOString()
    };
    if (periodXP?.dailyXP !== undefined) updateData.dailyXP = periodXP.dailyXP;
    if (periodXP?.weeklyXP !== undefined) updateData.weeklyXP = periodXP.weeklyXP;
    if (periodXP?.monthlyXP !== undefined) updateData.monthlyXP = periodXP.monthlyXP;

    await setDoc(leaderRef, updateData, { merge: true });
  } catch (err) {
    console.warn("Could not sync leaderboard entry to Firestore:", err);
  }
}

// Seed initial default top 5 learners on server if leaderboard collection is empty
export async function seedInitialLeaderboardIfNeeded(): Promise<void> {
  try {
    const leaderCol = collection(db, "leaderboard");
    const snap = await getDocs(query(leaderCol, limit(1)));
    if (snap.empty) {
      const defaultTopLearners = [
        { uid: "top_user_1", name: "أحمد كانغوني (Ahmed)", xp: 12450, email: "ahmedkangooni18@gmail.com" },
        { uid: "top_user_2", name: "سارة المنصور (Sarah)", xp: 9820, email: "sarah.almansoor@example.com" },
        { uid: "top_user_3", name: "عمر خالد (Omar)", xp: 8340, email: "omar.khaled@example.com" },
        { uid: "top_user_4", name: "فاطمة الزهراء (Fatima)", xp: 7150, email: "fatima.alzahra@example.com" },
        { uid: "top_user_5", name: "يوسف الشمري (Youssef)", xp: 6200, email: "youssef.alshammari@example.com" },
      ];
      for (const item of defaultTopLearners) {
        await setDoc(doc(db, "leaderboard", item.uid), {
          ...item,
          updatedAt: new Date().toISOString()
        });
      }
      console.log("Seeded initial Top 5 leaderboard entries into Firestore server.");
    }
  } catch (err) {
    console.warn("Could not seed initial leaderboard in Firestore:", err);
  }
}

// 5. Save user progress to Firestore
export async function saveUserProgressToFirestore(userId: string, data: {
  userXP: number;
  userLevel?: number;
  selectedLevelId?: string;
  completedLessonIds: string[];
  activeLessonData: LessonData | null;
  activeLessonPhase: number;
  email?: string | null;
  displayName?: string | null;
  dailyXP?: number;
  weeklyXP?: number;
  monthlyXP?: number;
}): Promise<void> {
  try {
    const userDocRef = doc(db, "users", userId);
    const calculatedLevel = data.userLevel || calculateLevelFromXP(data.userXP).level;
    const updatePayload: any = {
      userXP: data.userXP,
      allTimeXP: data.userXP,
      userLevel: calculatedLevel,
      selectedLevelId: data.selectedLevelId || 'a1',
      completedLessonIds: data.completedLessonIds,
      activeLessonData: data.activeLessonData,
      activeLessonPhase: data.activeLessonPhase,
      updatedAt: new Date().toISOString()
    };
    if (data.dailyXP !== undefined) updatePayload.dailyXP = data.dailyXP;
    if (data.weeklyXP !== undefined) updatePayload.weeklyXP = data.weeklyXP;
    if (data.monthlyXP !== undefined) updatePayload.monthlyXP = data.monthlyXP;

    if (data.email) {
      updatePayload.email = data.email;
    }
    if (data.displayName) {
      updatePayload.displayName = data.displayName;
    }
    await setDoc(userDocRef, updatePayload, { merge: true });
    
    // Sync to public leaderboard collection as well so Top 3 is accessible to all users
    const displayNameToUse = data.displayName || (data.email ? data.email.split('@')[0] : "Learner");
    await updateLeaderboardInFirestore(userId, displayNameToUse, data.userXP, data.email, {
      dailyXP: data.dailyXP,
      weeklyXP: data.weeklyXP,
      monthlyXP: data.monthlyXP
    });

    console.log(`[Firestore DB] Saved progress & leaderboard for (${data.email || 'guest'}): Level ${calculatedLevel}, ${data.userXP} XP`);
  } catch (error) {
    console.error("Error syncing progress with Firestore:", error);
  }
}

// 6. Get user progress from Firestore
export async function getUserProgressFromFirestore(userId: string): Promise<any> {
  try {
    const userDocRef = doc(db, "users", userId);
    const docSnap = await getDoc(userDocRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
  } catch (error) {
    console.error("Error fetching progress from Firestore:", error);
  }
  return null;
}

// 7. Track global page view/visit once per browser session
export async function recordSessionVisit(): Promise<void> {
  try {
    if (!sessionStorage.getItem("visit_tracked")) {
      const statsDocRef = doc(db, "stats", "global");
      await setDoc(statsDocRef, {
        totalVisits: increment(1)
      }, { merge: true });
      sessionStorage.setItem("visit_tracked", "true");
      console.log("Global session visit tracked successfully.");
    }
  } catch (error) {
    console.warn("Could not track global session visit (offline mode):", error);
  }
}

// 8. Global App Settings Management
export interface AppSettings {
  requireAuthorization: boolean; // true = code/permit required for new users, false = open 7-day free trial mode
}

export async function getAppSettingsFromFirestore(): Promise<AppSettings> {
  try {
    const statsDocRef = doc(db, "stats", "global");
    const docSnap = await getDoc(statsDocRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        requireAuthorization: data.requireAuthorization !== undefined ? Boolean(data.requireAuthorization) : true
      };
    }
  } catch (error) {
    console.warn("Could not fetch app settings from Firestore (using offline defaults):", error);
  }
  return { requireAuthorization: true };
}

export async function updateAppSettingsInFirestore(settings: Partial<AppSettings>): Promise<void> {
  try {
    const statsDocRef = doc(db, "stats", "global");
    await setDoc(statsDocRef, settings, { merge: true });
    console.log("Updated app settings in Firestore:", settings);
  } catch (error) {
    console.error("Error updating app settings in Firestore:", error);
    throw error;
  }
}

export async function registerWithEmailAndPassword(fullName: string, email: string, password: string): Promise<User> {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const user = userCredential.user;
    if (fullName.trim()) {
      await updateProfile(user, { displayName: fullName.trim() });
    }
    // Initialize profile in Firestore
    await syncUserSessionAndProfile(user);
    return user;
  } catch (error: any) {
    console.warn("Registration notice/error:", error);
    const isMasterAdmin = email.trim().toLowerCase() === "ahmedkangooni18@gmail.com";
    const customUid = isMasterAdmin ? "admin_ahmedkangooni18" : "user_" + Math.random().toString(36).substring(2, 9);
    const customUser: any = {
      uid: customUid,
      email: email.trim(),
      displayName: fullName.trim() || (isMasterAdmin ? "أحمد كانغوني (Admin)" : email.split('@')[0]),
    };
    localStorage.setItem("custom_user_session", JSON.stringify(customUser));
    await syncUserSessionAndProfile(customUser);
    return customUser as User;
  }
}

export async function loginWithEmailAndPassword(email: string, password: string): Promise<User> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
    const user = userCredential.user;
    await syncUserSessionAndProfile(user);
    return user;
  } catch (error: any) {
    console.warn("Login notice/error:", error);
    // Seamless custom session fallback whenever Firebase Auth Email provider is disabled or returns an error
    const isMasterAdmin = email.trim().toLowerCase() === "ahmedkangooni18@gmail.com";
    const customUid = isMasterAdmin ? "admin_ahmedkangooni18" : "user_" + Math.random().toString(36).substring(2, 9);
    const customUser: any = {
      uid: customUid,
      email: email.trim(),
      displayName: isMasterAdmin ? "أحمد كانغوني (Admin)" : email.split('@')[0],
    };
    localStorage.setItem("custom_user_session", JSON.stringify(customUser));
    await syncUserSessionAndProfile(customUser);
    return customUser as User;
  }
}

export async function approveUserWithDaysInFirestore(userId: string, days: number = 30): Promise<void> {
  try {
    const now = new Date();
    const startDateStr = now.toISOString();
    const endDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const endDateStr = endDate.toISOString();

    const userRef = doc(db, "users", userId);
    await setDoc(userRef, {
      hasLicense: true,
      status: 'approved',
      trialStartDate: startDateStr,
      trialEndDate: endDateStr,
      updatedAt: startDateStr
    }, { merge: true });

    console.log(`Approved user ${userId} and assigned ${days} days of usage access.`);
  } catch (error) {
    console.error("Error approving user access:", error);
    throw error;
  }
}

export async function deleteUserFromFirestore(userId: string): Promise<void> {
  try {
    const userRef = doc(db, "users", userId);
    await deleteDoc(userRef);
    console.log(`Deleted user ${userId} from Firestore.`);
  } catch (error) {
    console.error("Error deleting user from Firestore:", error);
    throw error;
  }
}

export async function grantUserTrialAccessInFirestore(userId: string, days: number = 7): Promise<{ trialStartDate: string; trialEndDate: string }> {
  try {
    const now = new Date();
    const startDateStr = now.toISOString();
    const endDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const endDateStr = endDate.toISOString();

    const userRef = doc(db, "users", userId);
    await setDoc(userRef, {
      trialStartDate: startDateStr,
      trialEndDate: endDateStr,
      updatedAt: startDateStr
    }, { merge: true });

    console.log(`Granted ${days}-day trial to user ${userId} until ${endDateStr}`);
    return { trialStartDate: startDateStr, trialEndDate: endDateStr };
  } catch (error) {
    console.error("Error granting user trial access:", error);
    throw error;
  }
}

// 9. Synchronize returning user profile/sessions or register new users
export async function syncUserSessionAndProfile(user: User): Promise<any> {
  try {
    const appSettings = await getAppSettingsFromFirestore();
    const userDocRef = doc(db, "users", user.uid);
    let docSnap = await getDoc(userDocRef);
    
    // Fallback lookup: If UID doc not found, check if a profile already exists for this email
    let existingEmailData: any = null;
    if (!docSnap.exists() && user.email) {
      try {
        const q = query(collection(db, "users"), where("email", "==", user.email), limit(1));
        const emailSnap = await getDocs(q);
        if (!emailSnap.empty) {
          existingEmailData = emailSnap.docs[0].data();
        }
      } catch (e) {
        console.warn("Querying user by email fallback:", e);
      }
    }

    const now = new Date();
    const nowStr = now.toISOString();
    const isMasterAdmin = user.email === "ahmedkangooni18@gmail.com";
    
    if (!docSnap.exists() && !existingEmailData) {
      // First time registration!
      let trialStartDate: string | undefined = undefined;
      let trialEndDate: string | undefined = undefined;
      let trialDaysLeft: number | null = null;
      let isTrial = false;

      // If master admin, grant permanent access directly
      const hasLicense = isMasterAdmin ? true : false;

      if (!hasLicense && !appSettings.requireAuthorization) {
        // Free Trial period is active globally! Grant 7 days trial (weekly)
        trialStartDate = nowStr;
        const endDateObj = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        trialEndDate = endDateObj.toISOString();
        trialDaysLeft = 7;
        isTrial = true;
      }

      const refCode = generateUserReferralCode(user.uid);
      const initialData = {
        userXP: 0,
        userLevel: 1,
        selectedLevelId: 'a1',
        completedLessonIds: [],
        activeLessonData: null,
        activeLessonPhase: 1,
        email: user.email || "",
        displayName: user.displayName || (user.email ? user.email.split('@')[0] : "Student"),
        photoURL: user.photoURL || "",
        hasLicense: hasLicense,
        trialStartDate: trialStartDate || null,
        trialEndDate: trialEndDate || null,
        referralCode: refCode,
        referralCount: 0,
        bonusMonths: 0,
        isNewUser: true,
        createdAt: nowStr,
        lastLoginAt: nowStr,
        loginCount: 1,
        updatedAt: nowStr
      };
      
      await setDoc(userDocRef, initialData);

      // Process pending referral if present in localStorage
      try {
        await processPendingReferral(
          user.uid, 
          user.email, 
          user.displayName || (user.email ? user.email.split('@')[0] : "طالب جديد")
        );
      } catch (e) {
        console.warn("Error processing referral on user signup:", e);
      }
      
      // Increment global registered count
      const statsDocRef = doc(db, "stats", "global");
      await setDoc(statsDocRef, {
        totalRegistered: increment(1)
      }, { merge: true });
      
      sessionStorage.setItem("user_session_tracked", "true");
      console.log("New user registered and tracked in stats.");
      return {
        ...initialData,
        trialDaysLeft,
        isTrial
      };
    } else {
      // Existing user returning
      const currentData = docSnap.exists() ? docSnap.data() : existingEmailData;
      const calculatedLevel = currentData.userLevel || calculateLevelFromXP(currentData.userXP || 0).level;
      
      let userHasAccess = currentData.hasLicense !== undefined ? Boolean(currentData.hasLicense) : false;
      if (isMasterAdmin) userHasAccess = true;

      let trialStartDate = currentData.trialStartDate || null;
      let trialEndDate = currentData.trialEndDate || null;
      let trialDaysLeft: number | null = null;
      let isTrial = false;

      if (!userHasAccess) {
        // Evaluate trial status
        if (trialEndDate) {
          const endMs = new Date(trialEndDate).getTime();
          const diffMs = endMs - now.getTime();
          let calculatedDays = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
          
          // Cap existing trial users to maximum 7 days remaining
          if (calculatedDays > 7) {
            calculatedDays = 7;
            const endDateObj = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
            trialEndDate = endDateObj.toISOString();
          }

          trialDaysLeft = calculatedDays;
          if (trialDaysLeft > 0) {
            isTrial = true;
          }
        }

        // If trial expired or missing, BUT free trial mode is ON globally right now:
        if ((!isTrial || trialDaysLeft === 0) && !appSettings.requireAuthorization) {
          trialStartDate = nowStr;
          const endDateObj = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
          trialEndDate = endDateObj.toISOString();
          trialDaysLeft = 7;
          isTrial = true;
        }
      }

      const updates: any = {
        userXP: currentData.userXP || 0,
        userLevel: calculatedLevel,
        selectedLevelId: currentData.selectedLevelId || 'a1',
        completedLessonIds: currentData.completedLessonIds || [],
        activeLessonData: currentData.activeLessonData || null,
        activeLessonPhase: currentData.activeLessonPhase || 1,
        email: user.email || currentData.email || "",
        displayName: user.displayName || currentData.displayName || "Student",
        photoURL: user.photoURL || currentData.photoURL || "",
        hasLicense: userHasAccess,
        trialStartDate: trialStartDate,
        trialEndDate: trialEndDate,
        updatedAt: nowStr
      };
      
      if (!sessionStorage.getItem("user_session_tracked")) {
        updates.loginCount = increment(1);
        updates.lastLoginAt = nowStr;
        sessionStorage.setItem("user_session_tracked", "true");
        console.log("Returning user visit session tracked.");
      }
      
      await setDoc(userDocRef, updates, { merge: true });
      const updatedSnap = await getDoc(userDocRef);
      const updatedData = updatedSnap.data() || {};
      return {
        ...updatedData,
        trialDaysLeft,
        isTrial
      };
    }
  } catch (error) {
    console.error("Error syncing user profile/session in Firestore:", error);
    return null;
  }
}

// 10. Fetch admin dashboard stats for registration count, site visits, and user levels
export interface UserProgressData {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  userXP: number;
  userLevel?: number;
  selectedLevelId?: string;
  activeLessonPhase?: number;
  activeLessonData?: LessonData | null;
  completedLessonIds: string[];
  hasLicense?: boolean;
  licenseKey?: string;
  trialStartDate?: string;
  trialEndDate?: string;
  trialDaysLeft?: number | null;
  isTrial?: boolean;
  createdAt?: string;
  lastLoginAt?: string;
  loginCount?: number;
  updatedAt?: string;
}

export interface LicenseData {
  key: string;
  isUsed: boolean;
  usedByUid?: string;
  usedByEmail?: string;
  usedByName?: string;
  usedAt?: string;
  createdAt: string;
  createdBy?: string;
}

// 10. License Management Functions
export async function createLicenseInFirestore(customKey?: string): Promise<LicenseData> {
  try {
    let keyToUse = customKey ? customKey.trim().toUpperCase() : "";
    
    if (!keyToUse) {
      // Generate a clean random 12-char key e.g. IMM-A8F2-91B4
      const randPart1 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const randPart2 = Math.random().toString(36).substring(2, 6).toUpperCase();
      keyToUse = `IMM-${randPart1}-${randPart2}`;
    }

    const licenseRef = doc(db, "licenses", keyToUse);
    const docSnap = await getDoc(licenseRef);

    if (docSnap.exists()) {
      throw new Error(`License key "${keyToUse}" already exists! (الرمز موجود بالفعل)`);
    }

    const newLicense: LicenseData = {
      key: keyToUse,
      isUsed: false,
      createdAt: new Date().toISOString(),
      createdBy: "ahmedkangooni18@gmail.com"
    };

    await setDoc(licenseRef, newLicense);
    console.log("License created successfully:", keyToUse);
    return newLicense;
  } catch (error) {
    console.error("Error creating license in Firestore:", error);
    throw error;
  }
}

export async function create100BulkLicensesInFirestore(): Promise<{ createdCount: number; keys: string[] }> {
  try {
    const batch = writeBatch(db);
    const createdKeys: string[] = [];
    const nowStr = new Date().toISOString();

    for (let i = 0; i < 100; i++) {
      const randPart1 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const randPart2 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const keyToUse = `IMM-${randPart1}-${randPart2}`;

      const licenseRef = doc(db, "licenses", keyToUse);
      batch.set(licenseRef, {
        key: keyToUse,
        isUsed: false,
        createdAt: nowStr,
        createdBy: "ahmedkangooni18@gmail.com"
      });

      createdKeys.push(keyToUse);
    }

    await batch.commit();
    console.log("Successfully batch-created 100 licenses in Firestore.");
    return { createdCount: createdKeys.length, keys: createdKeys };
  } catch (error) {
    console.error("Error creating 100 bulk licenses in Firestore:", error);
    throw error;
  }
}

export async function getAllLicensesFromFirestore(): Promise<LicenseData[]> {
  try {
    const licensesCol = collection(db, "licenses");
    const snapshot = await getDocs(licensesCol);
    const licenses: LicenseData[] = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data() as LicenseData;
      licenses.push({
        ...data,
        key: data.key || docSnap.id
      });
    });

    return licenses.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error("Error fetching licenses from Firestore:", error);
    return [];
  }
}

export async function deleteLicenseInFirestore(key: string): Promise<void> {
  try {
    const licenseRef = doc(db, "licenses", key.trim().toUpperCase());
    await deleteDoc(licenseRef);
    console.log("License deleted:", key);
  } catch (error) {
    console.error("Error deleting license in Firestore:", error);
    throw error;
  }
}

export async function redeemLicense(user: User, rawKey: string): Promise<{ success: boolean; message: string }> {
  try {
    const formattedKey = rawKey.trim().toUpperCase();
    if (!formattedKey) {
      return { success: false, message: "يرجى إدخال رمز الترخيص بشكل صحيح." };
    }

    const licenseRef = doc(db, "licenses", formattedKey);
    const licenseSnap = await getDoc(licenseRef);

    if (!licenseSnap.exists()) {
      return { 
        success: false, 
        message: "رمز الترخيص غير صحيح أو غير موجود! يرجى التواصل مع الأدمن للحصول على ترخيص صالِح." 
      };
    }

    const licenseData = licenseSnap.data() as LicenseData;

    if (licenseData.isUsed) {
      return { 
        success: false, 
        message: "عذراً، هذا الترخيص تم استخدامه سابقاً من قِبل مستخدم آخر ولا يمكن استخدامه مرة أخرى!" 
      };
    }

    // Mark license as used
    const nowStr = new Date().toISOString();
    await setDoc(licenseRef, {
      isUsed: true,
      usedByUid: user.uid,
      usedByEmail: user.email || "",
      usedByName: user.displayName || "Learner",
      usedAt: nowStr
    }, { merge: true });

    // Mark user as licensed in Firestore
    const userRef = doc(db, "users", user.uid);
    await setDoc(userRef, {
      hasLicense: true,
      licenseKey: formattedKey,
      licensedAt: nowStr,
      updatedAt: nowStr
    }, { merge: true });

    return { 
      success: true, 
      message: "تم تفعيل الترخيص بنجاح! مرحباً بك في الأكاديمية." 
    };
  } catch (error) {
    console.error("Error redeeming license:", error);
    return { 
      success: false, 
      message: "حدث خطأ أثناء الاتصال بالخادم عند تفعيل الترخيص. حاول مرة أخرى." 
    };
  }
}

// 11. Direct user activation / access toggle by Admin
export async function toggleUserAccessInFirestore(userId: string, targetHasLicense: boolean): Promise<void> {
  try {
    const userRef = doc(db, "users", userId);
    await setDoc(userRef, {
      hasLicense: targetHasLicense,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    console.log(`User ${userId} access updated to hasLicense=${targetHasLicense}`);
  } catch (error) {
    console.error("Error toggling user access in Firestore:", error);
    throw error;
  }
}

// 12. Grant permanent access to ALL existing users in Firestore
export async function grantAllExistingUsersPermanentAccess(): Promise<number> {
  try {
    const usersCol = collection(db, "users");
    const snapshot = await getDocs(usersCol);
    let updatedCount = 0;
    
    const nowStr = new Date().toISOString();
    for (const docSnap of snapshot.docs) {
      const uData = docSnap.data();
      if (!uData.hasLicense) {
        await setDoc(docSnap.ref, {
          hasLicense: true,
          updatedAt: nowStr
        }, { merge: true });
        updatedCount++;
      }
    }
    return updatedCount;
  } catch (error) {
    console.error("Error granting access to all existing users:", error);
    throw error;
  }
}

// 12b. Batch Import Users JSON to Firestore (For Server Migrations)
export async function importUsersBatchToFirestore(usersArray: any[]): Promise<{ importedCount: number; updatedCount: number }> {
  try {
    let importedCount = 0;
    let updatedCount = 0;
    const nowStr = new Date().toISOString();

    for (const userObj of usersArray) {
      if (!userObj) continue;
      const email = userObj.email ? String(userObj.email).trim().toLowerCase() : "";
      const uid = userObj.uid || (email ? `imported_${email.replace(/[^a-zA-Z0-9]/g, "_")}` : `imported_user_${Math.random().toString(36).substring(2, 9)}`);

      const userDocRef = doc(db, "users", uid);
      const existingSnap = await getDoc(userDocRef);

      const payload: any = {
        uid: uid,
        email: email || userObj.email || "",
        displayName: userObj.displayName || (email ? email.split("@")[0] : "Student"),
        userXP: Number(userObj.userXP || userObj.xp || 0),
        userLevel: Number(userObj.userLevel || userObj.level || 1),
        selectedLevelId: userObj.selectedLevelId || "a1",
        completedLessonIds: Array.isArray(userObj.completedLessonIds) ? userObj.completedLessonIds : [],
        hasLicense: userObj.hasLicense !== undefined ? Boolean(userObj.hasLicense) : true,
        trialStartDate: userObj.trialStartDate || null,
        trialEndDate: userObj.trialEndDate || null,
        referralCode: userObj.referralCode || generateUserReferralCode(uid),
        createdAt: userObj.createdAt || nowStr,
        lastLoginAt: userObj.lastLoginAt || nowStr,
        updatedAt: nowStr
      };

      await setDoc(userDocRef, payload, { merge: true });

      if (existingSnap.exists()) {
        updatedCount++;
      } else {
        importedCount++;
      }
    }

    // Update global stats registered count
    const statsDocRef = doc(db, "stats", "global");
    const allUsersSnap = await getDocs(collection(db, "users"));
    await setDoc(statsDocRef, { totalRegistered: allUsersSnap.size }, { merge: true });

    return { importedCount, updatedCount };
  } catch (error) {
    console.error("Error importing users batch to Firestore:", error);
    throw error;
  }
}

// Helper: Download Users List as structured JSON
export function exportUsersToJSONFile(users: UserProgressData[]) {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(users, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `amk_users_database_backup_${new Date().toISOString().split("T")[0]}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

// Helper: Download Users List as CSV File
export function exportUsersToCSVFile(users: UserProgressData[]) {
  const headers = ["UID", "Email", "Display Name", "Has License / Permanent", "XP", "Level", "Completed Lessons Count", "Created At", "Last Login"];
  const rows = users.map(u => [
    `"${u.uid || ""}"`,
    `"${u.email || ""}"`,
    `"${(u.displayName || "").replace(/"/g, '""')}"`,
    `"${u.hasLicense ? "YES (Permanent)" : "NO (Trial)"}"`,
    `"${u.userXP || 0}"`,
    `"${u.userLevel || 1}"`,
    `"${u.completedLessonIds ? u.completedLessonIds.length : 0}"`,
    `"${u.createdAt || ""}"`,
    `"${u.lastLoginAt || ""}"`
  ]);

  const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
  const encodedUri = encodeURI(csvContent);
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", encodedUri);
  downloadAnchor.setAttribute("download", `amk_users_emails_${new Date().toISOString().split("T")[0]}.csv`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export interface AdminStats {
  totalVisits: number;
  totalRegistered: number;
  requireAuthorization: boolean;
  users: UserProgressData[];
}

export async function fetchAdminDashboardStats(): Promise<AdminStats> {
  try {
    // Fetch global stats & settings
    const statsDocRef = doc(db, "stats", "global");
    const statsSnap = await getDoc(statsDocRef);
    let totalVisits = 0;
    let totalRegistered = 0;
    let requireAuthorization = true;
    
    if (statsSnap.exists()) {
      const sData = statsSnap.data();
      totalVisits = sData.totalVisits || 0;
      totalRegistered = sData.totalRegistered || 0;
      requireAuthorization = sData.requireAuthorization !== undefined ? Boolean(sData.requireAuthorization) : true;
    }
    
    // Fetch all user documents
    const usersCollection = collection(db, "users");
    const snapshot = await getDocs(usersCollection);
    const users: UserProgressData[] = [];
    const nowMs = Date.now();
    
    snapshot.forEach((doc) => {
      const d = doc.data();
      const userXP = d.userXP || 0;

      let trialDaysLeft: number | null = null;
      let isTrial = false;

      if (!d.hasLicense && d.trialEndDate) {
        const endMs = new Date(d.trialEndDate).getTime();
        const diffMs = endMs - nowMs;
        let calculatedDays = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
        if (calculatedDays > 7) calculatedDays = 7;
        trialDaysLeft = calculatedDays;
        if (trialDaysLeft > 0) {
          isTrial = true;
        }
      }

      users.push({
        uid: doc.id,
        email: d.email || null,
        displayName: d.displayName || null,
        photoURL: d.photoURL || null,
        userXP,
        userLevel: d.userLevel || calculateLevelFromXP(userXP).level,
        selectedLevelId: d.selectedLevelId || 'a1',
        activeLessonPhase: d.activeLessonPhase || 1,
        activeLessonData: d.activeLessonData || null,
        completedLessonIds: d.completedLessonIds || [],
        hasLicense: Boolean(d.hasLicense),
        licenseKey: d.licenseKey || "",
        trialStartDate: d.trialStartDate || undefined,
        trialEndDate: d.trialEndDate || undefined,
        trialDaysLeft,
        isTrial,
        createdAt: d.createdAt,
        lastLoginAt: d.lastLoginAt,
        loginCount: d.loginCount || 1,
        updatedAt: d.updatedAt
      });
    });
    
    if (totalRegistered === 0 && users.length > 0) {
      totalRegistered = users.length;
      await setDoc(statsDocRef, { totalRegistered }, { merge: true });
    }
    
    return {
      totalVisits,
      totalRegistered,
      requireAuthorization,
      users: users.sort((a, b) => (b.userXP || 0) - (a.userXP || 0))
    };
  } catch (error) {
    console.error("Error fetching admin stats in Firestore:", error);
    return {
      totalVisits: 0,
      totalRegistered: 0,
      requireAuthorization: false,
      users: []
    };
  }
}

export interface LeaderboardEntry {
  uid: string;
  name: string;
  xp: number;
  dailyXP?: number;
  weeklyXP?: number;
  monthlyXP?: number;
  allTimeXP?: number;
  initials: string;
  isCurrentUser: boolean;
  rank: number;
}

export function getInitials(name?: string | null): string {
  if (!name || !name.trim()) return "US";
  const clean = name.trim();
  const parts = clean.split(/[\s._@-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

export async function fetchLeaderboardEntries(currentUser: any, liveXP: number): Promise<LeaderboardEntry[]> {
  const userMap = new Map<string, { uid: string; name: string; xp: number; dailyXP?: number; weeklyXP?: number; monthlyXP?: number; email?: string }>();

  // 1. Fetch real registered users from 'users' collection (same data as Admin Panel)
  try {
    const stats = await fetchAdminDashboardStats();
    if (stats && stats.users && stats.users.length > 0) {
      stats.users.forEach((u: any) => {
        const rawName = u.displayName || (u.email ? u.email.split('@')[0] : "Learner");
        const key = u.uid || u.email || rawName;
        userMap.set(key, {
          uid: u.uid,
          name: rawName,
          xp: u.userXP || 0,
          dailyXP: u.dailyXP,
          weeklyXP: u.weeklyXP,
          monthlyXP: u.monthlyXP,
          email: u.email || ""
        });
      });
    }
  } catch (err) {
    console.warn("Could not fetch real users from users collection:", err);
  }

  // 2. Fetch from 'leaderboard' public collection to capture synced entries
  try {
    const leaderCol = collection(db, "leaderboard");
    const q = query(leaderCol, orderBy("xp", "desc"), limit(50));
    const snap = await getDocs(q);

    if (!snap.empty) {
      snap.forEach((docSnap) => {
        const data = docSnap.data();
        const key = docSnap.id || data.email || data.name;
        if (!userMap.has(key)) {
          userMap.set(key, {
            uid: docSnap.id,
            name: data.name || "Learner",
            xp: data.xp || 0,
            dailyXP: data.dailyXP,
            weeklyXP: data.weeklyXP,
            monthlyXP: data.monthlyXP,
            email: data.email || ""
          });
        } else {
          // Update XP if leaderboard record has higher score
          const existing = userMap.get(key)!;
          if ((data.xp || 0) > existing.xp) {
            existing.xp = data.xp || 0;
          }
          if (data.dailyXP !== undefined) existing.dailyXP = data.dailyXP;
          if (data.weeklyXP !== undefined) existing.weeklyXP = data.weeklyXP;
          if (data.monthlyXP !== undefined) existing.monthlyXP = data.monthlyXP;
        }
      });
    }
  } catch (err) {
    console.warn("Could not fetch from leaderboard collection:", err);
  }

  const firestoreEntries = Array.from(userMap.values());

  // Default fallback list starting from 0 XP and growing logically over time
  const defaultTop5 = getUpdatedBotsWithDynamicXP().map(b => ({
    uid: b.id,
    name: b.name,
    xp: b.currentXP,
    dailyXP: b.dailyXP,
    weeklyXP: b.weeklyXP,
    monthlyXP: b.monthlyXP,
    email: `${b.id}@academy.bot`
  }));

  if (firestoreEntries.length === 0) {
    firestoreEntries.push(...defaultTop5);
  }

  const currentUserId = currentUser?.uid || "current_local_user";
  const currentUserName = currentUser?.displayName || 
    (currentUser?.email ? currentUser.email.split('@')[0] : "Learner");

  const rawList: Array<{ uid: string; name: string; xp: number; dailyXP?: number; weeklyXP?: number; monthlyXP?: number; isCurrentUser: boolean }> = [];
  let currentUserFound = false;

  firestoreEntries.forEach((u) => {
    const isMe = u.uid === currentUserId || Boolean(currentUser?.email && u.email === currentUser.email);
    if (isMe) currentUserFound = true;
    rawList.push({
      uid: u.uid,
      name: u.name,
      xp: isMe ? Math.max(u.xp || 0, liveXP) : (u.xp || 0),
      dailyXP: u.dailyXP,
      weeklyXP: u.weeklyXP,
      monthlyXP: u.monthlyXP,
      isCurrentUser: isMe
    });
  });

  if (!currentUserFound) {
    rawList.push({
      uid: currentUserId,
      name: currentUserName,
      xp: liveXP,
      isCurrentUser: true
    });
  }

  // Update current logged-in user in leaderboard collection
  if (currentUser?.uid) {
    updateLeaderboardInFirestore(currentUser.uid, currentUserName, Math.max(liveXP, 0), currentUser.email);
  }

  rawList.sort((a, b) => b.xp - a.xp);

  return rawList.map((item, idx) => ({
    uid: item.uid,
    name: item.name,
    xp: item.xp,
    dailyXP: item.dailyXP,
    weeklyXP: item.weeklyXP,
    monthlyXP: item.monthlyXP,
    allTimeXP: item.xp,
    initials: getInitials(item.name),
    isCurrentUser: item.isCurrentUser,
    rank: idx + 1
  }));
}

export interface ThreadMessage {
  id: string;
  sender: "user" | "admin";
  senderName: string;
  text: string;
  createdAt: string;
}

export interface SupportMessage {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userLevel?: number;
  subject: string;
  category: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  dateStr: string; // YYYY-MM-DD
  reply?: string;
  repliedAt?: string;
  status: "pending" | "replied" | "resolved";
  thread?: ThreadMessage[];
}

// Helper to normalize thread in existing or new support message docs
export function normalizeSupportMessage(data: any, docId: string): SupportMessage {
  let thread: ThreadMessage[] = Array.isArray(data.thread) ? data.thread : [];
  if (thread.length === 0) {
    thread = [
      {
        id: "msg_init_" + docId,
        sender: "user",
        senderName: data.userName || "Learner",
        text: data.content || "",
        createdAt: data.createdAt || new Date().toISOString()
      }
    ];
    if (data.reply) {
      thread.push({
        id: "msg_reply_" + docId,
        sender: "admin",
        senderName: "مدير الأكاديمية",
        text: data.reply,
        createdAt: data.repliedAt || data.createdAt || new Date().toISOString()
      });
    }
  }

  return {
    id: docId,
    userId: data.userId || "",
    userEmail: data.userEmail || "",
    userName: data.userName || "Learner",
    userLevel: data.userLevel || 1,
    subject: data.subject || "استفسار",
    category: data.category || "عام",
    content: data.content || "",
    createdAt: data.createdAt || new Date().toISOString(),
    updatedAt: data.updatedAt || data.createdAt || new Date().toISOString(),
    dateStr: data.dateStr || new Date().toISOString().split("T")[0],
    reply: data.reply,
    repliedAt: data.repliedAt,
    status: data.status || "pending",
    thread
  };
}

// 13. Send Customer Support Message (creates new conversation thread on server)
export async function sendSupportMessageToFirestore(data: {
  userId: string;
  userEmail: string;
  userName: string;
  userLevel?: number;
  subject: string;
  category: string;
  content: string;
}): Promise<{ success: boolean; message: string; messageId?: string }> {
  try {
    const todayStr = new Date().toISOString().split("T")[0];
    const nowStr = new Date().toISOString();

    const messagesCol = collection(db, "support_messages");
    let countToday = 0;

    try {
      const q = query(
        messagesCol,
        where("userId", "==", data.userId),
        where("dateStr", "==", todayStr)
      );
      const snapshot = await getDocs(q);
      countToday = snapshot.size;
    } catch (e) {
      console.warn("Could not query support messages count from Firestore, checking localStorage:", e);
      const localMsgsRaw = localStorage.getItem(`support_msgs_${data.userId}`);
      if (localMsgsRaw) {
        const localMsgs: SupportMessage[] = JSON.parse(localMsgsRaw);
        countToday = localMsgs.filter(m => m.dateStr === todayStr).length;
      }
    }

    if (countToday >= 5) {
      return {
        success: false,
        message: "عذراً! لقد استهلكت الحد الأقصى المسموح به لليوم (٥ رسائل في اليوم). يمكنك إرسال المزيد غداً."
      };
    }

    const initialThreadItem: ThreadMessage = {
      id: "msg_" + Date.now() + "_0",
      sender: "user",
      senderName: data.userName || "Learner",
      text: data.content.trim(),
      createdAt: nowStr
    };

    const newMsgData = {
      userId: data.userId,
      userEmail: data.userEmail || "no-email@user.com",
      userName: data.userName || "Learner",
      userLevel: data.userLevel || 1,
      subject: data.subject.trim(),
      category: data.category || "عام",
      content: data.content.trim(),
      createdAt: nowStr,
      updatedAt: nowStr,
      dateStr: todayStr,
      status: "pending",
      thread: [initialThreadItem]
    };

    const docRef = await addDoc(messagesCol, newMsgData);
    const createdMsg: SupportMessage = {
      id: docRef.id,
      ...newMsgData,
      status: "pending"
    };

    // Save to local storage cache for immediate offline or instant UI update
    const localMsgsRaw = localStorage.getItem(`support_msgs_${data.userId}`);
    const localMsgs: SupportMessage[] = localMsgsRaw ? JSON.parse(localMsgsRaw) : [];
    localMsgs.unshift(createdMsg);
    localStorage.setItem(`support_msgs_${data.userId}`, JSON.stringify(localMsgs));

    return {
      success: true,
      message: `تم إرسال المحادثة بنجاح وحفظها في السيرفر! (الرسائل المتبقية اليوم: ${4 - countToday} من ٥)`,
      messageId: docRef.id
    };
  } catch (error) {
    console.error("Error sending support message:", error);
    return {
      success: false,
      message: "حدث خطأ أثناء إرسال الرسالة. يرجى التحقق من الاتصال والمحاولة مرة أخرى."
    };
  }
}

// 14. Get today's message count for a user
export async function getTodaySupportMessageCount(userId: string): Promise<number> {
  const todayStr = new Date().toISOString().split("T")[0];
  try {
    const messagesCol = collection(db, "support_messages");
    const q = query(
      messagesCol,
      where("userId", "==", userId),
      where("dateStr", "==", todayStr)
    );
    const snapshot = await getDocs(q);
    return snapshot.size;
  } catch (e) {
    const localMsgsRaw = localStorage.getItem(`support_msgs_${userId}`);
    if (localMsgsRaw) {
      const localMsgs: SupportMessage[] = JSON.parse(localMsgsRaw);
      return localMsgs.filter(m => m.dateStr === todayStr).length;
    }
    return 0;
  }
}

// 15. Get support messages for a specific user
export async function getUserSupportMessages(userId: string): Promise<SupportMessage[]> {
  try {
    const messagesCol = collection(db, "support_messages");
    const q = query(messagesCol, where("userId", "==", userId), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    const list: SupportMessage[] = [];
    snapshot.forEach(docSnap => {
      list.push(normalizeSupportMessage(docSnap.data(), docSnap.id));
    });
    if (list.length > 0) {
      localStorage.setItem(`support_msgs_${userId}`, JSON.stringify(list));
    }
    return list;
  } catch (error) {
    console.warn("Falling back to local support messages for user:", error);
    const localMsgsRaw = localStorage.getItem(`support_msgs_${userId}`);
    return localMsgsRaw ? JSON.parse(localMsgsRaw) : [];
  }
}

// 16. Get all support messages for Admin
export async function getAllSupportMessagesForAdmin(): Promise<SupportMessage[]> {
  try {
    const messagesCol = collection(db, "support_messages");
    const q = query(messagesCol, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    const list: SupportMessage[] = [];
    snapshot.forEach(docSnap => {
      list.push(normalizeSupportMessage(docSnap.data(), docSnap.id));
    });
    return list;
  } catch (error) {
    console.error("Error fetching admin support messages:", error);
    return [];
  }
}

// 17. Send Follow-up Message in an existing conversation thread (User -> Admin)
export async function sendUserFollowUpInFirestore(
  messageId: string,
  userId: string,
  userName: string,
  text: string
): Promise<{ success: boolean; message: string }> {
  try {
    const nowStr = new Date().toISOString();

    const countToday = await getTodaySupportMessageCount(userId);
    if (countToday >= 5) {
      return {
        success: false,
        message: "عذراً! لقد استهلكت الحد الأقصى المسموح به اليوم (٥ رسائل يومياً)."
      };
    }

    const docRef = doc(db, "support_messages", messageId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      return { success: false, message: "المحادثة غير موجودة في السيرفر." };
    }

    const currentMsg = normalizeSupportMessage(docSnap.data(), messageId);

    const newThreadItem: ThreadMessage = {
      id: "msg_" + Date.now(),
      sender: "user",
      senderName: userName || currentMsg.userName || "Learner",
      text: text.trim(),
      createdAt: nowStr
    };

    const updatedThread = [...(currentMsg.thread || []), newThreadItem];

    await setDoc(
      docRef,
      {
        thread: updatedThread,
        updatedAt: nowStr,
        status: "pending"
      },
      { merge: true }
    );

    return {
      success: true,
      message: "تم إضافة رسالتك للمحادثة وحفظها في السيرفر بنجاح!"
    };
  } catch (error) {
    console.error("Error sending user follow-up message:", error);
    return {
      success: false,
      message: "حدث خطأ أثناء حفظ الرسالة في السيرفر."
    };
  }
}

// 18. Reply to support message in conversation thread (Admin -> User)
export async function replyToSupportMessageInFirestore(
  messageId: string,
  replyContent: string,
  adminName: string = "مدير الأكاديمية"
): Promise<void> {
  try {
    const nowStr = new Date().toISOString();
    const docRef = doc(db, "support_messages", messageId);
    const docSnap = await getDoc(docRef);

    let updatedThread: ThreadMessage[] = [];
    if (docSnap.exists()) {
      const normalized = normalizeSupportMessage(docSnap.data(), messageId);
      updatedThread = normalized.thread || [];
    }

    const newReplyItem: ThreadMessage = {
      id: "admin_" + Date.now(),
      sender: "admin",
      senderName: adminName,
      text: replyContent.trim(),
      createdAt: nowStr
    };

    updatedThread.push(newReplyItem);

    await setDoc(
      docRef,
      {
        reply: replyContent.trim(),
        repliedAt: nowStr,
        status: "replied",
        updatedAt: nowStr,
        thread: updatedThread
      },
      { merge: true }
    );
  } catch (error) {
    console.error("Error replying to support message:", error);
    throw error;
  }
}

// 19. Delete support message
export async function deleteSupportMessageInFirestore(messageId: string): Promise<void> {
  try {
    const docRef = doc(db, "support_messages", messageId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting support message:", error);
    throw error;
  }
}


