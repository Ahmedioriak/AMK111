/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ListeningVideo {
  id: string;
  title: string;
  arabicTitle: string;
  youtubeId: string;
  level: "a1" | "a2" | "b1" | "b2" | "c1";
  description: string;
  arabicDescription: string;
  notes: { en: string; ar: string }[];
}

export const DEFAULT_LISTENING_VIDEOS: ListeningVideo[] = [
  {
    id: "listen_1",
    title: "Basic English Greetings & Introductions",
    arabicTitle: "التحيات والتعارف الأساسي بالإنجليزية",
    youtubeId: "W8XgA9mDRE4",
    level: "a1",
    description: "Learn how to greet people, introduce yourself, and exchange basic information politely.",
    arabicDescription: "تعلم كيفية إلقاء التحية، والتعريف بنفسك، وتبادل المعلومات الشخصية الأساسية بأدب.",
    notes: [
      { en: "Good morning / afternoon / evening", ar: "صباح الخير / بعد الظهر / المساء" },
      { en: "How are you? - I am doing well, thank you.", ar: "كيف حالك؟ - أنا بخير، شكراً لك." },
      { en: "What is your name? - My name is...", ar: "ما اسمك؟ - اسمي هو..." },
      { en: "Nice to meet you! - Nice to meet you too.", ar: "سررت بلقائك! - سررت بلقائك أيضاً." }
    ]
  },
  {
    id: "listen_2",
    title: "Daily Habits & Routines Vocabulary",
    arabicTitle: "العادات اليومية والأنشطة الروتينية",
    youtubeId: "1K8bY9u3Csw",
    level: "a1",
    description: "Listen to native pronunciation of daily habits, breakfast items, and telling the time in English.",
    arabicDescription: "استمع إلى النطق السليم للعادات اليومية، ومكونات وجبة الفطور، وقراءة الوقت بالإنجليزية.",
    notes: [
      { en: "Wake up / Get up early", ar: "الاستيقاظ من النوم / النهوض مبكراً" },
      { en: "Brush teeth / Wash face", ar: "تنظيف الأسنان بالفرشاة / غسل الوجه" },
      { en: "Eat breakfast / Drink tea", ar: "تناول وجبة الفطور / شرب الشاي" },
      { en: "Go to work / school", ar: "الذهاب إلى العمل / المدرسة" }
    ]
  },
  {
    id: "listen_3",
    title: "Ordering Drinks at a Coffee Shop",
    arabicTitle: "طلب المشروبات في المقهى بالإنجليزية",
    youtubeId: "8uB33pS73oU",
    level: "a1",
    description: "Listen to a simple dialogue between a customer and a barista ordering coffees and pastries.",
    arabicDescription: "استمع إلى حوار بسيط بين زبون ومعد القهوة لطلب القهوة والحلويات بالإنجليزية.",
    notes: [
      { en: "Can I have a hot coffee, please?", ar: "هل يمكنني الحصول على قهوة ساخنة من فضلك؟" },
      { en: "Small, medium, or large size?", ar: "حجم صغير، متوسط، أم كبير؟" },
      { en: "Anything else to eat? - A chocolate cookie.", ar: "أي شيء آخر للأكل؟ - كعكة شوكولاتة." },
      { en: "How much is it? - That will be $5.50.", ar: "كم السعر؟ - سيكون الحساب 5.50 دولارات." }
    ]
  },
  {
    id: "listen_4",
    title: "Asking for and Giving Simple Directions",
    arabicTitle: "السؤال وإعطاء الاتجاهات البسيطة",
    youtubeId: "e8_i_vEv7xM",
    level: "a2",
    description: "Listen to common phrases for finding places like hospitals, schools, and coffee shops on a map.",
    arabicDescription: "استمع إلى العبارات الأكثر شيوعاً لتحديد الأماكن كالمستشفى، المدرسة، والمقهى على الخريطة.",
    notes: [
      { en: "Excuse me, where is the nearest library?", ar: "معذرةً، أين تقع أقرب مكتبة?" },
      { en: "Go straight / Turn left / Turn right", ar: "اذهب مباشرة / انعطف يساراً / انعطف يميناً" },
      { en: "It is next to the supermarket.", ar: "إنه يقع بجوار السوبرماركت." },
      { en: "Is it far from here? - No, just 5 minutes.", ar: "هل هو بعيد من هنا؟ - لا، فقط 5 دقائق." }
    ]
  },
  {
    id: "listen_5",
    title: "A Job Interview Dialogue",
    arabicTitle: "حوار مقابلة عمل تفاعلي",
    youtubeId: "78mY_hS-r1s",
    level: "b1",
    description: "Listen to a structured conversation between an interviewer and a candidate discussing skills and experience.",
    arabicDescription: "استمع إلى حوار منظم بين مسؤول مقابلات ومرشح يناقشان المهارات والخبرات السابقة بالإنجليزية.",
    notes: [
      { en: "Tell me about your previous work experience.", ar: "أخبرني عن خبرتك العملية السابقة." },
      { en: "What are your main strengths? - I am detail-oriented.", ar: "ما هي نقاط قوتك الرئيسية؟ - أنا دقيق في التفاصيل." },
      { en: "Why do you want to join our company?", ar: "لماذا ترغب في الانضمام إلى شركتنا؟" },
      { en: "I am looking forward to hearing from you.", ar: "أنا أتطلع بشوق لسماع ردكم." }
    ]
  },
  {
    id: "listen_6",
    title: "Debating the Future of Technology",
    arabicTitle: "مناظرة حول مستقبل التكنولوجيا",
    youtubeId: "J88-E0gS_u8",
    level: "b2",
    description: "Practice your listening with a discussion about automation, job opportunities, and societal impacts.",
    arabicDescription: "تدرب على الاستماع من خلال مناقشة حول الأتمتة، وفرص العمل، والتأثيرات المجتمعية للتكنولوجيا الحديثة.",
    notes: [
      { en: "In my opinion, technology empowers creative expression.", ar: "في رأيي، تعمل التكنولوجيا على تمكين التعبير الإبداعي." },
      { en: "That is a valid point, but we must consider automation risks.", ar: "هذه نقطة وجيهة، ولكن يجب أن نأخذ في الاعتبار مخاطر الأتمتة." },
      { en: "Artificial intelligence drives economic growth.", ar: "الذكاء الاصطناعي يدفع عجلة النمو الاقتصادي." },
      { en: "We need to address these challenges responsibly.", ar: "نحن بحاجة إلى مواجهة هذه التحديات بمسؤولية." }
    ]
  }
];

export function getYouTubeDirectUrl(youtubeId: string): string {
  if (!youtubeId) return "https://www.youtube.com";
  if (youtubeId.includes("list=")) {
    const listId = youtubeId.split("list=")[1];
    return `https://www.youtube.com/playlist?list=${listId}`;
  }
  return `https://www.youtube.com/watch?v=${youtubeId}`;
}

export function getYouTubeEmbedUrl(youtubeId: string): string {
  if (!youtubeId) return "";
  const clean = youtubeId.trim();
  if (clean.startsWith("videoseries?list=")) {
    return `https://www.youtube.com/embed/${clean}`;
  }
  if (clean.includes("list=")) {
    const match = clean.match(/list=([^&]+)/);
    const listId = match ? match[1] : clean;
    return `https://www.youtube.com/embed/videoseries?list=${listId}`;
  }
  return `https://www.youtube.com/embed/${clean}`;
}

/**
 * Robust helper to extract a 11-character YouTube Video ID from any standard link.
 */
export function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  
  // Clean spaces
  const cleanUrl = url.trim();

  // If already a videoseries query format
  if (cleanUrl.startsWith("videoseries?list=")) {
    return cleanUrl;
  }

  // Check if it's a playlist link
  if (cleanUrl.includes("list=")) {
    const playlistMatch = cleanUrl.match(/[?&]list=([^&]+)/);
    if (playlistMatch && playlistMatch[1]) {
      return `videoseries?list=${playlistMatch[1]}`;
    }
  }
  
  // Check if it's already an 11-character ID
  if (cleanUrl.length === 11 && !cleanUrl.includes("/") && !cleanUrl.includes("?")) {
    return cleanUrl;
  }
  
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = cleanUrl.match(regExp);
  
  if (match && match[2].length === 11) {
    return match[2];
  }
  
  return null;
}

export const PODCAST_VIDEO_IDS = [
  "1MlCljkLBJk",
  "h9WhlWOs01U",
  "OxufdLkEQ08",
  "_oT088zf-e0",
  "XmklPsdjHiQ",
  "V067xXI8m5Y",
  "QQWgq3-lnOE",
  "XwCY5c5W4xg",
  "Xi-dj49TANY",
  "m1DQ-09KsBk",
  "74TSsr7ly_Y",
  "PNuvWGt2nNY",
  "gnzHwffKQIU",
  "hzjJrOP56-c",
  "BVc7hQOUwtU",
  "_ZlgsVZ_9O0",
  "FR6uP4hSVag",
  "7IpKpN8rKmU",
  "ko3e6X8B2NU",
  "5_h3WRswAx8",
  "KYgcQisi3uQ",
  "UHQCpQ5YwoY",
  "XJptOnUjYq8",
  "XJptOnUjYq8",
  "6yuATUmqM0A",
  "wC2N-0LYp20",
  "HJh0Sp4ZGNg",
  "_OzRiKpIXZo",
  "J7UYkE7pHGI",
  "LYEcIvp5Gio",
  "bKBtvEx2ILM",
  "6FMvmjtCD6Y",
  "7NN3affCwf8",
  "CHFwnffSWv8",
  "z228YPYvEx4",
  "T97w1-ThqGA",
  "tUTwa8-3EFY",
  "GXMMd1MyLRk",
  "-7Wh8XWgKpw",
  "HEevRu4JrYs",
  "katZB2B9le0",
  "SZ0nkfMALNg"
];

