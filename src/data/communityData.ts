/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StudentBot {
  id: string;
  name: string;
  avatar: string;
  level: number;
  baseXP: number;
  currentXP: number;
  dailyXP?: number;
  weeklyXP?: number;
  monthlyXP?: number;
  allTimeXP?: number;
  dailyGainAvg: number;
  specialty: string;
  streakDays: number;
  badge: string;
  isBot: boolean;
}

export interface StudentPost {
  id: string;
  studentId: string;
  studentName: string;
  avatar: string;
  level: number;
  timeAgo: string;
  category: "dialogue" | "listening" | "review" | "story" | "grammar" | "achievement";
  categoryLabelAr: string;
  contentAr: string;
  contentEn?: string;
  xpEarned: number;
  likesCount: number;
  userLiked?: boolean;
  comments: {
    id: string;
    authorName: string;
    avatar: string;
    text: string;
    timeAgo: string;
  }[];
}

export const INITIAL_STUDENT_BOTS: StudentBot[] = [
  {
    id: "bot_1",
    name: "فاطمة الزهراء",
    avatar: "👩‍💼",
    level: 1,
    baseXP: 0,
    currentXP: 0,
    dailyGainAvg: 220,
    specialty: "حوارات الشركة والبودكاست",
    streakDays: 1,
    badge: "🥇 متصدرة الأكاديمية",
    isBot: true,
  },
  {
    id: "bot_2",
    name: "ريم الغامدي",
    avatar: "👩‍🔬",
    level: 1,
    baseXP: 0,
    currentXP: 0,
    dailyGainAvg: 185,
    specialty: "القواعد المتقدمة والاستماع B2",
    streakDays: 1,
    badge: "🥈 المركز الثاني",
    isBot: true,
  },
  {
    id: "bot_3",
    name: "سارة الشمري",
    avatar: "👩‍💻",
    level: 1,
    baseXP: 0,
    currentXP: 0,
    dailyGainAvg: 160,
    specialty: "ممارسة الاستماع والقصص",
    streakDays: 1,
    badge: "🥉 المركز الثالث",
    isBot: true,
  },
  {
    id: "bot_4",
    name: "نورة البقمي",
    avatar: "👩‍🏫",
    level: 1,
    baseXP: 0,
    currentXP: 0,
    dailyGainAvg: 145,
    specialty: "الحوارات التفاعلية والمحادثة",
    streakDays: 1,
    badge: "⭐ متفوقة المحادثة",
    isBot: true,
  },
  {
    id: "bot_5",
    name: "أحمد العتيبي",
    avatar: "👨‍💼",
    level: 1,
    baseXP: 0,
    currentXP: 0,
    dailyGainAvg: 130,
    specialty: "مصطلحات وتجارب العمل",
    streakDays: 1,
    badge: "💼 خبير حوارات الشركات",
    isBot: true,
  },
  {
    id: "bot_6",
    name: "خالد العمودي",
    avatar: "👨‍🎓",
    level: 1,
    baseXP: 0,
    currentXP: 0,
    dailyGainAvg: 110,
    specialty: "القصص والنطق A1/A2",
    streakDays: 1,
    badge: "📚 قارئ مواظب",
    isBot: true,
  },
  {
    id: "bot_7",
    name: "محمد العلي",
    avatar: "👨‍💻",
    level: 1,
    baseXP: 0,
    currentXP: 0,
    dailyGainAvg: 95,
    specialty: "كروت المراجعة والمفردات",
    streakDays: 1,
    badge: "⚡ بطل المفردات",
    isBot: true,
  },
  {
    id: "bot_8",
    name: "طارق الحربي",
    avatar: "👨‍🎨",
    level: 1,
    baseXP: 0,
    currentXP: 0,
    dailyGainAvg: 75,
    specialty: "الألعاب التعليمية والتكرار",
    streakDays: 1,
    badge: "🎮 متدرب نشط",
    isBot: true,
  },
];

