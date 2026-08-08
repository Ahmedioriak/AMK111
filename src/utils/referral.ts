import { 
  db 
} from "../firebase";
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  increment, 
  orderBy, 
  limit 
} from "firebase/firestore";

const PENDING_REF_STORAGE_KEY = "amk_pending_referrer_code";

/**
 * Generate a clean unique referral code based on user UID
 */
export function generateUserReferralCode(userId: string): string {
  if (!userId) return "AMK-LEARN";
  const cleanId = userId.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return `AMK-${cleanId.slice(0, 6)}`;
}

/**
 * Get the full shareable referral link for a user
 */
export function getReferralLink(referralCode: string): string {
  const origin = typeof window !== "undefined" && window.location?.origin 
    ? window.location.origin 
    : "https://ai.studio/build";
  return `${origin}/?ref=${referralCode}`;
}

/**
 * Check URL query parameters for referral code on site entry and save to localStorage
 */
export function captureReferralParamFromURL(): string | null {
  if (typeof window === "undefined") return null;

  try {
    const urlParams = new URLSearchParams(window.location.search);
    const refParam = urlParams.get("ref") || urlParams.get("referral") || urlParams.get("r");

    if (refParam) {
      const cleanCode = refParam.trim();
      localStorage.setItem(PENDING_REF_STORAGE_KEY, cleanCode);
      console.log(`[Referral System] Captured pending referral code from URL: ${cleanCode}`);
      return cleanCode;
    }
  } catch (err) {
    console.warn("[Referral System] Error capturing referral param:", err);
  }

  return localStorage.getItem(PENDING_REF_STORAGE_KEY);
}

export interface ReferralRecord {
  id: string;
  referrerUid: string;
  referrerCode: string;
  referredUid: string;
  referredEmail: string;
  referredName: string;
  rewardGranted: boolean;
  rewardType: string;
  bonusDays?: number;
  bonusXP?: number;
  createdAt: string;
}

export interface UserReferralStats {
  referralCode: string;
  referralLink: string;
  referralCount: number;
  bonusDays: number;
  bonusXP: number;
  referredFriends: ReferralRecord[];
}

/**
 * Process a pending referral when a new user registers or signs in for the first time
 */