export const PODCAST_EPISODES: ListeningVideo[] = Array.from({ length: 42 }, (_, i) => {
  const index = 42 - i;
  const displayIndex = i + 1;
  const ytId = (index - 1) < PODCAST_VIDEO_IDS.length
    ? PODCAST_VIDEO_IDS[index - 1]
    : `videoseries?list=PLczgidkfFP2N7DVMu19XU7iamg5-Hw9g2&index=${index - 1}`;
  return {
    id: `podcast_ep_${index}`,
    title: `Lesson ${displayIndex}: English Learning Podcast`,
    arabicTitle: `درس ${displayIndex}: بودكاست تعلم الإنجليزية`,
    youtubeId: ytId,
    level: "a1",
    description: `Lesson ${displayIndex} of the comprehensive English Learning Podcast for beginners. Practice listening to clean native speech, follow along, and learn key words.`,
    arabicDescription: `الدرس ${displayIndex} من بودكاست تعلم اللغة الإنجليزية الشامل للمبتدئين. تدرب على الاستماع لنطق متحدثين أصليين وتتبع الكلمات الرئيسية.`,
    notes: [
      { en: "Listen to the complete lesson for optimal immersion.", ar: "استمع إلى الدرس كاملاً لتحقيق أقصى درجات الانغماس اللغوي." },
      { en: "Pay close attention to word emphasis and intonation.", ar: "انتبه بشدة لمواضع النبر والتشديد والتنغيم الصوتي." },
      { en: "Try to mimic the narrator's vocal flow.", ar: "حاول محاكاة التدفق الصوتي للمتحدث." }
    ]
  };
});

export const A2_PODCAST_VIDEO_IDS = [
  "VmAB7dRyZWk",
  "EqXIiQxoQkg",
  "zK0a3NAwiOA",
  "iyfj2Wmq1qk",
  "ZE0CGl2uxoM",
  "8E7jN3ZxZ_Y",
  "gqeLNqvEGvg",
  "RMuLNloGi4M",
  "1HdYznKdcZA",
  "CeUkOqP18VM",
  "Um-27xIo-SQ",
  "YwYSNwFpJw0",
  "INk5JNzYw70",
  "oTiCA2zsu2s",
  "5F9vHo-io6E",
  "_ybV9mEKA0Y",
  "KROOc21eKZs",
  "knsLv5PAN2M",
  "1xdNN5wis1o",
  "5gXr5QuSvUM",
  "qehcr5cQMcU",
  "Rpqj98aph7g",
  "DrThdkXf1z0",
  "WLYhm0405nQ",
  "zdigZFN_lqc",
  "eeDUF1HnrjQ",
  "MhtXjMOxr3k",
  "v9WjAqO30Wc",
  "M1xnRgbO_DA",
  "n74dooaz6EU",
  "JI_kkTPaOFI",
  "Q9iN3mJE7vU",
  "YvcpK4loX0c",
  "os7UYmvKhVI",
  "3FC98e4huOA",
  "UJJnW2bx00g",
  "d12FsMgdr04",
  "smQkmwZhVjg",
  "n7_qqUv6bDs",
  "TjbY0KBiQBQ"
];

export const PODCAST_EPISODES_A2: ListeningVideo[] = A2_PODCAST_VIDEO_IDS.map((ytId, i) => {
  const displayIndex = i + 1;
  return {
    id: `podcast_a2_ep_${displayIndex}`,
    title: `Lesson ${displayIndex}: A2 English Listening Lesson`,
    arabicTitle: `درس ${displayIndex}: كورس الاستماع المستوى A2`,
    youtubeId: ytId,
    level: "a2",
    description: `Lesson ${displayIndex} of the A2 Elementary English Listening Series. Practice listening to clear dialogues and everyday English.`,
    arabicDescription: `الدرس ${displayIndex} من كورس الاستماع للمستوى الابتدائي A2. تدرب على الاستماع للمحادثات الواضحة واللغة اليومية.`,
    notes: [
      { en: "Listen to the complete lesson for optimal immersion.", ar: "استمع إلى الدرس كاملاً لتحقيق أقصى درجات الانغماس اللغوي." },
      { en: "Pay close attention to key vocabulary and phrases.", ar: "انتبه بشدة للمفردات والعبارات الرئيسية." },
      { en: "Repeat sentences out loud to improve fluency.", ar: "كرر الجمل بصوت عالٍ لتحسين الفصاحة والنطق." }
    ]
  };
});

