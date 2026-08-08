/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Local dictionary for translating common story words to Arabic instantly
const COMMON_DICT: Record<string, string> = {
  "the": "ال",
  "team": "الفريق",
  "started": "بدأ",
  "a": "",
  "new": "جديد",
  "project": "مشروع",
  "to": "لـ / أن",
  "old": "قديم",
  "methods": "طرق / أساليب",
  "and": "و",
  "adopt": "تبني / اعتماد",
  "modern": "حديث",
  "solutions": "حلول",
  "they": "هم",
  "wanted": "أرادوا",
  "achieve": "تحقيق",
  "success": "نجاح",
  "in": "في",
  "their": "هم / خاصتهم",
  "target": "مستهدف",
  "market": "سوق",
  "many": "عديد / كثير",
  "members": "أعضاء",
  "had": "كان لديهم",
  "an": "",
  "background": "خلفية",
  "brought": "جلب / قدم",
  "great": "عظيم / كبير",
  "expertise": "خبرة",
  "initial": "أولي",
  "draft": "مسودة",
  "of": "من",
  "plan": "خطة",
  "was": "كان",
  "acceptable": "مقبول",
  "committee": "اللجنة",
  "decided": "قرروا",
  "proposal": "مقترح",
  "with": "مع / بـ",
  "detailed": "مفصل",
  "data": "بيانات",
  "take": "يأخذ",
  "into": "في",
  "account": "الحسبان / حساب",
  "feedback": "ملاحظات / آراء",
  "users": "المستخدمين",
  "crucial": "حاسم / مهم",
  "be": "يكون",
  "accurate": "دقيق",
  "calculations": "حسابات",
  "no": "لا",
  "one": "أحد",
  "would": "قد / سوف",
  "accuse": "يتهم",
  "them": "هم",
  "making": "صنع / ارتكاب",
  "mistakes": "أخطاء",
  "leaders": "القادة",
  "acknowledge": "يقدر / يعترف بـ",
  "contribution": "مساهمة",
  "every": "كل",
  "member": "عضو",
  "end": "النهاية",
  "were": "كانوا",
  "able": "قادرين",
  "acquire": "اكتساب / تحقيق",
  "desired": "المرغوبة",
  "results": "نتائج",
  
  // Adventure Theme words
  "explorers": "المستكشفون",
  "journey": "رحلة",
  "despite": "بالرغم من",
  "difficulties": "الصعوبات",
  "confidence": "ثقة",
  "that": "أن",
  "navigation": "الملاحة",
  "maps": "خرائط",
  "correct": "صحيحة",
  "mission": "المهمة",
  "required": "تطلبت",
  "deep": "عميق",
  "knowledge": "معرفة",
  "local": "المحلي",
  "environment": "البيئة",
  "finding": "إيجاد",
  "safe": "آمن",
  "path": "طريق / مسار",
  "challenge": "تحدي",
  "guide": "مرشد",
  "offered": "عرض",
  "accompany": "مرافقة",
  "mountains": "الجبال",
  "kept": "احتفظوا بـ",
  "all": "كل",
  "discoveries": "اكتشافاتهم",
  "needed": "احتاجوا",
  "measurements": "قياسات",
  "weather": "الطقس",
  "patterns": "أنماط",
  "unprepared": "غير مستعدين",
  "courage": "شجاعة",
  "entire": "كامل",
  "crew": "الطاقم",
  "ultimate": "النهائي",
  "goal": "الهدف",
  "insights": "رؤى",
  "nature": "الطبيعة",

  // Art Theme words
  "community": "المجتمع / الحي",
  "ugly": "قبيحة",
  "walls": "جدران",
  "build": "بناء",
  "beautiful": "جميل",
  "garden": "حديقة",
  "this": "هذا",
  "change": "التغيير",
  "joy": "بهجة / سرور",
  "residents": "السكان",
  "organized": "نظموا",
  "workshop": "ورشة عمل",
  "children": "الأطفال",
  "paint": "رسم",
  "murals": "جداريات",
  "child's": "طفل",
  "drawing": "رسمة",
  "displayed": "عُرضت",
  "main": "الرئيسي",
  "wall": "الجدار",
  "musician": "موسيقار",
  "volunteered": "تطوع",
  "event": "الحدث",
  "lovely": "جميل",
  "songs": "أغاني",
  "succeeded": "نجح",
  "because": "بسبب",
  "everyone's": "الجميع",
  "ideas": "أفكار",
  "record": "سجل",
  "supplies": "إمدادات / مواد",
  "used": "استخدموها",
  "group": "المجموعة",
  "wasting": "هدر",
  "funds": "أموال",
  "city": "المدينة",
  "council": "مجلس",
  "came": "جاء",
  "hard": "الشاق",
  "work": "العمل",
  "volunteers": "المتطوعين",
  "managed": "تمكنوا من",
  "create": "خلق",
  "wonderful": "رائع",
  "sense": "شعور",
  "belonging": "الانتماء",
  "first": "أولاً",
  "we": "نحن",
  "focus": "التركيز",
  "how": "كيف",
  "can": "يمكننا",
  "for": "لـ",
  "our": "خاصتنا / نا"
};

