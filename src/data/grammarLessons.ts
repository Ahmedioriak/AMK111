/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LessonData } from "../types";

export interface GrammarKeyword {
  eng: string;
  arb: string;
  usageAr?: string;
}

export interface GrammarSentence {
  english: string;
  arabic: string;
  words: { en: string; ar: string }[];
}

export interface GrammarLesson {
  id: string;
  level: "a1" | "a2" | "b1" | "b2" | "c1";
  lessonNumber: number;
  titleEn: string;
  titleAr: string;
  coverEmoji: string;
  descriptionEn: string;
  descriptionAr: string;
  ruleExplanationAr: string;
  keywords: GrammarKeyword[];
  text: string;
  sentences: GrammarSentence[];
}

// Map for word-specific usage explanations in grammar lessons
const KEYWORD_USAGE_MAP: Record<string, string> = {
  // Pronouns & Be
  "I": "تُستخدم عندما تتحدث عن نفسك كفاعل مفرد. تأخذ دائماً فعل الكينونة (am) في زمن المضارع البسيط.",
  "You": "تُستخدم للمخاطَب (سواء مفرد 'أنت/أنتِ' أو جمع 'أنتم'). تأخذ فعل الكينونة (are) دائماً في المضارع.",
  "He": "تُستخدم كضمير غائب للمفرد المذكر العاقل (هو). تأخذ (is) في الكينونة، وتضيف (s) للفعل المضارع.",
  "She": "تُستخدم كضمير غائب للمفرد المؤنث العاقل (هي). تأخذ (is) في الكينونة، وتضيف (s) للفعل المضارع.",
  "It": "تُستخدم للحديث عن الشيء المفرد غير العاقل (جماد، حيوان، طقس). تأخذ (is) في الكينونة و(s) للفعل.",
  "We": "تُستخدم كضمير متكلم يعبر عن مجموعة أنت جزء منها (نحن). تأخذ فعل الكينونة (are).",
  "They": "تُستخدم كضمير غائب يعبر عن مجموعة أشخاص أو أشياء (هم/هن). تأخذ فعل الكينونة (are).",
  "Am": "فعل كينونة يُستخدم فقط وحصرياً مع الضمير (I) في المضارع للتعبير عن الهوية، العمر، أو الحالة.",
  "Is": "فعل كينونة للمفرد الغائب (He, She, It أو اسم مفرد). يُستخدم لوصف الصفات والأحوال والمواقع.",
  "Are": "فعل كينونة للجمع والضمير You. يُستخدم لوصف الحالات والهوية في المضارع البسيط.",
  
  // Nouns & Plurals
  "Book": "اسم مفرد قابل للمعدود. يُجمع بـ (s) ليصبح (Books) عند التحدث عن أكثر من كتاب.",
  "Pen": "اسم مفرد للمعدود. يُستخدم مع أداة التنكير (a pen) ويُجمع منتظماً بإضافة s ليصبح (pens).",
  "Car": "اسم مفرد لشيء. يُجمع جمعاً منتظماً (cars)، وتسبقه أدوات الإشارة مثل (this car / that car).",
  "House": "اسم مكان مفرد. يُستخدم مع حرف الجر at (at home/house) أو in، ويُجمع منتظماً (houses).",
  "Apple": "اسم مفرد يبدأ بصوت متحرك (A)، لذا يأخذ أداة التنكير (an apple) بدلاً من (a).",
  "City": "اسم مفرد ينتهي بـ y وقبله حرف ساكن. عند الجمع تُقلب y إلى i ونضيف es فتصبح (cities).",
  "Child": "اسم مفرد شاذ (غير منتظم). عند الجمع لا نضيف s بل تتغير الكلمة تماماً لتصبح (children).",
  "Man": "اسم مفرد مذكر غير منتظم في الجمع. يتغير حرف العلة عند الجمع من (man) إلى (men).",
  "Woman": "اسم مفرد مؤنث غير منتظم في الجمع. يتغير نطق الكلمة وإملائها في الجمع لتصبح (women).",
  
  // Articles & Demonstratives
  "A": "أداة تنكير توضع قبل الاسم المفرد النكرة القابل للمعدود الذي يبدأ بصوت ساكن (مثل: a car).",
  "An": "أداة تنكير توضع قبل الاسم المفرد النكرة الذي يبدأ بصوت متحرك a, e, i, o, u (مثل: an egg).",
  "The": "أداة تعريف (الـ) توضع قبل الأسماء المحددة أو المعرفة مسبقاً لدى المستمع والمتحدث.",
  "This": "اسم إشارة يُستخدم للإشارة إلى شيء واحد مفرد قريب منك مكانياً أو زمانياً.",
  "That": "اسم إشارة يُستخدم للإشارة إلى شيء واحد مفرد بعيد عنك مكانياً أو زمانياً.",
  "These": "اسم إشارة يُستخدم للإشارة إلى مجموعة أشياء (جمع) قريبة منك في المكان أو الزمان.",
  "Those": "اسم إشارة يُستخدم للإشارة إلى مجموعة أشياء (جمع) بعيدة عنك في المكان أو الزمان.",

  // Adjectives
  "Big": "صفة لوصف الحجم الكبير. تأتي قبل الاسم (a big box) أو بعد فعل الكينونة (The box is big).",
  "Small": "صفة لوصف الحجم الصغير. تُستخدم لمقارنة الحجم وتعاكس صفة (Big).",
  "Fast": "صفة وحال لوصف السرعة العالية. نقول (a fast car) أو (he runs fast).",
  "Slow": "صفة لوصف البطء. عند المقارنة نضيف er (slower) وعند التفضيل نضيف est (slowest).",
  "Good": "صفة شاذة في المقارنة. لا نضيف لها er، بل تتغير إلى (better than) وفي التفضيل (the best).",
  "Bad": "صفة شاذة في المقارنة والتفضيل. تتغير في المقارنة إلى (worse than) وفي التفضيل (the worst).",
  "Hot": "صفة لوصف الحرارة الساخنة. نضاعف حرف t عند إضافة er أو est فتصبح (hotter / hottest).",
  "Cold": "صفة لوصف البرودة والطقس البارد. تأتي بعد أفعال الكينونة أو قبل الأسماء.",

  // Verbs & Tenses
  "Do": "فعل مساعد يُستخدم لصياغة الأسئلة والنفي في المضارع البسيط مع (I, You, We, They).",
  "Does": "فعل مساعد يُستخدم لصياغة الأسئلة والنفي في المضارع البسيط مع المفرد (He, She, It).",
  "Play": "فعل مضارع مجرد. يُضاف له s عند استخدامه مع فاعل المفرد الغائب (He plays, She plays).",
  "Eat": "فعل مضارع يصف تناول الطعام. يأتي مجرداً بعد Do/Does وفي الجمل العامة.",
  "Drink": "فعل مضارع يعبر عن شرب السوائل. ماضيه الشاذ هو (drank) وتصريفه الثالث (drunk).",
  "Go": "فعل حركة مضارع. ينتهي بـ o لذا ينال es عند صيغة المفرد الغائب (He goes).",
  "Like": "فعل يعبر عن الإعجاب والتفضيل. يليه غالباً اسم أو فعل مضاف له ing أو to + مصدر.",
  "Want": "فعل يعبر عن الرغبة والحاجة. يأتي بعده غالباً اسم أو تركيب (want to + مصدر الفعل).",
  "Did": "فعل مساعد في الماضي البسيط. يُستخدم في النفي (did not) والأسئلة لجميع الضمائر.",
  "Was": "فعل كينونة في الماضي للمفرد (I, He, She, It). يُستخدم لوصف حالات وأحداث مكتملة في الماضي.",
  "Were": "فعل كينونة في الماضي للجمع والضمير You. يعبر عن الكينونة الماضية في الجمل والأسئلة.",
  "Went": "صيغة الماضي الشاذة من الفعل (Go). تُستخدم للحديث عن الذهاب المكتمل والمنتهي.",
  "Saw": "صيغة الماضي الشاذة من الفعل (See). تُستخدم للتعبير عن المشاهدة والرؤية في الماضي.",
  "Ate": "صيغة الماضي الشاذة من الفعل (Eat). تُستخدم للتعبير عن تناول الطعام في زمن سابق.",
  "Played": "صيغة الماضي المنتظمة من الفعل (Play). صِيغت بإضافة ed بنهاية الفعل.",
  "Drank": "صيغة الماضي الشاذة من الفعل (Drink). تُستخدم عند الحديث عن شرب السوائل في الماضي.",
  "Will": "فعل مساعد للمستقبل يُستخدم للقرارات السريعة والتوقعات. يأتي بعده الفعل مجرداً دائماً.",
  "Going": "تُستخدم ضمن تركيب (Be going to) للتعبير عن الخطط والنيات المستقبلية المجهزة مسبقاً.",
  "Tomorrow": "ظرف زمان يدل على الغد والمستقبل. يُستخدم مع أفعال المستقبل (Will / Going to).",
  "Next": "صفة زمانية تُستخدم مع الأيام والأسابيع (Next week) لتدل على الفترة المستقبلية القادمة.",
  "Soon": "ظرف يعبر عن قرب وقوع الحدث في المستقبل القريب (قريباً).",
  "Plan": "اسم وفعل يعبر عن التخطيط والترتيب المسبق للأحداث والأنشطة.",
  "Hope": "فعل يعبر عن الأمل والأمنيات المستقبلية. يليه غالباً (to + مصدر الفعل)."
};