export const PODCAST_EPISODES_B1: ListeningVideo[] = [
  {
    id: "podcast_b1_main_playlist",
    title: "Official B1 English Listening Playlist - All Episodes",
    arabicTitle: "سلسلة B1 الرئيسية: جميع المقاطع والحوارات لتدريب الاستماع (قائمة التشغيل الكاملة)",
    youtubeId: "videoseries?list=PLEknBHypyDzP1VCQufIvK04xsqml9ZvY_",
    level: "b1",
    description: "Comprehensive B1 listening series featuring authentic English stories, dialogues, and natural conversations. Click play to watch all videos in the playlist in sequence.",
    arabicDescription: "سلسلة B1 الكاملة للاستماع والمحادثة المعتمدة. تحتوي على جميع المقاطع والقصص والحوارات اليومية. انقر لبدء مشاهدة القائمة بالكامل بالترتيب.",
    notes: [
      { en: "Watch the videos in sequence using the built-in playlist queue.", ar: "شاهد مقاطع قائمة التشغيل بالتسلسل باستخدام مشغل الفيديو التفاعلي." },
      { en: "Listen actively for intermediate vocabulary, sentence structures, and idiom usage.", ar: "استمع بتركيز لتحديد المفردات المتوسطة وتركيب الجمل والمصطلحات." },
      { en: "Use the YouTube controls inside the player to navigate between episodes in this playlist.", ar: "استخدم أدوات التصفح داخل مشغل الفيديو للتنقل بين جميع حلقات القائمة." }
    ]
  },
  {
    id: "podcast_b1_v1",
    title: "Lesson 1: B1 English Story & Listening Practice",
    arabicTitle: "درس 1: قصة استماع تفاعلية للمستوى المتوسط B1",
    youtubeId: "rytb0uaCWNE",
    level: "b1",
    description: "Engaging B1 audio story to develop natural listening comprehension and sentence structures.",
    arabicDescription: "قصة صوتية ممتعة للمستوى المتوسط B1 لتطوير الاستماع وفهم تركيب الجمل الطبيعية.",
    notes: [
      { en: "Listen to sentence cadence and intonation.", ar: "استمع لنبرة الصوت وإيقاع الجملة." },
      { en: "Identify key intermediate words in context.", ar: "حدد الكلمات المتوسطة المهمة في سياق الجملة." }
    ]
  },
  {
    id: "podcast_b1_v2",
    title: "Lesson 2: Intermediate Audio Story Immersion",
    arabicTitle: "درس 2: انغماس مع قصة إنجليزية متوسطة",
    youtubeId: "UowdjSpnd9c",
    level: "b1",
    description: "Practice your listening comprehension with real-speed intermediate stories.",
    arabicDescription: "تدرب على الفهم والاستماع مع قصص متوسطة بالسرعة الطبيعية للحديث.",
    notes: [
      { en: "Focus on understanding without translating word-for-word.", ar: "ركز على الفهم العام دون الترجمة الحرفية لكل كلمة." }
    ]
  },
  {
    id: "podcast_b1_v3",
    title: "Lesson 3: Natural English Dialogues & Conversations",
    arabicTitle: "درس 3: حوارات ومحادثات إنجليزية طبيعية",
    youtubeId: "c62G4rUbCw4",
    level: "b1",
    description: "Conversational listening practice featuring everyday topics and expressions.",
    arabicDescription: "ممارسة الاستماع للمحادثات مع التركيز على المواضيع والتعبيرات اليومية.",
    notes: [
      { en: "Notice connected speech and linking words.", ar: "لاحظ نطق الكلمات المتصلة وأدوات الربط." }
    ]
  },
  {
    id: "podcast_b1_v4",
    title: "Lesson 4: Daily Life Situation Listening",
    arabicTitle: "درس 4: مواقف الحياة اليومية والاستماع التفاعلي",
    youtubeId: "lY3E7dVm22A",
    level: "b1",
    description: "Improve your ear for English in common social and daily scenarios.",
    arabicDescription: "طور قدرتك الاستماعية في المواقف الاجتماعية والروتينية اليومية.",
    notes: [
      { en: "Repeat expressions out loud after the speaker.", ar: "كرر التعبيرات بصوت عالٍ بعد المتحدث." }
    ]
  },
  {
    id: "podcast_b1_v5",
    title: "Lesson 5: B1 Vocabulary & Story Comprehension",
    arabicTitle: "درس 5: المفردات واستيعاب القصة للمستوى B1",
    youtubeId: "imxbPy0jxhQ",
    level: "b1",
    description: "Build intermediate vocabulary while following a captivating audio narrative.",
    arabicDescription: "ابنِ حصيلتك من المفردات المتوسطة أثناء متابعة سرد صوتی ممتع.",
    notes: [
      { en: "Write down 3 new phrases you hear in this video.", ar: "اكتب 3 عبارات جديدة تسمعها في هذا الفيديو." }
    ]
  },
  {
    id: "podcast_b1_v6",
    title: "Lesson 6: English Conversation & Fluency Builder",
    arabicTitle: "درس 6: بناء الطلاقة والمحادثة الإنجليزية",
    youtubeId: "3hZGhuXHOtQ",
    level: "b1",
    description: "Train your brain to think in English through active listening practice.",
    arabicDescription: "درّب عقلك على التفكير بالإنجليزية من خلال ممارسة الاستماع النشط.",
    notes: [
      { en: "Pay attention to context clues when encountering new words.", ar: "انتبه إلى الأدلة السياقية عند سماع كلمات جديدة." }
    ]
  },
  {
    id: "podcast_b1_v7",
    title: "Lesson 7: Story-based Intermediate Audio Practice",
    arabicTitle: "درس 7: تدريب استماع قائم على القصص المتوسطة",
    youtubeId: "Z7tliYAncjQ",
    level: "b1",
    description: "Learn how native speakers connect sentences and express feelings.",
    arabicDescription: "تعلم كيف يربط المتحدثون الأصليون الجمل ويعبرون عن المشاعر.",
    notes: [
      { en: "Observe the stress patterns on key verbs.", ar: "لاحظ مواضع التشديد على الأفعال الرئيسية." }
    ]
  },
  {
    id: "podcast_b1_v8",
    title: "Lesson 8: Real English Dialogues Immersion",
    arabicTitle: "درس 8: انغماس في حوارات إنجليزية حقيقية",
    youtubeId: "IZyRR8Y4ZTA",
    level: "b1",
    description: "Authentic dialogue practice to expand listening confidence.",
    arabicDescription: "ممارسة حوارات حقيقية لتوسيع ثقتك في الاستماع والفهم.",
    notes: [
      { en: "Listen once for general meaning, then replay for details.", ar: "استمع مرة للمعنى العام، ثم أعد التشغيل للتفاصيل." }
    ]
  },
  {
    id: "podcast_b1_v9",
    title: "Lesson 9: Practical B1 English Conversation",
    arabicTitle: "درس 9: محادثة عملية للمستوى المتوسط B1",
    youtubeId: "WkFifAKhiOo",
    level: "b1",
    description: "Enhance your conversational grammar and natural phrasing.",
    arabicDescription: "حسن قواعد المحادثة والتراكيب اللغوية الطبيعية.",
    notes: [
      { en: "Take note of questions asked in the dialogue.", ar: "سجل الأسئلة المطروحة في الحوار." }
    ]
  },
  {
    id: "podcast_b1_v10",
    title: "Lesson 10: Everyday Expressions & Dialogues",
    arabicTitle: "درس 10: تعبيرات وحوارات الحياة اليومية",
    youtubeId: "WhBjFv8Sl3Q",
    level: "b1",
    description: "Discover functional English expressions for B1 level speakers.",
    arabicDescription: "اكتشف تعبيرات إنجليزية وظيفية لمحدثي المستوى B1.",
    notes: [
      { en: "Practice shadowing for 2 minutes after watching.", ar: "مارس الظل لمدة دقيقتين بعد المشاهدة." }
    ]
  },
  {
    id: "podcast_b1_v11",
    title: "Lesson 11: Intermediate Story Shadowing Session",
    arabicTitle: "درس 11: جلسة محاكاة واستماع لقصة متوسطة",
    youtubeId: "elNTOIkodRY",
    level: "b1",
    description: "Improve both listening comprehension and speech accent.",
    arabicDescription: "حسن كلاً من الفهم الاستماعي واللكنة الصادحة.",
    notes: [
      { en: "Focus on clear vowel pronunciation.", ar: "ركز على النطق الواضح للأصوات المتحركة." }
    ]
  },
  {
    id: "podcast_b1_v12",
    title: "Lesson 12: B1 English Short Story Listening",
    arabicTitle: "درس 12: قصة إنجليزية قصيرة للمستوى B1",
    youtubeId: "ZKnxkEDO3vY",
    level: "b1",
    description: "Short story listening tailored for intermediate English learners.",
    arabicDescription: "قصة قصيرة مصممة خصيصاً لمتعلمي الإنجليزية في المستوى المتوسط.",
    notes: [
      { en: "Identify the main characters and plot points.", ar: "حدد الشخصيات الرئيسية وحبكة القصة." }
    ]
  },
  {
    id: "podcast_b1_v13",
    title: "Lesson 13: Listening & Pronunciation Masterclass",
    arabicTitle: "درس 13: ماستركلاس الاستماع والنطق B1",
    youtubeId: "i2zbvx3vOb0",
    level: "b1",
    description: "Refine listening skill and natural pronunciation rules.",
    arabicDescription: "صقل مهارة الاستماع وتعرف على قواعد النطق الطبيعي.",
    notes: [
      { en: "Pay attention to silent letters and reduced vowels.", ar: "انتبه للحروف الصامتة والأصوات المخففة." }
    ]
  },
  {
    id: "podcast_b1_v14",
    title: "Lesson 14: Daily Life Conversations & Phrases",
    arabicTitle: "درس 14: محادثات وعبارات الحياة اليومية",
    youtubeId: "dR_PL4cGv3Y",
    level: "b1",
    description: "Conversations covering work, travel, and personal hobbies.",
    arabicDescription: "محادثات تغطي مواضيع العمل، السفر، والهوايات الشخصية.",
    notes: [
      { en: "Focus on how opinions are expressed politely.", ar: "ركز على كيفية إبداء الآراء بأسلوب مهذب." }
    ]
  },
  {
    id: "podcast_b1_v15",
    title: "Lesson 15: Intermediate Listening Fluency Practice",
    arabicTitle: "درس 15: تمارين طلاقة الاستماع المتوسطة",
    youtubeId: "FZK7ZznYtCs",
    level: "b1",
    description: "Practice listening to native speed speech effortlessly.",
    arabicDescription: "تدرب على الاستماع للحديث بالسرعة الطبيعية بكل سهولة.",
    notes: [
      { en: "Relax and let your brain catch key words first.", ar: "استرخِ ودع عقلك يستوعب الكلمات المفتاحية أولاً." }
    ]
  },
  {
    id: "podcast_b1_v16",
    title: "Lesson 16: B1 Audio Comprehension Lesson",
    arabicTitle: "درس 16: درس الاستيعاب الصوتي للمستوى B1",
    youtubeId: "XXXKTHpjiS0",
    level: "b1",
    description: "Structured audio exercise to test and boost listening recall.",
    arabicDescription: "تمرين صوتی منظم لاختبار وتعزيز التذكر الاستماعي.",
    notes: [
      { en: "Try summarizing the story in 2 sentences.", ar: "حاول تلخيص القصة في جملتين." }
    ]
  },
  {
    id: "podcast_b1_v17",
    title: "Lesson 17: Interactive Audio Immersion Practice",
    arabicTitle: "درس 17: ممارسة الانغماس الصوتي التفاعلي",
    youtubeId: "DE8jPiST-O0",
    level: "b1",
    description: "Immerse yourself in authentic intermediate English audio.",
    arabicDescription: "انغمس في تسجيلات صوتية إنجليزية متوسطة وموثوقة.",
    notes: [
      { en: "Listen to the tone of voice and emotional nuances.", ar: "استمع لنبرة الصوت والدلالات العاطفية." }
    ]
  },
  {
    id: "podcast_b1_v18",
    title: "Lesson 18: Intermediate Listening Skills Builder",
    arabicTitle: "درس 18: بناء مهارات الاستماع للمستوى B1",
    youtubeId: "5yCB0RydseI",
    level: "b1",
    description: "Step-by-step listening drills for developing confidence.",
    arabicDescription: "تمارين استماع متدرجة لبناء الثقة والتمكن.",
    notes: [
      { en: "Challenge yourself by closing your eyes and just listening.", ar: "تحدَّ نفسك بإغلاق عينيك والاستماع فقط." }
    ]
  },
  {
    id: "podcast_b1_v19",
    title: "Lesson 19: Natural Speed English Dialogues",
    arabicTitle: "درس 19: حوارات إنجليزية بالسرعة الطبيعية",
    youtubeId: "F0M7LMzKohU",
    level: "b1",
    description: "Listen to spontaneous dialogues recorded at normal pace.",
    arabicDescription: "استمع لحوارات عفوية مسجلة بالسرعة العادية للمتحدثين.",
    notes: [
      { en: "Identify transitional words like 'however' and 'actually'.", ar: "حدد كلمات الانتقال مثل 'however' و 'actually'." }
    ]
  },
  {
    id: "podcast_b1_v20",
    title: "Lesson 20: B1 English Audio Story Session",
    arabicTitle: "درس 20: جلسة قصة صوتية للمستوى المتوسط B1",
    youtubeId: "G9NESLGh-j4",
    level: "b1",
    description: "Captivating story session tailored for B1 comprehension.",
    arabicDescription: "جلسة قصة مشوقة مصممة للاستيعاب في المستوى B1.",
    notes: [
      { en: "Enjoy the narration and focus on the story flow.", ar: "استمتع بالسرد وركز على تسلسل القصة." }
    ]
  },
  {
    id: "podcast_b1_v21",
    title: "Lesson 21: Practical English Audio Immersion",
    arabicTitle: "درس 21: انغماس صوتی عملي في الإنجليزية",
    youtubeId: "euw_Q75hRl0",
    level: "b1",
    description: "Practice listening to real situations and spoken topics.",
    arabicDescription: "تدرب على الاستماع لمواقف ومواضيع منطوقة من واقع الحياة.",
    notes: [
      { en: "Focus on how questions and answers connect.", ar: "ركز على ترابط الأسئلة والأجوبة." }
    ]
  },
  {
    id: "podcast_b1_v22",
    title: "Lesson 22: Advanced Intermediate Listening Drills",
    arabicTitle: "درس 22: تمارين استماع للمستوى المتوسط المتقدم",
    youtubeId: "agojJqOwmcY",
    level: "b1",
    description: "Challenging B1 audio exercises to sharpen auditory precision.",
    arabicDescription: "تمارين صوتية ممتازة لزيادة الدقة والتركيز الاستماعي.",
    notes: [
      { en: "Listen carefully to verb tense variations.", ar: "استمع بدقة لاختلاف أزمنة الأفعال." }
    ]
  },
  {
    id: "podcast_b1_v23",
    title: "Lesson 23: English Conversations & Narrative Stories",
    arabicTitle: "درس 23: محادثات وقصص سردية بالإنجليزية",
    youtubeId: "05Q99HmlE6g",
    level: "b1",
    description: "Narrative storytelling paired with everyday conversations.",
    arabicDescription: "سرد قصصي مدمج مع محادثات الحياة اليومية.",
    notes: [
      { en: "Notice descriptive adjectives used in story scenes.", ar: "لاحظ الصفات الوصفية المستخدمة في مشاهد القصة." }
    ]
  },
  {
    id: "podcast_b1_v24",
    title: "Lesson 24: B1 Listening Comprehension Practice",
    arabicTitle: "درس 24: ممارسة الاستيعاب والإنصات B1",
    youtubeId: "a_9M3WgPtGU",
    level: "b1",
    description: "Comprehensive listening practice to reinforce intermediate skills.",
    arabicDescription: "تدريب استماعي شامل لتعزيز مهارات المستوى المتوسط.",
    notes: [
      { en: "Repeat key phrases aloud for muscle memory.", ar: "كرر العبارات الرئيسية بصوت عالٍ لبناء الذاكرة العضلية." }
    ]
  },
  {
    id: "podcast_b1_v25",
    title: "Lesson 25: Intermediate Vocabulary & Listening",
    arabicTitle: "درس 25: المفردات المتوسطة والاستماع التفاعلي",
    youtubeId: "zkQG4v_o-zc",
    level: "b1",
    description: "Combine new vocabulary acquisition with listening practice.",
    arabicDescription: "اجمع بين اكتساب المفردات الجديدة وممارسة الاستماع.",
    notes: [
      { en: "Record yourself pronouncing 3 sentences from this video.", ar: "سجل لنفسك نطق 3 جمل من هذا الفيديو." }
    ]
  },
  {
    id: "podcast_b1_v26",
    title: "Lesson 26: Intermediate Story Immersion Session",
    arabicTitle: "درس 26: جلسة انغماس في القصة المتوسطة",
    youtubeId: "a_DF4MzXOvs",
    level: "b1",
    description: "Immerse yourself in rich narrative story dialogues.",
    arabicDescription: "انغمس في حوارات وسرد قصصي إنجليزي غني.",
    notes: [
      { en: "Listen to the emotion and pauses in speech.", ar: "استمع للانفعالات والوقفات السكتية في الحديث." }
    ]
  },
  {
    id: "podcast_b1_v27",
    title: "Lesson 27: Fluency & Pronunciation Practice B1",
    arabicTitle: "درس 27: تدريب النطق والطلاقة B1",
    youtubeId: "59WjbH4ndG4",
    level: "b1",
    description: "Practice smooth English pronunciation and sentence rhythm.",
    arabicDescription: "تدرب على النطق السلس وإيقاع الجمل الإنجليزية.",
    notes: [
      { en: "Pay attention to word stress in compound words.", ar: "انتبه إلى النبر في الكلمات المركبة." }
    ]
  },
  {
    id: "podcast_b1_v28",
    title: "Lesson 28: Daily Life Conversations in English",
    arabicTitle: "درس 28: محادثات الحياة اليومية بالإنجليزية",
    youtubeId: "l_pnIWdRuSs",
    level: "b1",
    description: "Everyday dialogues for shopping, socializing, and routines.",
    arabicDescription: "حوارات يومية للتسوق، التواصل الاجتماعي، والروتين.",
    notes: [
      { en: "Learn useful filler words native speakers use.", ar: "تعلم كلمات ملء الفراغ التي يستخدمها المتحدثون الأصليون." }
    ]
  },
  {
    id: "podcast_b1_v29",
    title: "Lesson 29: Intermediate Audio Dialogue Practice",
    arabicTitle: "درس 29: ممارسة الحوار الصوتي للمستوى المتوسط",
    youtubeId: "zXwLkthrl8g",
    level: "b1",
    description: "Engaging audio dialogue exercise to expand comprehension.",
    arabicDescription: "تمرين حوار صوتی ممتع لتوسيع الاستيعاب والفهم.",
    notes: [
      { en: "Listen for polite requests and responses.", ar: "استمع للطلبات والإجابات المهذبة." }
    ]
  },
  {
    id: "podcast_b1_v30",
    title: "Lesson 30: B1 English Listening Masterclass",
    arabicTitle: "درس 30: ماستركلاس الاستماع للمستوى B1",
    youtubeId: "Li4w7KntBPQ",
    level: "b1",
    description: "Masterclass audio lesson covering rich intermediate phrases.",
    arabicDescription: "درس ماستركلاس صوتی يغطي عبارات متوسطة غنية.",
    notes: [
      { en: "Review new idioms presented in the lesson.", ar: "راجع المصطلحات والتعابير المجهزة في الدرس." }
    ]
  },
  {
    id: "podcast_b1_v31",
    title: "Lesson 31: Natural Spoken English Audio Lesson",
    arabicTitle: "درس 31: الإنجليزية المنطوقة طبيعياً B1",
    youtubeId: "QcFMuKd5y-E",
    level: "b1",
    description: "Listen to natural spoken English cadence and sentence linking.",
    arabicDescription: "استمع لتدفق الإنجليزية المنطوقة وترابط الجمل.",
    notes: [
      { en: "Focus on how sentences flow together.", ar: "ركز على كيفية تدفق الجمل مع بعضها." }
    ]
  },
  {
    id: "podcast_b1_v32",
    title: "Lesson 32: B1 English Story & Vocabulary Session",
    arabicTitle: "درس 32: قصة ومفردات المستوى المتوسط B1",
    youtubeId: "Tl3jlEG9YBk",
    level: "b1",
    description: "Rich story listening practice to expand vocabulary.",
    arabicDescription: "تمرين استماع قصصي غني لتوسيع الحصيلة اللغوية.",
    notes: [
      { en: "Identify cause and effect phrases in the story.", ar: "حدد عبارات السبب والنتيجة في القصة." }
    ]
  },
  {
    id: "podcast_b1_v33",
    title: "Lesson 33: Intermediate Listening Challenge",
    arabicTitle: "درس 33: تحدي الاستماع للمستوى المتوسط",
    youtubeId: "j3c8tgRxtdk",
    level: "b1",
    description: "Test your ears with an engaging audio exercise.",
    arabicDescription: "اختبر قدرتك الاستماعية مع تمرين صوتی ممتع.",
    notes: [
      { en: "Check how many details you remember on first pass.", ar: "تحقق من عدد التفاصيل التي تتذكرها من المرة الأولى." }
    ]
  },
  {
    id: "podcast_b1_v34",
    title: "Lesson 34: Daily Life Dialogues & Interactive Practice",
    arabicTitle: "درس 34: حوارات الحياة اليومية والتمارين التفاعلية",
    youtubeId: "1r7nV-ImhQM",
    level: "b1",
    description: "Interactive dialogues covering common real-world topics.",
    arabicDescription: "حوارات تفاعلية تغطي مواضيع واقعية شائعة.",
    notes: [
      { en: "Notice conversational transitions.", ar: "لاحظ الانتقالات الحوارية." }
    ]
  },
  {
    id: "podcast_b1_v35",
    title: "Lesson 35: Conversational English Practice B1",
    arabicTitle: "درس 35: ممارسة المحادثة والإنصات B1",
    youtubeId: "ZAc0JYq6Soo",
    level: "b1",
    description: "Conversational listening practice for intermediate speakers.",
    arabicDescription: "تدريب المحادثة والاستماع لمحدثي المستوى المتوسط.",
    notes: [
      { en: "Practice answering questions out loud.", ar: "تدرب على إجابة الأسئلة بصوت عالٍ." }
    ]
  },
  {
    id: "podcast_b1_v36",
    title: "Lesson 36: Intermediate Audio Lessons & Dialogues",
    arabicTitle: "درس 36: دروس صوتية وحوارات متوسطة",
    youtubeId: "2xDS-V7KDjs",
    level: "b1",
    description: "Clear audio recordings designed for B1 level progression.",
    arabicDescription: "تسجيلات صوتية واضحة مصممة للتقدم في المستوى B1.",
    notes: [
      { en: "Listen to sentence intonation when expressing doubt or certainty.", ar: "استمع للتنغيم الصوتي عند التعبير عن الشك أو اليقين." }
    ]
  },
  {
    id: "podcast_b1_v37",
    title: "Lesson 37: English Story for B1 Learners",
    arabicTitle: "درس 37: قصة إنجليزية لمتعلمي المستوى المتوسط B1",
    youtubeId: "QoyhxY0o1xg",
    level: "b1",
    description: "Tailored audio story to boost listening confidence.",
    arabicDescription: "قصة صوتية مصممة خصيصاً لتعزيز الثقة في الاستماع.",
    notes: [
      { en: "Enjoy the story while capturing natural English phrasing.", ar: "استمتع بالقصة أثناء التقاط التراكيب الإنجليزية الطبيعية." }
    ]
  },
  {
    id: "podcast_b1_v38",
    title: "Lesson 38: Real Life English Practice Session",
    arabicTitle: "درس 38: جلسة ممارسة إنجليزية واقعية",
    youtubeId: "vcaUbr1Qy8k",
    level: "b1",
    description: "Real-world conversational scenarios and vocabulary.",
    arabicDescription: "سيناريوهات حوارية ومفردات من الحياة الواقعية.",
    notes: [
      { en: "Focus on functional language used in social settings.", ar: "ركز على اللغة الوظيفية المستخدمة في المواقف الاجتماعية." }
    ]
  },
  {
    id: "podcast_b1_v39",
    title: "Lesson 39: Fluency & Comprehension Session B1",
    arabicTitle: "درس 39: جلسة الطلاقة والاستيعاب B1",
    youtubeId: "eRYyDWdHI9U",
    level: "b1",
    description: "Strengthen listening stamina and comprehension speed.",
    arabicDescription: "قوّ قدرتك الاستماعية وسرعة الاستيعاب.",
    notes: [
      { en: "Aim for continuous listening without pausing.", ar: "اهدف للاستماع المستمر دون إيقاف مؤقت." }
    ]
  },
  {
    id: "podcast_b1_v40",
    title: "Lesson 40: Intermediate Listening Masterclass",
    arabicTitle: "درس 40: ماستركلاس الاستماع للمستوى المتوسط B1",
    youtubeId: "5mEG32yZYE0",
    level: "b1",
    description: "Comprehensive B1 audio masterclass covering key listening strategies.",
    arabicDescription: "ماستركلاس صوتی شامل للمستوى B1 يغطي أهم استراتيجيات الاستماع.",
    notes: [
      { en: "Summarize the entire lesson in your own words.", ar: "لخص الدرس بالكامل بأسلوبك الخاص." }
    ]
  }
];

