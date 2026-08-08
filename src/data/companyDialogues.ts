/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TravelLesson, TravelSentence } from "./travelLessons";

interface CompactSentence {
  english: string;
  arabic: string;
  words: [string, string][];
}

function makeSentences(arr: CompactSentence[]): TravelSentence[] {
  return arr.map(item => ({
    english: item.english,
    arabic: item.arabic,
    words: item.words.map(([en, ar]) => ({ en, ar }))
  }));
}

export const COMPANY_DIALOGUES: TravelLesson[] = [
  // Dialogue 1: Job Interview & Qualifications
  {
    id: "company_dialogue_1",
    lessonNumber: 1,
    titleEn: "Job Interview & Qualifications Dialogue",
    titleAr: "حوار مقابلة العمل والمؤهلات المهنية",
    coverEmoji: "💼",
    descriptionEn: "A formal dialogue between an HR Hiring Manager and a Job Candidate discussing career experience and company fit.",
    descriptionAr: "حوار رسمي بين مدير التوظيف والمتقدم للعمل لمناقشة الخبرة والمهارات والتلاؤم مع الشركة.",
    keywords: [
      { eng: "Hiring Manager", arb: "مدير التوظيف" },
      { eng: "Candidate", arb: "المتقدم للوظيفة" },
      { eng: "Qualifications", arb: "المؤهلات" },
      { eng: "Experience", arb: "الخبرة السابقة" },
      { eng: "Strength", arb: "نقطة القوة" },
      { eng: "Career Goals", arb: "الأهداف المهنية" },
      { eng: "Interview", arb: "مقابلة العمل" },
      { eng: "Skillset", arb: "مجموعة المهارات" },
      { eng: "Contribution", arb: "المساهمة والإضافة" },
      { eng: "Availability", arb: "موعد الجاهزية للبدء" }
    ],
    text: "Hiring Manager: Good morning! Welcome to our corporate office. Could you please introduce yourself and share your relevant background?\nCandidate: Good morning! Thank you for this opportunity. I have five years of experience in software engineering and team leadership.\nHiring Manager: What do you consider your greatest professional strength?\nCandidate: My biggest strength is solving complex technical problems efficiently while maintaining strong team communication.\nHiring Manager: That sounds impressive. When would you be available to start if offered the position?\nCandidate: I can start within two weeks after concluding my current notice period.",
    sentences: makeSentences([
      {
        english: "Hiring Manager: Could you please introduce yourself and share your relevant background?",
        arabic: "مدير التوظيف: هل يمكنك تقديم نفسك ومشاركة خلفيتك المهنية ذات الصلة؟",
        words: [
          ["Hiring Manager:", "مدير التوظيف:"],
          ["Could", "هل يمكنك"],
          ["you", "أنت"],
          ["please", "لطفاً"],
          ["introduce", "تقديم"],
          ["yourself", "نفسك"],
          ["and", "و"],
          ["share", "مشاركة"],
          ["your", "خلفيتك"],
          ["relevant", "ذات الصلة"],
          ["background?", "الخلفية؟"]
        ]
      },
      {
        english: "Candidate: I have five years of experience in software engineering and team leadership.",
        arabic: "المتقدم: لدي خمس سنوات من الخبرة في هندسة البرمجيات وقيادة الفرق.",
        words: [
          ["Candidate:", "المتقدم:"],
          ["I", "أنا"],
          ["have", "لدي"],
          ["five", "خمس"],
          ["years", "سنوات"],
          ["of", "من"],
          ["experience", "الخبرة"],
          ["in", "في"],
          ["software", "البرمجيات"],
          ["engineering", "هندسة"],
          ["and", "و"],
          ["team", "الفريق"],
          ["leadership.", "قيادة."]
        ]
      },
      {
        english: "Hiring Manager: What do you consider your greatest professional strength?",
        arabic: "مدير التوظيف: ما الذي تعتبره أعظم نقاط قوتك المهنية؟",
        words: [
          ["Hiring Manager:", "مدير التوظيف:"],
          ["What", "ماذا"],
          ["do", "هل"],
          ["you", "أنت"],
          ["consider", "تعتبر"],
          ["your", "أعظم"],
          ["greatest", "أكبر"],
          ["professional", "المهنية"],
          ["strength?", "قوة؟"]
        ]
      },
      {
        english: "Candidate: My biggest strength is solving complex technical problems efficiently.",
        arabic: "المتقدم: أكبر نقطة قوة لدي هي حل المشكلات التقنية المعقدة بكفاءة.",
        words: [
          ["Candidate:", "المتقدم:"],
          ["My", "ـي"],
          ["biggest", "أكبر"],
          ["strength", "قوة"],
          ["is", "يكون"],
          ["solving", "حل"],
          ["complex", "المعقدة"],
          ["technical", "التقنية"],
          ["problems", "المشكلات"],
          ["efficiently.", "بكفاءة."]
        ]
      },
      {
        english: "Candidate: I can start within two weeks after my current notice period.",
        arabic: "المتقدم: يمكنني البدء خلال أسبوعين بعد انتهاء فترة الإشعار الحالية.",
        words: [
          ["Candidate:", "المتقدم:"],
          ["I", "أنا"],
          ["can", "أستطيع"],
          ["start", "البدء"],
          ["within", "خلال"],
          ["two", "أسبوعين"],
          ["weeks", "أسابيع"],
          ["after", "بعد"],
          ["my", "فترتي"],
          ["current", "الحالية"],
          ["notice", "الإشعار"],
          ["period.", "فترة."]
        ]
      }
    ])
  },

  // Dialogue 2: Project Deadline & Task Alignment
  {
    id: "company_dialogue_2",
    lessonNumber: 2,
    titleEn: "Project Deadline & Task Alignment Dialogue",
    titleAr: "حوار الموعد النهائي للمشروع وتنسيق المهام",
    coverEmoji: "⏱️",
    descriptionEn: "A dialogue between a Project Manager and a Senior Developer managing sprint deliverables and deadlines.",
    descriptionAr: "حوار بين مدير المشروع ومطور برمجيات لمتابعة تسليمات المرحلة والموعد النهائي.",
    keywords: [
      { eng: "Project Manager", arb: "مدير المشروع" },
      { eng: "Developer", arb: "المطور البرمجي" },
      { eng: "Sprint", arb: "مرحلة العمل السريعة" },
      { eng: "Deliverable", arb: "المخرج المطلوب" },
      { eng: "Deadline", arb: "الموعد النهائي" },
      { eng: "Status", arb: "حالة التقدم" },
      { eng: "Blocker", arb: "العائق التقني" },
      { eng: "Timeline", arb: "الجدول الزمني" },
      { eng: "Testing", arb: "اختبار الجودة" },
      { eng: "Deployment", arb: "إطلاق وتدشين النظام" }
    ],
    text: "Project Manager: Hi Mark, how is the development progressing for Friday's release?\nDeveloper: Everything is on track, but we need extra QA testing on the payment gateway.\nProject Manager: Do you foresee any technical blockers that could delay the release?\nDeveloper: No major blockers, but having another tester would help us finish sooner.\nProject Manager: Great, I will assign Sarah from QA to support your team immediately.\nDeveloper: Excellent! We will definitely hit our launch deadline.",
    sentences: makeSentences([
      {
        english: "Project Manager: Hi Mark, how is the development progressing for Friday's release?",
        arabic: "مدير المشروع: أهلاً مارك، كيف يسير تطوير البرمجيات بالنسبة لإطلاق يوم الجمعة؟",
        words: [
          ["Project Manager:", "مدير المشروع:"],
          ["Hi", "أهلاً"],
          ["Mark,", "مارك،"],
          ["how", "كيف"],
          ["is", "يكون"],
          ["the", "الـ"],
          ["development", "التطوير"],
          ["progressing", "يسير ويتقدم"],
          ["for", "لـ"],
          ["Friday's", "الجمعة"],
          ["release?", "إطلاق؟"]
        ]
      },
      {
        english: "Developer: Everything is on track, but we need extra QA testing on payments.",
        arabic: "المطور: كل شيء يسير وفق المخطط، لكننا نحتاج اختبارات جودة إضافية للمدفوعات.",
        words: [
          ["Developer:", "المطور:"],
          ["Everything", "كل شيء"],
          ["is", "يكون"],
          ["on", "على"],
          ["track,", "المسار والمخطط،"],
          ["but", "لكن"],
          ["we", "نحن"],
          ["need", "نحتاج"],
          ["extra", "إضافية"],
          ["QA", "ضمان الجودة"],
          ["testing", "اختبارات"],
          ["on", "على"],
          ["payments.", "المدفوعات."]
        ]
      },
      {
        english: "Project Manager: Do you foresee any technical blockers that could delay us?",
        arabic: "مدير المشروع: هل تتوقع أي عوائق تقنية قد تؤخرنا؟",
        words: [
          ["Project Manager:", "مدير المشروع:"],
          ["Do", "هل"],
          ["you", "أنت"],
          ["foresee", "تتوقع"],
          ["any", "أي"],
          ["technical", "تقنية"],
          ["blockers", "عوائق"],
          ["that", "التي"],
          ["could", "قد"],
          ["delay", "تؤخر"],
          ["us?", "ـنا؟"]
        ]
      },
      {
        english: "Developer: Having another QA tester would help us complete the task sooner.",
        arabic: "المطور: وجود مختبر جودة آخر سيساعدنا في إنهاء المهمة بشكل أسرع.",
        words: [
          ["Developer:", "المطور:"],
          ["Having", "وجود"],
          ["another", "آخر"],
          ["QA", "جودة"],
          ["tester", "مختبر"],
          ["would", "سوف"],
          ["help", "يساعد"],
          ["us", "ـنا"],
          ["complete", "إكمال"],
          ["the", "الـ"],
          ["task", "المهمة"],
          ["sooner.", "أسرع."]
        ]
      },
      {
        english: "Project Manager: Great, I will assign Sarah to support your team immediately.",
        arabic: "مدير المشروع: ممتاز، سأكلف سارة بدعم فريقك فوراً.",
        words: [
          ["Project Manager:", "مدير المشروع:"],
          ["Great,", "رائع،"],
          ["I", "أنا"],
          ["will", "سوف"],
          ["assign", "أكلف"],
          ["Sarah", "سارة"],
          ["to", "لـ"],
          ["support", "دعم"],
          ["your", "فريقك"],
          ["team", "فريق"],
          ["immediately.", "فوراً."]
        ]
      }
    ])
  },

  // Dialogue 3: Salary Negotiation & Annual Review
  {
    id: "company_dialogue_3",
    lessonNumber: 3,
    titleEn: "Salary Negotiation & Annual Review Dialogue",
    titleAr: "حوار المفاوضات المالية والتقييم السنوي",
    coverEmoji: "💰",
    descriptionEn: "A dialogue between an Employee and HR Manager discussing career performance and salary increase.",
    descriptionAr: "حوار بين موظف ومدير الموارد البشرية لمناقشة الأداء وزيادة الراتب.",
    keywords: [
      { eng: "Annual Review", arb: "التقييم السنوي" },
      { eng: "Salary Increase", arb: "زيادة الراتب" },
      { eng: "Performance", arb: "مستوى الأداء" },
      { eng: "Value Add", arb: "القيمة المضافة" },
      { eng: "Compensation", arb: "التعويض المالي" },
      { eng: "Accomplishment", arb: "الإنجاز" },
      { eng: "Market Rate", arb: "معدل السوق" },
      { eng: "Responsibility", arb: "المسؤولية" },
      { eng: "Promotion", arb: "الترقية" },
      { eng: "Agreement", arb: "الاتفاق والتسوية" }
    ],
    text: "Employee: Thank you for meeting with me today to discuss my annual performance appraisal.\nHR Manager: Of course! You had a outstanding year and met all your key deliverables.\nEmployee: Given my expanded project responsibilities, I would like to request a ten percent salary adjustment.\nHR Manager: We value your contributions greatly. Let me present this request to the finance committee.\nEmployee: I appreciate your support in reviewing my compensation package.\nHR Manager: I will get back to you with the committee's decision by Friday.",
    sentences: makeSentences([
      {
        english: "Employee: Thank you for meeting with me today to discuss my annual appraisal.",
        arabic: "الموظف: شكراً لك على الاجتماع معي اليوم لمناقشة تقييمي السنوي.",
        words: [
          ["Employee:", "الموظف:"],
          ["Thank", "شكراً"],
          ["you", "لك"],
          ["for", "على"],
          ["meeting", "الاجتماع"],
          ["with", "مع"],
          ["me", "ـي"],
          ["today", "اليوم"],
          ["to", "لـ"],
          ["discuss", "مناقشة"],
          ["my", "تقييمي"],
          ["annual", "السنوي"],
          ["appraisal.", "التقييم."]
        ]
      },
      {
        english: "HR Manager: You had an outstanding year and met all your key targets.",
        arabic: "مدير HR: لقد كان لديك عام استثنائي وحققت جميع أهدافك الرئيسية.",
        words: [
          ["HR Manager:", "مدير HR:"],
          ["You", "أنت"],
          ["had", "كان لديك"],
          ["an", "ـ"],
          ["outstanding", "استثنائي"],
          ["year", "عام"],
          ["and", "و"],
          ["met", "حققت"],
          ["all", "جميع"],
          ["your", "أهدافك"],
          ["key", "الرئيسية"],
          ["targets.", "أهداف."]
        ]
      },
      {
        english: "Employee: I would like to request a ten percent salary adjustment.",
        arabic: "الموظف: أود تقديم طلب لزيادة تعديل الراتب بنسبة عشرة بالمئة.",
        words: [
          ["Employee:", "الموظف:"],
          ["I", "أنا"],
          ["would", "أود"],
          ["like", "أن"],
          ["to", "أن"],
          ["request", "أطلب"],
          ["a", "ـ"],
          ["ten", "عشرة"],
          ["percent", "بالمئة"],
          ["salary", "الراتب"],
          ["adjustment.", "تعديل."]
        ]
      },
      {
        english: "HR Manager: We value your contributions and will review this with Finance.",
        arabic: "مدير HR: نحن نقدر إسهاماتك وسنراجع هذا الطلب مع الإدارة المالية.",
        words: [
          ["HR Manager:", "مدير HR:"],
          ["We", "نحن"],
          ["value", "نقدر"],
          ["your", "مساهماتك"],
          ["contributions", "المساهمات"],
          ["and", "و"],
          ["will", "سوف"],
          ["review", "نراجع"],
          ["this", "هذا"],
          ["with", "مع"],
          ["Finance.", "المالية."]
        ]
      },
      {
        english: "HR Manager: I will update you with the committee's decision by Friday.",
        arabic: "مدير HR: سأقوم بتحديثك بقرار اللجنة بحلول يوم الجمعة.",
        words: [
          ["HR Manager:", "مدير HR:"],
          ["I", "أنا"],
          ["will", "سوف"],
          ["update", "أحدثك"],
          ["you", "أنت"],
          ["with", "بـ"],
          ["the", "الـ"],
          ["committee's", "اللجنة"],
          ["decision", "قرار"],
          ["by", "بحلول"],
          ["Friday.", "الجمعة."]
        ]
      }
    ])
  },

  // Dialogue 4: Client Contract Negotiation
  {
    id: "company_dialogue_4",
    lessonNumber: 4,
    titleEn: "Client Contract & SLA Negotiation Dialogue",
    titleAr: "حوار تفاوض العقود ومستوى الخدمة مع العملاء",
    coverEmoji: "📝",
    descriptionEn: "A negotiation dialogue between an Account Executive and an Enterprise Client finalizing contract terms.",
    descriptionAr: "حوار تفاوض تجاري بين مسؤول المبيعات وعميل شركة كبرى لإتمام بنود العقد.",
    keywords: [
      { eng: "Account Executive", arb: "مسؤول المبيعات والحسابات" },
      { eng: "Enterprise Client", arb: "عميل المؤسسات" },
      { eng: "Contract", arb: "العقد" },
      { eng: "Terms", arb: "الشروط والبنود" },
      { eng: "SLA", arb: "اتفاقية مستوى الخدمة" },
      { eng: "Discount", arb: "الخصم المالي" },
      { eng: "Renewal", arb: "التجديد السنوي" },
      { eng: "Uptime", arb: "جاهزية واستمرارية الخدمة" },
      { eng: "Signature", arb: "التوقيع الرسمي" },
      { eng: "Partnership", arb: "الشراكة" }
    ],
    text: "Account Executive: Hello Mr. Roberts, we have prepared the updated enterprise contract for your company.\nEnterprise Client: Thank you. We noticed the SLA guarantees 99.5% uptime, but we require 99.9%.\nAccount Executive: We can adjust the SLA guarantee to 99.9% with dedicated 24/7 priority support.\nEnterprise Client: That aligns with our corporate standards. Is there any discount for a two-year agreement?\nAccount Executive: Yes! We can offer a fifteen percent multi-year discount if signed this week.\nEnterprise Client: Excellent. Send over the final copy and we will sign it today.",
    sentences: makeSentences([
      {
        english: "Account Executive: Hello Mr. Roberts, we have prepared the updated enterprise contract.",
        arabic: "مسؤول الحسابات: أهلاً سيد روبرتس، لقد أعددنا عقد الشركة المحدث.",
        words: [
          ["Account Executive:", "مسؤول الحسابات:"],
          ["Hello", "أهلاً"],
          ["Mr.", "سيد"],
          ["Roberts,", "روبرتس،"],
          ["we", "نحن"],
          ["have", "ـنا"],
          ["prepared", "أعددنا"],
          ["the", "الـ"],
          ["updated", "المحدث"],
          ["enterprise", "المؤسسي"],
          ["contract.", "العقد."]
        ]
      },
      {
        english: "Enterprise Client: We require a 99.9% uptime guarantee in the service agreement.",
        arabic: "العميل: نحن نتطلب ضمان جاهزية تشغيل بنسبة 99.9% في اتفاقية الخدمة.",
        words: [
          ["Enterprise Client:", "العميل:"],
          ["We", "نحن"],
          ["require", "نتطلب"],
          ["a", "ـ"],
          ["99.9%", "99.9%"],
          ["uptime", "استمرارية التشغيل"],
          ["guarantee", "ضمان"],
          ["in", "في"],
          ["the", "الـ"],
          ["service", "الخدمة"],
          ["agreement.", "اتفاقية."]
        ]
      },
      {
        english: "Account Executive: We can adjust the SLA to include dedicated 24/7 priority support.",
        arabic: "مسؤول الحسابات: يمكننا تعديل اتفاقية مستوى الخدمة لتشمل دعماً مخصصاً على مدار الساعة.",
        words: [
          ["Account Executive:", "مسؤول الحسابات:"],
          ["We", "نحن"],
          ["can", "نستطيع"],
          ["adjust", "تعديل"],
          ["the", "الـ"],
          ["SLA", "اتفاقية الخدمة"],
          ["to", "لـ"],
          ["include", "تضمين"],
          ["dedicated", "مخصص"],
          ["24/7", "24/7"],
          ["priority", "أولوية"],
          ["support.", "دعم."]
        ]
      },
      {
        english: "Account Executive: We offer a fifteen percent discount for a two-year commitment.",
        arabic: "مسؤول الحسابات: نقدم خصماً بنسبة 15 بالمئة في حال الالتزام بعقد لمدة سنتين.",
        words: [
          ["Account Executive:", "مسؤول الحسابات:"],
          ["We", "نحن"],
          ["offer", "نقدم"],
          ["a", "ـ"],
          ["fifteen", "خمسة عشر"],
          ["percent", "بالمئة"],
          ["discount", "خصماً"],
          ["for", "لـ"],
          ["a", "ـ"],
          ["two-year", "سنتين"],
          ["commitment.", "التزام."]
        ]
      },
      {
        english: "Enterprise Client: Excellent. Send over the final contract and we will sign today.",
        arabic: "العميل: ممتاز. أرسل العقد النهائي وسنقوم بالتوقيع اليوم.",
        words: [
          ["Enterprise Client:", "العميل:"],
          ["Excellent.", "ممتاز."],
          ["Send", "أرسل"],
          ["over", "هنا"],
          ["the", "الـ"],
          ["final", "النهائي"],
          ["contract", "العقد"],
          ["and", "و"],
          ["we", "نحن"],
          ["will", "سوف"],
          ["sign", "نوقع"],
          ["today.", "اليوم."]
        ]
      }
    ])
  },

  // Dialogue 5: Team Brainstorming & Marketing Strategy
  {
    id: "company_dialogue_5",
    lessonNumber: 5,
    titleEn: "Team Brainstorming & Campaign Strategy Dialogue",
    titleAr: "حوار العصف الذهني واستراتيجية الحملة التسويقية",
    coverEmoji: "💡",
    descriptionEn: "A collaborative dialogue between a Marketing Lead and Content Strategist brainstorming a campaign.",
    descriptionAr: "حوار تعاوُني بين قائد التسويق واستراتيجي المحتوى لتوليد أفكار الحملة الجديدة.",
    keywords: [
      { eng: "Marketing Lead", arb: "قائد التسويق" },
      { eng: "Strategist", arb: "مخطط الاستراتيجية" },
      { eng: "Campaign", arb: "الحملة التسويقية" },
      { eng: "Target Audience", arb: "الجمهور المستهدف" },
      { eng: "Engagement", arb: "التفاعل واهتمام الجمهور" },
      { eng: "Social Media", arb: "وسائل التواصل الاجتماعي" },
      { eng: "Creative", arb: "إبداعي" },
      { eng: "Concept", arb: "فكرة ومفهوم" },
      { eng: "Conversion Rate", arb: "معدل التحويل والمبيعات" },
      { eng: "Brainstorming", arb: "العصف الذهني" }
    ],
    text: "Marketing Lead: Welcome! Let us whiteboard some fresh marketing campaign ideas for Q4.\nStrategist: I propose launching a short-form video series featuring real customer success stories.\nMarketing Lead: That sounds engaging! How will that impact our target audience conversion rate?\nStrategist: Authentic video testimonials build higher consumer trust and drive social engagement.\nMarketing Lead: Fantastic concept! Let us outline the script ideas and budget requirements today.",
    sentences: makeSentences([
      {
        english: "Marketing Lead: Let us whiteboard some fresh marketing campaign ideas for Q4.",
        arabic: "قائد التسويق: دعونا نكتب بعض أفكار الحملات التسويقية الجديدة للربع الرابع على السبورة.",
        words: [
          ["Marketing Lead:", "قائد التسويق:"],
          ["Let", "دعنا"],
          ["us", "نحن"],
          ["whiteboard", "نكتب على السبورة"],
          ["some", "بعض"],
          ["fresh", "الجديدة"],
          ["marketing", "التسويقية"],
          ["campaign", "الحملات"],
          ["ideas", "أفكار"],
          ["for", "لـ"],
          ["Q4.", "الربع الرابع."]
        ]
      },
      {
        english: "Strategist: I propose launching a short video series with customer success stories.",
        arabic: "مخطط الاستراتيجية: أقترح إطلاق سلسلة فيديوهات قصيرة مع قصص نجاح العملاء.",
        words: [
          ["Strategist:", "المخطط:"],
          ["I", "أنا"],
          ["propose", "أقترح"],
          ["launching", "إطلاق"],
          ["a", "ـ"],
          ["short", "قصيرة"],
          ["video", "فيديو"],
          ["series", "سلسلة"],
          ["with", "مع"],
          ["customer", "العملاء"],
          ["success", "نجاح"],
          ["stories.", "قصص."]
        ]
      },
      {
        english: "Marketing Lead: How will that impact our target audience conversion rate?",
        arabic: "قائد التسويق: كيف سيؤثر ذلك على معدل تحويل جمهورنا المستهدف؟",
        words: [
          ["Marketing Lead:", "قائد التسويق:"],
          ["How", "كيف"],
          ["will", "سوف"],
          ["that", "ذلك"],
          ["impact", "يؤثر"],
          ["our", "جمهورنا"],
          ["target", "المستهدف"],
          ["audience", "الجمهور"],
          ["conversion", "التحويل"],
          ["rate?", "معدل؟"]
        ]
      },
      {
        english: "Strategist: Authentic video testimonials build higher consumer trust.",
        arabic: "المخطط: شهادات الفيديو الحقيقية تبني ثقة أعلى لدى المستهلكين.",
        words: [
          ["Strategist:", "المخطط:"],
          ["Authentic", "الحقيقية والأصلية"],
          ["video", "فيديو"],
          ["testimonials", "شهادات"],
          ["build", "تبني"],
          ["higher", "أعلى"],
          ["consumer", "المستهلك"],
          ["trust.", "ثقة."]
        ]
      },
      {
        english: "Marketing Lead: Fantastic concept! Let us outline the budget requirements today.",
        arabic: "قائد التسويق: مفهوم رائع! دعنا نحدد متطلبات الميزانية اليوم.",
        words: [
          ["Marketing Lead:", "قائد التسويق:"],
          ["Fantastic", "رائع"],
          ["concept!", "مفهوم!"],
          ["Let", "دعنا"],
          ["us", "نحن"],
          ["outline", "نحدد ونلخص"],
          ["the", "الـ"],
          ["budget", "الميزانية"],
          ["requirements", "متطلبات"],
          ["today.", "اليوم."]
        ]
      }
    ])
  },

  // Dialogue 6: Remote Work & Zoom Tech Sync
  {
    id: "company_dialogue_6",
    lessonNumber: 6,
    titleEn: "Remote Work & Zoom Call Dialogue",
    titleAr: "حوار العمل عن بعد واجتماعات الزوم الافتراضية",
    coverEmoji: "💻",
    descriptionEn: "A technical troubleshooting and team sync dialogue during a remote video conference call.",
    descriptionAr: "حوار تقني وتنسيق مهام بين موظفي عمل عن بعد أثناء اجتماع عبر الفيديو.",
    keywords: [
      { eng: "Video Call", arb: "مكالمة الفيديو" },
      { eng: "Mute", arb: "كتم الصوت" },
      { eng: "Screen Share", arb: "مشاركة الشاشة" },
      { eng: "Connectivity", arb: "الاتصال بإنترنت" },
      { eng: "Audio", arb: "الصوت" },
      { eng: "Remote Team", arb: "فريق العمل عن بعد" },
      { eng: "Slides", arb: "شرائح العرض" },
      { eng: "Lag", arb: "بطء أو تقطيع الاتصال" },
      { eng: "Troubleshoot", arb: "إصلاح المشكلة التقنية" },
      { eng: "Recording", arb: "تسجيل الاجتماع" }
    ],
    text: "Team Lead: Hi everyone! Can you hear me clearly, or is my audio lagging?\nRemote Developer: You sound clear now, but please share your screen so we can see the code.\nTeam Lead: Sure, let me enable screen share. Can everyone see my slides?\nRemote Developer: Yes, the slides are visible now. Please go ahead with the code demo.\nTeam Lead: Perfect! I am also starting the meeting recording for absent colleagues.",
    sentences: makeSentences([
      {
        english: "Team Lead: Hi everyone! Can you hear me clearly, or is my audio lagging?",
        arabic: "قائد الفريق: أهلاً جميعاً! هل تسمعونني بوضوح أم أن هناك تقطيعاً في الصوتي؟",
        words: [
          ["Team Lead:", "قائد الفريق:"],
          ["Hi", "أهلاً"],
          ["everyone!", "جميعاً!"],
          ["Can", "هل"],
          ["you", "أنتم"],
          ["hear", "تسمعون"],
          ["me", "ـني"],
          ["clearly,", "بوضوح،"],
          ["or", "أو"],
          ["is", "يكون"],
          ["my", "صوتي"],
          ["audio", "الصوت"],
          ["lagging?", "يتقطع؟"]
        ]
      },
      {
        english: "Remote Developer: You sound clear, but please share your screen.",
        arabic: "المطور: صوتك واضح الآن، لكن يرجى مشاركة شاشتك.",
        words: [
          ["Remote Developer:", "المطور:"],
          ["You", "أنت"],
          ["sound", "يبدو صوتك"],
          ["clear,", "واضحاً،"],
          ["but", "لكن"],
          ["please", "لطفاً"],
          ["share", "شارك"],
          ["your", "شاشتك"],
          ["screen.", "الشاشة."]
        ]
      },
      {
        english: "Team Lead: Sure, let me enable screen share. Can everyone see my slides?",
        arabic: "قائد الفريق: بالتأكيد، دعني أفعّل مشاركة الشاشة. هل يرى الجميع الشرائح؟",
        words: [
          ["Team Lead:", "قائد الفريق:"],
          ["Sure,", "بالتأكيد،"],
          ["let", "دعـ"],
          ["me", "ـني"],
          ["enable", "أفعل"],
          ["screen", "الشاشة"],
          ["share.", "مشاركة."],
          ["Can", "هل"],
          ["everyone", "الجميع"],
          ["see", "يرى"],
          ["my", "شرائحي"],
          ["slides?", "الشرائح؟"]
        ]
      },
      {
        english: "Remote Developer: Yes, the slides are visible now. Please proceed.",
        arabic: "المطور: نعم، الشرائح واضحة الآن. يرجى المتابعة.",
        words: [
          ["Remote Developer:", "المطور:"],
          ["Yes,", "نعم،"],
          ["the", "الـ"],
          ["slides", "الشرائح"],
          ["are", "تكون"],
          ["visible", "مرئية وواضحة"],
          ["now.", "الآن."],
          ["Please", "لطفاً"],
          ["proceed.", "تابع."]
        ]
      },
      {
        english: "Team Lead: Perfect! I am starting the meeting recording for absent colleagues.",
        arabic: "قائد الفريق: ممتاز! سأبدأ الآن تسجيل الاجتماع للزملاء الغائبين.",
        words: [
          ["Team Lead:", "قائد الفريق:"],
          ["Perfect!", "ممتاز!"],
          ["I", "أنا"],
          ["am", "أكون"],
          ["starting", "أبدأ"],
          ["the", "الـ"],
          ["meeting", "الاجتماع"],
          ["recording", "تسجيل"],
          ["for", "لـ"],
          ["absent", "الغائبين"],
          ["colleagues.", "الزملاء."]
        ]
      }
    ])
  },

  // Dialogue 7: Customer Complaint & Support Escalation
  {
    id: "company_dialogue_7",
    lessonNumber: 7,
    titleEn: "Customer Complaint & Support Dialogue",
    titleAr: "حوار حل شكاوى العملاء والدعم الفني",
    coverEmoji: "🎧",
    descriptionEn: "A dialogue between a Customer Support Representative and an Upset Client resolving a service delay.",
    descriptionAr: "حوار بين ممثل خدمة العملاء وعميل غاضب لحل مشكلة تأخير الخدمة.",
    keywords: [
      { eng: "Support Agent", arb: "ممثل الدعم" },
      { eng: "Client", arb: "العميل" },
      { eng: "Complaint", arb: "الشكوى" },
      { eng: "Frustration", arb: "الانزعاج والغضب" },
      { eng: "Apology", arb: "الاعتذار" },
      { eng: "Investigation", arb: "التحقيق وفحص السبب" },
      { eng: "Escalation", arb: "تصعيد المشكلة" },
      { eng: "Resolution", arb: "الحل المرضي" },
      { eng: "Refund", arb: "استرداد الرسوم" },
      { eng: "Satisfaction", arb: "رضا العميل" }
    ],
    text: "Support Agent: Customer Support, my name is David. How may I assist you today?\nClient: I am extremely frustrated! Our enterprise cloud server has been offline for two hours!\nSupport Agent: I sincerely apologize for this inconvenience. Let me immediately check your server status code.\nClient: This delay is costing us sales. We need an urgent resolution right now!\nSupport Agent: I have escalated your ticket to our senior infrastructure engineer. We will waive this month's fee.",
    sentences: makeSentences([
      {
        english: "Support Agent: Customer Support, my name is David. How may I assist you?",
        arabic: "ممثل الدعم: خدمة العملاء، اسمي ديفيد. كيف يمكنني مساعدتك؟",
        words: [
          ["Support Agent:", "ممثل الدعم:"],
          ["Customer", "العملاء"],
          ["Support,", "خدمة،"],
          ["my", "اسمي"],
          ["name", "اسم"],
          ["is", "يكون"],
          ["David.", "ديفيد."],
          ["How", "كيف"],
          ["may", "يمكن"],
          ["I", "أنا"],
          ["assist", "أساعد"],
          ["you?", "ـك؟"]
        ]
      },
      {
        english: "Client: Our enterprise cloud server has been offline for two hours!",
        arabic: "العميل: خادم السحابة الخاص بشركتنا توقف عن العمل لمدة ساعتين!",
        words: [
          ["Client:", "العميل:"],
          ["Our", "خادمنا"],
          ["enterprise", "المؤسسي"],
          ["cloud", "السحابي"],
          ["server", "الخادم"],
          ["has", "ـد"],
          ["been", "كان"],
          ["offline", "متوقفاً"],
          ["for", "لـ"],
          ["two", "ساعتين"],
          ["hours!", "ساعات!"]
        ]
      },
      {
        english: "Support Agent: I sincerely apologize. Let me check your server status immediately.",
        arabic: "ممثل الدعم: أعتذر لك بصدق. دعني أفحص حالة خادمك فوراً.",
        words: [
          ["Support Agent:", "ممثل الدعم:"],
          ["I", "أنا"],
          ["sincerely", "بصدق"],
          ["apologize.", "أعتذر."],
          ["Let", "دعـ"],
          ["me", "ـني"],
          ["check", "أفحص"],
          ["your", "خادمك"],
          ["server", "خادم"],
          ["status", "حالة"],
          ["immediately.", "فوراً."]
        ]
      },
      {
        english: "Support Agent: I escalated your ticket to our senior infrastructure team.",
        arabic: "ممثل الدعم: لقد قمت بتصعيد تذكرتك إلى فريق البنية التحتية الرئيسي.",
        words: [
          ["Support Agent:", "ممثل الدعم:"],
          ["I", "أنا"],
          ["escalated", "صعدت"],
          ["your", "تذكرتك"],
          ["ticket", "تذكرة"],
          ["to", "إلى"],
          ["our", "فريقنا"],
          ["senior", "الرئيسي والمدراء"],
          ["infrastructure", "البنية التحتية"],
          ["team.", "فريق."]
        ]
      },
      {
        english: "Support Agent: We will credit your account to ensure your full satisfaction.",
        arabic: "ممثل الدعم: سنقوم بإضافة رصيد لحسابك لضمان رضاك التام.",
        words: [
          ["Support Agent:", "ممثل الدعم:"],
          ["We", "نحن"],
          ["will", "سوف"],
          ["credit", "نضيف رصيداً"],
          ["your", "حسابك"],
          ["account", "حساب"],
          ["to", "لـ"],
          ["ensure", "ضمان"],
          ["your", "رضاك"],
          ["full", "التام"],
          ["satisfaction.", "رضا."]
        ]
      }
    ])
  },

  // Dialogue 8: Company HQ Reception & VIP Arrival
  {
    id: "company_dialogue_8",
    lessonNumber: 8,
    titleEn: "HQ Reception & VIP Visitor Dialogue",
    titleAr: "حوار الاستقبال بالشركة والزوار الكبار",
    coverEmoji: "🏢",
    descriptionEn: "A dialogue between a Corporate Receptionist and a Visiting Executive arriving for a meeting.",
    descriptionAr: "حوار بين موظفة الاستقبال وزائر مسؤول تنفيذي قادم لاجتماع في الشركة.",
    keywords: [
      { eng: "Receptionist", arb: "موظفة الاستقبال" },
      { eng: "Visitor", arb: "الزائر" },
      { eng: "Appointment", arb: "الموعد المسبق" },
      { eng: "Visitor Badge", arb: "بطاقة الدخول" },
      { eng: "Escort", arb: "مرافقة الزائر" },
      { eng: "Boardroom", arb: "قاعة الاجتماعات" },
      { eng: "Hospitality", arb: "الضيافة" },
      { eng: "Executive", arb: "المسؤول التنفيذي" },
      { eng: "Refreshment", arb: "المشروبات والضيافة" },
      { eng: "Notification", arb: "إبلاغ وإشعار المضيف" }
    ],
    text: "Receptionist: Good afternoon! Welcome to Global Tech Headquarters. How may I direct you?\nVisitor: Good afternoon, I have a two o'clock appointment with Chief Executive Officer Mrs. Adams.\nReceptionist: Welcome Mr. Miller! Please sign in on this tablet and accept your guest security badge.\nVisitor: Thank you. Should I wait here in the executive lounge?\nReceptionist: Yes, please. Can I offer you tea, coffee, or espresso while I notify her assistant?\nVisitor: A cup of black coffee would be wonderful, thank you very much.",
    sentences: makeSentences([
      {
        english: "Receptionist: Welcome to Global Tech HQ! How may I direct you today?",
        arabic: "موظفة الاستقبال: مرحباً بك في المقر الرئيسي! كيف يمكنني توجيهك اليوم؟",
        words: [
          ["Receptionist:", "موظفة الاستقبال:"],
          ["Welcome", "مرحباً"],
          ["to", "في"],
          ["Global", "العالمية"],
          ["Tech", "للتقنية"],
          ["HQ!", "المقر الرئيسي!"],
          ["How", "كيف"],
          ["may", "يمكن"],
          ["I", "أنا"],
          ["direct", "أوجه"],
          ["you", "ـك"],
          ["today?", "اليوم؟"]
        ]
      },
      {
        english: "Visitor: I have a two o'clock appointment with CEO Mrs. Adams.",
        arabic: "الزائر: لدي موعد في الساعة الثانية مع الرئيسة التنفيذية السيدة آدامز.",
        words: [
          ["Visitor:", "الزائر:"],
          ["I", "أنا"],
          ["have", "لدي"],
          ["a", "ـ"],
          ["two", "الثانية"],
          ["o'clock", "الساعة"],
          ["appointment", "موعد"],
          ["with", "مع"],
          ["CEO", "الرئيسة التنفيذية"],
          ["Mrs.", "السيدة"],
          ["Adams.", "آدامز."]
        ]
      },
      {
        english: "Receptionist: Please sign in on this tablet and accept your guest badge.",
        arabic: "موظفة الاستقبال: يرجى تسجيل الدخول عبر هذا اللوح وتسلّم بطاقة الزائر.",
        words: [
          ["Receptionist:", "موظفة الاستقبال:"],
          ["Please", "لطفاً"],
          ["sign", "سجل"],
          ["in", "الدخول"],
          ["on", "على"],
          ["this", "هذا"],
          ["tablet", "اللوح الذكي"],
          ["and", "و"],
          ["accept", "اقبل وتسلّم"],
          ["your", "بطاقة"],
          ["guest", "الضيف"],
          ["badge.", "بطاقة."]
        ]
      },
      {
        english: "Receptionist: Can I offer you tea or coffee while I notify her assistant?",
        arabic: "موظفة الاستقبال: هل يمكنني تقديم الشاي أو القهوة لك أثناء إبلاغ مساعدتها؟",
        words: [
          ["Receptionist:", "موظفة الاستقبال:"],
          ["Can", "هل يمكن"],
          ["I", "أنا"],
          ["offer", "تقديم"],
          ["you", "لك"],
          ["tea", "شاي"],
          ["or", "أو"],
          ["coffee", "قهوة"],
          ["while", "أثناء"],
          ["I", "أنا"],
          ["notify", "أبلغ"],
          ["her", "مساعدتها"],
          ["assistant?", "مساعدة؟"]
        ]
      },
      {
        english: "Visitor: A cup of black coffee would be wonderful, thank you very much.",
        arabic: "الزائر: فنجان من القهوة السادة سيكون رائعاً جداً، شكراً جزيلاً لك.",
        words: [
          ["Visitor:", "الزائر:"],
          ["A", "ـ"],
          ["cup", "فنجان"],
          ["of", "من"],
          ["black", "السادة السوداء"],
          ["coffee", "القهوة"],
          ["would", "سوف"],
          ["be", "يكون"],
          ["wonderful,", "رائعاً،"],
          ["thank", "شكراً"],
          ["you", "لك"],
          ["very", "جداً"],
          ["much.", "كثيراً."]
        ]
      }
    ])
  },

  // Dialogue 9: Finance Review & Expense Approval
  {
    id: "company_dialogue_9",
    lessonNumber: 9,
    titleEn: "Finance Review & Expense Approval Dialogue",
    titleAr: "حوار المراجعة المالية واعتماد المصروفات",
    coverEmoji: "📊",
    descriptionEn: "A dialogue between a Chief Financial Officer and a Department Manager discussing Q3 budget allocations.",
    descriptionAr: "حوار بين المدير المالي ومدير القسم لمراجعة الميزانية والموافقة على المصروفات.",
    keywords: [
      { eng: "CFO", arb: "المدير المالي التنفيذي" },
      { eng: "Department Head", arb: "رئيس القسم" },
      { eng: "Budget", arb: "الميزانية" },
      { eng: "Expense", arb: "المصروفات" },
      { eng: "Approval", arb: "الاعتماد والموافقة" },
      { eng: "ROI", arb: "العائد الاستثماري" },
      { eng: "Allocation", arb: "تخصيص المبالغ" },
      { eng: "Audit", arb: "التدقيق والتفتيش" },
      { eng: "Cost Reduction", arb: "خفض التكاليف" },
      { eng: "Forecast", arb: "التوقعات المالية" }
    ],
    text: "CFO: Good afternoon Helen. Let us examine your engineering department's Q3 budget requests.\nDepartment Manager: Hello! We are requesting an extra twenty thousand dollars for cloud infrastructure upgrades.\nCFO: What is the projected Return on Investment for this expense?\nDepartment Manager: Upgrading our servers reduces customer latency by 40% and saves maintenance costs long term.\nCFO: That is a solid business justification. I will approve the budget allocation today.",
    sentences: makeSentences([
      {
        english: "CFO: Let us examine your department's Q3 budget allocation requests.",
        arabic: "المدير المالي: دعينا نفحص طلبات تخصيص ميزانية قسمك للربع الثالث.",
        words: [
          ["CFO:", "المدير المالي:"],
          ["Let", "دعنا"],
          ["us", "نحن"],
          ["examine", "نفحص"],
          ["your", "قسمك"],
          ["department's", "القسم"],
          ["Q3", "الربع الثالث"],
          ["budget", "ميزانية"],
          ["allocation", "تخصيص"],
          ["requests.", "طلبات."]
        ]
      },
      {
        english: "Department Manager: We are requesting twenty thousand dollars for server upgrades.",
        arabic: "مديرة القسم: نحن نطلب عشرين ألف دولار لترقية السيرفرات والبنية التحتية.",
        words: [
          ["Department Manager:", "مديرة القسم:"],
          ["We", "نحن"],
          ["are", "نكون"],
          ["requesting", "نطلب"],
          ["twenty", "عشرين"],
          ["thousand", "ألف"],
          ["dollars", "دولار"],
          ["for", "لـ"],
          ["server", "السيرفرات"],
          ["upgrades.", "ترقيات."]
        ]
      },
      {
        english: "CFO: What is the projected Return on Investment for this expense?",
        arabic: "المدير المالي: ما هو العائد الاستثماري المتوقع لهذا المصروف؟",
        words: [
          ["CFO:", "المدير المالي:"],
          ["What", "ماذا"],
          ["is", "يكون"],
          ["the", "الـ"],
          ["projected", "المتوقع"],
          ["Return", "العائد"],
          ["on", "على"],
          ["Investment", "الاستثمار"],
          ["for", "لـ"],
          ["this", "هذا"],
          ["expense?", "المصروف؟"]
        ]
      },
      {
        english: "Department Manager: It reduces latency by 40% and saves costs long term.",
        arabic: "مديرة القسم: ذلك يقلل من البطء بنسبة 40% ويوفر التكاليف على المدى الطويل.",
        words: [
          ["Department Manager:", "مديرة القسم:"],
          ["It", "هو"],
          ["reduces", "يقلل"],
          ["latency", "البطء والتأخير"],
          ["by", "بنسبة"],
          ["40%", "40%"],
          ["and", "و"],
          ["saves", "يوفر"],
          ["costs", "التكاليف"],
          ["long", "طويل"],
          ["term.", "مدى."]
        ]
      },
      {
        english: "CFO: That is a solid business justification. I will approve the budget allocation.",
        arabic: "المدير المالي: هذا مبرر عمل قوي وسليم. سأوافق على اعتماد الميزانية.",
        words: [
          ["CFO:", "المدير المالي:"],
          ["That", "ذلك"],
          ["is", "يكون"],
          ["a", "ـ"],
          ["solid", "قوي وسليم"],
          ["business", "عمل"],
          ["justification.", "مبرر."],
          ["I", "أنا"],
          ["will", "سوف"],
          ["approve", "أوافق على"],
          ["the", "الـ"],
          ["budget", "الميزانية"],
          ["allocation.", "اعتماد وتخصيص."]
        ]
      }
    ])
  },

  // Dialogue 10: Performance Feedback & Mentorship
  {
    id: "company_dialogue_10",
    lessonNumber: 10,
    titleEn: "Performance Feedback & Mentorship Dialogue",
    titleAr: "حوار التغذية الراجعة والتوجيه المهني",
    coverEmoji: "🌟",
    descriptionEn: "A 1-on-1 mentorship dialogue between a Senior Executive and a Junior Professional discussing professional growth.",
    descriptionAr: "حوار توجيهي مباشر بين موجه تنفيذي وموظف جديد لتطوير الأداء وتخطي التحديات.",
    keywords: [
      { eng: "Mentor", arb: "الموجه والناصح المهني" },
      { eng: "Mentee", arb: "المتدرب / المتلقي" },
      { eng: "Constructive", arb: "البنّاء" },
      { eng: "Feedback", arb: "التغذية الراجعة" },
      { eng: "Growth", arb: "النمو والارتقاء" },
      { eng: "Leadership", arb: "المهارات القيادية" },
      { eng: "Confidence", arb: "الثقة بالنفس" },
      { eng: "Skillset", arb: "المهارات" },
      { eng: "Advancement", arb: "التقدم" },
      { eng: "Goal", arb: "الهدف" }
    ],
    text: "Senior Mentor: Thanks for grabbing coffee with me today. How are you feeling about your presentation skills?\nJunior Professional: I feel a bit nervous when presenting slides to senior executive clients.\nSenior Mentor: That is completely normal! Try focusing on key business outcomes rather than reading every word.\nJunior Professional: That is a great tip. I will practice that approach before my next boardroom pitch.\nSenior Mentor: You have great potential. I am confident you will master executive communication quickly.",
    sentences: makeSentences([
      {
        english: "Senior Mentor: How are you feeling about your corporate presentation skills?",
        arabic: "الموجه المهني: كيف تشعر بشأن مهارات العرض والتقديم لديك في الشركة؟",
        words: [
          ["Senior Mentor:", "الموجه المهني:"],
          ["How", "كيف"],
          ["are", "تكون"],
          ["you", "أنت"],
          ["feeling", "تشعر"],
          ["about", "بشأن"],
          ["your", "مهاراتك"],
          ["corporate", "الشركة"],
          ["presentation", "العرض والتقديم"],
          ["skills?", "مهارات؟"]
        ]
      },
      {
        english: "Junior Professional: I feel a bit nervous when presenting slides to executives.",
        arabic: "الموظف الشاب: أشعر بشيء من التوتر عند عرض الشرائح أمام المدراء التنفيذيين.",
        words: [
          ["Junior Professional:", "الموظف الشاب:"],
          ["I", "أنا"],
          ["feel", "أشعر"],
          ["a", "ـ"],
          ["bit", "قليلاً"],
          ["nervous", "متوتر"],
          ["when", "عندما"],
          ["presenting", "أعرض"],
          ["slides", "الشرائح"],
          ["to", "أمام"],
          ["executives.", "المدراء."]
        ]
      },
      {
        english: "Senior Mentor: Focus on key business outcomes rather than reading every line.",
        arabic: "الموجه المهني: ركز على نتائج الأعمال الأساسية بدلاً من قراءة كل سطر.",
        words: [
          ["Senior Mentor:", "الموجه المهني:"],
          ["Focus", "ركز"],
          ["on", "على"],
          ["key", "الأساسية"],
          ["business", "الأعمال"],
          ["outcomes", "نتائج"],
          ["rather", "بدلاً"],
          ["than", "من"],
          ["reading", "قراءة"],
          ["every", "كل"],
          ["line.", "سطر."]
        ]
      },
      {
        english: "Junior Professional: I will practice that approach before my next client pitch.",
        arabic: "الموظف الشاب: سأتدرّب على هذا الأسلوب قبل عرضي القادم للعملاء.",
        words: [
          ["Junior Professional:", "الموظف الشاب:"],
          ["I", "أنا"],
          ["will", "سوف"],
          ["practice", "أتدرّب على"],
          ["that", "ذلك"],
          ["approach", "النهج والأسلوب"],
          ["before", "قبل"],
          ["my", "عرضي"],
          ["next", "القادم"],
          ["client", "العملاء"],
          ["pitch.", "عرض."]
        ]
      },
      {
        english: "Senior Mentor: You have great potential, and I am confident in your success.",
        arabic: "الموجه المهني: لديك إمكانيات عظيمة، وأنا واثق تماماً من نجاحك.",
        words: [
          ["Senior Mentor:", "الموجه المهني:"],
          ["You", "أنت"],
          ["have", "لديك"],
          ["great", "عظيمة"],
          ["potential,", "إمكانيات وقدرات،"],
          ["and", "و"],
          ["I", "أنا"],
          ["am", "أكون"],
          ["confident", "واثق"],
          ["in", "في"],
          ["your", "نجاحك"],
          ["success.", "نجاح."]
        ]
      }
    ])
  }
];