export const INITIAL_COMMUNITY_POSTS: StudentPost[] = [
  {
    id: "post_1",
    studentId: "bot_1",
    studentName: "فاطمة الزهراء",
    avatar: "👩‍💼",
    level: 12,
    timeAgo: "منذ 10 دقائق",
    category: "dialogue",
    categoryLabelAr: "💬 حوارات في الشركة",
    contentAr: "أكملت للتو حوار 'مقابلة العمل والمؤهلات المهنية' وحصلت على التقييم الكامل! المصطلحات مثل Qualifications و Skillset ممتازة جداً لمقابلات الوظائف Real-life. 🚀",
    xpEarned: 120,
    likesCount: 14,
    comments: [
      {
        id: "c_1",
        authorName: "أحمد العتيبي",
        avatar: "👨‍💼",
        text: "ما شاء الله يا فاطمة! حوارات الشركات فعلاً مفيدة ومباشرة باللغة الإنجليزية.",
        timeAgo: "منذ 5 دقائق",
      },
      {
        id: "c_2",
        authorName: "سارة الشمري",
        avatar: "👩‍💻",
        text: "بالتوفيق دائماً! استمري في الصدارة 💪",
        timeAgo: "منذ دقيقتين",
      }
    ]
  },
  {
    id: "post_2",
    studentId: "bot_5",
    studentName: "أحمد العتيبي",
    avatar: "👨‍💼",
    level: 8,
    timeAgo: "منذ 25 دقيقة",
    category: "dialogue",
    categoryLabelAr: "💬 حوارات في الشركة",
    contentAr: "أنهيت حوار 'التفاوض على العقود والـ SLA' مع العملاء. التدرب على نطق مصطلحات الـ Multi-year discount والـ Uptime guarantee فرق معاي كثير بصراحة! 🔥",
    xpEarned: 130,
    likesCount: 9,
    comments: [
      {
        id: "c_3",
        authorName: "نورة البقمي",
        avatar: "👩‍🏫",
        text: "ممتاز جداً يا أحمد! النطق والتكرار التفاعلي هو أفضل طريقة.",
        timeAgo: "منذ 15 دقيقة",
      }
    ]
  },
  {
    id: "post_3",
    studentId: "bot_3",
    studentName: "سارة الشمري",
    avatar: "👩‍💻",
    level: 10,
    timeAgo: "منذ 45 دقيقة",
    category: "listening",
    categoryLabelAr: "🎧 استماع وبودكاست",
    contentAr: "استمعت للحلقة الثالثة من بودكاست B1 وطبقت أسلوب الاستماع النشط وسجلت الملاحظات. الاستماع اليومي حسن قدرتي على الفهم السريع من غير ترجمة حرفية! ✨",
    xpEarned: 95,
    likesCount: 18,
    comments: []
  },
  {
    id: "post_4",
    studentId: "bot_7",
    studentName: "محمد العلي",
    avatar: "👨‍💻",
    level: 6,
    timeAgo: "منذ ساعة واحدة",
    category: "review",
    categoryLabelAr: "📚 مراجعة الكلمات",
    contentAr: "راجعت 60 كلمة في نظام كروت التكرار المتباعد، وأكملت مرحلة التهجئة والمطابقة بدون أي أخطاء! 🎯",
    xpEarned: 105,
    likesCount: 11,
    comments: [
      {
        id: "c_4",
        authorName: "خالد العمودي",
        avatar: "👨‍🎓",
        text: "أحسنت يا بطل! التكرار المتباعد يثبت الكلمات في الذاكرة طويلة المدى.",
        timeAgo: "منذ 30 دقيقة",
      }
    ]
  },
  {
    id: "post_5",
    studentId: "bot_2",
    studentName: "ريم الغامدي",
    avatar: "👩‍🔬",
    level: 11,
    timeAgo: "منذ ساعتين",
    category: "grammar",
    categoryLabelAr: "🎓 القواعد والتمارين",
    contentAr: "أنهيت درس قواعد Past Perfect vs Present Perfect وتمارين التطبيق بنسبة دقة 100%. الشرح باللغة العربية مع الأمثلة الإنجليزية كان واضح جداً. 👌",
    xpEarned: 150,
    likesCount: 22,
    comments: []
  },
  {
    id: "post_6",
    studentId: "bot_6",
    studentName: "خالد العمودي",
    avatar: "👨‍🎓",
    level: 7,
    timeAgo: "منذ 3 ساعات",
    category: "story",
    categoryLabelAr: "📖 قصة وتحليل",
    contentAr: "قرأت قصة 'رحلة العمل في لندن' وقمت بممارسة تسجيل الصوت والنطق واستمعت للترجمة التفاعلية كلمة بكلمة. تجربة ممتعة جداً! ✈️",
    xpEarned: 115,
    likesCount: 15,
    comments: []
  }
];