// Clean word from punctuation
function cleanWord(w: string): string {
  return w.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "").trim().toLowerCase();
}

// Fetch translation helper from MyMemory with strict timeout
async function fetchTranslation(text: string): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|ar`;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!res.ok) return "";
    const data = await res.json();
    let trans = data.responseData?.translatedText || "";
    // Clean up translations that contain multiple synonyms separated by semicolon
    if (trans.includes(";")) {
      trans = trans.split(";")[0].trim();
    }
    return trans;
  } catch {
    return "";
  }
}

// Fetch phonetic IPA guide
async function fetchPhonetic(word: string): Promise<string> {
  const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!res.ok) return `/${word}/`;
    const data = await res.json();
    const phonetic = data[0]?.phonetic || data[0]?.phonetics?.find((p: any) => p.text)?.text || `/${word}/`;
    return phonetic;
  } catch {
    return `/${word}/`;
  }
}

// Map of common B2 words to custom pre-defined example sentences (to make lesson generation fast and high-quality)
const B2_CUSTOM_EXAMPLES: Record<string, { en: string, ar: string }> = {
  "abandon": {
    en: "The crew had to abandon the ship after the heavy storm.",
    ar: "اضطر طاقم العمل إلى التخلي عن السفينة بعد العاصفة الشديدة."
  },
  "absolute": {
    en: "He has absolute trust in his business partner.",
    ar: "لديه ثقة مطلقة في شريكه التجاري."
  },
  "academic": {
    en: "The university offers outstanding academic programs for students.",
    ar: "تقدم الجامعة برامج أكاديمية متميزة للطلاب."
  },
  "acceptable": {
    en: "The compromise was acceptable to both sides of the debate.",
    ar: "كان الحل الوسط مقبولاً لكلا الطرفين في النقاش."
  },
  "accompany": {
    en: "Children must be accompanied by an adult at all times.",
    ar: "يجب أن يرافق الأطفال شخص بالغ في جميع الأوقات."
  },
  "account": {
    en: "Please keep a detailed account of your travel expenses.",
    ar: "يرجى الاحتفاظ بحساب مفصل لمصاريف سفرك."
  },
  "accurate": {
    en: "The weather forecast was surprisingly accurate this week.",
    ar: "كانت توقعات الطقس دقيقة بشكل مدهش هذا الأسبوع."
  },
  "accuse": {
    en: "You should not accuse him without having proof.",
    ar: "لا يجب أن تتهمه دون وجود دليل."
  },
  "acknowledge": {
    en: "The manager was happy to acknowledge her great contribution.",
    ar: "كان المدير سعيداً بالاعتراف بمساهمتها الكبيرة."
  },
  "acquire": {
    en: "It takes time and practice to acquire new language skills.",
    ar: "يستغرق الأمر وقتاً وممارسة لاكتساب مهارات لغوية جديدة."
  }
};

// Generate Fallback Lesson function
export async function generateFallbackLesson(level: string, theme: string, words: string[], lessonNum: number) {
  console.log(`[Fallback Engine] Constructing Lesson #${lessonNum} for ${level.toUpperCase()}...`);
  
  const targetWords = words.slice(0, 10);
  
  // 1. Process Vocabulary
  const vocabulary = [];
  for (const w of targetWords) {
    let arabic = "";
    let pronunciation = "";
    let example = "";
    let exampleArabic = "";
    
    // Check custom pre-defined list first
    if (B2_CUSTOM_EXAMPLES[w.toLowerCase()]) {
      const custom = B2_CUSTOM_EXAMPLES[w.toLowerCase()];
      example = custom.en;
      exampleArabic = custom.ar;
    } else if (w.toLowerCase() === "bath") {
      example = "I like to take a warm bath after a long day of work.";
      exampleArabic = "أحب أن آخذ استحماماً دافئاً بعد يوم عمل طويل.";
    } else if (w.toLowerCase() === "bathroom") {
      example = "Our new house has a very large bathroom.";
      exampleArabic = "منزلنا الجديد يحتوي على حمام كبير جداً.";
    }
    
    // Fetch Arabic translation of the word
    if (w.toLowerCase() === "bath") {
      arabic = "استحمام";
    } else if (w.toLowerCase() === "bathroom") {
      arabic = "حمام";
    } else {
      arabic = await fetchTranslation(w);
    }
    if (!arabic) arabic = w; // fallback
    
    // Fetch pronunciation
    pronunciation = await fetchPhonetic(w);
    
    // If example is not custom, generate and translate it
    if (!example) {
      example = `We need to carefully analyze the ${w} of this strategy.`;
      exampleArabic = await fetchTranslation(example);
      if (!exampleArabic) {
        exampleArabic = `نحن بحاجة إلى تحليل الـ ${arabic} لهذه الاستراتيجية بعناية.`;
      }
    }
    
    vocabulary.push({
      word: w,
      arabic,
      pronunciation,
      example,
      exampleArabic
    });
    
    // Tiny delay to be respectful to APIs
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  // 2. Select Story Template based on lessonNum
  const w = targetWords;
  let storyTemplates = [];
  
  if (lessonNum % 3 === 1) {
    storyTemplates = [
      `The team started a new project to ${w[0]} old methods and adopt modern solutions.`,
      `They wanted to achieve ${w[1]} success in their target market.`,
      `Many members had an ${w[2]} background and brought great expertise.`,
      `The initial draft of the plan was ${w[3]} to the committee.`,
      `They decided to ${w[4]} the proposal with detailed data.`,
      `They had to take into ${w[5]} the feedback of the users.`,
      `It was crucial to be ${w[6]} in their calculations.`,
      `No one would ${w[7]} them of making mistakes.`,
      `The leaders had to ${w[8]} the contribution of every member.`,
      `In the end, they were able to ${w[9]} the desired results.`
    ];
  } else if (lessonNum % 3 === 2) {
    storyTemplates = [
      `The explorers decided not to ${w[0]} their journey despite the difficulties.`,
      `They had ${w[1]} confidence that their navigation maps were correct.`,
      `The mission required deep ${w[2]} knowledge of the local environment.`,
      `Finding a safe path was an ${w[3]} challenge for the team.`,
      `A local guide offered to ${w[4]} them through the mountains.`,
      `They kept a detailed ${w[5]} of all their discoveries.`,
      `They needed to make ${w[6]} measurements of the weather patterns.`,
      `No one could ${w[7]} them of being unprepared.`,
      `They had to ${w[8]} the courage of the entire crew.`,
      `Their ultimate goal was to ${w[9]} new insights about nature.`
    ];
  } else {
    storyTemplates = [
      `The community wanted to ${w[0]} the ugly walls and build a beautiful garden.`,
      `This change brought ${w[1]} joy to all the residents.`,
      `They organized an ${w[2]} workshop for children to paint murals.`,
      `Every child's drawing was ${w[3]} and displayed on the main wall.`,
      `A musician volunteered to ${w[4]} the event with lovely songs.`,
      `The project succeeded because they took into ${w[5]} everyone's ideas.`,
      `They kept an ${w[6]} record of all the supplies they used.`,
      `No one would ${w[7]} the group of wasting community funds.`,
      `The city council came to ${w[8]} the hard work of the volunteers.`,
      `They managed to ${w[9]} a wonderful sense of belonging.`
    ];
  }
  
  // 3. Build Story Sentences and Translate them
  const storySentences = [];
  let fullStoryText = "";
  
  for (let i = 0; i < storyTemplates.length; i++) {
    const english = storyTemplates[i];
    fullStoryText += english + " ";
    
    let arabic = await fetchTranslation(english);
    if (!arabic) {
      arabic = "ترجمة تلقائية للجملة لتعزيز الفهم.";
    }
    
    // Tokenize sentence
    const wordsTokens = [];
    const rawWords = english.split(" ");
    for (const rw of rawWords) {
      const clean = cleanWord(rw);
      if (!clean) continue;
      
      let arToken = "";
      // Check if it is one of our target words
      const targetIdx = targetWords.findIndex(tw => tw.toLowerCase() === clean);
      if (targetIdx !== -1) {
        arToken = vocabulary[targetIdx].arabic;
      } else if (COMMON_DICT[clean] !== undefined) {
        arToken = COMMON_DICT[clean];
      } else {
        arToken = COMMON_DICT[clean] || clean;
      }
      
      wordsTokens.push({
        en: rw.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, ""),
        ar: arToken
      });
    }
    
    storySentences.push({
      english,
      arabic,
      words: wordsTokens
    });
    
    // Respect API rate limits
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  // 4. Conversation Prompts
  const conversationPrompt = `Tell me, how would you apply "${targetWords[0]}" or "${targetWords[1]}" in your professional or daily life?`;
  let conversationPromptArabic = await fetchTranslation(conversationPrompt);
  if (!conversationPromptArabic) {
    conversationPromptArabic = `أخبرني، كيف يمكنك تطبيق كلمات مثل "${vocabulary[0].arabic}" في حياتك اليومية أو المهنية؟`;
  }
  
  // 5. Writing Challenge Prompt
  const writingPrompt = `Write a simple sentence using the word "${targetWords[0]}" and another using "${targetWords[1]}".`;
  let writingPromptArabic = await fetchTranslation(writingPrompt);
  if (!writingPromptArabic) {
    writingPromptArabic = `اكتب جملة بسيطة تستخدم كلمة "${vocabulary[0].arabic}" وأخرى تستخدم "${vocabulary[1].arabic}".`;
  }
  
  // 6. Complete Lesson Object
  const lessonData = {
    theme: theme || `Oxford 3000 Level B2 - Lesson ${lessonNum}`,
    title: `${lessonNum}`,
    arabicTitle: `الدرس ${lessonNum}`,
    vocabulary,
    story: {
      title: `Immersive Story - Lesson ${lessonNum}`,
      arabicTitle: `قصة الدرس ${lessonNum}`,
      text: fullStoryText.trim(),
      sentences: storySentences
    },
    conversationPrompt,
    conversationPromptArabic,
    writingPrompt,
    writingPromptArabic
  };
  
  console.log(`[Fallback Engine] Completed Construction for Lesson #${lessonNum}!`);
  return lessonData;
}