export async function processPendingReferral(
  newUserId: string,
  newUserEmail?: string | null,
  newUserName?: string | null
): Promise<{ success: boolean; message: string; rewardGranted?: boolean }> {
  const pendingCode = localStorage.getItem(PENDING_REF_STORAGE_KEY);
  if (!pendingCode || !newUserId) {
    return { success: false, message: "لا ينطبق كود إحالة معلق." };
  }

  try {
    console.log(`[Referral System] Processing referral for user (${newUserId}) with code (${pendingCode})...`);

    // 1. Locate referrer in Firestore (by referralCode OR by UID directly)
    let referrerDocId: string | null = null;
    let referrerData: any = null;

    // Direct UID match first
    const directDocRef = doc(db, "users", pendingCode);
    const directDocSnap = await getDoc(directDocRef);
    if (directDocSnap.exists()) {
      referrerDocId = directDocSnap.id;
      referrerData = directDocSnap.data();
    } else {
      // Query users where referralCode == pendingCode
      const q = query(collection(db, "users"), where("referralCode", "==", pendingCode), limit(1));
      const querySnap = await getDocs(q);
      if (!querySnap.empty) {
        referrerDocId = querySnap.docs[0].id;
        referrerData = querySnap.docs[0].data();
      }
    }

    // 2. Prevent self-referral
    if (!referrerDocId || !referrerData) {
      console.warn(`[Referral System] Referrer with code ${pendingCode} not found.`);
      localStorage.removeItem(PENDING_REF_STORAGE_KEY);
      return { success: false, message: "رمز الإحالة غير صحيح أو غير موجود." };
    }

    if (referrerDocId === newUserId) {
      console.warn("[Referral System] Self-referral attempt blocked.");
      localStorage.removeItem(PENDING_REF_STORAGE_KEY);
      return { success: false, message: "لا يمكنك استخدام رابط الإحالة الخاص بك للحصول على مكافأة." };
    }

    // 3. Prevent duplicate referral grants for the same referred user
    const referralId = `${referrerDocId}_${newUserId}`;
    const referralDocRef = doc(db, "referrals", referralId);
    const referralSnap = await getDoc(referralDocRef);

    if (referralSnap.exists()) {
      console.log("[Referral System] Referral already processed previously.");
      localStorage.removeItem(PENDING_REF_STORAGE_KEY);
      return { success: false, message: "تمت معالجة هذه الإحالة سابقاً بالفعل." };
    }

    const nowStr = new Date().toISOString();

    // 4. Create Referral record log
    const referralRecordData = {
      referrerUid: referrerDocId,
      referrerCode: pendingCode,
      referredUid: newUserId,
      referredEmail: newUserEmail || "student@amk.com",
      referredName: newUserName || "طالب جديد",
      rewardGranted: true,
      rewardType: "14_DAYS_FREE_AND_1000_XP",
      bonusDays: 14,
      bonusXP: 1000,
      createdAt: nowStr
    };

    await setDoc(referralDocRef, referralRecordData);

    // 5. Calculate +14 days (2 Free Weeks) for referrer
    let updatedTrialEndDate: string | undefined = undefined;
    if (referrerData.trialEndDate) {
      const currentEnd = new Date(referrerData.trialEndDate);
      const newEnd = new Date(Math.max(currentEnd.getTime(), Date.now()) + 14 * 24 * 60 * 60 * 1000);
      updatedTrialEndDate = newEnd.toISOString();
    } else {
      const newEnd = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
      updatedTrialEndDate = newEnd.toISOString();
    }

    // Update referrer doc atomically (+14 days & +1000 XP)
    const referrerUpdatePayload: any = {
      referralCount: increment(1),
      bonusDays: increment(14),
      bonusXP: increment(1000),
      userXP: increment(1000),
      hasLicense: true, // Auto grant active status
      trialEndDate: updatedTrialEndDate,
      updatedAt: nowStr
    };

    await updateDoc(doc(db, "users", referrerDocId), referrerUpdatePayload);

    // Update referred user doc to link back to referrer
    await setDoc(doc(db, "users", newUserId), {
      referredByCode: pendingCode,
      referredByUid: referrerDocId,
      updatedAt: nowStr
    }, { merge: true });

    // Remove pending stored code
    localStorage.removeItem(PENDING_REF_STORAGE_KEY);

    console.log(`[Referral System] SUCCESS! Referrer ${referrerDocId} rewarded with +14 Free Days and +1000 XP.`);

    return {
      success: true,
      rewardGranted: true,
      message: `🎉 تهانينا! تم تسجيل دخولك بنجاح عبر رابط إحالة الصديق (${referrerData.displayName || "صديقك"}). تم منح صديقك مكافأة "14 يوماً إضافية + 1000 XP" بنجاح!`
    };
  } catch (err: any) {
    console.error("[Referral System] Error processing referral:", err);
    return {
      success: false,
      message: `حدث خطأ أثناء رصد الإحالة: ${err?.message || String(err)}`
    };
  }
}

/**
 * Fetch full referral stats and list of referred friends for a given user
 */
export async function getUserReferralStats(userId: string): Promise<UserReferralStats> {
  const code = generateUserReferralCode(userId);
  const link = getReferralLink(code);

  const defaultStats: UserReferralStats = {
    referralCode: code,
    referralLink: link,
    referralCount: 0,
    bonusDays: 0,
    bonusXP: 0,
    referredFriends: []
  };

  if (!userId) return defaultStats;

  try {
    // 1. Fetch user doc for summary counters
    const userDocRef = doc(db, "users", userId);
    const userSnap = await getDoc(userDocRef);
    let count = 0;
    let days = 0;
    let xp = 0;

    if (userSnap.exists()) {
      const uData = userSnap.data();
      count = uData.referralCount || 0;
      days = uData.bonusDays || (count * 14);
      xp = uData.bonusXP || (count * 1000);
    }

    // 2. Fetch referred friends list
    const q = query(
      collection(db, "referrals"), 
      where("referrerUid", "==", userId),
      orderBy("createdAt", "desc"),
      limit(50)
    );
    const friendsSnap = await getDocs(q);

    const referredFriends: ReferralRecord[] = [];
    friendsSnap.forEach((docSnap) => {
      const data = docSnap.data();
      referredFriends.push({
        id: docSnap.id,
        referrerUid: data.referrerUid,
        referrerCode: data.referrerCode,
        referredUid: data.referredUid,
        referredEmail: data.referredEmail,
        referredName: data.referredName,
        rewardGranted: data.rewardGranted,
        rewardType: data.rewardType,
        bonusDays: data.bonusDays || 14,
        bonusXP: data.bonusXP || 1000,
        createdAt: data.createdAt
      });
    });

    return {
      referralCode: code,
      referralLink: link,
      referralCount: count > 0 ? count : referredFriends.length,
      bonusDays: days > 0 ? days : (referredFriends.length * 14),
      bonusXP: xp > 0 ? xp : (referredFriends.length * 1000),
      referredFriends
    };
  } catch (err) {
    console.warn("[Referral System] Error fetching referral stats:", err);
    return defaultStats;
  }
}