export function getGrammarWordUsageAr(eng: string, arb: string, lessonTitleAr: string): string {
  const cleanKey = eng.trim();
  if (KEYWORD_USAGE_MAP[cleanKey]) {
    return KEYWORD_USAGE_MAP[cleanKey];
  }
  const foundKey = Object.keys(KEYWORD_USAGE_MAP).find(k => k.toLowerCase() === cleanKey.toLowerCase());
  if (foundKey && KEYWORD_USAGE_MAP[foundKey]) {
    return KEYWORD_USAGE_MAP[foundKey];
  }
  return `تُستخدم كلمة "${eng}" (${arb}) في قاعدة (${lessonTitleAr}) للتعبير الدقيق عن المعنى وتنسيق سياق الجملة بنجاح.`;
}

export function convertGrammarLessonToLessonData(lesson: GrammarLesson): LessonData {
  const vocabulary = lesson.keywords.map((kw) => {
    const matchingSentence = lesson.sentences.find((s) =>
      s.english.toLowerCase().includes(kw.eng.toLowerCase())
    );
    return {
      word: kw.eng,
      arabic: kw.arb,
      pronunciation: kw.eng,
      example: matchingSentence ? matchingSentence.english : `Practice using ${kw.eng} in a clear sentence.`,
      exampleArabic: matchingSentence ? matchingSentence.arabic : `تدرّب على استخدام ${kw.arb} في جملة واضحة.`,
      usageAr: kw.usageAr || getGrammarWordUsageAr(kw.eng, kw.arb, lesson.titleAr)
    };
  });

  return {
    theme: lesson.titleEn,
    title: lesson.titleEn,
    arabicTitle: lesson.titleAr,
    vocabulary,
    story: {
      title: lesson.titleEn,
      arabicTitle: lesson.titleAr,
      text: lesson.text,
      sentences: lesson.sentences,
    },
    conversationPrompt: `Welcome to the "${lesson.titleEn}" grammar session! Let's practice using these grammar elements (${lesson.keywords.map(k => k.eng).slice(0, 4).join(', ')}) in conversation. Can you form a sentence for me?`,
    conversationPromptArabic: `مرحباً بك في جلسة القواعد النحوية "${lesson.titleAr}"! دعنا نتمرن على استخدام عناصر القواعد في محادثة مفيدة. هل يمكنك تكوين جملة لي؟`,
    writingPrompt: `Write 2 to 3 sentences applying the grammar rules from "${lesson.titleEn}" using at least 2 keywords.`,
    writingPromptArabic: `اكتب جملتين إلى ثلاث جمل تُطبّق فيها قواعد حصة "${lesson.titleAr}" مستخدماً كلمتين على الأقل من الكلمات المفتاحية.`,
  };
}

export function getGrammarListeningGuide(lesson: GrammarLesson): {
  whenToListeningAr: string;
  audioTipsAr: string[];
  focusPointsAr: string[];
} {
  return {
    whenToListeningAr: `استمع للنطق الأصلي عندما تريد الربط بين شكل القاعدة النحوية (${lesson.titleEn}) وسماعها في الحوارات الواقعية. السماع يُساعد عقلك على التقاط النبرة الصحيحة وتدفق الجملة بدون تفكير في القواعد أثناء الحديث.`,
    audioTipsAr: [
      "ركّز على كيفية اختصار المتحدثين الأصليين للكلمات المساعدة أثناء الكلام السريع.",
      "استمع للجملة كاملة بسرعة normal 1.0x للاستيعاب العام، ثم خفف السرعة إلى 0.8x لتمييز موقع الكلمة القاعدة.",
      "كرر الاستماع للجمل النموذجية 3 مرات مع الترديد الصوتي الموازي (Shadowing)."
    ],
    focusPointsAr: [
      `الاستماع لضمائر وأفعال القاعدة: ${lesson.keywords.slice(0, 5).map(k => k.eng).join(', ')}`,
      "التمييز بين النبرة المؤكدة والنبرة العادية في النطق",
      "التعود على الروابط الصوتية بين آخر الكلمة وأول الكلمة التالية"
    ]
  };
}

export function getGrammarMemoryTips(lesson: GrammarLesson): {
  memoryTechniqueAr: string;
  stepsAr: string[];
} {
  return {
    memoryTechniqueAr: `طريقة الحفظ الذهني المبتكرة لقاعدة (${lesson.titleAr}): ربط كل عنصر مفتاحي بجملة نموذجية قصيرة وترديدها بصوت مرتفع.`,
    stepsAr: [
      `1. حفظ المعادلة الأساسية: ${lesson.ruleExplanationAr}`,
      `2. ربط المفردات (${lesson.keywords.length} كلمات مفتاحية) بصور ذهنية أو أمثلة يومية.`,
      "3. أسلوب التكرار المتباعد: ردد الكلمات والمثال بعد 5 دقائق، ثم بعد ساعة، ثم في اليوم التالي لترسيخها في الذاكرة طويلة المدى.",
      "4. كتابة 3 جمل من إنشائك باستخدام المفردات المحفوظة."
    ]
  };
}

export function getGrammarUsageGuide(lesson: GrammarLesson): {
  realLifeScenariosAr: string[];
  usageFormulaAr: string;
} {
  return {
    realLifeScenariosAr: [
      `في المحادثات اليومية والتعريف بالنفس والتعبير بوضوح عن (${lesson.titleAr}).`,
      "في الكتابة الأكاديمية والرسائل الإلكترونية لضمان خلو النص من الأخطاء النحوية.",
      "عند الإجابة على أسئلة اختبارات التحدث والاستماع (IELTS / TOEFL)."
    ],
    usageFormulaAr: `التطبيق الصحيح: ${lesson.descriptionEn}`
  };
}

interface CompactSentence {
  eng: string;
  arb: string;
  words: [string, string][];
}

