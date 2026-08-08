/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  BookOpen,
  Headphones,
  Mic,
  BookMarked,
  Clock,
  Flame,
  Award,
  Trophy,
  Quote,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Volume2,
  FileText,
  Gamepad2,
  RotateCcw,
  Compass,
  Smartphone,
  Download,
  Info,
  X,
  ShoppingBag,
  ExternalLink,
  ShieldCheck,
  Crown,
  Zap
} from "lucide-react";
import { NavItem } from "./Sidebar";
import { User } from "firebase/auth";
import { fetchLeaderboardEntries, getInitials, LeaderboardEntry } from "../firebase";
import InstallAppGuideModal from "./InstallAppGuideModal";
import TutorialVideoCard from "./TutorialVideoCard";
import InstallAppGuideWidget from "./InstallAppGuideWidget";
import { generateUserReferralCode, getReferralLink } from "../utils/referral";
import { subscribeSiteLogo, getSiteLogoUrl, DEFAULT_SITE_LOGO } from "../utils/logo";

interface HomeDashboardProps {
  currentUser: User | null;
  userXP: number;
  userLevel: number;
  userStreak?: number;
  xpInCurrentLevel: number;
  xpNeededForNextLevel: number;
  selectedLevelId: 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | null;
  onSelectLevel: (lvl: 'a1' | 'a2' | 'b1' | 'b2' | 'c1') => void;
  onNavigate: (item: NavItem) => void;
  onStartContinueLearning: () => void;
  completedLessonCount?: number;
  isNewUserPreview?: boolean;
  onToggleNewUserPreview?: () => void;
  userHasLicense?: boolean;
  trialDaysLeft?: number | null;
}