export const PODCAST_EPISODES_B2: ListeningVideo[] = [
  {
    id: "podcast_b2_pl_1",
    title: "Playlist 1: Upper-Intermediate English Listening & Speaking",
    arabicTitle: "قائمة 1: سلسلة الاستماع والمحادثة للمستوى فوق المتوسط (B2)",
    youtubeId: "videoseries?list=PL4KQtwOKpujaGawpoy68p07P_ZnyaGAF0",
    level: "b2",
    description: "Interactive listening playlist designed for B2 upper-intermediate learners. Complex topics and fluent dialogues.",
    arabicDescription: "قائمة تشغيل تفاعلية للمستوى فوق المتوسط B2. موضوعات معقدة ومناقشات مهنية وحوارات طليقة.",
    notes: [
      { en: "Analyze nuanced language, professional tone, and idioms.", ar: "حلل اللغة الدقيقة والأسلوب المهني والتعبيرات الاصطلاحية." },
      { en: "Focus on speed and connected speech elements.", ar: "ركز على سرعة الكلام والعناصر المتصلة بالنطق." }
    ]
  },
  {
    id: "podcast_b2_pl_2",
    title: "Playlist 2: English Stories & Dialogues Series (B2)",
    arabicTitle: "قائمة 2: سلسلة القصص والحوارات باللغة الإنجليزية (B2)",
    youtubeId: "videoseries?list=PLEknBHypyDzP1VCQufIvK04xsqml9ZvY_",
    level: "b2",
    description: "Advanced narratives and rich dialogues to elevate your B2 comprehension.",
    arabicDescription: "سرد متقدم وحوارات غنية لتطوير مستوى الفهم B2.",
    notes: [
      { en: "Listen for implicit meanings and context clues.", ar: "استمع للمعاني الضمنية والإشارات السياقية." }
    ]
  },
  {
    id: "podcast_b2_pl_3",
    title: "Playlist 3: Comprehensive English Conversation Course (B2)",
    arabicTitle: "قائمة 3: كورس المحادثة والاستماع الشامل (B2)",
    youtubeId: "videoseries?list=PLDLLNmSa8wx9K4hmECXxB2EfuaYEAhlDV",
    level: "b2",
    description: "In-depth conversation course with real-world scenarios and natural speed dialogues.",
    arabicDescription: "كورس محادثة معمق بسيناريوهات واقعية وحوارات بالسرعة الطبيعية.",
    notes: [
      { en: "Practice taking quick mental summaries while listening.", ar: "تدرب على عمل ملخصات ذهنية سريعة أثناء الاستماع." }
    ]
  },
  {
    id: "podcast_b2_pl_4",
    title: "Playlist 4: Listening Comprehension & Fluency Practice (B2)",
    arabicTitle: "قائمة 4: تمارين الفهم والتصنت لزيادة الطلاقة (B2)",
    youtubeId: "videoseries?list=PLSmke1ueIzkHwqenf6I0-mAz4E5G8rDxw",
    level: "b2",
    description: "High-level listening workouts to refine comprehension and pronunciation.",
    arabicDescription: "تمارين استماع رفيعة المستوى لضبط الفهم وصقل النطق.",
    notes: [
      { en: "Challenge yourself by increasing playback speed or closing subtitles.", ar: "تحدّ نفسك بزيادة سرعة التشغيل أو إغلاق الترجمة." }
    ]
  },
  {
    id: "podcast_b2_pl_5",
    title: "Playlist 5: Real Life English Conversations (B2)",
    arabicTitle: "قائمة 5: محادثات إنجليزية من الحياة الواقعية (B2)",
    youtubeId: "videoseries?list=PLJ5qkOTqBd8Hs1T6tRWpVVhuvF1MLz84S",
    level: "b2",
    description: "Authentic conversations covering complex workplace, academic, and social scenarios.",
    arabicDescription: "محادثات حقيقية تغطي سيناريوهات معقدة في العمل، الدراسة، والمجتمع.",
    notes: [
      { en: "Identify advanced vocabulary and express opinions eloquently.", ar: "حدد المفردات المتقدمة وعبر عن آرائك بطلاقة." }
    ]
  },
  {
    id: "podcast_b2_pl_6",
    title: "Playlist 6: Advanced Listening & Pronunciation Masterclass (B2)",
    arabicTitle: "قائمة 6: ماستركلاس الاستماع والنطق المتقدم (B2)",
    youtubeId: "videoseries?list=PLPIekq7ERNvKsnOuxdkx3IvyNuq6YIH11",
    level: "b2",
    description: "Masterclass training to achieve native-like listening speed and pronunciation clarity.",
    arabicDescription: "تدريب ماستركلاس للوصول إلى سرعة استماع ووضوح نطق يماثل المتحدث الأصلي.",
    notes: [
      { en: "Focus on intonation curves and vocal emphasis.", ar: "ركز على منحن الملاحظات الصوتية والتشديد اللفظي." }
    ]
  }
];