function makeSentences(arr: CompactSentence[]): GrammarSentence[] {
  return arr.map(item => ({
    english: item.eng,
    arabic: item.arb,
    words: item.words.map(([en, ar]) => ({ en, ar }))
  }));
}

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  // ==========================================
  // LEVEL A1 (المبتدئ)
  // ==========================================
  {
    id: "grammar_a1_1",
    level: "a1",
    lessonNumber: 1,
    titleEn: "Pronouns & Verb To Be",
    titleAr: "الكينونة والضمائر الأساسية",
    coverEmoji: "👤",
    descriptionEn: "Learn subject pronouns (I, You, He, She, It, We, They) and present forms of 'to be' (Am, Is, Are).",
    descriptionAr: "تعلم ضمائر الفاعل وتصريف فعل الكينونة في الحاضر.",
    ruleExplanationAr: "تُستخدم الضمائر للتعويض عن الأسماء: I تأخذ am، بينما He/She/It تأخذ is، و You/We/They تأخذ are.",
    keywords: [
      { eng: "I", arb: "أنا" },
      { eng: "You", arb: "أنت / أنتم" },
      { eng: "He", arb: "هو" },
      { eng: "She", arb: "هي" },
      { eng: "It", arb: "هو/هي لغير العاقل" },
      { eng: "We", arb: "نحن" },
      { eng: "They", arb: "هم" },
      { eng: "Am", arb: "أكون (مع I)" },
      { eng: "Is", arb: "يكون (مع المفرد)" },
      { eng: "Are", arb: "يكونون (مع الجمع و You)" }
    ],
    text: "I am a student. You are my friend. He is a doctor, and she is a teacher. It is a nice day. We are happy together, and they are excited to learn English with us today.",
    sentences: makeSentences([
      { eng: "I am happy to meet you.", arb: "أنا سعيد بلقائك.", words: [["I", "أنا"], ["am", "أكون"], ["happy", "سعيد"], ["to", "بـ"], ["meet", "لقاء"], ["you", "أنت"]] },
      { eng: "You are a great teacher.", arb: "أنت معلم رائع.", words: [["You", "أنت"], ["are", "تكون"], ["a", "أداة"], ["great", "رائع"], ["teacher", "معلم"]] },
      { eng: "He is a smart student.", arb: "هو طالب ذكي.", words: [["He", "هو"], ["is", "يكون"], ["a", "أداة"], ["smart", "ذكي"], ["student", "طالب"]] },
      { eng: "She is at home today.", arb: "هي في المنزل اليوم.", words: [["She", "هي"], ["is", "تكون"], ["at", "في"], ["home", "المنزل"], ["today", "اليوم"]] },
      { eng: "It is a sunny morning.", arb: "إنها صبيحة مشمسة.", words: [["It", "هو/هي"], ["is", "يكون"], ["a", "أداة"], ["sunny", "مشمس"], ["morning", "صباح"]] },
      { eng: "We are learning English together.", arb: "نحن نتعلم الإنجليزية معاً.", words: [["We", "نحن"], ["are", "نكون"], ["learning", "نتعلم"], ["English", "الإنجليزي"], ["together", "معاً"]] },
      { eng: "They are ready for school.", arb: "هم مستعدون للمدرسة.", words: [["They", "هم"], ["are", "يكونون"], ["ready", "مستعدون"], ["for", "لـ"], ["school", "المدرسة"]] }
    ])
  },
  {
    id: "grammar_a1_2",
    level: "a1",
    lessonNumber: 2,
    titleEn: "Nouns & Plurals",
    titleAr: "الأسماء والجمع",
    coverEmoji: "📚",
    descriptionEn: "Understand singular and plural nouns including regular (-s) and irregular plurals.",
    descriptionAr: "تعلم صياغة الجمع المنتظم وغير المنتظم للأسماء.",
    ruleExplanationAr: "يُصاغ الجمع بـ إضافة s في معظم الأسماء (Book -> Books)، وهناك جمع غير منتظم مثل (Child -> Children) و (Man -> Men).",
    keywords: [
      { eng: "Book", arb: "كتاب" },
      { eng: "Pen", arb: "قلم" },
      { eng: "Car", arb: "سيارة" },
      { eng: "House", arb: "بيت" },
      { eng: "Apple", arb: "تفاحة" },
      { eng: "City", arb: "مدينة" },
      { eng: "Child", arb: "طفل" },
      { eng: "Man", arb: "رجل" },
      { eng: "Woman", arb: "امرأة" }
    ],
    text: "I read a book with a red pen. There is a fast car outside the big house. I eat a sweet apple every morning. This city is beautiful. A child is playing. One man and one woman are walking.",
    sentences: makeSentences([
      { eng: "I have a red book and two pens.", arb: "لدي كتاب أحمر وقلمان.", words: [["I", "أنا"], ["have", "أملك"], ["a", "أداة"], ["red", "أحمر"], ["book", "كتاب"], ["and", "و"], ["two", "اثنان"], ["pens", "أقلام"]] },
      { eng: "That car is parked near the house.", arb: "تلك السيارة متوقفة قرب البيت.", words: [["That", "تلك"], ["car", "سيارة"], ["is", "تكون"], ["parked", "متوقفة"], ["near", "قرب"], ["the", "الـ"], ["house", "البيت"]] },
      { eng: "She eats a fresh apple.", arb: "هي تأكل تفاحة طازجة.", words: [["She", "هي"], ["eats", "تأكل"], ["a", "أداة"], ["fresh", "طازجة"], ["apple", "تفاحة"]] },
      { eng: "This city has many green parks.", arb: "هذه المدينة بها الكثير من الحدائق الخضراء.", words: [["This", "هذه"], ["city", "مدينة"], ["has", "تملك"], ["many", "عديد"], ["green", "خضراء"], ["parks", "حدائق"]] },
      { eng: "The child plays with toys.", arb: "الطفل يلعب بالألعاب.", words: [["The", "الـ"], ["child", "طفل"], ["plays", "يلعب"], ["with", "بـ"], ["toys", "ألعاب"]] },
      { eng: "A man and a woman are speaking.", arb: "رجل وامرأة يتحدثان.", words: [["A", "أداة"], ["man", "رجل"], ["and", "و"], ["a", "أداة"], ["woman", "امرأة"], ["are", "يكونان"], ["speaking", "يتحدثان"]] }
    ])
  },
  {
    id: "grammar_a1_3",
    level: "a1",
    lessonNumber: 3,
    titleEn: "Articles & Demonstratives",
    titleAr: "أدوات التعريف والتنكير وأسماء الإشارة",
    coverEmoji: "👉",
    descriptionEn: "Master 'A', 'An', 'The', and demonstrative pronouns (This, That, These, Those).",
    descriptionAr: "تعلم أدوات التنكير والتعريف وأسماء الإشارة للقريب والبعيد.",
    ruleExplanationAr: "نستخدم a قبل الصوت الساكن و an قبل الصوت المتحرك (a, e, i, o, u)، بينما the للتعريف. This/These للقريب و That/Those للبعيد.",
    keywords: [
      { eng: "A", arb: "أداة تنكير (قبل ساكن)" },
      { eng: "An", arb: "أداة تنكير (قبل متحرك)" },
      { eng: "The", arb: "أداة تعريف (الـ)" },
      { eng: "This", arb: "هذا / هذه (قريب مفرد)" },
      { eng: "That", arb: "ذلك / تلك (بعيد مفرد)" },
      { eng: "These", arb: "هؤلاء (قريب جمع)" },
      { eng: "Those", arb: "أولئك (بعيد جمع)" }
    ],
    text: "A dog is barking. An elephant is big. The sun is shining today. This is my chair, and that is your desk. These are my books, and those are your pencils.",
    sentences: makeSentences([
      { eng: "I saw a cat and an owl.", arb: "رأيت قطة وبومة.", words: [["I", "أنا"], ["saw", "رأيت"], ["a", "أداة"], ["cat", "قطة"], ["and", "و"], ["an", "أداة"], ["owl", "بومة"]] },
      { eng: "The sun rises in the east.", arb: "الشمس تشرق من الشرق.", words: [["The", "الـ"], ["sun", "شمس"], ["rises", "تشرق"], ["in", "في"], ["the", "الـ"], ["east", "الشرق"]] },
      { eng: "This is my phone and that is yours.", arb: "هذا هاتفي وذاك هاتفك.", words: [["This", "هذا"], ["is", "يكون"], ["my", "خاصتي"], ["phone", "هاتف"], ["and", "و"], ["that", "ذاك"], ["is", "يكون"], ["yours", "خاصتك"]] },
      { eng: "These apples are sweet, but those are sour.", arb: "هذه التفاحات حلوة، بينما تلك حامضة.", words: [["These", "هذه"], ["apples", "تفاحات"], ["are", "تكون"], ["sweet", "حلوة"], ["but", "لكن"], ["those", "تلك"], ["are", "تكون"], ["sour", "حامضة"]] }
    ])
  },
  {
    id: "grammar_a1_4",
    level: "a1",
    lessonNumber: 4,
    titleEn: "Simple Adjectives",
    titleAr: "الصفات البسيطة",
    coverEmoji: "🎨",
    descriptionEn: "Describe nouns using simple everyday adjectives.",
    descriptionAr: "وصف الأسماء باستخدام صفات بسيطة وعكسها.",
    ruleExplanationAr: "تأتي الصفة في اللغة الإنجليزية قبل الاسم دائماً (a big house) أو بعد فعل الكينونة (The house is big).",
    keywords: [
      { eng: "Big", arb: "كبير" },
      { eng: "Small", arb: "صغير" },
      { eng: "Fast", arb: "سريع" },
      { eng: "Slow", arb: "بطيء" },
      { eng: "Good", arb: "جيد" },
      { eng: "Bad", arb: "سيء" },
      { eng: "Hot", arb: "حار / ساخن" },
      { eng: "Cold", arb: "بارد" }
    ],
    text: "The elephant is big, but the mouse is small. A race car is fast, while a turtle is slow. Eating fruits is a good habit. Cold weather is coming, so I drink hot tea.",
    sentences: makeSentences([
      { eng: "He lives in a big city.", arb: "هو يعيش في مدينة كبيرة.", words: [["He", "هو"], ["lives", "يعيش"], ["in", "في"], ["a", "أداة"], ["big", "كبيرة"], ["city", "مدينة"]] },
      { eng: "The small bird is singing.", arb: "الطائر الصغير يغرد.", words: [["The", "الـ"], ["small", "صغير"], ["bird", "طائر"], ["is", "يكون"], ["singing", "يغرد"]] },
      { eng: "That fast car won the race.", arb: "تلك السيارة السريعة فازت بالسباق.", words: [["That", "تلك"], ["fast", "السريعة"], ["car", "سيارة"], ["won", "فازت"], ["the", "الـ"], ["race", "سباق"]] },
      { eng: "I prefer hot coffee over cold milk.", arb: "أفضل القهوة الساخنة على الحليب البارد.", words: [["I", "أنا"], ["prefer", "أفضل"], ["hot", "ساخنة"], ["coffee", "قهوة"], ["over", "على"], ["cold", "بارد"], ["milk", "حليب"]] }
    ])
  },
  {
    id: "grammar_a1_5",
    level: "a1",
    lessonNumber: 5,
    titleEn: "Present Simple Tense",
    titleAr: "زمن الحاضر البسيط",
    coverEmoji: "⏰",
    descriptionEn: "Express habits, routines, and general facts using basic verbs.",
    descriptionAr: "التعبير عن العادات والأفعال اليومية والحقائق العامة.",
    ruleExplanationAr: "نضيف s للفعل مع He/She/It (e.g. He plays)، ونستخدم Do/Does في السؤال والنفي.",
    keywords: [
      { eng: "Do", arb: "يفعل / هل (مع I/You/We/They)" },
      { eng: "Does", arb: "يفعل / هل (مع المفرد)" },
      { eng: "Play", arb: "يلعب" },
      { eng: "Eat", arb: "يأكل" },
      { eng: "Drink", arb: "يشرب" },
      { eng: "Go", arb: "يذهب" },
      { eng: "Like", arb: "يحب / يعجبه" },
      { eng: "Want", arb: "يريد" }
    ],
    text: "Do you play football? She does her homework every day. I eat breakfast at eight. We drink water. He goes to work by bus. I like ice cream and I want a cold drink.",
    sentences: makeSentences([
      { eng: "Do you like to play tennis?", arb: "هل تحب لعب التنس؟", words: [["Do", "هل"], ["you", "أنت"], ["like", "تحب"], ["to", "أن"], ["play", "تلعب"], ["tennis", "التنس"]] },
      { eng: "She does not eat meat.", arb: "هي لا تأكل اللحم.", words: [["She", "هي"], ["does", "تفعل"], ["not", "لا"], ["eat", "تأكل"], ["meat", "لحم"]] },
      { eng: "We drink water every day.", arb: "نحن نشرب الماء كل يوم.", words: [["We", "نحن"], ["drink", "نشرب"], ["water", "ماء"], ["every", "كل"], ["day", "يوم"]] },
      { eng: "He wants to go home now.", arb: "هو يريد الذهاب للمنزل الآن.", words: [["He", "هو"], ["wants", "يريد"], ["to", "أن"], ["go", "يذهب"], ["home", "منزل"], ["now", "الآن"]] }
    ])
  },

  // ==========================================
  // LEVEL A2 (المتوسط الأدنى)
  // ==========================================
  {
    id: "grammar_a2_1",
    level: "a2",
    lessonNumber: 1,
    titleEn: "Past Simple Tense",
    titleAr: "زمن الماضي البسيط",
    coverEmoji: "⌛",
    descriptionEn: "Talk about completed actions in the past using regular (-ed) and irregular verbs.",
    descriptionAr: "التحدث عن أفعال مكتملة في الماضي بالأفعال المنتظمة والشاذة.",
    ruleExplanationAr: "الأفعال المنتظمة تنتهي بـ ed مثل (Played)، بينما الأفعال الشاذة تتغير تماماً مثل (Go -> Went, See -> Saw).",
    keywords: [
      { eng: "Did", arb: "فعل / هل في الماضي" },
      { eng: "Was", arb: "كان (مفرد)" },
      { eng: "Were", arb: "كانوا (جمع)" },
      { eng: "Went", arb: "ذهب" },
      { eng: "Saw", arb: "رأى" },
      { eng: "Ate", arb: "أكل" },
      { eng: "Played", arb: "لعب" },
      { eng: "Drank", arb: "شرب" }
    ],
    text: "Yesterday I was happy. We were at the park. Did you see the match? I went to the market and saw my teacher. We ate pizza and played games. I drank fresh juice.",
    sentences: makeSentences([
      { eng: "Did you go to school yesterday?", arb: "هل ذهبت للمدرسة البارحة؟", words: [["Did", "هل"], ["you", "أنت"], ["go", "تذهب"], ["to", "إلى"], ["school", "المدرسة"], ["yesterday", "البارحة"]] },
      { eng: "He was very tired last night.", arb: "كان متعباً جداً الليلة الماضية.", words: [["He", "هو"], ["was", "كان"], ["very", "جداً"], ["tired", "متعباً"], ["last", "الماضية"], ["night", "ليلة"]] },
      { eng: "We saw a great movie together.", arb: "شاهدنا فيلماً رائعاً معاً.", words: [["We", "نحن"], ["saw", "شاهدنا"], ["a", "أداة"], ["great", "رائع"], ["movie", "فيلم"], ["together", "معاً"]] },
      { eng: "They played football in the rain.", arb: "لعبوا كرة القدم تحت المطر.", words: [["They", "هم"], ["played", "لعبوا"], ["football", "كرة قدم"], ["in", "في"], ["the", "الـ"], ["rain", "مطر"]] }
    ])
  },
  {
    id: "grammar_a2_2",
    level: "a2",
    lessonNumber: 2,
    titleEn: "Future & Planning",
    titleAr: "المستقبل والتخطيط",
    coverEmoji: "🚀",
    descriptionEn: "Express future plans using 'Will' and 'Be going to'.",
    descriptionAr: "التعبير عن الخطط والقرارات المستقبلية بـ Will و Going to.",
    ruleExplanationAr: "نستخدم Will للقرارات السريعة والتوقعات، و Be going to للخطط المسبقة والمحددة.",
    keywords: [
      { eng: "Will", arb: "سوف (قرار سريع / توقع)" },
      { eng: "Going", arb: "ذاهب لـ / سينفذ" },
      { eng: "Tomorrow", arb: "غداً" },
      { eng: "Next", arb: "القادم" },
      { eng: "Soon", arb: "قريباً" },
      { eng: "Plan", arb: "خطة / يخطط" },
      { eng: "Hope", arb: "يأمل / يتمنى" }
    ],
    text: "I will call you tomorrow. I am going to study next week. We will visit our grandparents soon. What is your plan for the weekend? I hope to succeed.",
    sentences: makeSentences([
      { eng: "I will help you with your homework tomorrow.", arb: "سأساعدك في واجبك غداً.", words: [["I", "أنا"], ["will", "سوف"], ["help", "أساعد"], ["you", "إياك"], ["with", "في"], ["your", "خاصتك"], ["homework", "واجب"], ["tomorrow", "غداً"]] },
      { eng: "She is going to buy a new car next month.", arb: "هي تخطط لشراء سيارة جديدة الشهر القادم.", words: [["She", "هي"], ["is", "تكون"], ["going", "ذاهبة"], ["to", "أن"], ["buy", "تشتر"], ["a", "أداة"], ["new", "جديدة"], ["car", "سيارة"], ["next", "القادم"], ["month", "شهر"]] },
      { eng: "We hope to see you very soon.", arb: "نأمل أن نراك قريباً جداً.", words: [["We", "نحن"], ["hope", "نأمل"], ["to", "أن"], ["see", "نرى"], ["you", "إياك"], ["very", "جداً"], ["soon", "قريباً"]] }
    ])
  },
  {
    id: "grammar_a2_3",
    level: "a2",
    lessonNumber: 3,
    titleEn: "Comparatives & Superlatives",
    titleAr: "صفات المقارنة والتفضيل",
    coverEmoji: "📊",
    descriptionEn: "Compare two or more things using -er/-est and more/most.",
    descriptionAr: "المقارنة بين شيئين أو التفضيل المطلق بين مجموعة.",
    ruleExplanationAr: "للمقارنة بين اثنين نضيف er + than للصفات القصيرة (Bigger than)، وللتفضيل نضيف the + est (The best). للصفات الطويلة نستخدم more / most.",
    keywords: [
      { eng: "Bigger", arb: "أكبر من" },
      { eng: "Smaller", arb: "أصغر من" },
      { eng: "Faster", arb: "أسرع من" },
      { eng: "Best", arb: "الأفضل" },
      { eng: "Worst", arb: "الأسوأ" },
      { eng: "More", arb: "أكثر" },
      { eng: "Most", arb: "الأكثر" }
    ],
    text: "My house is bigger than yours. This cat is smaller than that dog. A plane is faster than a train. This is the best day ever. It was the worst storm. We need more time for the most important test.",
    sentences: makeSentences([
      { eng: "An elephant is bigger than a horse.", arb: "الفيل أكبر من الحصان.", words: [["An", "أداة"], ["elephant", "فيل"], ["is", "يكون"], ["bigger", "أكبر"], ["than", "من"], ["a", "أداة"], ["horse", "حصان"]] },
      { eng: "He is the best football player in the team.", arb: "هو أفضل لاعب كرة قدم في الفريق.", words: [["He", "هو"], ["is", "يكون"], ["the", "الـ"], ["best", "أفضل"], ["football", "كرة قدم"], ["player", "لاعب"], ["in", "في"], ["the", "الـ"], ["team", "فريق"]] },
      { eng: "Health is more valuable than money.", arb: "الصحة أكثر قيمة من المال.", words: [["Health", "الصحة"], ["is", "تكون"], ["more", "أكثر"], ["valuable", "قيمة"], ["than", "من"], ["money", "المال"]] }
    ])
  },
  {
    id: "grammar_a2_4",
    level: "a2",
    lessonNumber: 4,
    titleEn: "Prepositions of Time & Place",
    titleAr: "حروف الجر الزمنية والمكانية",
    coverEmoji: "📍",
    descriptionEn: "Master essential prepositions (In, On, At, Under, Above, Before, After, During).",
    descriptionAr: "استخدام حروف الجر لتحديد الزمان والمكان بدقة.",
    ruleExplanationAr: "At للأوقات المحددة (at 5 PM)، On للأيام والتواريخ (on Monday)، In للشهور والسنوات والمناطق المغلقة (in May, in London).",
    keywords: [
      { eng: "In", arb: "في (شهر/سنة/داخل)" },
      { eng: "On", arb: "على / في (يوم/تاريخ)" },
      { eng: "At", arb: "في (وقت محدد/مكان محدد)" },
      { eng: "Under", arb: "تحت" },
      { eng: "Above", arb: "فوق / أعلى" },
      { eng: "Before", arb: "قبل" },
      { eng: "After", arb: "بعد" },
      { eng: "During", arb: "أثناء / خلال" }
    ],
    text: "I was born in May, on a Monday at 8 AM. The cat is sleeping under the table. The clock is above the mirror. Brush your teeth before bed and rest after dinner during the weekend.",
    sentences: makeSentences([
      { eng: "The meeting starts at three o'clock.", arb: "يبدأ الاجتماع عند الساعة الثالثة.", words: [["The", "الـ"], ["meeting", "اجتماع"], ["starts", "يبدأ"], ["at", "عند"], ["three", "ثالثة"], ["o'clock", "تماماً"]] },
      { eng: "We go swimming in the summer.", arb: "نذهب للسباحة في الصيف.", words: [["We", "نحن"], ["go", "نذهب"], ["swimming", "للسباحة"], ["in", "في"], ["the", "الـ"], ["summer", "صيف"]] },
      { eng: "The key is under the blue mat.", arb: "المفتاح تحت السجادة الزرقاء.", words: [["The", "الـ"], ["key", "مفتاح"], ["is", "يكون"], ["under", "تحت"], ["the", "الـ"], ["blue", "زرقاء"], ["mat", "سجادة"]] }
    ])
  },
  {
    id: "grammar_a2_5",
    level: "a2",
    lessonNumber: 5,
    titleEn: "Modal Verbs for Ability & Requests",
    titleAr: "الأفعال الناقصة للقدرة والطلب",
    coverEmoji: "🙋",
    descriptionEn: "Use modals (Can, Could, Must, Should, May, Would) for requests, permission, and obligations.",
    descriptionAr: "استخدام الأفعال الناقصة للتعبير عن الاستطاعة، والنصيحة، والإلزام، والطلب المؤدب.",
    ruleExplanationAr: "تأتي الأفعال الناقصة بعدها الفعل بالصيغة المجردة بدون to (e.g. You should eat, Can I help?).",
    keywords: [
      { eng: "Can", arb: "يستطيع / هل يمكن" },
      { eng: "Could", arb: "استطاع / هل من الممكن (مؤدب)" },
      { eng: "Must", arb: "يجب (إلزام)" },
      { eng: "Should", arb: "ينبغي (نصيحة)" },
      { eng: "May", arb: "قد / يسمح لـ" },
      { eng: "Would", arb: "هل ترغب / كان سيـ" },
      { eng: "Please", arb: "من فضلك" }
    ],
    text: "I can speak English. Could you help me, please? You must stop at the red light. You should eat healthy food. May I come in? Would you like some water?",
    sentences: makeSentences([
      { eng: "Can you speak English fluently?", arb: "هل تستطيع التحدث بالإنجليزية بطلاقة؟", words: [["Can", "هل تستطيع"], ["you", "أنت"], ["speak", "تتحدث"], ["English", "الإنجليزية"], ["fluently", "بطلاقة"]] },
      { eng: "You should rest when you feel sick.", arb: "ينبغي أن ترتاح عندما تشعر بالمرض.", words: [["You", "أنت"], ["should", "ينبغي"], ["rest", "ترتاح"], ["when", "عندما"], ["you", "أنت"], ["feel", "تشعر"], ["sick", "بمرض"]] },
      { eng: "Would you like a cup of tea, please?", arb: "هل ترغب بكوب من الشاي، من فضلك؟", words: [["Would", "هل ترغب"], ["you", "أنت"], ["like", "أن تأخذ"], ["a", "أداة"], ["cup", "كوب"], ["of", "من"], ["tea", "شاي"], ["please", "من فضلك"]] }
    ])
  },

  // ==========================================
  // LEVEL B1 (المتوسط)
  // ==========================================
  {
    id: "grammar_b1_1",
    level: "b1",
    lessonNumber: 1,
    titleEn: "Present Perfect Tense",
    titleAr: "زمن الحاضر التام",
    coverEmoji: "⏳",
    descriptionEn: "Connect past actions to the present using Have/Has + Past Participle.",
    descriptionAr: "ربط أفعال حدثت في الماضي بأثرها أو نتيجتها الحاضرة.",
    ruleExplanationAr: "يتكون من Have/Has + التصريف الثالث (V3). يُستخدم مع الكلمات: already, yet, just, ever, never.",
    keywords: [
      { eng: "Have", arb: "ملك / يملك (مع I/We/They)" },
      { eng: "Has", arb: "ملك / يملك (مع He/She/It)" },
      { eng: "Been", arb: "كان / تواجد (تصريف ثالث)" },
      { eng: "Already", arb: "بالفعل" },
      { eng: "Yet", arb: "حتى الآن (في النفي والسؤال)" },
      { eng: "Just", arb: "توّاً / للتو" },
      { eng: "Ever", arb: "سبق وأن (في الأسئلة)" },
      { eng: "Never", arb: "أبداً / لم يسبق" }
    ],
    text: "I have lived here for five years. She has been to London twice. I have already finished my work, but he hasn't arrived yet. They have just left. Have you ever seen a whale? I have never tried snowboarding.",
    sentences: makeSentences([
      { eng: "I have already completed the final test.", arb: "لقد أتممت الاختبار النهائي بالفعل.", words: [["I", "أنا"], ["have", "أنجزت"], ["already", "بالفعل"], ["completed", "أتممت"], ["the", "الـ"], ["final", "نهائي"], ["test", "اختبار"]] },
      { eng: "Have you ever traveled abroad alone?", arb: "هل سبق لك أن سافرت للخارج بمفردك؟", words: [["Have", "هل"], ["you", "أنت"], ["ever", "سبق وأن"], ["traveled", "سافرت"], ["abroad", "للخارج"], ["alone", "بمفردك"]] },
      { eng: "She has never tasted Japanese food before.", arb: "لم يسبق لها أن تذوقت الطعام الياباني من قبل.", words: [["She", "هي"], ["has", "تملك"], ["never", "أبداً"], ["tasted", "تذوقت"], ["Japanese", "ياباني"], ["food", "طعام"], ["before", "من قبل"]] }
    ])
  },
  {
    id: "grammar_b1_2",
    level: "b1",
    lessonNumber: 2,
    titleEn: "Past Continuous Tense",
    titleAr: "زمن الماضي المستمر",
    coverEmoji: "🎬",
    descriptionEn: "Describe ongoing actions in the past interrupted by another event.",
    descriptionAr: "وصف أحداث كانت مستمرة في وقت محدد من الماضي وقُطعت بحدث آخر.",
    ruleExplanationAr: "يتكون من Was/Were + Verb-ing. نستخدم While مع الماضي المستمر و When مع الماضي البسيط التقاطعي.",
    keywords: [
      { eng: "Was", arb: "كان" },
      { eng: "Were", arb: "كانوا" },
      { eng: "Doing", arb: "يفعل (مستمر)" },
      { eng: "Going", arb: "ذاهب (مستمر)" },
      { eng: "While", arb: "بينما" },
      { eng: "When", arb: "عندما" },
      { eng: "Suddenly", arb: "فجأة" }
    ],
    text: "I was reading a book when the phone rang. They were doing their homework while their mother was cooking. He was going to the store when suddenly it started to rain heavily.",
    sentences: makeSentences([
      { eng: "I was walking home when it started to snow.", arb: "كنت أسير نحو المنزل عندما بدأت تتساقط الثلوج.", words: [["I", "أنا"], ["was", "كنت"], ["walking", "أسير"], ["home", "منزل"], ["when", "عندما"], ["it", "هو"], ["started", "بدأت"], ["to", "أن"], ["snow", "تثلج"]] },
      { eng: "While we were eating dinner, the phone rang.", arb: "بينما كنا نتناول العشاء، رن الهاتف.", words: [["While", "بينما"], ["we", "نحن"], ["were", "كنا"], ["eating", "نتناول"], ["dinner", "عشاء"], ["the", "الـ"], ["phone", "هاتف"], ["rang", "رن"]] }
    ])
  },
  {
    id: "grammar_b1_3",
    level: "b1",
    lessonNumber: 3,
    titleEn: "First & Second Conditionals",
    titleAr: "الجمل الشرطية الأولى والثانية",
    coverEmoji: "🔀",
    descriptionEn: "Express real real possibilities (1st) and hypothetical scenarios (2nd).",
    descriptionAr: "التعبير عن الاحتمالات الواقعية المستقبلية (الأولى) أو الفرضيات الخيالية (الثانية).",
    ruleExplanationAr: "الشرطية الأولى: If + present simple -> will + verb. الشرطية الثانية: If + past simple -> would + verb.",
    keywords: [
      { eng: "If", arb: "إذا / لو" },
      { eng: "Unless", arb: "ما لم / إلا إذا" },
      { eng: "Would", arb: "كان سـ (تخيلي)" },
      { eng: "Might", arb: "قد (احتمالية)" },
      { eng: "Could", arb: "كان بمقدوره" },
      { eng: "Probable", arb: "محتمل" },
      { eng: "Unreal", arb: "غير واقعي / خيالي" }
    ],
    text: "If it rains tomorrow, I will stay at home. Unless you study hard, you won't pass. If I won the lottery, I would travel the world. It is an unreal situation, but it might happen.",
    sentences: makeSentences([
      { eng: "If you study hard, you will succeed.", arb: "إذا درست بجد، فسوف تنجح.", words: [["If", "إذا"], ["you", "أنت"], ["study", "درست"], ["hard", "بجد"], ["you", "أنت"], ["will", "سوف"], ["succeed", "تنجح"]] },
      { eng: "If I were rich, I would buy a yacht.", arb: "لو كنت غنياً، لاشتريت يورختاً.", words: [["If", "لو"], ["I", "أنا"], ["were", "كنت"], ["rich", "غنياً"], ["I", "أنا"], ["would", "كنت سـ"], ["buy", "أشتري"], ["a", "أداة"], ["yacht", "يخت"]] }
    ])
  },
  {
    id: "grammar_b1_4",
    level: "b1",
    lessonNumber: 4,
    titleEn: "Basic Passive Voice",
    titleAr: "المبني للمجهول الأساسي",
    coverEmoji: "⚙️",
    descriptionEn: "Shift focus from the doer of the action to the receiver using Be + Past Participle.",
    descriptionAr: "التركيز على المفعول به أو الحدث ذاته بدلاً من الفاعل.",
    ruleExplanationAr: "يتكون المبني للمجهول من فعل الكينونة مناسب للزمن (Is/Are/Was/Were) + التصريف الثالث للفعل الرئيسي.",
    keywords: [
      { eng: "Is", arb: "يكون" },
      { eng: "Are", arb: "يكونون" },
      { eng: "Was", arb: "كان" },
      { eng: "Were", arb: "كانوا" },
      { eng: "Done", arb: "تم إنجازه" },
      { eng: "Made", arb: "صُنع" },
      { eng: "Built", arb: "بُني" },
      { eng: "Written", arb: "كُتب" }
    ],
    text: "English is spoken all around the world. These cars are made in Japan. The ancient bridge was built in 1920. The famous book was written by a great author.",
    sentences: makeSentences([
      { eng: "This castle was built five hundred years ago.", arb: "بُنيت هذه القلعة قبل خمسمائة عام.", words: [["This", "هذه"], ["castle", "قلعة"], ["was", "كانت"], ["built", "بُنيت"], ["five", "خمس"], ["hundred", "مئة"], ["years", "سنوات"], ["ago", "مضت"]] },
      { eng: "All the letters were written in English.", arb: "كُتبت جميع الرسائل باللغة الإنجليزية.", words: [["All", "جميع"], ["the", "الـ"], ["letters", "رسائل"], ["were", "كانت"], ["written", "كُتبت"], ["in", "بـ"], ["English", "الإنجليزية"]] }
    ])
  },
  {
    id: "grammar_b1_5",
    level: "b1",
    lessonNumber: 5,
    titleEn: "Relative Clauses & Connectors",
    titleAr: "ضمائر الوصل وأدوات الربط",
    coverEmoji: "🔗",
    descriptionEn: "Connect clauses smoothly using Who, Which, That, Where, Because, Although, However.",
    descriptionAr: "ربط الجمل وتوضيح العلة والتناقض وسياق المكان والفاعل.",
    ruleExplanationAr: "نستخدم Who للأشخاص، Which للأشياء، Where للمكان. نستخدم Because للسبب، و Although/However للتناقض.",
    keywords: [
      { eng: "Who", arb: "الذي / التي (للعاقل)" },
      { eng: "Which", arb: "الذي / التي (لغير العاقل)" },
      { eng: "That", arb: "الذي / التي (للعاقل وغير العاقل)" },
      { eng: "Where", arb: "حيث / المكان الذي" },
      { eng: "Because", arb: "بسبب / لأن" },
      { eng: "Although", arb: "بالرغم من أن" },
      { eng: "However", arb: "ومع ذلك / غير أن" }
    ],
    text: "The man who helped me was very kind. This is the car which I bought last week. I visited the town where my mother was born. Although it was raining, we went out. However, we forgot our umbrella because we were in a rush.",
    sentences: makeSentences([
      { eng: "The woman who lives next door is a famous scientist.", arb: "المرأة التي تعيش في البيت المجاور عالمة شهيرة.", words: [["The", "الـ"], ["woman", "امرأة"], ["who", "التي"], ["lives", "تعيش"], ["next", "بجوار"], ["door", "باب"], ["is", "تكون"], ["a", "أداة"], ["famous", "شهيرة"], ["scientist", "عالمة"]] },
      { eng: "Although he was tired, he finished his project.", arb: "بالرغم من أنه كان متعباً، أتم مشروعه.", words: [["Although", "بالرغم من"], ["he", "هو"], ["was", "كان"], ["tired", "متعباً"], ["he", "هو"], ["finished", "أنهى"], ["his", "خاصته"], ["project", "مشروع"]] }
    ])
  },

  // ==========================================
  // LEVEL B2 (المتوسط المتقدم)
  // ==========================================
  {
    id: "grammar_b2_1",
    level: "b2",
    lessonNumber: 1,
    titleEn: "Past Perfect Tense",
    titleAr: "زمن الماضي التام",
    coverEmoji: "⏪",
    descriptionEn: "Clarify the sequence of two past events using Had + Past Participle.",
    descriptionAr: "توضيح ترتيب حدثين وقعا في الماضي، حيث الحدث الأقدم يأخذ الماضي التام.",
    ruleExplanationAr: "يتكون من Had + التصريف الثالث (V3). يُستخدم مع كلمات مثل: Before, After, Until, By the time.",
    keywords: [
      { eng: "Had", arb: "كان قد (ماضي تام)" },
      { eng: "Done", arb: "أنجز / فعل" },
      { eng: "Gone", arb: "ذهب" },
      { eng: "By", arb: "بحلول / قبل" },
      { eng: "Before", arb: "قبل أن" },
      { eng: "After", arb: "بعد أن" },
      { eng: "Until", arb: "حتى" }
    ],
    text: "When I arrived at the station, the train had already gone. I had done my homework before my friend called. They didn't leave until the storm had passed. By 10 PM, everyone had fallen asleep.",
    sentences: makeSentences([
      { eng: "She had finished cooking before the guests arrived.", arb: "كانت قد أتمت الطهي قبل وصول الضيوف.", words: [["She", "هي"], ["had", "كانت قد"], ["finished", "أنهت"], ["cooking", "طهي"], ["before", "قبل أن"], ["the", "الـ"], ["guests", "ضيوف"], ["arrived", "وصلوا"]] },
      { eng: "By the time the police came, the thief had escaped.", arb: "بحلول وقت وصول الشرطة، كان اللص قد فر.", words: [["By", "بحلول"], ["the", "الـ"], ["time", "وقت"], ["the", "الـ"], ["police", "شرطة"], ["came", "أتوا"], ["the", "الـ"], ["thief", "لص"], ["had", "كان قد"], ["escaped", "هرب"]] }
    ])
  },
  {
    id: "grammar_b2_2",
    level: "b2",
    lessonNumber: 2,
    titleEn: "Reported Speech",
    titleAr: "الكلام المنقول (غير المباشر)",
    coverEmoji: "💬",
    descriptionEn: "Report what someone else said by shifting verb tenses backwards.",
    descriptionAr: "نقل كلام شخص آخر مع تحويل الأزمنة والضمائر خطوة للماضي.",
    ruleExplanationAr: "عند نقل الكلام يتغير الحاضر إلى ماضي (e.g. 'I am tired' -> He said that he was tired). نستخدم أفعال مثل Said, Told, Asked.",
    keywords: [
      { eng: "Said", arb: "قال" },
      { eng: "Told", arb: "أخبر" },
      { eng: "Asked", arb: "سأل / طلب" },
      { eng: "That", arb: "أن (لربط الجملة)" },
      { eng: "If", arb: "ما إذا (في السؤال)" },
      { eng: "Whether", arb: "سواء / ما إذا" },
      { eng: "Reporting", arb: "نقل / تقرير" }
    ],
    text: "He said that he was feeling ill. She told me that she had bought a new laptop. The manager asked if I was ready for the interview and whether I could start next Monday.",
    sentences: makeSentences([
      { eng: "He said that he would join us later.", arb: "قال إنه سينضم إلينا لاحقاً.", words: [["He", "هو"], ["said", "قال"], ["that", "أن"], ["he", "هو"], ["would", "سوف"], ["join", "ينضم"], ["us", "إلينا"], ["later", "لاحقاً"]] },
      { eng: "She asked if I had completed the assignment.", arb: "سألت عما إذا كنت قد أكملت المهمة.", words: [["She", "هي"], ["asked", "سألت"], ["if", "ما إذا"], ["I", "أنا"], ["had", "كنت قد"], ["completed", "أتممت"], ["the", "الـ"], ["assignment", "مهمة"]] }
    ])
  },
  {
    id: "grammar_b2_3",
    level: "b2",
    lessonNumber: 3,
    titleEn: "Third Conditional",
    titleAr: "الجمل الشرطية الثالثة (الندم والحسرة)",
    coverEmoji: "🔄",
    descriptionEn: "Express regret or imagine different outcomes for past events.",
    descriptionAr: "التعبير عن الندم وتخيل نتائج مختلفة لأحداث انتهت في الماضي ولا يمكن تغييرها.",
    ruleExplanationAr: "الصياغة: If + Past Perfect (Had + V3) -> Would have + V3.",
    keywords: [
      { eng: "Had", arb: "لو كان قد" },
      { eng: "Would", arb: "لكان قد" },
      { eng: "Have", arb: "فعل (في التركيب)" },
      { eng: "Done", arb: "أنجز" },
      { eng: "Condition", arb: "شرط" },
      { eng: "Regret", arb: "ندم / حسرة" },
      { eng: "Past", arb: "الماضي" }
    ],
    text: "If I had studied harder, I would have passed the exam. If she had known about the traffic, she would have left earlier. It expresses a deep past regret.",
    sentences: makeSentences([
      { eng: "If we had left earlier, we would have caught the train.", arb: "لو كنا قد غادرنا أبكر، لكان بمقدورنا اللحاق بالقطار.", words: [["If", "لو"], ["we", "نحن"], ["had", "كنا قد"], ["left", "غادرنا"], ["earlier", "أبكر"], ["we", "نحن"], ["would", "لكان"], ["have", "قد"], ["caught", "لحقنا"], ["the", "الـ"], ["train", "قطار"]] }
    ])
  },
  {
    id: "grammar_b2_4",
    level: "b2",
    lessonNumber: 4,
    titleEn: "Advanced Phrasal Verbs",
    titleAr: "أشباه الجمل الفعلية المتقدمة",
    coverEmoji: "🧩",
    descriptionEn: "Master idiomatic multi-word verbs used frequently by native speakers.",
    descriptionAr: "إتقان الأفعال المركبة التي يتغير معناها باقتران حرف الجر مع الفعل.",
    ruleExplanationAr: "الفعل المركب يتكون من فعل + حرف جر (e.g. Give up = يستسلم, Look after = يعتني بـ).",
    keywords: [
      { eng: "Give", arb: "يعطي" },
      { eng: "Up", arb: "أعلى / يتوقف عن" },
      { eng: "Turn", arb: "يدور / يغير" },
      { eng: "Off", arb: "إغلاق / إطفاء" },
      { eng: "Look", arb: "ينظر" },
      { eng: "After", arb: "بعد / يعتني" },
      { eng: "Bring", arb: "يجلب" },
      { eng: "About", arb: "حول / يسبب" }
    ],
    text: "Never give up on your goals. Don't forget to turn off the lights before leaving. She offered to look after my dog. The new policy will bring about major changes in the company.",
    sentences: makeSentences([
      { eng: "She promised to look after her younger brother.", arb: "وعدت بأن تعتني بأخيها الأصغر.", words: [["She", "هي"], ["promised", "وعدت"], ["to", "أن"], ["look", "تنظر"], ["after", "بعد/تعتني"], ["her", "خاصتها"], ["younger", "أصغر"], ["brother", "أخ"]] },
      { eng: "His hard work brought about great success.", arb: "عمله الجاد أدى إلى تحقق نجاح كبير.", words: [["His", "خاصته"], ["hard", "جاد"], ["work", "عمل"], ["brought", "جلب"], ["about", "حول/أدى إلى"], ["great", "كبير"], ["success", "نجاح"]] }
    ])
  },
  {
    id: "grammar_b2_5",
    level: "b2",
    lessonNumber: 5,
    titleEn: "Advanced Connectors & Discourse Markers",
    titleAr: "أدوات الربط المتقدمة وروابط الحوار",
    coverEmoji: "🧠",
    descriptionEn: "Enhance formal writing and debate with sophisticated transition words.",
    descriptionAr: "ارتقاء بالأسلوب في الكتابة الأكاديمية والحوارات الرسمية بكلمات الربط المتقدمة.",
    ruleExplanationAr: "تُستخدم هذه الأدوات لإظهار التباين القوي (Despite, Nevertheless) أو الإضافة والتتابع (Furthermore, Consequently).",
    keywords: [
      { eng: "Despite", arb: "على الرغم من (بعدها اسم/مصدر)" },
      { eng: "Inspite", arb: "بالرغم من (In spite of)" },
      { eng: "Furthermore", arb: "علاوة على ذلك" },
      { eng: "Consequently", arb: "وبناء على ذلك / بالتالي" },
      { eng: "Meanwhile", arb: "في هذه الأثناء" },
      { eng: "Nevertheless", arb: "ومع ذلك / بالرغم من ذلك" }
    ],
    text: "Despite the bad weather, the event was a triumph. He was sick; nevertheless, he attended the conference. Furthermore, his presentation was brilliant, and consequently, he won the main award. Meanwhile, his team prepared the contract.",
    sentences: makeSentences([
      { eng: "Despite the heavy rain, they completed the marathon.", arb: "على الرغم من هطول الأمطار الغزيرة، أتموا الماراثون.", words: [["Despite", "على الرغم من"], ["the", "الـ"], ["heavy", "غزيرة"], ["rain", "أمطارا"], ["they", "هم"], ["completed", "أتموا"], ["the", "الـ"], ["marathon", "ماراثون"]] },
      { eng: "The demand increased; consequently, prices went up.", arb: "ازداد الطلب؛ ونتيجة لذلك ارتفعت الأسعار.", words: [["The", "الـ"], ["demand", "طلب"], ["increased", "ازداد"], ["consequently", "نتيجة لذلك"], ["prices", "أسعار"], ["went", "ذهبت"], ["up", "لأعلى"]] }
    ])
  },

  // ==========================================
  // LEVEL C1 (المتقدم)
  // ==========================================
  {
    id: "grammar_c1_1",
    level: "c1",
    lessonNumber: 1,
    titleEn: "Inversion for Emphasis",
    titleAr: "الانقلاب النحوي للتأكيد والإبراز",
    coverEmoji: "⚖️",
    descriptionEn: "Master negative inversion structures used in literary and formal rhetoric.",
    descriptionAr: "استخدام الانقلاب النحوي (تقديم الفعل المساعد على الفاعل) لإعطاء طابع بلاغي قوي.",
    ruleExplanationAr: "عند البدء بظروف سلبية مثل (Hardly, Seldom, Scarcely, Never) نعكس الفاعل والفعل المساعد (e.g. Seldom have I seen...).",
    keywords: [
      { eng: "Seldom", arb: "نادراً ما" },
      { eng: "Hardly", arb: "كاد لا / بالكاد" },
      { eng: "Scarcely", arb: "بالكاد" },
      { eng: "Never", arb: "أبداً لم" },
      { eng: "Little", arb: "قليلاً ما / لم يكن يعلم" },
      { eng: "Only", arb: "فقط عندما" },
      { eng: "Nor", arb: "ولا حتى" }
    ],
    text: "Seldom have I witnessed such dedication. Hardly had I entered the building when the sirens rang. Little did he know that his life was about to change forever. Only by working together can we solve this crisis.",
    sentences: makeSentences([
      { eng: "Seldom have I seen such outstanding performance.", arb: "نادراً ما رأيت أداءً مبهراً بهذا الشكل.", words: [["Seldom", "نادراً ما"], ["have", "هل/فعلت"], ["I", "أنا"], ["seen", "رأيت"], ["such", "مثل هذا"], ["outstanding", "مبهر"], ["performance", "أداء"]] },
      { eng: "Little did he realize the impact of his decision.", arb: "قليلاً ما أدرك مدى تأثير قراره.", words: [["Little", "قليلاً ما"], ["did", "فعل"], ["he", "هو"], ["realize", "يدرك"], ["the", "الـ"], ["impact", "تأثير"], ["of", "لـ"], ["his", "خاصته"], ["decision", "قرار"]] }
    ])
  },
  {
    id: "grammar_c1_2",
    level: "c1",
    lessonNumber: 2,
    titleEn: "Advanced Subjunctive & Hypotheticals",
    titleAr: "صيغة التمني والافتراض المتقدمة",
    coverEmoji: "🎭",
    descriptionEn: "Express unreal preferences, wishes, and hypothetical demands in elegant C1 prose.",
    descriptionAr: "التعبير عن التمني الشديد والافتقار الافتراضي بأسلوب فصيح ومتقدم.",
    ruleExplanationAr: "نستخدم صيغ مثل Wish, If only, Would rather, It is high time متبوعة بالماضي الافتراضي للتعبير عن أماني الحاضر أو ندم الماضي.",
    keywords: [
      { eng: "Wish", arb: "يتمنى" },
      { eng: "If", arb: "لو" },
      { eng: "Only", arb: "فقط" },
      { eng: "Suppose", arb: "افترض / ماذا لو" },
      { eng: "Would", arb: "فضل أن" },
      { eng: "Rather", arb: "أفضل لو" },
      { eng: "It", arb: "حان الوقت (It's high time)" }
    ],
    text: "I wish I were capable of solving this riddle instantly. If only we had taken his advice! I would rather you didn't share my private contact details. Suppose you were offered the job, would you relocate?",
    sentences: makeSentences([
      { eng: "I wish I were fluent in five languages.", arb: "أتمنى لو كنت طليقاً بسبع لغات.", words: [["I", "أنا"], ["wish", "أتمنى"], ["I", "أنا"], ["were", "كنت"], ["fluent", "طليقاً"], ["in", "في"], ["five", "خمس"], ["languages", "لغات"]] },
      { eng: "If only we had recognized the opportunity earlier!", arb: "لو أننا فقط أدركنا تلك الفرصة في وقت أبكر!", words: [["If", "لو"], ["only", "فقط"], ["we", "نحن"], ["had", "كنا قد"], ["recognized", "أدركنا"], ["the", "الـ"], ["opportunity", "فرصة"], ["earlier", "أبكر"]] }
    ])
  },
  {
    id: "grammar_c1_3",
    level: "c1",
    lessonNumber: 3,
    titleEn: "Causative Structures",
    titleAr: "البناء السببي (Have / Get Something Done)",
    coverEmoji: "🛠️",
    descriptionEn: "Express arranged actions performed by professionals on your behalf.",
    descriptionAr: "التعبير عن الترتيب للقيام بمهام عبر الاستعانة بمتخصصين بدلاً من قيامك بها بنفسك.",
    ruleExplanationAr: "الصياغة: Subject + Have / Get + Object + Past Participle (e.g., I had my car repaired).",
    keywords: [
      { eng: "Have", arb: "يرتب لـ / يرتّب أن" },
      { eng: "Get", arb: "يجعل / يرتب لـ" },
      { eng: "Done", arb: "يُنجز" },
      { eng: "Repaired", arb: "يُصلَح" },
      { eng: "Cleaned", arb: "يُنظَّف" },
      { eng: "Installed", arb: "يُرَكَّب" },
      { eng: "Arranged", arb: "يُرَتَّب" }
    ],
    text: "I had my car repaired at the certified service center yesterday. We need to get the air conditioner installed before summer. She got her house painted professionally last month.",
    sentences: makeSentences([
      { eng: "He had his passport renewed at the embassy.", arb: "جدد جواز سفره عبر السفارة.", words: [["He", "هو"], ["had", "رتب أن"], ["his", "خاصته"], ["passport", "جواز سفر"], ["renewed", "يُجدد"], ["at", "في"], ["the", "الـ"], ["embassy", "سفارة"]] },
      { eng: "We must get our solar panels installed this week.", arb: "يجب أن نركب ألواحنا الشمسية هذا الأسبوع.", words: [["We", "نحن"], ["must", "يجب"], ["get", "أن نجعل"], ["our", "خاصتنا"], ["solar", "شمسية"], ["panels", "ألواح"], ["installed", "تُرَكَّب"], ["this", "هذا"], ["week", "أسبوع"]] }
    ])
  },
  {
    id: "grammar_c1_4",
    level: "c1",
    lessonNumber: 4,
    titleEn: "Cleft Sentences & Emphatic Structures",
    titleAr: "الجمل المقسمة والتوكيد الإبرازي",
    coverEmoji: "💡",
    descriptionEn: "Highlight specific parts of a sentence for dramatic contrast or emphasis.",
    descriptionAr: "إبراز عنصر محدد في الجملة لشد الانتباه أو تأكيد معنى مفصلي.",
    ruleExplanationAr: "نستخدم It is / It was... that... أو What... is... لتركيز الضوء على عنصر الموقف (e.g., It was Sarah who solved the puzzle).",
    keywords: [
      { eng: "What", arb: "ما (ما يُثير الدهشة)" },
      { eng: "It", arb: "إنه / كانت" },
      { eng: "Is", arb: "يكون" },
      { eng: "That", arb: "الذي / أن" },
      { eng: "Indeed", arb: "حقاً / بالفعالية" },
      { eng: "Certainly", arb: "بالتأكيد" },
      { eng: "Emphatic", arb: "توكيدي" }
    ],
    text: "What I truly love about learning English is mastering grammar. It was his perseverance that impressed the investors. Indeed, certainty comes through continuous practice.",
    sentences: makeSentences([
      { eng: "What surprised us most was his honesty.", arb: "أكثر ما أدهشنا حقاً كانت أمانته.", words: [["What", "ما"], ["surprised", "أدهش"], ["us", "إيانا"], ["most", "أكثر"], ["was", "كانت"], ["his", "خاصته"], ["honesty", "أمانة"]] },
      { eng: "It was the passionate speech that changed their minds.", arb: "كان الخطاب المفعم بالشغف هو ما غير آراءهم.", words: [["It", "كانت"], ["was", "تكون"], ["the", "الـ"], ["passionate", "المفعم بالشغف"], ["speech", "خطاب"], ["that", "الذي"], ["changed", "غيّر"], ["their", "خاصتهم"], ["minds", "عقول"]] }
    ])
  },
  {
    id: "grammar_c1_5",
    level: "c1",
    lessonNumber: 5,
    titleEn: "Advanced Relative Clauses with Prepositions",
    titleAr: "الجمل الوصلية المتقدمة مع حروف الجر",
    coverEmoji: "🎓",
    descriptionEn: "Construct formal relative clauses using Whom, Whose, Whereby, Wherein, To Which.",
    descriptionAr: "صياغة جمل وصل بأسلوب لغوي رصين واستخدام حروف الجر مع ضمائر الوصل.",
    ruleExplanationAr: "في الأسلوب الأكاديمي، يوضع حرف الجر قبل ضمير الوصل مباشرة (e.g. The candidate to whom I spoke, a framework whereby we work).",
    keywords: [
      { eng: "Whom", arb: "الذي / التي (مفعول به عاقل)" },
      { eng: "Whose", arb: "الذي يملك (للملكية)" },
      { eng: "Whereby", arb: "والذي بموجبه" },
      { eng: "Wherein", arb: "والذي فيه" },
      { eng: "To", arb: "إلى" },
      { eng: "Which", arb: "والذي" }
    ],
    text: "The professor to whom I submitted my thesis was impressed. We introduced a new system whereby students can submit essays online. It is a agreement wherein both parties benefit.",
    sentences: makeSentences([
      { eng: "The scholar to whom you spoke is a pioneer in AI.", arb: "العالم الذي تحدثت إليه رائد في مجال الذكاء الاصطناعي.", words: [["The", "الـ"], ["scholar", "عالم"], ["to", "إلى"], ["whom", "الذي"], ["you", "أنت"], ["spoke", "تحدثت"], ["is", "يكون"], ["a", "أداة"], ["pioneer", "رائد"], ["in", "في"], ["AI", "ذكاء اصطناعي"]] },
      { eng: "They created a protocol whereby errors are detected automatically.", arb: "ابتكروا بروتوكولاً يُكشف بموجبه عن الأخطاء تلقائياً.", words: [["They", "هم"], ["created", "ابتكروا"], ["a", "أداة"], ["protocol", "بروتوكول"], ["whereby", "بموجبه"], ["errors", "أخطاء"], ["are", "تكون"], ["detected", "مكشوفة"], ["automatically", "تلقائياً"]] }
    ])
  }
];
