/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { LessonData } from "./types";
import Dashboard from "./components/Dashboard";
import ListeningPhase from "./components/ListeningPhase";
import VocabularyPhase from "./components/VocabularyPhase";
import StoryPhase from "./components/StoryPhase";
import ConversationPhase from "./components/ConversationPhase";
import WritingPhase from "./components/WritingPhase";
import Sidebar, { NavItem } from "./components/Sidebar";
import HeaderBar from "./components/HeaderBar";
import HomeDashboard from "./components/HomeDashboard";
import GamesPage from "./components/GamesPage";
import ReviewPage from "./components/ReviewPage";
import SupportPage from "./components/SupportPage";
import {
  VocabularySectionView,
  GrammarSectionView,
  ReadingSectionView,
  ListeningSectionView,
  SpeakingSectionView,
  PracticeSectionView,
  ProgressSectionView,
  LeaderboardSectionView,
  AchievementsSectionView,
} from "./components/SectionViews";
import SettingsView from "./components/SettingsView";
import ReferralModal from "./components/ReferralModal";
import { LessonCompletionAdModal } from "./components/LessonCompletionAdModal";
import {
  GraduationCap,
  ArrowLeft,
  ArrowRight,
  Globe,
  HelpCircle,
  Sparkles,
  Settings,
  RotateCcw,
  X,
  CheckCircle2,
  LogIn,
  LogOut,
  Loader2,
  ShieldCheck,
  User as UserIcon,
  ShieldAlert,
  Key,
  Mail,
  BookOpen
} from "lucide-react";
import { calculateLevelFromXP } from "./utils/levelProgress";
import { recordXPGain, getUserPeriodXP } from "./utils/xpPeriodTracker";
import { onAuthStateChanged, User, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import {
  auth,
  signInWithGoogle,
  signInAsGuest,
  logoutUser,
  saveUserProgressToFirestore,
  getUserProgressFromFirestore,
  recordSessionVisit,
  syncUserSessionAndProfile,
  redeemLicense
} from "./firebase";
import AdminPanel from "./components/AdminPanel";
import ActivationGate from "./components/ActivationGate";
import AuthModal from "./components/AuthModal";
import FirstVisitReviewModal from "./components/FirstVisitReviewModal";
import { SubscriptionReminderBanner, FooterPurchaseBanner } from "./components/SubscriptionReminderBanner";
import { sanitizeLessonData } from "./utils/sanitizeLesson";
import { captureReferralParamFromURL } from "./utils/referral";
import { attachGlobalClickSounds } from "./utils/audioEffects";

export default function App() {
  useEffect(() => {
    attachGlobalClickSounds();
  }, []);
  // Navigation state
  const [activeNav, setActiveNav] = useState<NavItem>("home");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Active Lesson Data state
  const [lessonData, setLessonData] = useState<LessonData | null>(() => {
    try {
      const saved = localStorage.getItem("active_lesson_data");
      return saved ? sanitizeLessonData(JSON.parse(saved)) : null;
    } catch {
      return null;
    }
  });

  // User XP state and leveling states
  const [userXP, setUserXP] = useState<number>(() => {
    try {
      const saved = localStorage.getItem("user_total_xp");
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const [currentPhase, setCurrentPhase] = useState<number>(() => {
    try {
      const saved = localStorage.getItem("active_lesson_phase");
      return saved ? parseInt(saved, 10) || 1 : 1;
    } catch {
      return 1;
    }
  });

  const [selectedLevelId, setSelectedLevelId] = useState<'a1' | 'a2' | 'b1' | 'b2' | 'c1' | null>(() => {
    try {
      const saved = localStorage.getItem("selected_level_id");
      return (saved as 'a1' | 'a2' | 'b1' | 'b2' | 'c1') || null;
    } catch {
      return null;
    }
  });

  const [xpNotification, setXpNotification] = useState<{ amount: number; reasonAr: string; reasonEn: string } | null>(null);
  const [showLevelUpModal, setShowLevelUpModal] = useState(false);
  const [levelUpMilestone, setLevelUpMilestone] = useState(1);

  // Lesson Completion Ad Modal State
  const [isLessonCompletionAdOpen, setIsLessonCompletionAdOpen] = useState(false);
  const [completedLessonTitle, setCompletedLessonTitle] = useState<string | null>(null);

  const handleTriggerCompletionAd = (title?: string) => {
    setCompletedLessonTitle(title || null);
    setIsLessonCompletionAdOpen(true);
  };

  // Streak Tracking State
  const [userStreak, setUserStreak] = useState<number>(() => {
    try {
      const saved = localStorage.getItem("user_streak_count");
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });

  // Check on mount if 2+ days have passed without entering a lesson -> reset streak to 0
  useEffect(() => {
    // Capture any referral link URL parameters (?ref=AMK-12345)
    captureReferralParamFromURL();

    const getTodayStr = (): string => {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const getDaysDiff = (date1: string, date2: string): number => {
      const d1 = new Date(date1 + "T00:00:00");
      const d2 = new Date(date2 + "T00:00:00");
      return Math.floor((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
    };

    const savedStreak = localStorage.getItem("user_streak_count");
    const savedLastDate = localStorage.getItem("last_lesson_date");
    const today = getTodayStr();

    let streakVal = savedStreak ? parseInt(savedStreak, 10) || 0 : 0;

    if (savedLastDate) {
      const diff = getDaysDiff(savedLastDate, today);
      if (diff >= 2) {
        streakVal = 0;
        setUserStreak(0);
        localStorage.setItem("user_streak_count", "0");
      } else {
        setUserStreak(streakVal);
      }
    } else {
      setUserStreak(0);
    }
  }, []);

  // Record entering a lesson
  const recordLessonEntry = () => {
    const getTodayStr = (): string => {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const getDaysDiff = (date1: string, date2: string): number => {
      const d1 = new Date(date1 + "T00:00:00");
      const d2 = new Date(date2 + "T00:00:00");
      return Math.floor((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
    };

    const today = getTodayStr();
    const savedStreak = localStorage.getItem("user_streak_count");
    const savedLastDate = localStorage.getItem("last_lesson_date");

    let currentStreak = savedStreak ? parseInt(savedStreak, 10) || 0 : 0;

    if (!savedLastDate || currentStreak === 0) {
      currentStreak = 1;
    } else {
      const diff = getDaysDiff(savedLastDate, today);
      if (diff === 1) {
        currentStreak += 1;
      } else if (diff >= 2) {
        currentStreak = 1;
      }
    }

    setUserStreak(currentStreak);
    localStorage.setItem("user_streak_count", currentStreak.toString());
    localStorage.setItem("last_lesson_date", today);
  };

  const handleStartLesson = (lesson: LessonData) => {
    recordLessonEntry();
    setLessonData(sanitizeLessonData(lesson));
    setCurrentPhase(1);
  };

  // Derive level dynamically
  const { level, xpInCurrentLevel, xpNeededForNextLevel } = calculateLevelFromXP(userXP);
  const [lastSeenLevel, setLastSeenLevel] = useState<number>(() => level);

  // Key to force reset Dashboard component view
  const [dashboardKey, setDashboardKey] = useState(0);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const isProgressLoadedFromCloud = React.useRef(false);

  // License management states for students
  const [userHasLicense, setUserHasLicense] = useState<boolean>(true);
  const [trialDaysLeft, setTrialDaysLeft] = useState<number | null>(1000);
  const [isReferralModalOpen, setIsReferralModalOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [licenseKeyInput, setLicenseKeyInput] = useState<string>("");
  const [redeemingLicense, setRedeemingLicense] = useState<boolean>(false);
  const [licenseError, setLicenseError] = useState<string | null>(null);
  const [licenseSuccess, setLicenseSuccess] = useState<string | null>(null);

  // States for Email Authentication in Settings Modal
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Admin New User Preview Mode State
  const [isNewUserPreview, setIsNewUserPreview] = useState<boolean>(() => {
    return localStorage.getItem("is_new_user_preview") === "true";
  });

  const handleToggleNewUserPreview = async () => {
    if (!isNewUserPreview) {
      localStorage.setItem("is_new_user_preview", "true");
      localStorage.removeItem("amk_tutorial_dismissed");
      localStorage.removeItem("amk_install_guide_dismissed");
      localStorage.removeItem("pwa_onboarding_banner_dismissed");
      localStorage.removeItem("pwa_banner_dismissed");
      localStorage.removeItem("daily_tasks_state");
      localStorage.removeItem("has_completed_first_review");
      localStorage.removeItem("selected_level_id");
      localStorage.setItem("user_total_xp", "0");
      localStorage.setItem("user_streak_count", "0");
      localStorage.setItem("completed_lesson_ids", "[]");

      setIsNewUserPreview(true);
      setUserXP(0);
      setSelectedLevelId(null);
      setLessonData(null);
      setCurrentPhase(1);
      setUserStreak(0);
    } else {
      localStorage.removeItem("is_new_user_preview");
      setIsNewUserPreview(false);
      if (currentUser) {
        setIsAuthLoading(true);
        const progress = await syncUserSessionAndProfile(currentUser);
        if (progress) {
          setUserXP(progress.userXP || 0);
          localStorage.setItem("user_total_xp", String(progress.userXP || 0));
          setSelectedLevelId(progress.selectedLevelId || null);
          if (progress.selectedLevelId) {
            localStorage.setItem("selected_level_id", progress.selectedLevelId);
          } else {
            localStorage.removeItem("selected_level_id");
          }
          if (Array.isArray(progress.completedLessonIds)) {
            localStorage.setItem("completed_lesson_ids", JSON.stringify(progress.completedLessonIds));
          }
        }
        setIsAuthLoading(false);
      }
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) return;

    setAuthError(null);
    setIsAuthLoading(true);

    try {
      if (isSignUpMode) {
        await createUserWithEmailAndPassword(auth, authEmail, authPassword);
      } else {
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
      }
      setAuthEmail("");
      setAuthPassword("");
    } catch (err: any) {
      console.error("Auth action failed:", err);
      if (err.code === "auth/email-already-in-use") {
        setAuthError("This email is already registered. البريد الإلكتروني مسجل بالفعل.");
      } else if (err.code === "auth/weak-password") {
        setAuthError("Password must be at least 6 characters. يجب أن تكون كلمة المرور من 6 خانات.");
      } else if (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        setAuthError("Incorrect credentials. معلومات الدخول غير صحيحة.");
      } else {
        setAuthError(err.message || "Authentication failed. فشلت عملية المصادقة.");
      }
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      localStorage.removeItem("custom_user_session");
      await logoutUser();
      setCurrentUser(null);
      setIsAdminOpen(false);
      setIsSettingsOpen(false);
    } catch (err) {
      console.error("Sign out failed:", err);
      localStorage.removeItem("custom_user_session");
      setCurrentUser(null);
      setIsAdminOpen(false);
      setIsSettingsOpen(false);
    }
  };

  const handleAuthSuccess = async (user?: any) => {
    let activeUser: User | null = user || auth.currentUser;
    if (!activeUser) {
      const savedSession = localStorage.getItem("custom_user_session");
      if (savedSession) {
        try {
          activeUser = JSON.parse(savedSession);
        } catch (e) {
          console.warn("Invalid saved custom user session:", e);
        }
      }
    }

    if (activeUser) {
      setCurrentUser(activeUser);
      setIsAuthLoading(true);
      const progress = await syncUserSessionAndProfile(activeUser);
      const isMasterAdmin = activeUser.email === "ahmedkangooni18@gmail.com";
      const hasAccess = isMasterAdmin || Boolean(progress?.hasLicense) || Boolean(progress?.isTrial && progress?.trialDaysLeft > 0);
      setUserHasLicense(hasAccess);
      if (progress?.trialDaysLeft !== undefined && progress?.trialDaysLeft !== null) {
        setTrialDaysLeft(isMasterAdmin ? 1000 : progress.trialDaysLeft);
      } else {
        setTrialDaysLeft(isMasterAdmin ? 1000 : (hasAccess ? 30 : 0));
      }
      setIsAuthLoading(false);
    }
    setIsAuthModalOpen(false);
  };

  // Record global session visits on app startup
  useEffect(() => {
    recordSessionVisit();
  }, []);

  // Listen to auth state changes and sync progress directly from Firestore
  useEffect(() => {
    const handleUserAuth = async (firebaseUser: User | null) => {
      let activeUser: User | null = firebaseUser;
      if (!activeUser) {
        const savedSession = localStorage.getItem("custom_user_session");
        if (savedSession) {
          try {
            activeUser = JSON.parse(savedSession);
          } catch (e) {
            console.warn("Invalid saved custom user session:", e);
          }
        }
      }

      setCurrentUser(activeUser);

      if (activeUser) {
        setIsAuthLoading(true);
        isProgressLoadedFromCloud.current = false;

        const progress = await syncUserSessionAndProfile(activeUser);

        const isMasterAdmin = activeUser.email === "ahmedkangooni18@gmail.com";
        const hasAccess = isMasterAdmin || Boolean(progress?.hasLicense) || Boolean(progress?.isTrial && progress?.trialDaysLeft > 0);

        setUserHasLicense(hasAccess);

        if (progress?.trialDaysLeft !== undefined && progress?.trialDaysLeft !== null) {
          setTrialDaysLeft(isMasterAdmin ? 1000 : progress.trialDaysLeft);
        } else {
          setTrialDaysLeft(isMasterAdmin ? 1000 : (hasAccess ? 30 : 0));
        }

        if (progress) {
          const loadedXP = typeof progress.userXP === 'number' ? progress.userXP : 0;
          const loadedSelectedLevel = progress.selectedLevelId || 'a1';
          const loadedCompletedIds = Array.isArray(progress.completedLessonIds) ? progress.completedLessonIds : [];
          const loadedActiveLesson = progress.activeLessonData ? sanitizeLessonData(progress.activeLessonData) : null;
          const loadedPhase = typeof progress.activeLessonPhase === 'number' ? progress.activeLessonPhase : 1;

          setUserXP(loadedXP);
          setSelectedLevelId(loadedSelectedLevel);
          setLessonData(loadedActiveLesson);
          setCurrentPhase(loadedPhase);

          localStorage.setItem("user_total_xp", String(loadedXP));
          localStorage.setItem("selected_level_id", loadedSelectedLevel);
          localStorage.setItem("completed_lesson_ids", JSON.stringify(loadedCompletedIds));
          if (loadedActiveLesson) {
            localStorage.setItem("active_lesson_data", JSON.stringify(loadedActiveLesson));
            localStorage.setItem("active_lesson_phase", String(loadedPhase));
          } else {
            localStorage.removeItem("active_lesson_data");
            localStorage.removeItem("active_lesson_phase");
          }
        }

        isProgressLoadedFromCloud.current = true;
        setIsAuthLoading(false);
      } else {
        // User is not signed in: require explicit login or registration before entering the site
        setCurrentUser(null);
        setIsAuthLoading(false);
      }
    };

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      handleUserAuth(firebaseUser);
    });

    // Check custom session immediately on mount
    const savedSession = localStorage.getItem("custom_user_session");
    if (savedSession && !auth.currentUser) {
      handleUserAuth(null);
    }

    return () => unsubscribe();
  }, []);

  // Save progress to Firestore when local states change
  useEffect(() => {
    if (currentUser && !isAuthLoading && isProgressLoadedFromCloud.current && !isNewUserPreview) {
      let completedIds: string[] = [];
      try {
        const saved = localStorage.getItem("completed_lesson_ids");
        completedIds = saved ? JSON.parse(saved) : [];
      } catch {}

      const periodXP = getUserPeriodXP(userXP);

      saveUserProgressToFirestore(currentUser.uid, {
        userXP,
        userLevel: level,
        selectedLevelId: selectedLevelId || 'a1',
        completedLessonIds: completedIds,
        activeLessonData: lessonData,
        activeLessonPhase: currentPhase,
        email: currentUser.email,
        dailyXP: periodXP.dailyXP,
        weeklyXP: periodXP.weeklyXP,
        monthlyXP: periodXP.monthlyXP
      });
    }
  }, [userXP, level, selectedLevelId, lessonData, currentPhase, currentUser, isAuthLoading, isNewUserPreview]);

  useEffect(() => {
    if (level > lastSeenLevel) {
      setLevelUpMilestone(level);
      setShowLevelUpModal(true);
      setLastSeenLevel(level);
    } else if (level < lastSeenLevel) {
      setLastSeenLevel(level);
    }
  }, [level, lastSeenLevel]);

  // Function to award XP
  const handleAwardXP = (amount: number, reasonAr: string, reasonEn: string) => {
    setUserXP((prev) => {
      const nextXP = prev + amount;
      localStorage.setItem("user_total_xp", String(nextXP));
      recordXPGain(amount, nextXP);
      return nextXP;
    });

    setXpNotification({ amount, reasonAr, reasonEn });
    setTimeout(() => {
      setXpNotification(null);
    }, 3500);
  };

  // Persist current active lesson and phase progress
  useEffect(() => {
    if (lessonData) {
      localStorage.setItem("active_lesson_data", JSON.stringify(lessonData));
      localStorage.setItem("active_lesson_phase", String(currentPhase));
    } else {
      localStorage.removeItem("active_lesson_data");
      localStorage.removeItem("active_lesson_phase");
    }
  }, [lessonData, currentPhase]);

  const handleGoHome = () => {
    setLessonData(null);
    setCurrentPhase(1);
    setError(null);
    setIsSettingsOpen(false);
    setIsAdminOpen(false);
    setActiveNav("home");
  };

  const handleResetLesson = () => {
    setLessonData(null);
    setCurrentPhase(1);
    setError(null);
    setDashboardKey((prev) => prev + 1);
  };

  // Complete the entire lesson and save it to completed list
  const handleCompleteLesson = (lesson: LessonData) => {
    const lessonWithMeta = lesson as any;
    const identifier = lessonWithMeta.id || `${lessonWithMeta.level || 'a1'}_${lesson.title}`;
    try {
      const saved = localStorage.getItem("completed_lesson_ids");
      const completedIds: string[] = saved ? JSON.parse(saved) : [];
      if (!completedIds.includes(identifier)) {
        completedIds.push(identifier);
        localStorage.setItem("completed_lesson_ids", JSON.stringify(completedIds));
      }

      // Auto-mark task 3 (Main sequential lesson completion) as checked in daily_tasks_state
      const todayDateStr = new Date().toISOString().split('T')[0];
      const savedTasks = localStorage.getItem("daily_tasks_state");
      const currentTasks = savedTasks ? JSON.parse(savedTasks) : { date: todayDateStr, task1: false, task2: false, task3: false };
      currentTasks.date = todayDateStr;
      currentTasks.task3 = true;
      localStorage.setItem("daily_tasks_state", JSON.stringify(currentTasks));
    } catch (e) {
      console.error("Error saving completed lesson:", e);
    }

    localStorage.removeItem("active_lesson_data");
    localStorage.removeItem("active_lesson_phase");

    handleAwardXP(
      500,
      "إكمال الدرس الأساسي بجميع مراحله بنجاح! +500 XP",
      "Successfully completing the main core lesson! +500 XP"
    );

    handleTriggerCompletionAd(lesson.title);

    setLessonData(null);
    setCurrentPhase(1);
    setError(null);
  };

  const handlePhaseComplete = () => {
    if (currentPhase < 5) {
      handleAwardXP(
        200,
        `إكمال تمرين المرحلة ${currentPhase} بنجاح! +200 XP`,
        `Successfully completing exercise phase ${currentPhase}! +200 XP`
      );
      setCurrentPhase((prev) => prev + 1);
    }
  };

  // Render Admin Panel
  if (isAdminOpen) {
    return (
      <AdminPanel
        onClose={() => setIsAdminOpen(false)}
        onAwardXP={handleAwardXP}
      />
    );
  }

  // Render Auth Loading state
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#f8faf8] flex flex-col items-center justify-center font-sans p-4">
        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-xl flex flex-col items-center gap-4 text-center max-w-sm w-full animate-fade-in">
          <Loader2 className="w-10 h-10 text-emerald-700 animate-spin" />
          <h2 className="font-extrabold text-gray-900 text-lg">Loading AMK English...</h2>
          <p className="text-xs text-gray-500 font-semibold">أكاديمية AMK للانغماس اللغوي</p>
        </div>
      </div>
    );
  }

  // Render Mandatory Login Gate if user is not logged in
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#f8faf8] flex flex-col font-sans text-gray-900 dir-rtl">
        <div className="flex-1 flex items-center justify-center p-4">
          <AuthModal
            isOpen={true}
            isMandatory={true}
            onClose={() => {}}
            onSuccess={handleAuthSuccess}
          />
        </div>
      </div>
    );
  }

  // Render Activation Gate if registered user has no active approval or trial time left
  if (currentUser && !userHasLicense && currentUser.email !== "ahmedkangooni18@gmail.com" && !isNewUserPreview) {
    return (
      <div className="min-h-screen bg-[#f8faf8] flex flex-col font-sans text-gray-900 dir-rtl">
        <ActivationGate
          currentUser={currentUser}
          onActivated={() => setUserHasLicense(true)}
          onSignOut={handleSignOut}
        />
      </div>
    );
  }

  // Render Main App Layout with Persistent Left Sidebar & Header Bar
  return (
    <div id="app-root" className="min-h-screen bg-[#f8faf8] flex flex-col font-sans text-gray-900 antialiased">
      {/* HEADER BAR */}
      <HeaderBar
        currentUser={currentUser}
        userXP={userXP}
        userLevel={level}
        userStreak={userStreak}
        selectedLevelId={selectedLevelId}
        trialDaysLeft={trialDaysLeft}
        userHasLicense={userHasLicense}
        onOpenReferral={() => setIsReferralModalOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onSelectLevel={(lvlId) => {
          setSelectedLevelId(lvlId);
          localStorage.setItem("selected_level_id", lvlId);
          setActiveNav("learn");
        }}
        onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onSignOut={handleSignOut}
        isNewUserPreview={isNewUserPreview}
        onToggleNewUserPreview={handleToggleNewUserPreview}
      />

      {/* EXPIRATION REMINDER BANNER (3, 2, 1 DAYS LEFT) */}
      <SubscriptionReminderBanner
        trialDaysLeft={trialDaysLeft}
        userHasLicense={userHasLicense}
        currentUserEmail={currentUser?.email}
      />

      {/* BODY WITH LEFT SIDEBAR + MAIN CONTENT AREA */}
      <div className="flex-1 flex w-full max-w-[1600px] mx-auto">
        {/* SIDEBAR */}
        <Sidebar
          activeNav={activeNav}
          onNavigate={(item) => {
            setActiveNav(item);
            setLessonData(null);
            setCurrentPhase(1);
            if (item === "learn" || item === "listening") {
              setSelectedLevelId(null);
              localStorage.removeItem("selected_level_id");
            }
            setDashboardKey((prev) => prev + 1);
          }}
          isOpenMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          userHasLicense={userHasLicense}
          trialDaysLeft={trialDaysLeft}
          currentUserEmail={currentUser?.email}
          onOpenReferral={() => setIsReferralModalOpen(true)}
        />

        {/* MAIN CONTENT VIEW CONTAINER */}
        <main className="flex-1 px-3 sm:px-6 lg:px-8 py-6 min-w-0 overflow-x-hidden">
          {/* If an active lesson is loaded, show the 5 Interconnected Lesson Phases */}
          {lessonData ? (
            <div className="space-y-6 max-w-5xl mx-auto animate-fade-in text-left">
              <div className="bg-white border border-gray-200/80 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                      ACTIVE LESSON
                    </span>
                    <span className="text-xs font-bold text-gray-500">Phase {currentPhase} of 5</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-gray-900 mt-1">{lessonData.title}</h2>
                  <p className="text-xs text-emerald-800 font-bold dir-rtl mt-0.5">{lessonData.arabicTitle}</p>
                </div>

                <button
                  onClick={handleResetLesson}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs rounded-xl transition-all cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Exit Lesson • العودة للدروس</span>
                </button>
              </div>

              {/* Progress Steps Header */}
              <div className="bg-white border border-gray-200/80 rounded-2xl p-2 flex overflow-x-auto whitespace-nowrap gap-1.5 scrollbar-none shadow-2xs">
                {[
                  { phase: 1, title: "Vocabulary", ar: "الكلمات" },
                  { phase: 2, title: "Story Reading", ar: "القراءة" },
                  { phase: 3, title: "Listening", ar: "الاستماع" },
                  { phase: 4, title: "Oral Practice", ar: "المحادثة" },
                  { phase: 5, title: "Writing", ar: "الكتابة" },
                ].map((step) => {
                  const isActive = currentPhase === step.phase;
                  const isDone = currentPhase > step.phase;
                  return (
                    <button
                      key={step.phase}
                      onClick={() => setCurrentPhase(step.phase)}
                      className={`flex-1 min-w-[110px] py-2.5 px-3 rounded-xl text-left transition-all ${
                        isActive
                          ? "bg-emerald-700 text-white font-extrabold shadow-2xs"
                          : isDone
                          ? "bg-emerald-50 text-emerald-800 font-bold border border-emerald-200/60"
                          : "bg-gray-50 text-gray-500 hover:bg-gray-100 font-medium"
                      }`}
                    >
                      <div className="text-[9px] uppercase font-black opacity-80 leading-none">Phase {step.phase}</div>
                      <div className="text-xs mt-0.5 font-bold truncate">{step.title}</div>
                    </button>
                  );
                })}
              </div>

              {/* Phase Component Viewport */}
              <div className="mt-4">
                {currentPhase === 1 && (
                  <VocabularyPhase
                    vocabulary={lessonData.vocabulary}
                    onCompletePhase={handlePhaseComplete}
                  />
                )}
                {currentPhase === 2 && (
                  <StoryPhase
                    story={lessonData.story}
                    vocabulary={lessonData.vocabulary}
                    onCompletePhase={handlePhaseComplete}
                  />
                )}
                {currentPhase === 3 && (
                  <ListeningPhase
                    story={lessonData.story}
                    vocabulary={lessonData.vocabulary}
                    onCompletePhase={handlePhaseComplete}
                  />
                )}
                {currentPhase === 4 && (
                  <ConversationPhase
                    lesson={lessonData}
                    onCompletePhase={handlePhaseComplete}
                  />
                )}
                {currentPhase === 5 && (
                  <WritingPhase
                    lesson={lessonData}
                    onResetLesson={() => handleCompleteLesson(lessonData)}
                  />
                )}
              </div>
            </div>
          ) : (
            /* Otherwise Render the selected Navigation Route */
            <>
              {activeNav === "home" && (() => {
                let completedCount = 0;
                try {
                  const saved = localStorage.getItem("completed_lesson_ids");
                  const arr = saved ? JSON.parse(saved) : [];
                  if (Array.isArray(arr)) completedCount = arr.length;
                } catch {}
                return (
                  <HomeDashboard
                    currentUser={currentUser}
                    userXP={userXP}
                    userLevel={level}
                    userStreak={userStreak}
                    xpInCurrentLevel={xpInCurrentLevel}
                    xpNeededForNextLevel={xpNeededForNextLevel}
                    selectedLevelId={selectedLevelId}
                    completedLessonCount={completedCount}
                    isNewUserPreview={isNewUserPreview}
                    onToggleNewUserPreview={handleToggleNewUserPreview}
                    userHasLicense={userHasLicense}
                    trialDaysLeft={trialDaysLeft}
                    onSelectLevel={(lvlId) => {
                      setSelectedLevelId(lvlId);
                      localStorage.setItem("selected_level_id", lvlId);
                    }}
                    onNavigate={(item) => {
                      setActiveNav(item);
                      if (item === "learn" || item === "listening") {
                        setSelectedLevelId(null);
                        localStorage.removeItem("selected_level_id");
                      }
                      setDashboardKey((prev) => prev + 1);
                    }}
                    onStartContinueLearning={() => {
                      setActiveNav("learn");
                      setSelectedLevelId(null);
                      localStorage.removeItem("selected_level_id");
                      setDashboardKey((prev) => prev + 1);
                    }}
                  />
                );
              })()}

              {activeNav === "learn" && (
                <Dashboard
                  key={dashboardKey}
                  onStartLesson={handleStartLesson}
                  onAwardXP={handleAwardXP}
                  userXP={userXP}
                  selectedLevelId={selectedLevelId}
                  onSelectLevel={(lvlId) => {
                    setSelectedLevelId(lvlId);
                    if (lvlId) {
                      localStorage.setItem("selected_level_id", lvlId);
                    } else {
                      localStorage.removeItem("selected_level_id");
                    }
                  }}
                />
              )}

              {activeNav === "games" && (
                <GamesPage
                  key={`games_${dashboardKey}`}
                  userXP={userXP}
                  currentLevelId={selectedLevelId}
                  onAwardXP={(amount, reasonAr, reasonEn) => {
                    handleAwardXP(amount, reasonAr, reasonEn);
                    handleTriggerCompletionAd(reasonAr);
                  }}
                />
              )}

              {activeNav === "review" && (
                <ReviewPage
                  key={`review_${dashboardKey}`}
                  onAwardXP={handleAwardXP}
                />
              )}

              {activeNav === "vocabulary" && (
                <Dashboard
                  key={`vocab_${dashboardKey}`}
                  onStartLesson={handleStartLesson}
                  onAwardXP={handleAwardXP}
                  userXP={userXP}
                  selectedLevelId={selectedLevelId}
                  onSelectLevel={(lvlId) => {
                    setSelectedLevelId(lvlId);
                    if (lvlId) localStorage.setItem("selected_level_id", lvlId);
                    else localStorage.removeItem("selected_level_id");
                  }}
                  initialDiverseActive={true}
                  initialDiverseTab="reading"
                />
              )}

              {activeNav === "grammar" && (
                <GrammarSectionView
                  userXP={userXP}
                  userLevel={level}
                  onAwardXP={(amount, reasonAr, reasonEn) => {
                    handleAwardXP(amount, reasonAr, reasonEn);
                    handleTriggerCompletionAd(reasonAr);
                  }}
                  onStartLesson={handleStartLesson}
                />
              )}

              {activeNav === "listening" && (
                <Dashboard
                  key={`listening_${dashboardKey}`}
                  onStartLesson={handleStartLesson}
                  onAwardXP={handleAwardXP}
                  userXP={userXP}
                  selectedLevelId={selectedLevelId}
                  onSelectLevel={(lvlId) => {
                    setSelectedLevelId(lvlId);
                    if (lvlId) localStorage.setItem("selected_level_id", lvlId);
                    else localStorage.removeItem("selected_level_id");
                  }}
                  initialDiverseActive={true}
                  initialDiverseTab="listening"
                />
              )}

              {activeNav === "reading" && (
                <ReadingSectionView
                  userXP={userXP}
                  userLevel={level}
                  onAwardXP={(amount, reasonAr, reasonEn) => {
                    handleAwardXP(amount, reasonAr, reasonEn);
                    handleTriggerCompletionAd(reasonAr);
                  }}
                />
              )}

              {activeNav === "speaking" && (
                <Dashboard
                  key={`speaking_${dashboardKey}`}
                  onStartLesson={handleStartLesson}
                  onAwardXP={handleAwardXP}
                  userXP={userXP}
                  selectedLevelId={selectedLevelId}
                  onSelectLevel={(lvlId) => {
                    setSelectedLevelId(lvlId);
                    if (lvlId) localStorage.setItem("selected_level_id", lvlId);
                    else localStorage.removeItem("selected_level_id");
                  }}
                  initialDiverseActive={true}
                  initialDiverseTab="travel"
                />
              )}

              {activeNav === "pronunciation" && (
                <Dashboard
                  key={`pronunciation_${dashboardKey}`}
                  onStartLesson={handleStartLesson}
                  onAwardXP={handleAwardXP}
                  userXP={userXP}
                  selectedLevelId={selectedLevelId}
                  onSelectLevel={(lvlId) => {
                    setSelectedLevelId(lvlId);
                    if (lvlId) localStorage.setItem("selected_level_id", lvlId);
                    else localStorage.removeItem("selected_level_id");
                  }}
                  initialDiverseActive={true}
                  initialDiverseTab="listening"
                />
              )}

              {activeNav === "practice" && (
                <PracticeSectionView
                  userXP={userXP}
                  userLevel={level}
                  onAwardXP={handleAwardXP}
                  onStartLesson={handleStartLesson}
                />
              )}

              {activeNav === "tests" && (
                <Dashboard
                  key={`tests_${dashboardKey}`}
                  onStartLesson={handleStartLesson}
                  onAwardXP={handleAwardXP}
                  userXP={userXP}
                  selectedLevelId={selectedLevelId}
                  onSelectLevel={(lvlId) => {
                    setSelectedLevelId(lvlId);
                    if (lvlId) localStorage.setItem("selected_level_id", lvlId);
                    else localStorage.removeItem("selected_level_id");
                  }}
                  initialDiverseActive={true}
                  initialDiverseTab="overview"
                />
              )}

              {activeNav === "progress" && (
                <Dashboard
                  key={`progress_${dashboardKey}`}
                  onStartLesson={handleStartLesson}
                  onAwardXP={handleAwardXP}
                  userXP={userXP}
                  selectedLevelId={selectedLevelId}
                  onSelectLevel={(lvlId) => {
                    setSelectedLevelId(lvlId);
                    if (lvlId) localStorage.setItem("selected_level_id", lvlId);
                    else localStorage.removeItem("selected_level_id");
                  }}
                  initialDiverseActive={true}
                  initialDiverseTab="overview"
                />
              )}

              {activeNav === "leaderboard" && <LeaderboardSectionView userXP={userXP} userLevel={level} currentUser={currentUser} />}

              {activeNav === "achievements" && <AchievementsSectionView userXP={userXP} userLevel={level} />}

              {activeNav === "support" && <SupportPage currentUser={currentUser} userLevel={level} />}

              {activeNav === "settings" && (
                <SettingsView
                  currentUser={currentUser}
                  userXP={userXP}
                  userLevel={level}
                  onSignOut={handleSignOut}
                  isNewUserPreview={isNewUserPreview}
                  onToggleNewUserPreview={handleToggleNewUserPreview}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* GLOBAL FOOTER PURCHASE BANNER */}
      <FooterPurchaseBanner />

      {/* SETTINGS MODAL */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-6 animate-fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-2xl max-w-3xl w-full p-4 sm:p-6 my-auto relative max-h-[92vh] overflow-y-auto scrollbar-thin">
            <SettingsView
              currentUser={currentUser}
              userXP={userXP}
              userLevel={level}
              onSignOut={handleSignOut}
              onClose={() => setIsSettingsOpen(false)}
              isNewUserPreview={isNewUserPreview}
              onToggleNewUserPreview={handleToggleNewUserPreview}
            />
          </div>
        </div>
      )}

      {/* FLOATING XP TOAST */}
      {xpNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-emerald-700 to-teal-800 text-white rounded-2xl p-4 shadow-xl border border-emerald-500 max-w-sm flex items-center gap-3 animate-slide-in-right">
          <div className="text-2xl">⭐</div>
          <div className="text-left">
            <p className="font-black text-sm">+{xpNotification.amount} XP Unlocked!</p>
            <p className="text-xs font-bold text-emerald-100">{xpNotification.reasonEn}</p>
          </div>
        </div>
      )}

      {/* MANDATORY FIRST VISIT REVIEW MODAL */}
      <FirstVisitReviewModal currentUser={currentUser} />

      {/* REFERRAL REWARDS MODAL */}
      <ReferralModal
        isOpen={isReferralModalOpen}
        onClose={() => setIsReferralModalOpen(false)}
        currentUser={currentUser}
      />

      {/* LESSON COMPLETION GAME LICENSE AD MODAL */}
      <LessonCompletionAdModal
        isOpen={isLessonCompletionAdOpen}
        onClose={() => setIsLessonCompletionAdOpen(false)}
        lessonTitle={completedLessonTitle}
      />

      {/* AUTHENTICATION & REGISTRATION MODAL */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