export const PODCAST_EPISODES_C1: ListeningVideo[] = [
  {
    id: "podcast_c1_pl_1",
    title: "Playlist 1: C1 Advanced Academic & Professional Conversations",
    arabicTitle: "قائمة 1: المحادثات الأكاديمية والمهنية المتقدمة (C1)",
    youtubeId: "videoseries?list=PLPIekq7ERNvKsnOuxdkx3IvyNuq6YIH11",
    level: "c1",
    description: "Advanced native-speed discussions, nuanced vocabulary, and complex sentence structures.",
    arabicDescription: "نقاشات بالسرعة الطبيعية للمتحدثين الأصليين، مفردات دقيقة وهياكل جمل معقدة للمستوى المتقدم C1.",
    notes: [
      { en: "Listen for nuanced modal verbs and advanced transitions.", ar: "استمع للأفعال الناقصة الدقيقة وأدوات الربط المتقدمة." },
      { en: "Focus on formal register and academic terminology.", ar: "ركز على الأسلوب الرسمي المصطلحات الأكاديمية." }
    ]
  }
];

export const A1_NEW_VIDEOS_SERIES_1: ListeningVideo[] = [
  // Group 1 (1 to 10)
  {
    id: "a1_v1_IeaadwctbD4",
    title: "A1 English Listening Lesson 1",
    arabicTitle: "الدرس الأول: أساسيات الاستماع والمحادثة A1",
    youtubeId: "IeaadwctbD4",
    level: "a1",
    description: "Interactive A1 listening lesson focused on simple English phrases and beginner pronunciation.",
    arabicDescription: "درس استماع تفاعلي للمبتدئين يركز على العبارات البسيطة ونطق الكلمات بوضوح.",
    notes: [
      { en: "Listen carefully to the speaker", ar: "استمع بتركيز إلى المتحدث" },
      { en: "Repeat the words aloud", ar: "كرر الكلمات بصوت مرتفع" },
      { en: "Practice daily conversations", ar: "تدرب على المحادثات اليومية" }
    ]
  },
  {
    id: "a1_v2_S2lFmQcXsM4",
    title: "A1 English Listening Lesson 2",
    arabicTitle: "الدرس الثاني: مفردات وجمل الاستماع اليومية A1",
    youtubeId: "S2lFmQcXsM4",
    level: "a1",
    description: "Build your A1 vocabulary through clear listening dialogues and essential everyday expressions.",
    arabicDescription: "ابنِ حصيلتك اللغوية من خلال حوارات استماع واضحة وعبارات يومية أساسية.",
    notes: [
      { en: "Everyday expressions", ar: "التعابير اليومية الشائعة" },
      { en: "Clear pronunciation", ar: "نطق واضح ومفهوم" },
      { en: "Basic sentences", ar: "جمل أساسية للمبتدئين" }
    ]
  },
  {
    id: "a1_v3_QTd9Hu-1RH0",
    title: "A1 English Listening Lesson 3",
    arabicTitle: "الدرس الثالث: الاستماع والفهم السماعي A1",
    youtubeId: "QTd9Hu-1RH0",
    level: "a1",
    description: "Improve your listening comprehension with easy-to-follow audio stories and conversations.",
    arabicDescription: "طور مهارة الفهم السماعي لديك عبر قصص ومحادثات سهلة المتابعة للمبتدئين.",
    notes: [
      { en: "Listening comprehension", ar: "الفهم السماعي" },
      { en: "Focus on key words", ar: "التركيز على الكلمات المفتاحية" },
      { en: "Easy stories", ar: "قصص سهلة وممتعة" }
    ]
  },
  {
    id: "a1_v4_Hbcn940MG6A",
    title: "A1 English Listening Lesson 4",
    arabicTitle: "الدرس الرابع: الجمل الأكثر استخداماً في الاستماع A1",
    youtubeId: "Hbcn940MG6A",
    level: "a1",
    description: "Learn high-frequency English phrases used in daily speech with clear audio repetition.",
    arabicDescription: "تعلم الجمل الأكثر استخداماً في الحديث اليومي باللغة الإنجليزية مع التكرار الصوتي.",
    notes: [
      { en: "High-frequency phrases", ar: "عبارات عالية الاستخدام" },
      { en: "Audio repetition", ar: "التكرار الصوتي للتثبيت" },
      { en: "Speaking practice", ar: "ممارسة التحدث" }
    ]
  },
  {
    id: "a1_v5_sGCS1SoVKqk",
    title: "A1 English Listening Lesson 5",
    arabicTitle: "الدرس الخامس: حوارات التحدث والاستماع المباشر A1",
    youtubeId: "sGCS1SoVKqk",
    level: "a1",
    description: "Master simple Q&A structures in English through step-by-step listening drills.",
    arabicDescription: "أتقن صيغ السؤال والجواب البسيطة بالإنجليزية عبر تمارين استماع متدرجة.",
    notes: [
      { en: "Question and answer", ar: "السؤال والجواب" },
      { en: "Step-by-step learning", ar: "تعلم خطوة بخطوة" },
      { en: "Basic communication", ar: "التواصل الأساسي" }
    ]
  },
  {
    id: "a1_v6_rX8V9_P84Kk",
    title: "A1 English Listening Lesson 6",
    arabicTitle: "الدرس السادس: مراجعة وشامل الاستماع A1",
    youtubeId: "rX8V9_P84Kk",
    level: "a1",
    description: "Consolidate your A1 listening skills with a comprehensive audio review session.",
    arabicDescription: "ثبّت مهارات الاستماع للمستوى A1 من خلال جلسة مراجعة شاملة ومبسطة.",
    notes: [
      { en: "Comprehensive review", ar: "مراجعة شاملة" },
      { en: "Confidence building", ar: "بناء الثقة في التحدث" },
      { en: "Fluency practice", ar: "ممارسة الطلاقة" }
    ]
  },
  {
    id: "a1_v7_Zn3iwpAj3Sk",
    title: "A1 English Listening Lesson 7",
    arabicTitle: "الدرس السابع: تمارين نطق واستماع مكثفة A1",
    youtubeId: "Zn3iwpAj3Sk",
    level: "a1",
    description: "Specialized A1 audio training designed to refine your listening ear and accent.",
    arabicDescription: "تدريب صوتي مخصص للمستوى A1 لتطوير حاسة الاستماع وتحسين النطق.",
    notes: [
      { en: "Ear training", ar: "تدريب الأذن على الاستماع" },
      { en: "Accent improvement", ar: "تحسين النطق واللكنة" },
      { en: "Beginner fluency", ar: "طلاقة المبتدئين" }
    ]
  },
  {
    id: "a1_v8_Fk4sDmRFpl4",
    title: "A1 English Listening Lesson 8",
    arabicTitle: "الدرس الثامن: حوارات التفاعل والتحدث A1",
    youtubeId: "Fk4sDmRFpl4",
    level: "a1",
    description: "Interactive dialogues that guide you to speak and understand English naturally.",
    arabicDescription: "حوارات تفاعلية توجهك للتحدث وفهم الإنجليزية بشكل طبيعي وسلس.",
    notes: [
      { en: "Interactive dialogues", ar: "حوارات تفاعلية" },
      { en: "Natural speech", ar: "حديث طبيعي وسلس" },
      { en: "Real contexts", ar: "سياقات من الحياة الواقعية" }
    ]
  },
  {
    id: "a1_v9_Bx9VeMgC5t4",
    title: "A1 English Listening Lesson 9",
    arabicTitle: "الدرس التاسع: بناء الجمل والفهم السماعي A1",
    youtubeId: "Bx9VeMgC5t4",
    level: "a1",
    description: "Learn how English sentences sound in real life through structured audio exercises.",
    arabicDescription: "تعلم كيف تنطق الجمل الإنجليزية في الحياة الواقعية من خلال تمارين صوتية منظمة.",
    notes: [
      { en: "Sentence building", ar: "تركيب الجمل" },
      { en: "Real-life sounds", ar: "النطق الواقعي للكلمات" },
      { en: "Listening confidence", ar: "الثقة أثناء الاستماع" }
    ]
  },
  {
    id: "a1_v10_FCj8gq_Bhf8",
    title: "A1 English Listening Lesson 10",
    arabicTitle: "الدرس العاشر: الاستماع السريع والواضح A1",
    youtubeId: "FCj8gq_Bhf8",
    level: "a1",
    description: "Practice listening to clear English audio at a comfortable pace for beginners.",
    arabicDescription: "تدرب على الاستماع إلى الإنجليزية الواضحة بالسرعة المناسبة للمبتدئين.",
    notes: [
      { en: "Comfortable pace", ar: "سرعة مناسبة للمبتدئين" },
      { en: "Clear audio", ar: "صوت واضح جداً" },
      { en: "Key vocabulary", ar: "المفردات المفتاحية" }
    ]
  },

  // Group 2 (11 to 20)
  {
    id: "a1_v11_fMOhV2rIcCE",
    title: "A1 English Listening Lesson 11",
    arabicTitle: "الدرس الحادي عشر: مواقف الحياة والمحادثات A1",
    youtubeId: "fMOhV2rIcCE",
    level: "a1",
    description: "Everyday situations broken down into simple audio dialogues for A1 learners.",
    arabicDescription: "مواقف الحياة اليومية مقسمة إلى حوارات صوتية بسيطة لدارسي A1.",
    notes: [
      { en: "Everyday situations", ar: "مواقف الحياة اليومية" },
      { en: "Simple dialogues", ar: "حوارات مبسطة" },
      { en: "Practical English", ar: "إنجليزية عملية" }
    ]
  },
  {
    id: "a1_v12_Xu_mwZpexWk",
    title: "A1 English Listening Lesson 12",
    arabicTitle: "الدرس الثاني عشر: حوارات التعبير المباشر A1",
    youtubeId: "Xu_mwZpexWk",
    level: "a1",
    description: "Express yourself clearly in English using basic grammar patterns.",
    arabicDescription: "عبر عن نفسك بوضوح باللغة الإنجليزية باستخدام القواعد الأساسية البسيطة.",
    notes: [
      { en: "Express yourself", ar: "عبر عن نفسك" },
      { en: "Basic grammar", ar: "قواعد أساسية" }
    ]
  },
  {
    id: "a1_v13_wLjzt1oPG-w",
    title: "A1 English Listening Lesson 13",
    arabicTitle: "الدرس الثالث عشر: استماع ومحادثة يومية A1",
    youtubeId: "wLjzt1oPG-w",
    level: "a1",
    description: "Daily listening practice to build fluency step by step.",
    arabicDescription: "ممارسة استماع يومية لبناء الطلاقة خطوة بخطوة.",
    notes: [
      { en: "Daily practice", ar: "ممارسة يومية" },
      { en: "Build fluency", ar: "بناء الطلاقة" }
    ]
  },
  {
    id: "a1_v14__hSkg1nJrjQ",
    title: "A1 English Listening Lesson 14",
    arabicTitle: "الدرس الرابع عشر: تطوير فهم المحادثات A1",
    youtubeId: "_hSkg1nJrjQ",
    level: "a1",
    description: "Understand fast native English speech adapted for beginners.",
    arabicDescription: "افهم حديث المتحدثين الأصليين المتكيف مع مستوى المبتدئين.",
    notes: [
      { en: "Native speakers", ar: "المتحدثون الأصليون" },
      { en: "Listening speed", ar: "سرعة الاستماع" }
    ]
  },
  {
    id: "a1_v15_YKBAp-WlII8",
    title: "A1 English Listening Lesson 15",
    arabicTitle: "الدرس الخامس عشر: أساسيات المفردات والاستجابة A1",
    youtubeId: "YKBAp-WlII8",
    level: "a1",
    description: "Essential vocabulary and audio responses for beginner learners.",
    arabicDescription: "المفردات الأساسية والاستجابات الصوتية للدارسين المبتدئين.",
    notes: [
      { en: "Audio responses", ar: "الاستجابات الصوتية" },
      { en: "Essential vocabulary", ar: "المفردات الأساسية" }
    ]
  },
  {
    id: "a1_v16_hc4GjFt1Stg",
    title: "A1 English Listening Lesson 16",
    arabicTitle: "الدرس السادس عشر: الاستماع التفاعلي للقصص A1",
    youtubeId: "hc4GjFt1Stg",
    level: "a1",
    description: "Short story listening drills to improve context understanding.",
    arabicDescription: "تمارين استماع للقصص القصيرة لتحسين فهم السياق.",
    notes: [
      { en: "Short stories", ar: "قصص قصيرة" },
      { en: "Contextual understanding", ar: "فهم السياق" }
    ]
  },
  {
    id: "a1_v17_NxZ3yBZOYvM",
    title: "A1 English Listening Lesson 17",
    arabicTitle: "الدرس السابع عشر: التفاعل والتواصل اليومي A1",
    youtubeId: "NxZ3yBZOYvM",
    level: "a1",
    description: "Everyday communication and interactive audio prompts.",
    arabicDescription: "التواصل اليومي والتوجيهات الصوتية التفاعلية.",
    notes: [
      { en: "Everyday communication", ar: "التواصل اليومي" },
      { en: "Interactive audio", ar: "صوت تفاعلي" }
    ]
  },
  {
    id: "a1_v18_MZp2CIf8xKg",
    title: "A1 English Listening Lesson 18",
    arabicTitle: "الدرس الثامن عشر: جمل الاستماع والتعبير الذاتي A1",
    youtubeId: "MZp2CIf8xKg",
    level: "a1",
    description: "Useful sentence patterns for personal background and daily tasks.",
    arabicDescription: "أنماط جمل مفيدة للتعريف بالنفس والمهام اليومية.",
    notes: [
      { en: "Sentence patterns", ar: "أنماط الجمل" },
      { en: "Personal tasks", ar: "المهام الشخصية" }
    ]
  },
  {
    id: "a1_v19_IRn2mXSEYAc",
    title: "A1 English Listening Lesson 19",
    arabicTitle: "الدرس التاسع عشر: الاستماع والمحادثة التفاعلية A1",
    youtubeId: "IRn2mXSEYAc",
    level: "a1",
    description: "Interactive listening drills that boost speaking confidence.",
    arabicDescription: "تمارين استماع تفاعلية تزيد من الثقة بالنفس أثناء التحدث.",
    notes: [
      { en: "Speaking confidence", ar: "الثقة أثناء التحدث" },
      { en: "Interactive drills", ar: "تمارين تفاعلية" }
    ]
  },
  {
    id: "a1_v20_BLIqC19IVSg",
    title: "A1 English Listening Lesson 20",
    arabicTitle: "الدرس العشرون: مراجعة الاستماع والمفردات A1",
    youtubeId: "BLIqC19IVSg",
    level: "a1",
    description: "Comprehensive listening and vocabulary practice session.",
    arabicDescription: "جلسة مراجعة شاملة لمهارات الاستماع والمفردات.",
    notes: [
      { en: "Comprehensive review", ar: "مراجعة شاملة" },
      { en: "Vocabulary check", ar: "اختبار المفردات" }
    ]
  },

  // Group 3 (21 to 30)
  {
    id: "a1_v21_Rh0JQU1_IWc",
    title: "A1 English Listening Lesson 21",
    arabicTitle: "الدرس الحادي والعشرون: مواقف العمل والتسوق A1",
    youtubeId: "Rh0JQU1_IWc",
    level: "a1",
    description: "Listening scenarios for work, shopping, and everyday errands.",
    arabicDescription: "سيناريوهات استماع للعمل والتسوق والمهام اليومية.",
    notes: [
      { en: "Work and shopping", ar: "العمل والتسوق" },
      { en: "Real scenarios", ar: "سيناريوهات واقعية" }
    ]
  },
  {
    id: "a1_v22_T26V9gueHZw",
    title: "A1 English Listening Lesson 22",
    arabicTitle: "الدرس الثاني والعشرون: الفهم والرد السريع A1",
    youtubeId: "T26V9gueHZw",
    level: "a1",
    description: "Train your mind for quick understanding and fast verbal responses.",
    arabicDescription: "درب عقلك على الفهم السريع والرد الصوتي المباشر.",
    notes: [
      { en: "Quick response", ar: "الرد السريع" },
      { en: "Fast comprehension", ar: "الفهم السريع" }
    ]
  },
  {
    id: "a1_v23_kSS1Ewlb5Os",
    title: "A1 English Listening Lesson 23",
    arabicTitle: "الدرس الثالث والعشرون: الاستماع والمحادثة مع الأصدقاء A1",
    youtubeId: "kSS1Ewlb5Os",
    level: "a1",
    description: "Casual conversation practice with clear, easy-to-follow audio.",
    arabicDescription: "تدريب على المحادثات العفوية بصوت واضح وسهل المتابعة.",
    notes: [
      { en: "Casual speech", ar: "الحديث العفوي" },
      { en: "Friendly dialogues", ar: "حوارات ودية" }
    ]
  },
  {
    id: "a1_v24_wtjz7P2VJ34",
    title: "A1 English Listening Lesson 24",
    arabicTitle: "الدرس الرابع والعشرون: مهارات الاستماع المتقدمة للمبتدئين A1",
    youtubeId: "wtjz7P2VJ34",
    level: "a1",
    description: "Advanced beginner listening techniques to sharpen your focus.",
    arabicDescription: "تقنيات استماع متقدمة للمبتدئين لشحذ التركيز والفهم.",
    notes: [
      { en: "Sharpen focus", ar: "شحذ التركيز" },
      { en: "Advanced A1", ar: "مستوى A1 متقدم" }
    ]
  },
  {
    id: "a1_v25_rVozjiicvS0",
    title: "A1 English Listening Lesson 25",
    arabicTitle: "الدرس الخامس والعشرون: حوارات الأسئلة والأجوبة A1",
    youtubeId: "rVozjiicvS0",
    level: "a1",
    description: "Common questions and answers for beginner conversations.",
    arabicDescription: "الأسئلة والأجوبة الشائعة في المحادثات للمبتدئين.",
    notes: [
      { en: "Common Q&A", ar: "سؤال وجواب شائع" },
      { en: "Fluency building", ar: "بناء الطلاقة" }
    ]
  },
  {
    id: "a1_v26_x86G_XVs4oc",
    title: "A1 English Listening Lesson 26",
    arabicTitle: "الدرس السادس والعشرون: تمارين نطق وتكرار A1",
    youtubeId: "x86G_XVs4oc",
    level: "a1",
    description: "Pronunciation and repetition practice for English sounds.",
    arabicDescription: "تمارين النطق والتكرار للأصوات الإنجليزية.",
    notes: [
      { en: "Pronunciation practice", ar: "تمارين النطق" },
      { en: "Repetition drills", ar: "تمارين التكرار" }
    ]
  },
  {
    id: "a1_v27_CdFmr3Nn8Ak",
    title: "A1 English Listening Lesson 27",
    arabicTitle: "الدرس السابع والعشرون: الاستماع والاستيعاب الصوتي A1",
    youtubeId: "CdFmr3Nn8Ak",
    level: "a1",
    description: "Comprehensive audio immersion to get used to English sounds.",
    arabicDescription: "انغماس صوتي شامل للاعتياد على الأصوات الإنجليزية.",
    notes: [
      { en: "Audio immersion", ar: "انغماس صوتي" },
      { en: "Sound recognition", ar: "التمميز بين الأصوات" }
    ]
  },
  {
    id: "a1_v28_5xkU-hoqR7k",
    title: "A1 English Listening Lesson 28",
    arabicTitle: "الدرس الثامن والعشرون: حوارات المواقف المباشرة A1",
    youtubeId: "5xkU-hoqR7k",
    level: "a1",
    description: "Live situational dialogues for real-life application.",
    arabicDescription: "حوارات مواقف مباشرة للتطبيق في الحياة الواقعية.",
    notes: [
      { en: "Live situations", ar: "مواقف مباشرة" },
      { en: "Real-life application", ar: "تطبيق واقعي" }
    ]
  },
  {
    id: "a1_v29_BppFoENt9ew",
    title: "A1 English Listening Lesson 29",
    arabicTitle: "الدرس التاسع والعشرون: المراجعة القبل الختامية A1",
    youtubeId: "BppFoENt9ew",
    level: "a1",
    description: "Penultimate listening lesson consolidating key A1 concepts.",
    arabicDescription: "الدرس قبل الختامي لترسيخ المفاهيم الرئيسية لمستوى A1.",
    notes: [
      { en: "Consolidate concepts", ar: "ترسيخ المفاهيم" },
      { en: "Key review", ar: "مراجعة رئيسية" }
    ]
  },
  {
    id: "a1_v30_bimoWNYbm74",
    title: "A1 English Listening Lesson 30",
    arabicTitle: "الدرس الثلاثون: الدرس الختامي الشامل للمستوى A1",
    youtubeId: "bimoWNYbm74",
    level: "a1",
    description: "Final comprehensive listening lesson wrapping up the entire A1 course.",
    arabicDescription: "الدرس الختامي الشامل لجميع مهارات كورس الاستماع والمحادثة A1.",
    notes: [
      { en: "Final lesson", ar: "الدرس الختامي" },
      { en: "Complete A1 course", ar: "كورس A1 الكامل" }
    ]
  }
];

