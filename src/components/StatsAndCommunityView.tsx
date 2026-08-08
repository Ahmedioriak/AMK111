/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Trophy,
  Flame,
  Clock,
  BookOpen,
  Calendar,
  Sparkles,
  BarChart3,
  Heart,
  MessageSquare,
  Send,
  Award,
  CheckCircle2,
  TrendingUp,
  Target,
  Zap,
  Users,
  Briefcase,
  Headphones,
  GraduationCap,
  ChevronLeft,
  Share2
} from "lucide-react";
import { User } from "firebase/auth";
import {
  StudentBot,
  StudentPost,
  INITIAL_COMMUNITY_POSTS,
  getUpdatedBotsWithDynamicXP,
  resetBotCampaignToZero,
  getBotCampaignStartTime
} from "../data/communityData";
import { fetchLeaderboardEntries, getInitials, LeaderboardEntry } from "../firebase";
import { getUserPeriodXP } from "../utils/xpPeriodTracker";

interface StatsAndCommunityViewProps {
  userXP: number;
  userLevel: number;
  currentUser?: User | null;
  defaultTab?: "stats" | "leaderboard" | "posts";
}

export function StatsAndCommunityView({
  userXP,
  userLevel,
  currentUser,
  defaultTab = "leaderboard"
}: StatsAndCommunityViewProps) {
  const [activeTab, setActiveTab] = useState<"stats" | "leaderboard" | "posts">(defaultTab);
  const [statsPeriod, setStatsPeriod] = useState<"daily" | "weekly" | "monthly" | "allTime">("daily");
  const [leaderboardPeriod, setLeaderboardPeriod] = useState<"daily" | "weekly" | "monthly" | "allTime">("weekly");

  // Dynamic bots state
  const [botsList, setBotsList] = useState<StudentBot[]>(() => getUpdatedBotsWithDynamicXP());
  // Community posts state
  const [posts, setPosts] = useState<StudentPost[]>(INITIAL_COMMUNITY_POSTS);

  // User new post form state
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostCategory, setNewPostCategory] = useState<"dialogue" | "listening" | "review" | "story">("dialogue");

  // Comments inline inputs
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});

  const currentUserName = currentUser?.displayName || (currentUser?.email ? currentUser.email.split("@")[0] : "أنت (المتعلم)");
  const currentUserAvatar = "🧑‍🎓";

  const [dbUsers, setDbUsers] = useState<LeaderboardEntry[]>([]);

  // Fetch real registered users from Firestore DB
  useEffect(() => {
    let isMounted = true;
    fetchLeaderboardEntries(currentUser, userXP).then((entries) => {
      if (isMounted) setDbUsers(entries);
    });
    return () => { isMounted = false; };
  }, [currentUser, userXP]);

  // Refresh bot scores periodically (simulates real-time active studying by classmate bots)
  useEffect(() => {
    const interval = setInterval(() => {
      setBotsList(getUpdatedBotsWithDynamicXP());
    }, 30000); // refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  // Handle Like post
  const handleToggleLike = (postId: string) => {
    setPosts(prev =>
      prev.map(p => {
        if (p.id === postId) {
          const isLiked = p.userLiked;
          return {
            ...p,
            userLiked: !isLiked,
            likesCount: isLiked ? p.likesCount - 1 : p.likesCount + 1
          };
        }
        return p;
      })
    );
  };

  // Handle Add Comment
  const handleAddComment = (postId: string) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    setPosts(prev =>
      prev.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            comments: [
              ...p.comments,
              {
                id: `c_${Date.now()}`,
                authorName: currentUserName,
                avatar: currentUserAvatar,
                text: text,
                timeAgo: "الآن"
              }
            ]
          };
        }
        return p;
      })
    );

    setCommentInputs(prev => ({ ...prev, [postId]: "" }));
  };

  // Handle Create New Post
  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    const catLabels = {
      dialogue: "💬 حوارات وتطبيقات العمل",
      listening: "🎧 استماع وبودكاست",
      review: "📚 مراجعة المفردات",
      story: "📖 قراءة وقصص"
    };

    const newPost: StudentPost = {
      id: `user_post_${Date.now()}`,
      studentId: currentUser?.uid || "me",
      studentName: currentUserName,
      avatar: currentUserAvatar,
      level: userLevel,
      timeAgo: "الآن",
      category: newPostCategory,
      categoryLabelAr: catLabels[newPostCategory],
      contentAr: newPostContent.trim(),
      xpEarned: 100,
      likesCount: 1,
      userLiked: true,
      comments: []
    };

    setPosts([newPost, ...posts]);
    setNewPostContent("");
  };

  // Reset campaign to 0 XP for all bots starting from this moment
  const handleResetCampaign = () => {
    resetBotCampaignToZero();
    setBotsList(getUpdatedBotsWithDynamicXP());
  };

  // Calculate Combined Leaderboard (Real Firestore Users + You) - Cumulative All-Time, No Bots
  const getCombinedLeaderboard = () => {
    // 1. Real human users from Firestore DB (excluding bots/system placeholders)
    const realUsersMapped = dbUsers
      .filter(u => !u.uid.startsWith("bot_") && !u.uid.startsWith("top_user_"))
      .map(u => {
        const rawXP = u.isCurrentUser ? userXP : (u.xp || 0);

        return {
          uid: u.uid,
          name: u.isCurrentUser ? `${currentUserName} (أنت)` : u.name,
          xp: rawXP,
          initials: getInitials(u.name),
          isCurrentUser: u.isCurrentUser || u.uid === currentUser?.uid,
          avatar: u.isCurrentUser ? currentUserAvatar : "👤",
          level: Math.max(1, Math.floor(rawXP / 300) + 1),
          badge: u.isCurrentUser ? "⭐ أنت (المتعلم)" : "🌐 طالب حقيقي بالموقع",
          type: u.isCurrentUser ? "me" : "real_user"
        };
      });

    // 2. Ensure current user entry exists
    const hasCurrentUser = realUsersMapped.some(u => u.isCurrentUser);

    const currentUserEntry = hasCurrentUser ? [] : [{
      uid: currentUser?.uid || "me",
      name: `${currentUserName} (أنت)`,
      xp: userXP,
      initials: getInitials(currentUserName),
      isCurrentUser: true,
      avatar: currentUserAvatar,
      level: Math.max(1, Math.floor(userXP / 300) + 1),
      badge: "⭐ أنت (المتعلم)",
      type: "me"
    }];

    // Deduplicate entries by uid
    const entryMap = new Map<string, any>();
    [...currentUserEntry, ...realUsersMapped].forEach(item => {
      if (!entryMap.has(item.uid) || item.isCurrentUser) {
        entryMap.set(item.uid, item);
      } else {
        const existing = entryMap.get(item.uid);
        if (item.xp > existing.xp) {
          entryMap.set(item.uid, item);
        }
      }
    });

    const all = Array.from(entryMap.values());
    all.sort((a, b) => b.xp - a.xp);

    return all.map((item, idx) => ({
      ...item,
      rank: idx + 1
    }));
  };

  const combinedLeaderboard = getCombinedLeaderboard();
  const top3 = combinedLeaderboard.slice(0, 3);

  return (
    <div className="space-y-6 pb-16 text-right dir-rtl select-none animate-fade-in max-w-5xl mx-auto px-1 sm:px-2">
      {/* Top Main Section Header */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 rounded-3xl p-5 sm:p-6 text-white shadow-xl space-y-4 border border-emerald-700/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/15 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 backdrop-blur-md border border-amber-400/30 flex items-center justify-center text-2xl shadow-inner">
              🏆
            </div>
            <div>
              <h2 className="font-black text-xl sm:text-2xl text-white tracking-tight">
                لوحة التنافس والمتصدرين الموحدة
              </h2>
              <p className="text-xs text-emerald-200 font-bold mt-1">
                تنافس مباشر ومحتسب بين الطلاب الحقيقيين المسجلين بالموقع 🌐 والطلاب الافتراضيين 🤖 وأنت ⚡
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-emerald-950/50 p-1.5 rounded-2xl border border-emerald-500/20 shrink-0 self-start sm:self-auto">
            <div className="px-3 py-1 bg-emerald-800/80 rounded-xl text-emerald-200 text-xs font-black flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300 animate-pulse" />
              <span>المستوى {userLevel}</span>
            </div>
            <div className="px-3 py-1 bg-amber-500/20 text-amber-200 rounded-xl text-xs font-black border border-amber-400/30">
              {userXP.toLocaleString()} XP
            </div>
          </div>
        </div>

        {/* Live Competition Participants Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-emerald-200 px-1 pt-1">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="flex items-center gap-1.5 text-amber-300 font-black">
              <span>🌐</span> {dbUsers.length > 0 ? dbUsers.length : 1} طلاب حقيقيون بالموقع
            </span>
            <span className="flex items-center gap-1.5 text-teal-300 font-black">
              <span>🤖</span> {botsList.length} بوتات تتعلم يومياً
            </span>
          </div>
          <span className="text-[11px] text-emerald-300 bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-700/40 font-bold">
            تحديث نقاط البوتات والطلاب المستمر ⚡
          </span>
        </div>
      </div>

      {/* TAB 1: DETAILED STATISTICS (اليومية، الأسبوعية، الشهرية، الكاملة) */}
      {activeTab === "stats" && (
        <div className="space-y-6 animate-fade-in">
          {/* Timeframe Filter Pills */}
          <div className="flex items-center justify-between bg-white p-2 rounded-2xl border border-gray-200 shadow-xs">
            <span className="text-xs font-black text-gray-700 px-3 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>فترة التقرير:</span>
            </span>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setStatsPeriod("daily")}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  statsPeriod === "daily"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                ☀️ اليومية
              </button>
              <button
                onClick={() => setStatsPeriod("weekly")}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  statsPeriod === "weekly"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                📅 الأسبوعية
              </button>
              <button
                onClick={() => setStatsPeriod("monthly")}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  statsPeriod === "monthly"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                📆 الشهرية
              </button>
              <button
                onClick={() => setStatsPeriod("allTime")}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  statsPeriod === "allTime"
                    ? "bg-emerald-800 text-white shadow-xs"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                🏆 الكاملة / الإجمالية
              </button>
            </div>
          </div>

          {/* VIEW: DAILY STATS */}
          {statsPeriod === "daily" && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-6 shadow-xs relative overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white font-black text-lg flex items-center justify-center shadow-sm">
                      ☀️
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-amber-950">
                        تقرير الإنجاز اليومي (Daily Progress)
                      </h3>
                      <p className="text-xs text-amber-800 font-bold">
                        أهداف اليوم لمواصلة السلسلة وتحصيل نقاط الخبرة
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-black bg-amber-200/80 text-amber-900 px-3 py-1 rounded-full border border-amber-300">
                    هدف اليوم: 300 XP
                  </span>
                </div>

                {/* Progress bar */}
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-xs font-black text-amber-950">
                    <span>نقاط اليوم المكتسبة: 240 XP</span>
                    <span>80% أُنجزت</span>
                  </div>
                  <div className="w-full bg-amber-200/60 h-3.5 rounded-full overflow-hidden p-0.5 border border-amber-300/50">
                    <div
                      className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full transition-all duration-500 shadow-sm"
                      style={{ width: "80%" }}
                    />
                  </div>
                </div>

                {/* 4 Metric Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-white/90 p-3.5 rounded-2xl border border-amber-200/70 shadow-2xs space-y-1">
                    <div className="text-xs text-gray-500 font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>وقت الدراسة اليوم</span>
                    </div>
                    <p className="text-xl font-black text-gray-900">32 دقيقة</p>
                    <span className="text-[10px] text-emerald-700 font-bold block">✓ تجاوزت الهدف (30د)</span>
                  </div>

                  <div className="bg-white/90 p-3.5 rounded-2xl border border-amber-200/70 shadow-2xs space-y-1">
                    <div className="text-xs text-gray-500 font-bold flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                      <span>الكلمات المراجعة</span>
                    </div>
                    <p className="text-xl font-black text-gray-900">45 كلمة</p>
                    <span className="text-[10px] text-blue-700 font-bold block">في كروت التكرار</span>
                  </div>

                  <div className="bg-white/90 p-3.5 rounded-2xl border border-amber-200/70 shadow-2xs space-y-1">
                    <div className="text-xs text-gray-500 font-bold flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5 text-purple-600" />
                      <span>حوارات ومواقف</span>
                    </div>
                    <p className="text-xl font-black text-gray-900">2 حوارين</p>
                    <span className="text-[10px] text-purple-700 font-bold block">حوارات الشركة</span>
                  </div>

                  <div className="bg-white/90 p-3.5 rounded-2xl border border-amber-200/70 shadow-2xs space-y-1">
                    <div className="text-xs text-gray-500 font-bold flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-orange-600" />
                      <span>سلسلة الالتزام</span>
                    </div>
                    <p className="text-xl font-black text-orange-700">7 أيام 🔥</p>
                    <span className="text-[10px] text-orange-800 font-bold block">نشط اليوم</span>
                  </div>
                </div>
              </div>

              {/* Today's Recommended Task */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white font-black flex items-center justify-center shrink-0">
                    🎯
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-emerald-950">مكافأة اليوم المتبقية (+60 XP)</h4>
                    <p className="text-xs text-emerald-800 font-bold mt-0.5">
                      أكمل حواراً جديداً في قسم "حوارات في الشركة" لتحصل على الشارة اليومية الكاملة!
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab("posts")}
                  className="px-4 py-2 bg-emerald-800 text-white text-xs font-black rounded-xl hover:bg-emerald-900 transition-colors shrink-0 cursor-pointer shadow-xs"
                >
                  استكشف مجتمع الطلاب 💬
                </button>
              </div>
            </div>
          )}

          {/* VIEW: WEEKLY STATS */}
          {statsPeriod === "weekly" && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white border border-gray-200/90 rounded-3xl p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white font-black text-lg flex items-center justify-center">
                      📅
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-gray-900">
                        التقرير الأسبوعي الشامل (Weekly Analytics)
                      </h3>
                      <p className="text-xs text-gray-500 font-bold">
                        ملخص الأداء والمظاهر الأسبوعية للتحصيل العلمي
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
                    1,650 XP هذا الأسبوع
                  </span>
                </div>

                {/* Days of week heatmap/checkmarks */}
                <div className="space-y-2">
                  <h4 className="text-xs font-black text-gray-700">سجل الدراسة خلال أيام الأسبوع (6/7 أيام)</h4>
                  <div className="grid grid-cols-7 gap-2 text-center">
                    {[
                      { day: "الأحد", active: true, xp: 210 },
                      { day: "الإثنين", active: true, xp: 280 },
                      { day: "الثلاثاء", active: true, xp: 240 },
                      { day: "الأربعاء", active: true, xp: 310 },
                      { day: "الخميس", active: true, xp: 190 },
                      { day: "الجمعة", active: false, xp: 0 },
                      { day: "السبت", active: true, xp: 420 }
                    ].map((item, i) => (
                      <div
                        key={i}
                        className={`p-2.5 rounded-2xl border flex flex-col items-center gap-1 ${
                          item.active
                            ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                            : "bg-gray-50 border-gray-200 text-gray-400"
                        }`}
                      >
                        <span className="text-[11px] font-black">{item.day}</span>
                        {item.active ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-dashed border-gray-300" />
                        )}
                        <span className="text-[9px] font-extrabold text-emerald-800 mt-0.5">
                          {item.active ? `+${item.xp}` : "-"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Skill breakdown chart */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 space-y-1">
                    <span className="text-xs text-emerald-800 font-bold">المهارة الأكثر تركيزاً</span>
                    <p className="text-base font-black text-emerald-950">💬 حوارات الشركات (45%)</p>
                    <p className="text-[10px] text-emerald-700 font-bold">تليها ممارسة الاستماع (35%)</p>
                  </div>

                  <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-100 space-y-1">
                    <span className="text-xs text-blue-800 font-bold">مجموع ساعات الأسبوع</span>
                    <p className="text-base font-black text-blue-950">4.2 ساعات تعليمية</p>
                    <p className="text-[10px] text-blue-700 font-bold">بمعدل 36 دقيقة يومياً</p>
                  </div>

                  <div className="p-4 bg-purple-50/60 rounded-2xl border border-purple-100 space-y-1">
                    <span className="text-xs text-purple-800 font-bold">الترتيب الأسبوعي</span>
                    <p className="text-base font-black text-purple-950">المركز 4 من 250 طالب</p>
                    <p className="text-[10px] text-purple-700 font-bold">ضمن التوب 5 لمتصدري الأسبوع</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: MONTHLY STATS */}
          {statsPeriod === "monthly" && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white border border-gray-200/90 rounded-3xl p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white font-black text-lg flex items-center justify-center">
                      📆
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-gray-900">
                        التقرير الشهري التراكمي (Monthly Overview)
                      </h3>
                      <p className="text-xs text-gray-500 font-bold">
                        إجمالي إنجازات الشهر الحالي في كافة المهارات
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-teal-800 bg-teal-100 px-3 py-1 rounded-full border border-teal-200">
                    شهر أغسطس 2026
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-center space-y-1">
                    <span className="text-2xl">🏆</span>
                    <p className="text-xs text-gray-500 font-bold">نقاط الشهر</p>
                    <p className="text-xl font-black text-emerald-950">6,850 XP</p>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-center space-y-1">
                    <span className="text-2xl">⏳</span>
                    <p className="text-xs text-gray-500 font-bold">ساعات الشهر</p>
                    <p className="text-xl font-black text-blue-950">18.5 ساعة</p>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-center space-y-1">
                    <span className="text-2xl">📚</span>
                    <p className="text-xs text-gray-500 font-bold">الحصص المكتملة</p>
                    <p className="text-xl font-black text-purple-950">32 حصة</p>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-center space-y-1">
                    <span className="text-2xl">🎯</span>
                    <p className="text-xs text-gray-500 font-bold">معدل الإتقان والدقة</p>
                    <p className="text-xl font-black text-emerald-700">94% ممتازة</p>
                  </div>
                </div>

                {/* Progress in Monthly Course Goals */}
                <div className="p-5 bg-gradient-to-r from-teal-900 to-emerald-900 rounded-2xl text-white space-y-3">
                  <div className="flex justify-between items-center text-xs font-black">
                    <span>نسبة إنجاز خطة الشهر المعتمدة</span>
                    <span className="text-teal-200">85% أُنجزت</span>
                  </div>
                  <div className="w-full bg-white/20 h-3 rounded-full overflow-hidden p-0.5">
                    <div className="bg-gradient-to-r from-amber-400 to-emerald-400 h-full rounded-full transition-all duration-500" style={{ width: "85%" }} />
                  </div>
                  <p className="text-[11px] text-teal-100 font-bold">
                    تبقت لك 4 حصص فقط لإكمال المستوى الشهر والارتقاء إلى مرتبة أعلى في لوحة المتصدرين!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: ALL-TIME / COMPLETE STATS */}
          {statsPeriod === "allTime" && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white border border-gray-200/90 rounded-3xl p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white font-black text-lg flex items-center justify-center">
                      🏆
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-gray-900">
                        الإحصائيات الإجمالية الشاملة (All-Time Stats)
                      </h3>
                      <p className="text-xs text-gray-500 font-bold">
                        سجل التعلم الكامل منذ الانضمام إلى الأكاديمية
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-amber-900 bg-amber-100 px-3 py-1 rounded-full border border-amber-200">
                    السجل الشامل الكامل
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="p-5 bg-emerald-50/80 rounded-2xl border border-emerald-200/80 space-y-1">
                    <span className="text-xs text-emerald-800 font-bold">مجموع النقاط الإجمالي</span>
                    <p className="text-2xl font-black text-emerald-950">{userXP.toLocaleString()} XP</p>
                    <p className="text-[10px] text-emerald-700 font-bold">المستوى {userLevel}</p>
                  </div>

                  <div className="p-5 bg-blue-50/80 rounded-2xl border border-blue-200/80 space-y-1">
                    <span className="text-xs text-blue-800 font-bold">الكلمات المتقنة في المحفظة</span>
                    <p className="text-2xl font-black text-blue-950">380 كلمة</p>
                    <p className="text-[10px] text-blue-700 font-bold">مع حفظ النطق والترجمة</p>
                  </div>

                  <div className="p-5 bg-purple-50/80 rounded-2xl border border-purple-200/80 space-y-1">
                    <span className="text-xs text-purple-800 font-bold">ساعات الاستماع والدراسة</span>
                    <p className="text-2xl font-black text-purple-950">48.5 ساعة</p>
                    <p className="text-[10px] text-purple-700 font-bold">عبر جميع الأقسام</p>
                  </div>

                  <div className="p-5 bg-amber-50/80 rounded-2xl border border-amber-200/80 space-y-1">
                    <span className="text-xs text-amber-800 font-bold">أطول سلسلة استمرار</span>
                    <p className="text-2xl font-black text-amber-950">14 يوماً 🔥</p>
                    <p className="text-[10px] text-amber-800 font-bold">مواظبة مستمرة</p>
                  </div>

                  <div className="p-5 bg-teal-50/80 rounded-2xl border border-teal-200/80 space-y-1">
                    <span className="text-xs text-teal-800 font-bold">الحصص والحوارات المنجزة</span>
                    <p className="text-2xl font-black text-teal-950">46 حصة</p>
                    <p className="text-[10px] text-teal-700 font-bold">تفاعلية بالكامل</p>
                  </div>

                  <div className="p-5 bg-indigo-50/80 rounded-2xl border border-indigo-200/80 space-y-1">
                    <span className="text-xs text-indigo-800 font-bold">نسبة إنجاز المنهج الكامل</span>
                    <p className="text-2xl font-black text-indigo-950">68%</p>
                    <p className="text-[10px] text-indigo-700 font-bold">تتقدم بشكل متسارع</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: LEADERBOARD - ALL TIME CUMULATIVE (REAL USERS ONLY) */}
      {activeTab === "leaderboard" && (
        <div className="space-y-6 animate-fade-in">
          {/* Top 3 Podium Card */}
          <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-emerald-800 rounded-3xl p-6 text-white shadow-md space-y-5">
            <div className="flex items-center justify-between border-b border-white/20 pb-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-7 h-7 text-amber-200 animate-bounce" />
                <div>
                  <h3 className="font-black text-xl text-white">توب 3 المتصدرين</h3>
                  <p className="text-xs text-amber-100 font-bold">
                    قائمة أفضل الطلاب وأنشطهم أداءً في الأكاديمية (التصنيف التراكمي العام)
                  </p>
                </div>
              </div>
              <span className="text-xs bg-amber-950/40 backdrop-blur-md text-amber-200 font-black px-3 py-1 rounded-full border border-amber-300/30">
                تحديث تلقائي مستمر ⚡
              </span>
            </div>

            {/* Top 3 Visual Podium Cards */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              {top3.map((entry) => {
                const isFirst = entry.rank === 1;
                const isSecond = entry.rank === 2;
                const isThird = entry.rank === 3;

                const badgeIcon = isFirst ? "🥇 المركز 1" : isSecond ? "🥈 المركز 2" : "🥉 المركز 3";
                const bgClass = isFirst
                  ? "bg-white text-gray-900 border-2 border-amber-300 shadow-lg scale-102"
                  : isSecond
                  ? "bg-white/95 text-gray-900 border border-slate-200 shadow-md"
                  : "bg-white/90 text-gray-900 border border-amber-200 shadow-md";

                return (
                  <div
                    key={entry.uid}
                    className={`rounded-2xl p-3.5 flex flex-col items-center text-center justify-between space-y-2 relative transition-all ${bgClass}`}
                  >
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        isFirst
                          ? "bg-amber-400 text-amber-950"
                          : isSecond
                          ? "bg-slate-200 text-slate-800"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {badgeIcon}
                    </span>

                    <div className="text-3xl my-1">{entry.avatar}</div>

                    <div className="w-full truncate">
                      <h4 className="font-extrabold text-xs sm:text-sm text-gray-900 truncate">
                        {entry.name}
                      </h4>
                      <span className="text-[10px] font-bold text-gray-500 block">
                        Level {entry.level}
                      </span>
                      <span className="font-black text-xs sm:text-sm text-emerald-800 block mt-1">
                        {entry.xp.toLocaleString()} XP
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Leaderboard Detailed Table */}
          <div className="bg-white border border-gray-200/80 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
                <span>🏆 قائمة التوب 10 (التصنيف التراكمي العام 🌟)</span>
              </h3>
              <span className="text-xs text-emerald-800 font-extrabold bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
                التوب 10 فقط 🔥
              </span>
            </div>

            <div className="space-y-2.5">
              {combinedLeaderboard.slice(0, 10).map((entry) => (
                <div
                  key={entry.uid}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                    entry.isCurrentUser
                      ? "bg-emerald-100/90 border-emerald-300 shadow-xs ring-2 ring-emerald-500/30"
                      : entry.rank === 1
                      ? "bg-amber-50 border-amber-200"
                      : "bg-gray-50/60 border-gray-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-full font-black text-xs flex items-center justify-center shrink-0 ${
                        entry.rank === 1
                          ? "bg-amber-400 text-amber-950"
                          : entry.rank === 2
                          ? "bg-slate-300 text-slate-900"
                          : entry.rank === 3
                          ? "bg-amber-700 text-white"
                          : "bg-emerald-700 text-white"
                      }`}
                    >
                      {entry.rank}
                    </span>

                    <div className="text-2xl shrink-0">{entry.avatar}</div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm ${
                            entry.isCurrentUser
                              ? "font-black text-emerald-950"
                              : "font-bold text-gray-900"
                          }`}
                        >
                          {entry.name}
                        </span>
                        <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          Lvl {entry.level}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 font-medium">
                        {entry.badge}
                      </p>
                    </div>
                  </div>

                  <div className="text-left">
                    <span
                      className={`font-black text-sm block ${
                        entry.isCurrentUser ? "text-emerald-950" : "text-gray-900"
                      }`}
                    >
                      {entry.xp.toLocaleString()} XP
                    </span>
                    {entry.isCurrentUser && (
                      <span className="text-[10px] text-emerald-700 font-extrabold block">
                        (ترتيبك الحالي)
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {/* Show user's card if outside Top 10 */}
              {(() => {
                const userEntry = combinedLeaderboard.find(e => e.isCurrentUser);
                if (userEntry && userEntry.rank > 10) {
                  return (
                    <div className="mt-4 pt-4 border-t border-dashed border-gray-300">
                      <p className="text-xs font-extrabold text-gray-500 mb-2">موقعك الحالي خارج قائمة التوب 10:</p>
                      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-100/90 border border-emerald-300 shadow-xs ring-2 ring-emerald-500/30">
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-full font-black text-xs bg-emerald-800 text-white flex items-center justify-center shrink-0">
                            #{userEntry.rank}
                          </span>
                          <div className="text-2xl shrink-0">{userEntry.avatar}</div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-black text-emerald-950">
                                {userEntry.name}
                              </span>
                              <span className="text-[10px] font-black bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full">
                                Lvl {userEntry.level}
                              </span>
                            </div>
                            <p className="text-[11px] text-emerald-700 font-medium">
                              {userEntry.badge}
                            </p>
                          </div>
                        </div>
                        <div className="text-left">
                          <span className="font-black text-sm block text-emerald-950">
                            {userEntry.xp.toLocaleString()} XP
                          </span>
                          <span className="text-[10px] text-emerald-700 font-extrabold block">
                            (ترتيبك الحالي)
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: COMMUNITY POSTS FEED (بوستات إنجازات وتجارب الطلاب والبوتات) */}
      {activeTab === "posts" && (
        <div className="space-y-6 animate-fade-in">
          {/* Create New Post Box */}
          <div className="bg-white border border-emerald-200/80 rounded-3xl p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <span className="text-xl">✍️</span>
              <h3 className="font-extrabold text-base text-gray-900">
                شارِك إنجازك اليومي وتجربتك مع زملائك في الأكاديمية
              </h3>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-3">
              <textarea
                value={newPostContent}
                onChange={e => setNewPostContent(e.target.value)}
                placeholder="اكتب هنا ما تعلمته اليوم أو الحصة التي أكملتها... (مثال: أنهيت للتو حوار مقابلات العمل في الشركات وكان ممتاً جداً! 🚀)"
                className="w-full p-3.5 rounded-2xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 bg-gray-50/50 resize-none h-24 font-medium"
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  <span className="text-xs font-bold text-gray-500 shrink-0">التصنيف:</span>
                  <button
                    type="button"
                    onClick={() => setNewPostCategory("dialogue")}
                    className={`px-3 py-1 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer ${
                      newPostCategory === "dialogue"
                        ? "bg-purple-700 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    💬 حوارات الشركة
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewPostCategory("listening")}
                    className={`px-3 py-1 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer ${
                      newPostCategory === "listening"
                        ? "bg-blue-700 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    🎧 استماع وبودكاست
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewPostCategory("review")}
                    className={`px-3 py-1 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer ${
                      newPostCategory === "review"
                        ? "bg-amber-700 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    📚 مراجعة المفردات
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!newPostContent.trim()}
                  className="px-5 py-2.5 bg-emerald-800 text-white text-xs font-black rounded-xl hover:bg-emerald-900 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs shrink-0"
                >
                  <Send className="w-3.5 h-3.5 rotate-180" />
                  <span>نشر المنشور (+100 XP)</span>
                </button>
              </div>
            </form>
          </div>

          {/* Posts Feed List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-700" />
                <span>منشورات الطلاب الحية وتحديثات النقاط اليومية</span>
              </h3>
              <span className="text-xs text-gray-500 font-bold">تحديث تفاعلي مباِشر</span>
            </div>

            {posts.map((post) => (
              <div
                key={post.id}
                className="bg-white border border-gray-200/90 rounded-3xl p-5 shadow-xs space-y-3.5 transition-all hover:border-emerald-300"
              >
                {/* Post Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">{post.avatar}</div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-sm text-gray-900">
                          {post.studentName}
                        </h4>
                        <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          مستوى {post.level}
                        </span>
                      </div>
                      <span className="text-[11px] text-gray-400 font-bold block">
                        {post.timeAgo}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                      {post.categoryLabelAr}
                    </span>
                    <span className="text-xs font-black text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                      +{post.xpEarned} XP ⚡
                    </span>
                  </div>
                </div>

                {/* Post Body Content */}
                <p className="text-sm font-medium text-gray-800 leading-relaxed bg-gray-50/60 p-3.5 rounded-2xl border border-gray-100">
                  {post.contentAr}
                </p>

                {/* Post Interactions (Like & Comment Count) */}
                <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-xs font-bold text-gray-600">
                  <button
                    onClick={() => handleToggleLike(post.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${
                      post.userLiked
                        ? "bg-rose-50 text-rose-600 font-black border border-rose-200"
                        : "hover:bg-gray-100 text-gray-600"
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        post.userLiked ? "fill-rose-600 text-rose-600" : ""
                      }`}
                    />
                    <span>{post.likesCount} إعجاب</span>
                  </button>

                  <span className="flex items-center gap-1.5 text-gray-500">
                    <MessageSquare className="w-4 h-4 text-emerald-600" />
                    <span>{post.comments.length} تعليقات</span>
                  </span>
                </div>

                {/* Comments List */}
                {post.comments.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-gray-100">
                    {post.comments.map((comment) => (
                      <div
                        key={comment.id}
                        className="bg-emerald-50/40 p-2.5 rounded-xl border border-emerald-100/60 flex items-start gap-2.5 text-xs"
                      >
                        <span className="text-lg shrink-0">{comment.avatar}</span>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-black text-gray-900">
                              {comment.authorName}
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium">
                              {comment.timeAgo}
                            </span>
                          </div>
                          <p className="text-gray-700 font-medium">{comment.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inline Comment Input Box */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={commentInputs[post.id] || ""}
                    onChange={e =>
                      setCommentInputs({
                        ...commentInputs,
                        [post.id]: e.target.value
                      })
                    }
                    onKeyDown={e => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddComment(post.id);
                      }
                    }}
                    placeholder="أضف تعليقاً مشجعاً..."
                    className="flex-1 p-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-gray-50/50"
                  />
                  <button
                    onClick={() => handleAddComment(post.id)}
                    disabled={!commentInputs[post.id]?.trim()}
                    className="px-3 py-2 bg-emerald-700 text-white text-xs font-black rounded-xl hover:bg-emerald-800 disabled:opacity-40 transition-all cursor-pointer"
                  >
                    تعليق
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