export default function HomeDashboard({
  currentUser,
  userXP,
  userLevel,
  userStreak = 0,
  xpInCurrentLevel,
  xpNeededForNextLevel,
  selectedLevelId,
  onSelectLevel,
  onNavigate,
  onStartContinueLearning,
  completedLessonCount = 0,
  isNewUserPreview = false,
  onToggleNewUserPreview,
  userHasLicense = false,
  trialDaysLeft = 7,
}: HomeDashboardProps) {
  const currentFullName = isNewUserPreview
    ? "المستخدم الجديد"
    : (currentUser?.displayName || (currentUser?.email ? currentUser.email.split('@')[0] : "Learner"));
  const userName = currentFullName.split(" ")[0];

  const [copiedRefLink, setCopiedRefLink] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [siteLogoUrl, setSiteLogoUrl] = useState<string>(getSiteLogoUrl());

  useEffect(() => {
    const unsubscribe = subscribeSiteLogo((url) => setSiteLogoUrl(url));
    return () => unsubscribe();
  }, []);

  const handleCopyShareLink = () => {
    const code = generateUserReferralCode(currentUser?.uid || "GUEST");
    const link = getReferralLink(code);
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(link);
    }
    setCopiedRefLink(true);
    setTimeout(() => setCopiedRefLink(false), 3000);
  };

  useEffect(() => {
    let isMounted = true;
    fetchLeaderboardEntries(currentUser, userXP).then((entries) => {
      if (isMounted) setLeaderboard(entries);
    });
    return () => { isMounted = false; };
  }, [currentUser, userXP]);

  const fallbackLeaderboard: LeaderboardEntry[] = [
    { uid: currentUser?.uid || "me", name: currentFullName, xp: userXP, initials: getInitials(currentFullName), isCurrentUser: true, rank: 1 },
  ];

  const displayLeaderboard = leaderboard.length > 0 ? leaderboard : fallbackLeaderboard;

  // PWA Guide Modal State for New Users
  const [isPwaGuideOpen, setIsPwaGuideOpen] = useState(false);
  const [isPwaBannerDismissed, setIsPwaBannerDismissed] = useState(() => {
    return localStorage.getItem("pwa_onboarding_banner_dismissed") === "true";
  });

  const handleDismissPwaBanner = () => {
    setIsPwaBannerDismissed(true);
    localStorage.setItem("pwa_onboarding_banner_dismissed", "true");
  };

  // Daily Tasks Roadmap State
  const todayDateStr = new Date().toISOString().split('T')[0];
  const [dailyTasksState, setDailyTasksState] = useState<{ date: string; task1: boolean; task2: boolean; task3: boolean }>(() => {
    try {
      const saved = localStorage.getItem("daily_tasks_state");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.date === todayDateStr) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to load daily_tasks_state:", e);
    }
    return { date: todayDateStr, task1: false, task2: false, task3: false };
  });

  const toggleDailyTask = (taskNum: 1 | 2 | 3) => {
    const updated = {
      ...dailyTasksState,
      date: todayDateStr,
      [`task${taskNum}`]: !dailyTasksState[`task${taskNum}` as 'task1' | 'task2' | 'task3']
    };
    setDailyTasksState(updated);
    try {
      localStorage.setItem("daily_tasks_state", JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save daily_tasks_state:", err);
    }
  };

  const dailyDoneCount = (dailyTasksState.task1 ? 1 : 0) + (dailyTasksState.task2 ? 1 : 0) + (dailyTasksState.task3 ? 1 : 0);

  // Helper to calculate completed items for a level from localStorage
  const getCompletedCountForLevel = (levelId: string) => {
    try {
      const savedLessons = localStorage.getItem("completed_lesson_ids");
      const savedStories = localStorage.getItem("completed_story_ids");
      const lessonArr: string[] = savedLessons ? JSON.parse(savedLessons) : [];
      const storyArr: string[] = savedStories ? JSON.parse(savedStories) : [];
      const allCompleted = new Set([...lessonArr, ...storyArr]);

      let count = 0;
      allCompleted.forEach((id) => {
        if (id.toLowerCase().includes(levelId.toLowerCase())) {
          count++;
        }
      });

      if (levelId === "a1" && completedLessonCount > 0) {
        return Math.max(count, completedLessonCount);
      }
      return count;
    } catch {
      return levelId === "a1" ? completedLessonCount : 0;
    }
  };

  const PATHWAY_LEVELS = [
    {
      id: "a1" as const,
      name: "A1",
      subtitle: "Beginner",
      completed: Math.min(88, getCompletedCountForLevel("a1")),
      total: 88,
      badgeColor: "bg-emerald-600 text-white",
      borderColor: "border-emerald-500",
      progressBg: "bg-emerald-600",
      boxBg: "bg-emerald-50/20",
    },
    {
      id: "a2" as const,
      name: "A2",
      subtitle: "Elementary",
      completed: Math.min(82, getCompletedCountForLevel("a2")),
      total: 82,
      badgeColor: "bg-blue-500 text-white",
      borderColor: "border-blue-500",
      progressBg: "bg-blue-500",
      boxBg: "bg-blue-50/20",
    },
    {
      id: "b1" as const,
      name: "B1",
      subtitle: "Intermediate",
      completed: Math.min(81, getCompletedCountForLevel("b1")),
      total: 81,
      badgeColor: "bg-amber-500 text-white",
      borderColor: "border-amber-500",
      progressBg: "bg-amber-500",
      boxBg: "bg-amber-50/20",
    },
    {
      id: "b2" as const,
      name: "B2",
      subtitle: "Upper Int.",
      completed: Math.min(73, getCompletedCountForLevel("b2")),
      total: 73,
      badgeColor: "bg-rose-500 text-white",
      borderColor: "border-rose-500",
      progressBg: "bg-rose-500",
      boxBg: "bg-rose-50/20",
    },
    {
      id: "c1" as const,
      name: "C1",
      subtitle: "Advanced",
      completed: Math.min(131, getCompletedCountForLevel("c1")),
      total: 131,
      badgeColor: "bg-purple-600 text-white",
      borderColor: "border-purple-600",
      progressBg: "bg-purple-600",
      boxBg: "bg-purple-50/20",
    },
  ];

  const levelPercent = xpNeededForNextLevel > 0
    ? Math.min(100, Math.max(0, Math.round((xpInCurrentLevel / xpNeededForNextLevel) * 100)))
    : 0;

  const circumference = 251.2;
  const strokeDashoffset = circumference * (1 - levelPercent / 100);

  return (
    <div className="space-y-3.5 sm:space-y-4 pb-12 animate-fade-in text-left select-none">
      {/* GRID LAYOUT: Left Main Content (8 cols) + Right Stats Column (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 sm:gap-4 items-start">
        {/* ========================================== */}
        {/* LEFT MAIN AREA (Columns 1-8 on XL) */}
        {/* ========================================== */}
        <div className="xl:col-span-8 space-y-3.5 sm:space-y-4">
          
          {/* SUBSCRIPTION DAYS REMAINING & VIP PRO PROMOTIONAL CARD */}
          <div id="user-subscription-days-card" className="bg-gradient-to-br from-slate-950 via-amber-950/80 to-emerald-950 border-2 border-amber-400/80 rounded-2xl p-4 sm:p-5 shadow-xl text-white dir-rtl animate-fade-in relative overflow-hidden group">
            {/* Ambient Background Glows */}
            <div className="absolute -top-12 -left-12 w-48 h-48 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-4">
              {/* Offer Details & Badge */}
              <div className="space-y-2 text-right w-full lg:w-auto">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 text-amber-950 font-black text-[11px] px-3 py-1 rounded-full shadow-md uppercase tracking-wider">
                    <Crown className="w-3.5 h-3.5 text-amber-950 fill-amber-950" />
                    <span>النسخة الكاملة VIP PRO</span>
                  </span>
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-300 fill-amber-300" />
                    <span>عرض خاص بسعر ممتاز ورائع</span>
                  </span>
                  <span className="bg-white/10 text-amber-200 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border border-white/10">
                    {userHasLicense || currentUser?.email === "ahmedkangooni18@gmail.com"
                      ? "حسابك مفعّل (1000 يوم) 👑"
                      : `حسابك الحالي: تجريبي (${trialDaysLeft ?? 7} أيام متبقية)`}
                  </span>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2 mt-1">
                    <span>اشترك الآن في ترقية VIP PRO (1000 يوم وصول كامل)</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-100/90 font-medium leading-relaxed mt-1">
                    افتح جميع الكورسات، القواعد، الاختبارات والتحديثات المستمرة بسعر مناسب جدًا وبدون اشتراكات شهرية!
                  </p>
                </div>

                {/* Benefits List */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px] font-bold text-emerald-200">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>وصول شامل لـ 1000 يوم</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>فتح جميع المستويات والدروس</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>تفعيل فوري ودعم مباشر</span>
                  </div>
                </div>
              </div>

              {/* Purchase CTA Button */}
              <div className="shrink-0 w-full lg:w-auto flex flex-col items-center gap-1.5">
                <a
                  href="https://kangooni.gumroad.com/l/hourlmm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-amber-950 font-black text-sm rounded-2xl shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer flex items-center justify-center gap-2.5 border-2 border-amber-200 group/btn"
                >
                  <ShoppingBag className="w-5 h-5 text-amber-950 group-hover/btn:scale-110 transition-transform" />
                  <span className="tracking-tight">شراء ترقية VIP PRO الآن 🚀</span>
                  <ExternalLink className="w-4 h-4 text-amber-950" />
                </a>
                <span className="text-[10px] font-extrabold text-amber-200/80">
                  انقر هنا للشراء عبر Gumroad بسعر مناسب
                </span>
              </div>
            </div>
          </div>
          


          {/* 1. HERO BANNER CARD */}
          <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 rounded-2xl sm:rounded-3xl p-3.5 sm:p-8 shadow-md text-white relative overflow-hidden flex flex-row items-center justify-between gap-2.5 sm:gap-6">
            {/* Background decorative circles */}
            <div className="absolute -right-12 -bottom-12 w-32 sm:w-64 h-32 sm:h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute left-1/3 -top-12 w-24 sm:w-48 h-24 sm:h-48 bg-emerald-400/10 rounded-full blur-xl pointer-events-none" />

            <div className="space-y-1.5 sm:space-y-3 z-10 flex-1 max-w-sm text-left">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-emerald-900/60 backdrop-blur-md border border-emerald-500/30 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-[11px] font-bold text-emerald-200">
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300 animate-pulse" />
                <span>Welcome back!</span>
              </div>
              <h2 className="font-extrabold text-base sm:text-3xl tracking-tight leading-tight text-white">
                Keep going,{" "}
                <span className="text-emerald-200">{userName}!</span>
              </h2>
              <p className="text-[11px] sm:text-sm text-emerald-100/90 font-medium leading-tight sm:leading-relaxed">
                Learn a little every day and be amazed at your progress.
              </p>
              <div className="pt-1 sm:pt-2 flex items-center gap-3">
                <button
                  onClick={onStartContinueLearning}
                  className="inline-flex items-center gap-1.5 sm:gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] sm:text-xs font-black px-3.5 sm:px-6 py-1.5 sm:py-3 rounded-xl sm:rounded-2xl shadow-md sm:shadow-lg transition-all active:scale-95 hover:shadow-amber-400/20 cursor-pointer"
                >
                  <span>Continue Learning</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                </button>
              </div>
            </div>

            {/* Illustration Graphic Vector */}
            <div className="relative shrink-0 w-24 sm:w-56 h-20 sm:h-36 flex items-center justify-center z-10 drop-shadow-md">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 240 150" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Curved dotted line */}
                <path d="M 120 70 Q 170 30 205 35" stroke="#a7f3d0" strokeWidth="2" strokeDasharray="4 4" fill="none" opacity="0.6" />
                
                {/* Globe/Tennis ball top right */}
                <circle cx="205" cy="35" r="16" fill="#047857" stroke="#6ee7b7" strokeWidth="1.5" />
                <path d="M 194 30 C 200 38, 200 42, 205 50" stroke="#a7f3d0" strokeWidth="1.5" fill="none" />
                <path d="M 216 25 C 208 30, 205 38, 208 48" stroke="#a7f3d0" strokeWidth="1.5" fill="none" />

                {/* Sprout Plant on Left */}
                <path d="M 15 80 L 15 110" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
                <path d="M 15 95 C 0 85, -5 65, 0 50 C 5 70, 10 85, 15 95 Z" fill="#10b981" />
                <path d="M 15 95 C 30 85, 35 65, 30 50 C 25 70, 20 85, 15 95 Z" fill="#34d399" />

                {/* Screen / Laptop in center */}
                <rect x="75" y="48" width="80" height="52" rx="6" fill="#022c22" />
                <rect x="80" y="53" width="70" height="42" rx="4" fill="#064e3b" />
                {/* Laptop base */}
                <path d="M 65 100 L 165 100 L 160 108 L 70 108 Z" fill="#022c22" />

                {/* Person with Headset on right side of screen */}
                <path d="M 125 110 C 125 90, 175 90, 175 110 Z" fill="#10b981" />
                <circle cx="150" cy="80" r="12" fill="#fca5a5" />
                <path d="M 138 78 C 138 68, 162 68, 162 78 Z" fill="#022c22" />
                <path d="M 137 80 A 13 13 0 0 1 163 80" stroke="#022c22" strokeWidth="3" fill="none" />
                <rect x="135" y="76" width="4" height="8" rx="2" fill="#fbbf24" />
                <rect x="161" y="76" width="4" height="8" rx="2" fill="#fbbf24" />
                <path d="M 137 82 L 130 86" stroke="#022c22" strokeWidth="2" strokeLinecap="round" />
                <circle cx="129" cy="87" r="2.5" fill="#fbbf24" />

                {/* Floating Document on right */}
                <rect x="180" y="85" width="36" height="28" rx="4" fill="#ecfdf5" stroke="#a7f3d0" strokeWidth="1.5" />
                <line x1="186" y1="94" x2="208" y2="94" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
                <line x1="186" y1="100" x2="200" y2="100" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          {/* REFERRAL REWARD PROMO CARD (مكافأة الإحالة - أعلى قسم المهام) */}
          <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-900 text-white rounded-3xl p-5 shadow-xs space-y-2 text-right dir-rtl w-full border border-amber-400/30 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-xl shrink-0">
                🎁
              </div>
              <div>
                <h3 className="font-black text-xs sm:text-sm text-white flex items-center gap-2 flex-wrap">
                  <span>ادعُ أصدقاءك واحصل على +14 يوماً زيادة + 1,000 XP!</span>
                  <span className="text-[9px] bg-amber-400/20 text-amber-200 px-2 py-0.5 rounded-full border border-amber-300/30 font-bold">
                    مكافأة الإحالة 🚀
                  </span>
                </h3>
                <p className="text-[11px] text-emerald-100/90 font-medium mt-0.5">
                  احصل على 14 يوماً مجانية تُضاف لأيامك المتبقية + 1,000 XP في السستم عن كل صديق جديد ينضم عبر رابطك.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className={`px-4 py-2.5 font-black text-xs rounded-xl transition-all shadow-2xs flex items-center gap-2 cursor-pointer shrink-0 ${
                copiedRefLink
                  ? "bg-emerald-500 text-white border border-emerald-300"
                  : "bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-emerald-950"
              }`}
            >
              {copiedRefLink ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>تم نسخ الرابط بنجاح! ✓</span>
                </>
              ) : (
                <>
                  <span>نسخ رابط المشاركة الخاص بي</span>
                  <ChevronRight className="w-4 h-4 text-emerald-950 rotate-180" />
                </>
              )}
            </button>
          </div>

          {/* 2. DAILY AUTOMATIC TASKS CARD (المهام اليومية التلقائية) - فوق قسم Your Pathway */}
          <div 
            id="daily-lesson-roadmap-card" 
            className="bg-white border border-gray-200/80 rounded-2xl p-3 sm:p-4 shadow-xs space-y-2.5 text-right dir-rtl w-full"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
              <div className="flex items-center gap-1.5">
                <span className="text-base select-none">📋</span>
                <div>
                  <h3 className="font-black text-xs sm:text-sm text-emerald-950 leading-tight">
                    المهام اليومية التلقائية
                  </h3>
                  <span className="text-[9px] text-emerald-700 font-bold block leading-none mt-0.5">
                    (تتحول إلى صح تلقائياً عند إكمال المهمة)
                  </span>
                </div>
              </div>

              {/* Progress Counter */}
              <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg text-[10px] sm:text-xs font-black text-emerald-900 shadow-2xs">
                <span>المكتمل:</span>
                <span className="text-emerald-700 font-extrabold">{dailyDoneCount} من 3</span>
              </div>
            </div>

            {/* 3 Unified Compact Task Cards in a 3-column Grid */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
              
              {/* TASK 1: Review Last Completed Lesson */}
              <div className={`border rounded-xl p-2 sm:p-2.5 transition-all flex flex-col justify-between ${
                dailyTasksState.task1 
                  ? "bg-emerald-50/90 border-emerald-300" 
                  : "bg-gray-50/70 border-gray-200 hover:border-emerald-300"
              }`}>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] sm:text-xs font-black text-emerald-900 truncate">1. مراجعة آخر درس</span>
                  <button
                    onClick={() => toggleDailyTask(1)}
                    className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold border shrink-0 transition-all cursor-pointer ${
                      dailyTasksState.task1
                        ? "bg-emerald-600 border-emerald-700 text-white"
                        : "bg-white border-gray-300 text-gray-400 hover:border-emerald-400"
                    }`}
                    title="تغيير حالة المهمة"
                  >
                    {dailyTasksState.task1 ? "✓" : ""}
                  </button>
                </div>
                <button
                  id="daily-task-1-btn"
                  onClick={() => {
                    onNavigate("review");
                  }}
                  className={`w-full text-[10px] sm:text-xs font-black py-1 sm:py-1.5 px-1 rounded-lg shadow-2xs transition-all flex items-center justify-center gap-0.5 cursor-pointer ${
                    dailyTasksState.task1 
                      ? "bg-emerald-700 hover:bg-emerald-800 text-white" 
                      : "bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95"
                  }`}
                >
                  <span className="truncate">
                    {dailyTasksState.task1 ? "✓ تم المراجعة" : "مراجعة آخر درس 🚀"}
                  </span>
                </button>
              </div>

              {/* TASK 2: Review All Open Lessons */}
              <div className={`border rounded-xl p-2 sm:p-2.5 transition-all flex flex-col justify-between ${
                dailyTasksState.task2 
                  ? "bg-emerald-50/90 border-emerald-300" 
                  : "bg-gray-50/70 border-gray-200 hover:border-emerald-300"
              }`}>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] sm:text-xs font-black text-emerald-900 truncate">2. مراجعة كل الدروس</span>
                  <button
                    onClick={() => toggleDailyTask(2)}
                    className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold border shrink-0 transition-all cursor-pointer ${
                      dailyTasksState.task2
                        ? "bg-emerald-600 border-emerald-700 text-white"
                        : "bg-white border-gray-300 text-gray-400 hover:border-emerald-400"
                    }`}
                    title="تغيير حالة المهمة"
                  >
                    {dailyTasksState.task2 ? "✓" : ""}
                  </button>
                </div>
                <button
                  id="daily-task-2-btn"
                  onClick={() => {
                    onNavigate("review");
                  }}
                  className={`w-full text-[10px] sm:text-xs font-black py-1 sm:py-1.5 px-1 rounded-lg shadow-2xs transition-all flex items-center justify-center gap-0.5 cursor-pointer ${
                    dailyTasksState.task2 
                      ? "bg-emerald-700 hover:bg-emerald-800 text-white" 
                      : "bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95"
                  }`}
                >
                  <span className="truncate">
                    {dailyTasksState.task2 ? "✓ تم مراجعة الكل" : "مراجعة جميع الدروس 🚀"}
                  </span>
                </button>
              </div>

              {/* TASK 3: Main Current Sequential Lesson */}
              <div className={`border rounded-xl p-2 sm:p-2.5 transition-all flex flex-col justify-between ${
                dailyTasksState.task3 
                  ? "bg-emerald-50/90 border-emerald-300" 
                  : "bg-gray-50/70 border-gray-200 hover:border-emerald-300"
              }`}>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] sm:text-xs font-black text-emerald-900 truncate">3. درس رئيسي</span>
                  <button
                    onClick={() => toggleDailyTask(3)}
                    className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold border shrink-0 transition-all cursor-pointer ${
                      dailyTasksState.task3
                        ? "bg-emerald-600 border-emerald-700 text-white"
                        : "bg-white border-gray-300 text-gray-400 hover:border-emerald-400"
                    }`}
                    title="تغيير حالة المهمة"
                  >
                    {dailyTasksState.task3 ? "✓" : ""}
                  </button>
                </div>
                <button
                  id="daily-task-3-btn"
                  onClick={onStartContinueLearning}
                  className={`w-full text-[10px] sm:text-xs font-black py-1 sm:py-1.5 px-1 rounded-lg shadow-2xs transition-all flex items-center justify-center gap-0.5 cursor-pointer ${
                    dailyTasksState.task3 
                      ? "bg-emerald-700 hover:bg-emerald-800 text-white" 
                      : "bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95"
                  }`}
                >
                  <span className="truncate">
                    {dailyTasksState.task3 ? "✓ تم الدرس الرئيسي" : "الانتقال للدرس الرئيسي 🚀"}
                  </span>
                </button>
              </div>

            </div>
          </div>

          {/* 3. YOUR PATHWAY SECTION */}
          <div className="bg-white border border-gray-200/80 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-gray-900 tracking-tight">Your Pathway</h3>
              <button
                onClick={() => onNavigate("learn")}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View all</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 5 CEFR Level Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {PATHWAY_LEVELS.map((lvl) => {
                const isSelected = selectedLevelId === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    id={`pathway-card-${lvl.id}`}
                    onClick={() => {
                      onSelectLevel(lvl.id);
                      onNavigate("learn");
                    }}
                    className={`p-3.5 rounded-2xl border-2 transition-all text-left flex flex-col justify-between relative cursor-pointer group hover:scale-[1.02] active:scale-98 ${
                      isSelected
                        ? `${lvl.borderColor} bg-white shadow-md`
                        : "border-gray-200/80 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className="font-black text-lg text-gray-900 block leading-none">{lvl.name}</span>
                        <span className="text-[10px] text-gray-500 font-extrabold mt-0.5 block truncate">
                          {lvl.subtitle}
                        </span>
                      </div>
                      <div className={`w-6 h-6 rounded-full ${lvl.badgeColor} flex items-center justify-center shrink-0 shadow-2xs`}>
                        <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[11px] font-bold text-gray-500 mb-1">
                        <span>{lvl.completed} / {lvl.total}</span>
                      </div>
                      <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${lvl.progressBg} rounded-full transition-all duration-300`}
                          style={{ width: `${Math.round((lvl.completed / lvl.total) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. MAIN LEARNING SECTIONS (SIDEBAR HUBS) */}
          <div className="bg-white border border-gray-200/80 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-lg text-gray-900 tracking-tight">Main Sections</h3>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                  الأقسام الرئيسية
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
              {/* Box 1: Educational Games / الألعاب التعليمية */}
              <div
                onClick={() => onNavigate("games")}
                className="p-3 sm:p-4 rounded-2xl bg-gradient-to-b from-emerald-50/50 to-emerald-50/10 border border-emerald-200/80 hover:border-emerald-400 flex flex-col justify-between space-y-2.5 sm:space-y-3 cursor-pointer transition-all hover:shadow-md group active:scale-98"
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                    <Gamepad2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-xs sm:text-sm text-gray-900 group-hover:text-emerald-700 transition-colors truncate">Games</h4>
                    <p className="text-[10px] sm:text-[11px] text-emerald-800 font-extrabold dir-rtl truncate">الألعاب التعليمية</p>
                  </div>
                </div>
                <p className="text-[10px] sm:text-[11px] text-gray-500 font-medium leading-tight line-clamp-2">
                  Fun interactive crosswords & word matching games.
                </p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigate("games");
                  }}
                  className="w-full py-1.5 sm:py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[10px] sm:text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1"
                >
                  <span>Play Games</span>
                  <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
              </div>

              {/* Box 2: Review & Repetition / المراجعة والتكرار */}
              <div
                onClick={() => onNavigate("review")}
                className="p-3 sm:p-4 rounded-2xl bg-gradient-to-b from-blue-50/50 to-blue-50/10 border border-blue-200/80 hover:border-blue-400 flex flex-col justify-between space-y-2.5 sm:space-y-3 cursor-pointer transition-all hover:shadow-md group active:scale-98"
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                    <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-xs sm:text-sm text-gray-900 group-hover:text-blue-700 transition-colors truncate">Review</h4>
                    <p className="text-[10px] sm:text-[11px] text-blue-800 font-extrabold dir-rtl truncate">المراجعة والتكرار</p>
                  </div>
                </div>
                <p className="text-[10px] sm:text-[11px] text-gray-500 font-medium leading-tight line-clamp-2">
                  Spaced repetition flashcards & smart word review.
                </p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigate("review");
                  }}
                  className="w-full py-1.5 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] sm:text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1"
                >
                  <span>Start Review</span>
                  <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
              </div>

              {/* Box 3: Listening & Podcasts / الاستماع والبودكاست */}
              <div
                onClick={() => onNavigate("listening")}
                className="p-3 sm:p-4 rounded-2xl bg-gradient-to-b from-amber-50/50 to-amber-50/10 border border-amber-200/80 hover:border-amber-400 flex flex-col justify-between space-y-2.5 sm:space-y-3 cursor-pointer transition-all hover:shadow-md group active:scale-98"
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                    <Headphones className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-xs sm:text-sm text-gray-900 group-hover:text-amber-700 transition-colors truncate">Listening</h4>
                    <p className="text-[10px] sm:text-[11px] text-amber-800 font-extrabold dir-rtl truncate">الاستماع والبودكاست</p>
                  </div>
                </div>
                <p className="text-[10px] sm:text-[11px] text-gray-500 font-medium leading-tight line-clamp-2">
                  Immersion listening with transcripts & audio.
                </p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigate("listening");
                  }}
                  className="w-full py-1.5 sm:py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-[10px] sm:text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1"
                >
                  <span>Start Listening</span>
                  <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
              </div>

              {/* Box 4: Practice & Scenarios / المواقف والتطبيقات */}
              <div
                onClick={() => onNavigate("practice")}
                className="p-3 sm:p-4 rounded-2xl bg-gradient-to-b from-purple-50/50 to-purple-50/10 border border-purple-200/80 hover:border-purple-400 flex flex-col justify-between space-y-2.5 sm:space-y-3 cursor-pointer transition-all hover:shadow-md group active:scale-98"
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                    <Compass className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-xs sm:text-sm text-gray-900 group-hover:text-purple-700 transition-colors truncate">Practice</h4>
                    <p className="text-[10px] sm:text-[11px] text-purple-800 font-extrabold dir-rtl truncate">المواقف والتطبيقات</p>
                  </div>
                </div>
                <p className="text-[10px] sm:text-[11px] text-gray-500 font-medium leading-tight line-clamp-2">
                  Practical conversation scenarios & roleplays.
                </p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigate("practice");
                  }}
                  className="w-full py-1.5 sm:py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-[10px] sm:text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1"
                >
                  <span>Start Practice</span>
                  <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================== */}
        {/* RIGHT STATS & GOALS COLUMN (Columns 9-12) */}
        {/* ========================================== */}
        <div className="xl:col-span-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-3.5 sm:gap-4 space-y-0 xl:space-y-3.5 xl:sm:space-y-4">
          {/* 1. YOUR PROGRESS CARD */}
          <div className="bg-white border border-gray-200/80 rounded-3xl p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-gray-900">Your Progress</h3>
              <button
                onClick={() => onNavigate("progress")}
                className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>

            {/* Circular Progress Ring */}
            <div className="flex items-center justify-center py-2">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="#f1f5f9" strokeWidth="8" fill="transparent" />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#10b981"
                    strokeWidth="8"
                    strokeDasharray="251.2"
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center text-center">
                  <span className="text-2xl font-black text-gray-900 leading-none">{levelPercent}%</span>
                  <span className="text-[10px] text-gray-500 font-bold mt-1">Level {userLevel} Progress</span>
                </div>
              </div>
            </div>

            {/* Level Progress Bar */}
            <div className="space-y-1.5 border-t border-gray-100 pt-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-gray-900">Level {userLevel}</span>
                <span className="text-gray-500">
                  {xpInCurrentLevel} / {xpNeededForNextLevel} XP ({levelPercent}%)
                </span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                  style={{ width: `${levelPercent}%` }}
                />
              </div>
            </div>

            {/* 4 Metric Box Grid */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3 bg-gray-50 border border-gray-100 rounded-2xl flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 font-bold">Lessons</p>
                  <p className="font-extrabold text-xs text-gray-900">{completedLessonCount}</p>
                </div>
              </div>

              <div className="p-3 bg-gray-50 border border-gray-100 rounded-2xl flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <BookMarked className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 font-bold">Words</p>
                  <p className="font-extrabold text-xs text-gray-900">{(completedLessonCount * 10).toLocaleString()}</p>
                </div>
              </div>

              <div className="p-3 bg-gray-50 border border-gray-100 rounded-2xl flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center shrink-0">
                  <Flame className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 font-bold">Streak</p>
                  <p className="font-extrabold text-xs text-gray-900">{userStreak} Days</p>
                </div>
              </div>

              <div className="p-3 bg-gray-50 border border-gray-100 rounded-2xl flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 font-bold">Study Time</p>
                  <p className="font-extrabold text-xs text-gray-900">
                    {completedLessonCount > 0
                      ? `${Math.floor((completedLessonCount * 15) / 60)}h ${(completedLessonCount * 15) % 60}m`
                      : "0m"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 2. WEEKLY LEADERBOARD (Top 3 Users) */}
          <div className="bg-white border border-gray-200/80 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <h4 className="font-extrabold text-base text-gray-900">Weekly Leaderboard</h4>
                <span className="text-[10px] bg-amber-100 text-amber-950 font-black px-2 py-0.5 rounded-full border border-amber-200/80">
                  Top 3 المتصدرين
                </span>
              </div>
              <button
                onClick={() => onNavigate("leaderboard")}
                className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>

            <div className="space-y-2">
              {displayLeaderboard.slice(0, 3).map((entry) => (
                <div
                  key={entry.uid}
                  className={`flex items-center justify-between p-2.5 rounded-2xl border ${
                    entry.isCurrentUser
                      ? "bg-emerald-50 border-emerald-200 shadow-2xs"
                      : entry.rank === 1
                      ? "bg-amber-50/80 border-amber-200"
                      : "bg-gray-50 border-gray-100"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-full font-black text-xs flex items-center justify-center shrink-0 ${
                        entry.rank === 1
                          ? "bg-amber-400 text-amber-950 shadow-xs"
                          : entry.rank === 2
                          ? "bg-emerald-600 text-white"
                          : entry.rank === 3
                          ? "bg-amber-600 text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {entry.rank}
                    </div>
                    <div className="w-7 h-7 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
                      {entry.initials}
                    </div>
                    <span
                      className={`text-xs ${
                        entry.isCurrentUser ? "font-black text-emerald-950" : "font-bold text-gray-900"
                      }`}
                    >
                      {entry.name} {entry.isCurrentUser && "(You)"}
                    </span>
                  </div>
                  <span
                    className={`font-black text-xs ${
                      entry.isCurrentUser ? "text-emerald-900" : "text-gray-800"
                    }`}
                  >
                    {entry.xp.toLocaleString()} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* PWA INSTALL GUIDE MODAL */}
      <InstallAppGuideModal
        isOpen={isPwaGuideOpen}
        onClose={() => setIsPwaGuideOpen(false)}
      />
    </div>
  );
}