export const A1_SPECIAL_SERIES_12_VIDEOS: ListeningVideo[] = [
  {
    id: "a1_s12_1_baBgsZ0PRAg",
    title: "A1 Listening Practice Lesson 1",
    arabicTitle: "الدرس 1: تدريب الاستماع والمحادثة للمبتدئين",
    youtubeId: "baBgsZ0PRAg",
    level: "a1",
    description: "Interactive A1 listening lesson focused on simple English phrases and beginner pronunciation.",
    arabicDescription: "درس استماع تفاعلي للمبتدئين يركز على العبارات البسيطة ونطق الكلمات بوضوح.",
    notes: [
      { en: "Listen carefully to the speaker", ar: "استمع بتركيز إلى المتحدث" },
      { en: "Repeat the words aloud", ar: "كرر الكلمات بصوت مرتفع" }
    ]
  },
  {
    id: "a1_s12_2_D4p2nRA3h6c",
    title: "A1 Listening Practice Lesson 2",
    arabicTitle: "الدرس 2: مفردات وجمل الاستماع اليومية",
    youtubeId: "D4p2nRA3h6c",
    level: "a1",
    description: "Build your A1 vocabulary through clear listening dialogues and essential everyday expressions.",
    arabicDescription: "ابنِ حصيلتك اللغوية من خلال حوارات استماع واضحة وعبارات يومية أساسية.",
    notes: [
      { en: "Everyday expressions", ar: "التعابير اليومية الشائعة" },
      { en: "Clear pronunciation", ar: "نطق واضح ومفهوم" }
    ]
  },
  {
    id: "a1_s12_3_EJVi_WqyzvY",
    title: "A1 Listening Practice Lesson 3",
    arabicTitle: "الدرس 3: الاستماع والفهم السماعي",
    youtubeId: "EJVi_WqyzvY",
    level: "a1",
    description: "Improve your listening comprehension with easy-to-follow audio stories and conversations.",
    arabicDescription: "طور مهارة الفهم السماعي لديك عبر قصص ومحادثات سهلة المتابعة للمبتدئين.",
    notes: [
      { en: "Listening comprehension", ar: "الفهم السماعي" },
      { en: "Focus on key words", ar: "التركيز على الكلمات المفتاحية" }
    ]
  },
  {
    id: "a1_s12_4_1MMWgHBgxzU",
    title: "A1 Listening Practice Lesson 4",
    arabicTitle: "الدرس 4: الجمل الأكثر استخداماً في الاستماع",
    youtubeId: "1MMWgHBgxzU",
    level: "a1",
    description: "Learn high-frequency English phrases used in daily speech with clear audio repetition.",
    arabicDescription: "تعلم الجمل الأكثر استخداماً في الحديث اليومي باللغة الإنجليزية مع التكرار الصوتي.",
    notes: [
      { en: "High-frequency phrases", ar: "عبارات عالية الاستخدام" },
      { en: "Audio repetition", ar: "التكرار الصوتي للتثبيت" }
    ]
  },
  {
    id: "a1_s12_5_MLY8SLaKA0Q",
    title: "A1 Listening Practice Lesson 5",
    arabicTitle: "الدرس 5: حوارات التحدث والاستماع المباشر",
    youtubeId: "MLY8SLaKA0Q",
    level: "a1",
    description: "Master simple Q&A structures in English through step-by-step listening drills.",
    arabicDescription: "أتقن صيغ السؤال والجواب البسيطة بالإنجليزية عبر تمارين استماع متدرجة.",
    notes: [
      { en: "Question and answer", ar: "السؤال والجواب" },
      { en: "Step-by-step learning", ar: "تعلم خطوة بخطوة" }
    ]
  },
  {
    id: "a1_s12_6_Mrhplk4JCW4",
    title: "A1 Listening Practice Lesson 6",
    arabicTitle: "الدرس 6: مراجعة وشامل الاستماع",
    youtubeId: "Mrhplk4JCW4",
    level: "a1",
    description: "Consolidate your A1 listening skills with a comprehensive audio review session.",
    arabicDescription: "ثبّت مهارات الاستماع للمستوى A1 من خلال جلسة مراجعة شاملة ومبسطة.",
    notes: [
      { en: "Comprehensive review", ar: "مراجعة شاملة" },
      { en: "Fluency practice", ar: "ممارسة الطلاقة" }
    ]
  },
  {
    id: "a1_s12_7_PVUe1Jg0-rw",
    title: "A1 Listening Practice Lesson 7",
    arabicTitle: "الدرس 7: تمارين نطق واستماع مكثفة",
    youtubeId: "PVUe1Jg0-rw",
    level: "a1",
    description: "Specialized A1 audio training designed to refine your listening ear and accent.",
    arabicDescription: "تدريب صوتي مخصص للمستوى A1 لتطوير حاسة الاستماع وتحسين النطق.",
    notes: [
      { en: "Ear training", ar: "تدريب الأذن على الاستماع" },
      { en: "Accent improvement", ar: "تحسين النطق واللكنة" }
    ]
  },
  {
    id: "a1_s12_8_eTAvtcGfxzo",
    title: "A1 Listening Practice Lesson 8",
    arabicTitle: "الدرس 8: حوارات التفاعل والتحدث",
    youtubeId: "eTAvtcGfxzo",
    level: "a1",
    description: "Interactive dialogues that guide you to speak and understand English naturally.",
    arabicDescription: "حوارات تفاعلية توجهك للتحدث وفهم الإنجليزية بشكل طبيعي وسلس.",
    notes: [
      { en: "Interactive dialogues", ar: "حوارات تفاعلية" },
      { en: "Natural speech", ar: "حديث طبيعي وسلس" }
    ]
  },
  {
    id: "a1_s12_9_NpubtPKGoOw",
    title: "A1 Listening Practice Lesson 9",
    arabicTitle: "الدرس 9: بناء الجمل والفهم السماعي",
    youtubeId: "NpubtPKGoOw",
    level: "a1",
    description: "Learn how English sentences sound in real life through structured audio exercises.",
    arabicDescription: "تعلم كيف تنطق الجمل الإنجليزية في الحياة الواقعية من خلال تمارين صوتية منظمة.",
    notes: [
      { en: "Sentence building", ar: "تركيب الجمل" },
      { en: "Real-life sounds", ar: "النطق الواقعي للكلمات" }
    ]
  },
  {
    id: "a1_s12_10_KsSqNplthmE",
    title: "A1 Listening Practice Lesson 10",
    arabicTitle: "الدرس 10: الاستماع السريع والواضح",
    youtubeId: "KsSqNplthmE",
    level: "a1",
    description: "Practice listening to clear English audio at a comfortable pace for beginners.",
    arabicDescription: "تدرب على الاستماع إلى الإنجليزية الواضحة بالسرعة المناسبة للمبتدئين.",
    notes: [
      { en: "Comfortable pace", ar: "سرعة مناسبة للمبتدئين" },
      { en: "Clear audio", ar: "صوت واضح جداً" }
    ]
  },
  {
    id: "a1_s12_11_ccsO76xM4nw",
    title: "A1 Listening Practice Lesson 11",
    arabicTitle: "الدرس 11: مواقف الحياة والمحادثات",
    youtubeId: "ccsO76xM4nw",
    level: "a1",
    description: "Everyday situations broken down into simple audio dialogues for A1 learners.",
    arabicDescription: "مواقف الحياة اليومية مقسمة إلى حوارات صوتية بسيطة لدارسي A1.",
    notes: [
      { en: "Everyday situations", ar: "مواقف الحياة اليومية" },
      { en: "Simple dialogues", ar: "حوارات مبسطة" }
    ]
  },
  {
    id: "a1_s12_12_96b6jNvod6c",
    title: "A1 Listening Practice Lesson 12",
    arabicTitle: "الدرس 12: التطوير والتطبيقات العملية الختامية",
    youtubeId: "96b6jNvod6c",
    level: "a1",
    description: "Final practice lesson in Series to ensure total comprehension of A1 fundamentals.",
    arabicDescription: "الدرس التطبيقي الختامي لضمان الفهم التام لأساسيات A1.",
    notes: [
      { en: "Final practice", ar: "التطبيق الختامي" },
      { en: "Total comprehension", ar: "الفهم التام والمستوعب" }
    ]
  }
];