/**
 * Gets or initializes the campaign start timestamp (stored in localStorage)
 */
export function getBotCampaignStartTime(): number {
  if (typeof window === "undefined") return Date.now();
  const stored = localStorage.getItem("academy_bots_campaign_start_time");
  if (!stored) {
    const now = Date.now();
    localStorage.setItem("academy_bots_campaign_start_time", String(now));
    return now;
  }
  return parseInt(stored, 10) || Date.now();
}

/**
 * Resets the bots campaign so everyone starts at 0 XP from this exact moment.
 */
export function resetBotCampaignToZero(): number {
  const now = Date.now();
  if (typeof window !== "undefined") {
    localStorage.setItem("academy_bots_campaign_start_time", String(now));
  }
  return now;
}

/**
 * Calculates dynamically simulated progress for student bots starting from 0 XP today.
 * Points increase in discrete chunks (50, 100, 150, 200, 300, 500 XP) during each bot's
 * specific daily study hour, with varying daily gains (e.g., Day 1: 300 XP, Day 2: 50 XP, Day 3: 500 XP).
 */
export function getUpdatedBotsWithDynamicXP(): StudentBot[] {
  const startTime = getBotCampaignStartTime();
  const now = new Date();
  const nowMs = now.getTime();
  const elapsedMs = Math.max(0, nowMs - startTime);
  const elapsedHours = elapsedMs / (1000 * 60 * 60);
  const currentDayIndex = Math.floor(elapsedHours / 24);
  const currentHour = now.getHours();

  // Small organic session gains per study chunk (e.g., 10, 15, 25, 30, 40, 50 XP)
  const CHUNK_OPTIONS = [15, 25, 30, 40, 50, 60, 75];

  return INITIAL_STUDENT_BOTS.map((bot, index) => {
    // Scheduled study hour during the day (e.g. 7 AM, 9 AM, 11 AM, 1 PM, 3 PM...)
    const botStudyHour = (7 + (index * 2)) % 24;

    let totalCampaignXP = 0;
    let todayXP = 0;
    let last7DaysXP = 0;
    let last30DaysXP = 0;

    // Base initial XP for day 0 (starts very small so real users can easily reach #1)
    const dayZeroBase = Math.max(5, (10 - index) * 5); // 50, 45, 40, 35, 30, 25...

    for (let day = 0; day <= currentDayIndex; day++) {
      const seed = Math.abs(Math.sin((day + 1) * 37 + (index + 1) * 19) * 10000);
      const chunkIndex = Math.floor(seed) % CHUNK_OPTIONS.length;
      const dayGainChunk = CHUNK_OPTIONS[chunkIndex];

      if (day < currentDayIndex) {
        totalCampaignXP += dayGainChunk;
        if (currentDayIndex - day <= 7) last7DaysXP += dayGainChunk;
        if (currentDayIndex - day <= 30) last30DaysXP += dayGainChunk;
      } else {
        // Current day
        const isPastBotHour = currentHour >= botStudyHour;
        if (isPastBotHour) {
          todayXP = dayZeroBase + dayGainChunk;
        } else {
          todayXP = dayZeroBase + Math.floor(dayGainChunk * 0.3);
        }

        totalCampaignXP += todayXP;
        last7DaysXP += todayXP;
        last30DaysXP += todayXP;
      }
    }

    const dailyTotal = todayXP;
    const weeklyTotal = Math.max(dailyTotal, last7DaysXP);
    const monthlyTotal = Math.max(weeklyTotal, last30DaysXP);
    const allTimeTotal = Math.max(monthlyTotal, bot.baseXP + totalCampaignXP);

    const calculatedLevel = Math.max(1, Math.floor(allTimeTotal / 300) + 1);
    const calculatedStreak = Math.max(1, currentDayIndex + 1);

    return {
      ...bot,
      currentXP: dailyTotal,
      dailyXP: dailyTotal,
      weeklyXP: weeklyTotal,
      monthlyXP: monthlyTotal,
      allTimeXP: allTimeTotal,
      level: calculatedLevel,
      streakDays: calculatedStreak,
    };
  });
}