export const ALL_PODCAST_EPISODES: ListeningVideo[] = [
  ...PODCAST_EPISODES,
  ...A1_NEW_VIDEOS_SERIES_1,
  ...A1_SPECIAL_SERIES_12_VIDEOS,
  ...PODCAST_EPISODES_A2,
  ...PODCAST_EPISODES_B1,
  ...PODCAST_EPISODES_B2,
  ...PODCAST_EPISODES_C1
];

export interface ListeningCategory {
  id: string;
  nameEn: string;
  nameAr: string;
  icon: string;
  descriptionEn: string;
  descriptionAr: string;
}

export interface ListeningPlaylist {
  id: string;
  title: string;
  arabicTitle: string;
  level: "a1" | "a2" | "b1" | "b2" | "c1";
  coverEmoji: string;
  description: string;
  arabicDescription: string;
  videos: ListeningVideo[];
}

export const ALL_LISTENING_PLAYLISTS: ListeningPlaylist[] = [
  // A1 Playlists
  {
    id: "a1_pl_podcast",
    title: "A1 Beginners English Podcast Course",
    arabicTitle: "قائمة 1: سلسلة بودكاست تعلم الإنجليزية للمبتدئين (42 درساً صوتياً)",
    level: "a1",
    coverEmoji: "🎧",
    description: "42 full audio lessons covering essential English greetings, vocabulary, and daily speech.",
    arabicDescription: "سلسلة بودكاست متكاملة تتضمن 42 درساً لممارسة النطق والاستماع بالسرعة المناسبة للمبتدئين.",
    videos: PODCAST_EPISODES
  },
  {
    id: "a1_pl_series_all",
    title: "A1 Complete Essential Listening Series",
    arabicTitle: "قائمة 2: كورس مقاطع الاستماع والمحادثة الشامل - 30 درساً مصوراً (A1)",
    level: "a1",
    coverEmoji: "🎬",
    description: "30 selected videos covering core A1 listening practice, pronunciation, dialogues, and beginner conversations.",
    arabicDescription: "سلسلة متكاملة من 30 مقطع فيديو لتمارين الاستماع، الحوارات التفاعلية، وتدريب الأذن والمحادثة المكثفة للمستوى A1.",
    videos: A1_NEW_VIDEOS_SERIES_1
  },
  {
    id: "a1_pl_series_12_special",
    title: "A1 Interactive Daily Practice Series (12 Videos)",
    arabicTitle: "قائمة 3: سلسلة الاستماع والمحادثة التفاعلية اليومية - 12 مقطعاً (A1)",
    level: "a1",
    coverEmoji: "🌟",
    description: "12 essential video lessons covering core A1 listening practice, pronunciation, and beginner dialogues.",
    arabicDescription: "سلسلة خاصة جديدة تتكون من 12 مقطع فيديو لتدريب الاستماع، تحسين النطق والحوارات اليومية للمستوى A1.",
    videos: A1_SPECIAL_SERIES_12_VIDEOS
  },

  // A2 Playlists
  {
    id: "a2_pl_podcast",
    title: "A2 Elementary Listening Series",
    arabicTitle: "كورس الاستماع للمستوى الابتدائي A2 (40 درساً)",
    level: "a2",
    coverEmoji: "📻",
    description: "40 listening lessons focused on elementary conversations, key verbs, and phrases.",
    arabicDescription: "40 مقطعاً صوتياً للمستوى A2 بحديث واضح ومحادثات يومية حقيقية.",
    videos: PODCAST_EPISODES_A2
  },

  // B1 Playlists
  {
    id: "b1_pl_official",
    title: "Official B1 Intermediate Listening Series",
    arabicTitle: "سلسلة B1 الرئيسية - جميع دروس الاستماع والمحادثة (40 درساً)",
    level: "b1",
    coverEmoji: "🎙️",
    description: "40 intermediate audio lessons featuring stories, dialogues, and fluency builders.",
    arabicDescription: "سلسلة B1 الكاملة للاستماع والمحادثة تحتوي على قصص وحوارات بالسرعة الطبيعية.",
    videos: PODCAST_EPISODES_B1
  },

  // B2 Playlists
  {
    id: "b2_pl_1",
    title: "Upper-Intermediate Listening & Speaking",
    arabicTitle: "قائمة 1: سلسلة الاستماع والمحادثة للمستوى فوق المتوسط B2",
    level: "b2",
    coverEmoji: "🚀",
    description: "Interactive listening playlist designed for B2 upper-intermediate learners.",
    arabicDescription: "قائمة تشغيل تفاعلية للمستوى فوق المتوسط B2 بمناقشات وحوارات طليقة.",
    videos: [PODCAST_EPISODES_B2[0]]
  },
  {
    id: "b2_pl_2",
    title: "English Stories & Dialogues Series",
    arabicTitle: "قائمة 2: سلسلة القصص والحوارات باللغة الإنجليزية B2",
    level: "b2",
    coverEmoji: "📚",
    description: "Advanced narratives and rich dialogues to elevate your B2 comprehension.",
    arabicDescription: "سرد متقدم وحوارات غنية لتطوير مستوى الفهم B2.",
    videos: [PODCAST_EPISODES_B2[1]]
  },
  {
    id: "b2_pl_3",
    title: "Comprehensive English Conversation Course",
    arabicTitle: "قائمة 3: كورس المحادثة والاستماع الشامل B2",
    level: "b2",
    coverEmoji: "💬",
    description: "In-depth conversation course with real-world scenarios.",
    arabicDescription: "كورس محادثة معمق بسيناريوهات واقعية وحوارات بالسرعة الطبيعية.",
    videos: [PODCAST_EPISODES_B2[2]]
  },
  {
    id: "b2_pl_4",
    title: "Listening Comprehension & Fluency Practice",
    arabicTitle: "قائمة 4: تمارين الفهم والتصنت لزيادة الطلاقة B2",
    level: "b2",
    coverEmoji: "🎯",
    description: "High-level listening workouts to refine comprehension and pronunciation.",
    arabicDescription: "تمارين استماع رفيعة المستوى لضبط الفهم وصقل النطق.",
    videos: [PODCAST_EPISODES_B2[3]]
  },
  {
    id: "b2_pl_5",
    title: "Real Life English Conversations",
    arabicTitle: "قائمة 5: محادثات إنجليزية من الحياة الواقعية B2",
    level: "b2",
    coverEmoji: "🌐",
    description: "Authentic conversations covering complex workplace, academic, and social scenarios.",
    arabicDescription: "محادثات حقيقية تغطي سيناريوهات معقدة في العمل والسياسة والمجتمع.",
    videos: [PODCAST_EPISODES_B2[4]]
  },
  {
    id: "b2_pl_6",
    title: "Advanced Listening & Pronunciation Masterclass",
    arabicTitle: "قائمة 6: ماستركلاس الاستماع والنطق المتقدم B2",
    level: "b2",
    coverEmoji: "🌟",
    description: "Masterclass training to achieve native-like listening speed.",
    arabicDescription: "تدريب ماستركلاس للوصول إلى سرعة استماع ووضوح نطق يماثل المتحدث الأصلي.",
    videos: [PODCAST_EPISODES_B2[5]]
  },

  // C1 Playlists
  {
    id: "c1_pl_academic",
    title: "C1 Academic & Professional Conversations",
    arabicTitle: "قائمة 1: المحادثات الأكاديمية والمهنية المتقدمة C1",
    level: "c1",
    coverEmoji: "🎓",
    description: "Advanced native-speed discussions, nuanced vocabulary, and complex structures.",
    arabicDescription: "نقاشات بالسرعة الطبيعية للمتحدثين الأصليين ومفردات دقيقة وهياكل جمل معقدة C1.",
    videos: PODCAST_EPISODES_C1
  }
];

export const LISTENING_CATEGORIES: ListeningCategory[] = [
  {
    id: "daily_lesson",
    nameEn: "Daily Lesson",
    nameAr: "درس يومي",
    icon: "📅",
    descriptionEn: "Daily level-based listening video & podcast lessons.",
    descriptionAr: "درس الاستماع والبودكاست اليومي المناسب لمستواك لزيادة مهارة الاستماع."
  },
  {
    id: "review_lesson",
    nameEn: "Review Lesson",
    nameAr: "درس مراجعة",
    icon: "🔄",
    descriptionEn: "Interactive review lessons to reinforce vocabulary and dialogue.",
    descriptionAr: "درس مراجعة تفاعلي للدروس والمستويات السابقة لتثبيت الفهم."
  },
  {
    id: "all_review_lesson",
    nameEn: "All Lessons Review",
    nameAr: "درس مراجعة جميع الدروس",
    icon: "📚",
    descriptionEn: "Comprehensive review covering all lessons across all levels.",
    descriptionAr: "مراجعة شاملة ومكثفة لجميع دروس ومواضيع الاستماع في الكورس."
  }
];
