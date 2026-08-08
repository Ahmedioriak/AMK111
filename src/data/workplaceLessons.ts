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

export const WORKPLACE_LESSONS: TravelLesson[] = [
  // Lesson 1: Workplace Ethics & Professional Conduct
  {
    id: "workplace_1",
    lessonNumber: 1,
    titleEn: "Workplace Ethics & Conduct",
    titleAr: "أخلاقيات العمل والسلوك المهني",
    coverEmoji: "⚖️",
    descriptionEn: "Understand workplace etiquette, respect professional boundaries, maintain confidentiality, and uphold integrity.",
    descriptionAr: "فهم إتيكيت وأخلاقيات بيئة العمل، احترام الحدود المهنية، الحفاظ على سرية البيانات والنزاهة.",
    keywords: [
      { eng: "Integrity", arb: "النزاهة والشفافية" },
      { eng: "Etiquette", arb: "الذوق والسلوك المهني" },
      { eng: "Confidentiality", arb: "سرية المعلومات" },
      { eng: "Boundary", arb: "الحدود المهنية" },
      { eng: "Conduct", arb: "السلوك والتصرف" },
      { eng: "Accountability", arb: "المساءلة والمسؤولية" },
      { eng: "Diversity", arb: "التنوع والاحترام" },
      { eng: "Compliance", arb: "الالتزام باللوائح" },
      { eng: "Protocol", arb: "البروتوكول المعمول به" },
      { eng: "Professionalism", arb: "الاحترافية" }
    ],
    text: "Maintaining high ethical standards is essential for a healthy workplace environment. Every employee must respect professional boundaries and protect sensitive company confidentiality. We foster a diverse, inclusive atmosphere where mutual respect and integrity guide all interactions. When facing dilemmas, always consult company compliance protocols to ensure full transparency and accountability.",
    sentences: makeSentences([
      {
        english: "Maintaining integrity and professionalism is essential in our workplace.",
        arabic: "الحفاظ على النزاهة والاحترافية أمر أساسي في بيئة عملنا.",
        words: [
          ["Maintaining", "الحفاظ على"],
          ["integrity", "النزاهة"],
          ["and", "و"],
          ["professionalism", "الاحترافية"],
          ["is", "يكون"],
          ["essential", "أساسياً"],
          ["in", "في"],
          ["our", "بيئة عملنا"],
          ["workplace", "موقع العمل"]
        ]
      },
      {
        english: "All employees must respect client confidentiality and data privacy.",
        arabic: "يجب على جميع الموظفين احترام سرية العملاء وخصوصية البيانات.",
        words: [
          ["All", "جميع"],
          ["employees", "الموظفين"],
          ["must", "يجب أن"],
          ["respect", "يحترموا"],
          ["client", "العميل"],
          ["confidentiality", "سرية"],
          ["and", "و"],
          ["data", "البيانات"],
          ["privacy", "خصوصية"]
        ]
      },
      {
        english: "We foster an inclusive culture that values diverse backgrounds.",
        arabic: "نحن نعزز ثقافة شمولية تقدر الخلفيات المتنوعة.",
        words: [
          ["We", "نحن"],
          ["foster", "نعزز"],
          ["an", "ـ"],
          ["inclusive", "شمولية"],
          ["culture", "ثقافة"],
          ["that", "التي"],
          ["values", "تقدر"],
          ["diverse", "المتنوعة"],
          ["backgrounds", "الخلفيات"]
        ]
      },
      {
        english: "Please review the updated employee code of conduct document.",
        arabic: "يرجى مراجعة وثيقة قواعد السلوك المهني المحدثة للموظفين.",
        words: [
          ["Please", "لطفاً"],
          ["review", "راجع"],
          ["the", "الـ"],
          ["updated", "المحدثة"],
          ["employee", "الموظفين"],
          ["code", "قواعد"],
          ["of", "لـ"],
          ["conduct", "السلوك"],
          ["document", "وثيقة"]
        ]
      },
      {
        english: "Adhering to compliance protocols protects our team and organization.",
        arabic: "الالتزام ببروتوكولات الامتثال يحمي فريقنا ومؤسستنا.",
        words: [
          ["Adhering", "الالتزام"],
          ["to", "بـ"],
          ["compliance", "الامتثال"],
          ["protocols", "بروتوكولات"],
          ["protects", "يحمي"],
          ["our", "فريقنا"],
          ["team", "فريق"],
          ["and", "و"],
          ["organization", "المؤسسة"]
        ]
      }
    ])
  },

  // Lesson 2: Professional Email Writing & Communication
  {
    id: "workplace_2",
    lessonNumber: 2,
    titleEn: "Professional Email Communication",
    titleAr: "إتيكيت الإيميلات والتواصل الكتابي المهني",
    coverEmoji: "📧",
    descriptionEn: "Write clear, concise workplace emails, structure formal requests, attach files properly, and use courteous sign-offs.",
    descriptionAr: "كتابة إيميلات مكاتب العمل بوضوح واختصار، صياغة الطلبات الرسمية وإضافة المرفقات والختام اللبق.",
    keywords: [
      { eng: "Subject Line", arb: "عنوان الرسالة" },
      { eng: "Salutation", arb: "التحية الرسمية" },
      { eng: "Concise", arb: "موجز ومختصر" },
      { eng: "Attachment", arb: "المرفقات" },
      { eng: "Sign-off", arb: "الخاتمة والعبارة الختامية" },
      { eng: "Formal", arb: "رسمي" },
      { eng: "Recipient", arb: "المستلم" },
      { eng: "Prompt", arb: "سريع وفوري" },
      { eng: "Correspondence", arb: "المراسلات" },
      { eng: "Thread", arb: "سلسلة الرسائل" }
    ],
    text: "Effective workplace email correspondence relies on clarity and professional courtesy. Always write a clear subject line so recipients immediately understand the email's purpose. Begin with a polite salutation, keep the body text concise and well-structured, and mention any attached documents. Close your email with a respectful sign-off and your official company signature.",
    sentences: makeSentences([
      {
        english: "Write a clear subject line that summarizes your request.",
        arabic: "اكتب عنوان موضوع واضح يخصر طلبك.",
        words: [
          ["Write", "اكتب"],
          ["a", "ـ"],
          ["clear", "واضح"],
          ["subject", "موضوع"],
          ["line", "عنوان"],
          ["that", "الذي"],
          ["summarizes", "يلخص"],
          ["your", "طلبك"],
          ["request", "طلب"]
        ]
      },
      {
        english: "Dear Mr. Smith, please find the attached project report.",
        arabic: "عزيزي السيد سميث، يرجى الاطلاع على تقرير المشروع المرفق.",
        words: [
          ["Dear", "عزيزي"],
          ["Mr.", "السيد"],
          ["Smith", "سميث"],
          ["please", "لطفاً"],
          ["find", "تجد"],
          ["the", "الـ"],
          ["attached", "المرفق"],
          ["project", "المشروع"],
          ["report", "تقرير"]
        ]
      },
      {
        english: "I am writing to request approval for our quarterly budget.",
        arabic: "أكتب إليكم لطلب الموافقة على ميزانيتنا الربع سنوية.",
        words: [
          ["I", "أنا"],
          ["am", "أكون"],
          ["writing", "أكتب"],
          ["to", "لـ"],
          ["request", "طلب"],
          ["approval", "الموافقة"],
          ["for", "على"],
          ["our", "ميزانيتنا"],
          ["quarterly", "الربعية"],
          ["budget", "الميزانية"]
        ]
      },
      {
        english: "Thank you for your prompt response to my email query.",
        arabic: "شكراً لك على ردك السريع والفوري على استفسار إيميلي.",
        words: [
          ["Thank", "شكراً"],
          ["you", "لك"],
          ["for", "على"],
          ["your", "ردك"],
          ["prompt", "السريع"],
          ["response", "الرد"],
          ["to", "على"],
          ["my", "إيميلي"],
          ["email", "البريد"],
          ["query", "استفسار"]
        ]
      },
      {
        english: "Best regards, John Doe, Senior Operations Manager.",
        arabic: "مع خالص التحيات، جون دو، مدير العمليات الأعلى.",
        words: [
          ["Best", "خالص"],
          ["regards", "التحيات"],
          ["John", "جون"],
          ["Doe", "دو"],
          ["Senior", "أعلى"],
          ["Operations", "العمليات"],
          ["Manager", "مدير"]
        ]
      }
    ])
  },

  // Lesson 3: Time Management & Priority Setting
  {
    id: "workplace_3",
    lessonNumber: 3,
    titleEn: "Time Management & Priorities",
    titleAr: "إدارة الوقت وتحديد الأولويات في العمل",
    coverEmoji: "⏳",
    descriptionEn: "Organize daily tasks, prioritize urgent vs important work, hit tight deadlines, and optimize productivity.",
    descriptionAr: "تنظيم المهام اليومية، موازنة الأهم والعاجل، الالتزام بالمواعيد النهائية وتعزيز الإنتاجية.",
    keywords: [
      { eng: "Prioritization", arb: "ترتيب الأولويات" },
      { eng: "Urgency", arb: "الأهمية العاجلة" },
      { eng: "Efficiency", arb: "الكفاءة والفاعلية" },
      { eng: "Productivity", arb: "الإنتاجية" },
      { eng: "Timeframe", arb: "الإطار الزمني" },
      { eng: "Schedule", arb: "جدول المواعيد" },
      { eng: "Multitask", arb: "تعدد المهام" },
      { eng: "Workload", arb: "عبء وحجم العمل" },
      { eng: "Optimization", arb: "التحسين الأقصى" },
      { eng: "Overdue", arb: "متأخر عن موعده" }
    ],
    text: "Mastering workplace time management requires distinguishing between urgent fire-fighting and high-priority strategic goals. Start your morning by reviewing your daily workload schedule. Focus on completing high-impact deliverables before taking on minor administrative duties. Communicating realistic timeframes with your manager prevents tasks from becoming overdue.",
    sentences: makeSentences([
      {
        english: "Let us organize our workload by priority and level of urgency.",
        arabic: "دعنا ننظم عبء عملنا حسب الأولوية ودرجة الإلحاح.",
        words: [
          ["Let", "دعنا"],
          ["us", "نحن"],
          ["organize", "ننظم"],
          ["our", "عبء عملنا"],
          ["workload", "عبء العمل"],
          ["by", "حسب"],
          ["priority", "الأولوية"],
          ["and", "و"],
          ["level", "مستوى"],
          ["of", "من"],
          ["urgency", "الإلحاح والعجلة"]
        ]
      },
      {
        english: "Focus on high-impact tasks to maximize daily productivity.",
        arabic: "ركز على المهام عالية الأثر لتعظيم الإنتاجية اليومية.",
        words: [
          ["Focus", "ركز"],
          ["on", "على"],
          ["high-impact", "عالية الأثر"],
          ["tasks", "المهام"],
          ["to", "لـ"],
          ["maximize", "تعظيم"],
          ["daily", "اليومية"],
          ["productivity", "الإنتاجية"]
        ]
      },
      {
        english: "Can we adjust the timeframe for this deliverable to Friday?",
        arabic: "هل يمكننا تعديل الإطار الزمني لهذا المخرج ليصبح يوم الجمعة؟",
        words: [
          ["Can", "هل يمكن"],
          ["we", "نحن"],
          ["adjust", "تعديل"],
          ["the", "الـ"],
          ["timeframe", "الإطار الزمني"],
          ["for", "لـ"],
          ["this", "هذا"],
          ["deliverable", "المخرج"],
          ["to", "إلى"],
          ["Friday", "الجمعة"]
        ]
      },
      {
        english: "Avoid heavy multitasking when working on critical reports.",
        arabic: "تجنب تعدد المهام الكثيف أثناء العمل على التقارير الهامة.",
        words: [
          ["Avoid", "تجنب"],
          ["heavy", "الكثيف"],
          ["multitasking", "تعدد المهام"],
          ["when", "عندما"],
          ["working", "تعمل"],
          ["on", "على"],
          ["critical", "الحرجة والهامة"],
          ["reports", "التقارير"]
        ]
      },
      {
        english: "Good time management reduces workplace stress and confusion.",
        arabic: "إدارة الوقت الجيدة تقلل ضغوطات وتشتت العمل.",
        words: [
          ["Good", "الجيدة"],
          ["time", "الوقت"],
          ["management", "إدارة"],
          ["reduces", "تقلل"],
          ["workplace", "موقع العمل"],
          ["stress", "ضغط"],
          ["and", "و"],
          ["confusion", "تشتت"]
        ]
      }
    ])
  },

  // Lesson 4: Performance Review & Career Appraisal
  {
    id: "workplace_4",
    lessonNumber: 4,
    titleEn: "Performance Review & Appraisal",
    titleAr: "تقييم الأداء السنوي والمقابلة التقييمية",
    coverEmoji: "🎯",
    descriptionEn: "Discuss KPIs, evaluate achievements with managers, receive constructive feedback, and set career growth targets.",
    descriptionAr: "مناقشة مؤشرات الأداء، تقييم الإنجازات مع المدير، استقبال التغذية الراجعة وتحديد أهداف النمو الوظيفي.",
    keywords: [
      { eng: "KPI", arb: "مؤشر قياس الأداء" },
      { eng: "Appraisal", arb: "التقييم السنوي" },
      { eng: "Constructive", arb: "بناء ومفيد" },
      { eng: "Assessment", arb: "التقييم والفحص" },
      { eng: "Achievement", arb: "الإنجاز والتميز" },
      { eng: "Competency", arb: "الكفاءة والمهارة" },
      { eng: "Development Plan", arb: "خطة التطوير المهني" },
      { eng: "Strengths", arb: "نقاط القوة" },
      { eng: "Improvement", arb: "التطوير والتحسين" },
      { eng: "Self-eval", arb: "التقييم الذاتي" }
    ],
    text: "Your annual performance appraisal is a valuable opportunity to review accomplishments with your manager. Together, you will assess your KPI performance over the past twelve months. Be prepared to highlight your major project wins and discuss areas for professional development. Constructive feedback helps refine your core competencies and establishes clear goals for your career advancement.",
    sentences: makeSentences([
      {
        english: "Let us schedule your annual performance review meeting for tomorrow.",
        arabic: "دعنا نحدد موعد اجتماع مراجعة أدائك السنوي يوم غد.",
        words: [
          ["Let", "دعنا"],
          ["us", "نحن"],
          ["schedule", "نحدد موعد"],
          ["your", "أدائك"],
          ["annual", "السنوي"],
          ["performance", "الأداء"],
          ["review", "مراجعة"],
          ["meeting", "اجتماع"],
          ["for", "لـ"],
          ["tomorrow", "الغد"]
        ]
      },
      {
        english: "You exceeded all your quarterly KPIs and sales targets.",
        arabic: "لقد تجاوزت جميع مؤشرات أدائك وأهداف المبيعات الربعية.",
        words: [
          ["You", "أنت"],
          ["exceeded", "تجاوزت"],
          ["all", "جميع"],
          ["your", "مؤشراتك"],
          ["quarterly", "الربعية"],
          ["KPIs", "مؤشرات الأداء"],
          ["and", "و"],
          ["sales", "المبيعات"],
          ["targets", "أهداف"]
        ]
      },
      {
        english: "I welcome constructive feedback to enhance my technical skills.",
        arabic: "أرحب بالتغذية الراجعة البناءة لتعزيز مهاراتي التقنية.",
        words: [
          ["I", "أنا"],
          ["welcome", "أرحب"],
          ["constructive", "البناءة"],
          ["feedback", "التغذية الراجعة"],
          ["to", "لـ"],
          ["enhance", "تعزيز"],
          ["my", "مهاراتي"],
          ["technical", "التقنية"],
          ["skills", "مهارات"]
        ]
      },
      {
        english: "What are your primary goals for professional career growth?",
        arabic: "ما هي أهدافك الأساسية للنمو والتطور المهني؟",
        words: [
          ["What", "ما"],
          ["are", "تكون"],
          ["your", "أهدافك"],
          ["primary", "الأساسية"],
          ["goals", "أهداف"],
          ["for", "لـ"],
          ["professional", "المهني"],
          ["career", "المسار الوظيفي"],
          ["growth", "النمو"]
        ]
      },
      {
        english: "We will create a personalized professional development plan for you.",
        arabic: "سنقوم بإنشاء خطة تطوير مهني مخصصة لك.",
        words: [
          ["We", "نحن"],
          ["will", "سوف"],
          ["create", "ننشئ"],
          ["a", "ـ"],
          ["personalized", "مخصصة"],
          ["professional", "مهنية"],
          ["development", "تطوير"],
          ["plan", "خطة"],
          ["for", "لـ"],
          ["you", "ـك"]
        ]
      }
    ])
  },

  // Lesson 5: Work-Life Balance & Managing Stress
  {
    id: "workplace_5",
    lessonNumber: 5,
    titleEn: "Stress & Work-Life Balance",
    titleAr: "إدارة ضغوط العمل والتوازن الوظيفي",
    coverEmoji: "🧘",
    descriptionEn: "Prevent job burnout, communicate workload limits, request leave, and maintain personal well-being.",
    descriptionAr: "تجنب الاحتراق الوظيفي، التواصل بشأن حدود حجم العمل، طلب الإجازة والحفاظ على الصحة النفسية.",
    keywords: [
      { eng: "Burnout", arb: "الاحتراق الوظيفي" },
      { eng: "Well-being", arb: "الراحة والصحة النفسية" },
      { eng: "Overtime", arb: "العمل الإضافي" },
      { eng: "Leave Request", arb: "طلب إجازة" },
      { eng: "Balance", arb: "التوازن" },
      { eng: "Workload", arb: "حجم الأعباء" },
      { eng: "Wellness", arb: "العافية والصحة" },
      { eng: "Recharge", arb: "تجديد النشاط والراحة" },
      { eng: "Exhaustion", arb: "الإرهاق الشديد" },
      { eng: "PTO", arb: "الإجازة مدفوعة الأجر" }
    ],
    text: "Maintaining a healthy work-life balance is essential for long-term career success and personal well-being. Prolonged overtime without rest can lead to physical exhaustion and professional burnout. If you feel overwhelmed by your current workload, speak openly with your manager to reassign tasks. Taking approved annual leave allows you to recharge and return to work with renewed focus.",
    sentences: makeSentences([
      {
        english: "Our company encourages a healthy balance between work and life.",
        arabic: "شركتنا تشجع التوازن الصحي بين العمل والحياة الشخصية.",
        words: [
          ["Our", "شركتنا"],
          ["company", "شركة"],
          ["encourages", "تشجع"],
          ["a", "ـ"],
          ["healthy", "صحي"],
          ["balance", "توازن"],
          ["between", "بين"],
          ["work", "العمل"],
          ["and", "و"],
          ["life", "الحياة"]
        ]
      },
      {
        english: "Working excessive overtime can lead to severe job burnout.",
        arabic: "العمل لساعات إضافية مفرطة يمكن أن يؤدي إلى احتراق وظيفي حاد.",
        words: [
          ["Working", "العمل"],
          ["excessive", "المفرط"],
          ["overtime", "ساعات إضافية"],
          ["can", "يمكن أن"],
          ["lead", "يؤدي"],
          ["to", "إلى"],
          ["severe", "حاد"],
          ["job", "وظيفي"],
          ["burnout", "احتراق"]
        ]
      },
      {
        english: "I would like to submit a request for three days of paid leave.",
        arabic: "أود تقديم طلب للحصول على ثلاثة أيام إجازة مدفوعة الأجر.",
        words: [
          ["I", "أنا"],
          ["would", "أود"],
          ["like", "أن"],
          ["to", "أن"],
          ["submit", "أقدم"],
          ["a", "ـ"],
          ["request", "طلب"],
          ["for", "لـ"],
          ["three", "ثلاثة"],
          ["days", "أيام"],
          ["of", "من"],
          ["paid", "مدفوعة الأجر"],
          ["leave", "الإجازة"]
        ]
      },
      {
        english: "Let us discuss redistributing tasks to ease your heavy workload.",
        arabic: "دعنا نناقش إعادة توزيع المهام لتخفيف عبء عملك الثقيل.",
        words: [
          ["Let", "دعنا"],
          ["us", "نحن"],
          ["discuss", "نناقش"],
          ["redistributing", "إعادة توزيع"],
          ["tasks", "المهام"],
          ["to", "لـ"],
          ["ease", "تخفيف"],
          ["your", "عبء عملك"],
          ["heavy", "الثقيل"],
          ["workload", "عبء العمل"]
        ]
      },
      {
        english: "Taking time off to recharge boosts creativity and energy.",
        arabic: "أخذ قسط من الراحة لتجديد النشاط يعزز الإبداع والطاقة.",
        words: [
          ["Taking", "أخذ"],
          ["time", "وقت"],
          ["off", "راحة"],
          ["to", "لـ"],
          ["recharge", "تجديد النشاط"],
          ["boosts", "يعزز"],
          ["creativity", "الإبداع"],
          ["and", "و"],
          ["energy", "الطاقة"]
        ]
      }
    ])
  },

  // Lesson 6: Remote Work & Virtual Meetings
  {
    id: "workplace_6",
    lessonNumber: 6,
    titleEn: "Remote Work & Virtual Team Sync",
    titleAr: "العمل عن بعد والتواصل في الفرق الافتراضية",
    coverEmoji: "💻",
    descriptionEn: "Master video conferencing etiquette, asynchronous team collaboration, screen sharing, and digital workplace tools.",
    descriptionAr: "إتقان إتيكيت الاجتماعات المرئية، التواصل غير المباشر، مشاركة الشاشة وأدوات العمل الرقمية.",
    keywords: [
      { eng: "Remote Work", arb: "العمل عن بعد" },
      { eng: "Video Conference", arb: "مكالمة الفيديو الجماعية" },
      { eng: "Mute", arb: "كتم الصوت" },
      { eng: "Screen Share", arb: "مشاركة الشاشة" },
      { eng: "Asynchronous", arb: "تواصل غير متزامن" },
      { eng: "Hybrid", arb: "نظام عمل هجين" },
      { eng: "Bandwidth", arb: "سرعة ونطاق الإنترنيت" },
      { eng: "Virtual", arb: "افتراضي" },
      { eng: "Connectivity", arb: "الاتصال بالشبكة" },
      { eng: "Digital Hub", arb: "المنصة الرقمية" }
    ],
    text: "As remote and hybrid work models expand, mastering virtual meeting etiquette is crucial. Always test your microphone, camera, and Internet connection before joining a video conference call. Keep your microphone muted when you are not speaking to avoid background noise. When presenting, use the screen share feature to display slides clearly to all remote participants.",
    sentences: makeSentences([
      {
        english: "Please mute your microphone while the host is speaking.",
        arabic: "يرجى كتم الميكروفون أثناء تحدث المضيف.",
        words: [
          ["Please", "لطفاً"],
          ["mute", "اكتم"],
          ["your", "ميكروفونك"],
          ["microphone", "الميكروفون"],
          ["while", "أثناء"],
          ["the", "الـ"],
          ["host", "المضيف"],
          ["is", "يكون"],
          ["speaking", "يتحدث"]
        ]
      },
      {
        english: "I am going to share my screen to show the live presentation.",
        arabic: "سأقوم بمشاركة شاشتي لعرض العرض التقديمي المباشر.",
        words: [
          ["I", "أنا"],
          ["am", "أكون"],
          ["going", "ذاهب"],
          ["to", "لـ"],
          ["share", "مشاركة"],
          ["my", "شاشتي"],
          ["screen", "الشاشة"],
          ["to", "لـ"],
          ["show", "عرض"],
          ["the", "الـ"],
          ["live", "المباشر"],
          ["presentation", "العرض التقديمي"]
        ]
      },
      {
        english: "Our company offers a flexible hybrid work model for employees.",
        arabic: "تقدم شركتنا نموذج عمل هجين مرن للموظفين.",
        words: [
          ["Our", "شركتنا"],
          ["company", "شركة"],
          ["offers", "تقدم"],
          ["a", "ـ"],
          ["flexible", "مرناً"],
          ["hybrid", "هجيناً"],
          ["work", "عمل"],
          ["model", "نموذج"],
          ["for", "لـ"],
          ["employees", "الموظفين"]
        ]
      },
      {
        english: "Can everyone see my slides and hear my audio clearly?",
        arabic: "هل يستطيع الجميع رؤية شرائحي وسماع صوتي بوضوح؟",
        words: [
          ["Can", "هل يستطيع"],
          ["everyone", "الجميع"],
          ["see", "رؤية"],
          ["my", "شرائحي"],
          ["slides", "الشرائح"],
          ["and", "و"],
          ["hear", "سماع"],
          ["my", "صوتي"],
          ["audio", "الصوت"],
          ["clearly", "بوضوح"]
        ]
      },
      {
        english: "Asynchronous communication allows team members to work across time zones.",
        arabic: "التواصل غير المتزامن يتيح لأعضاء الفريق العمل عبر مناطق زمنية مختلفة.",
        words: [
          ["Asynchronous", "غير المتزامن"],
          ["communication", "التواصل"],
          ["allows", "يتيح"],
          ["team", "الفريق"],
          ["members", "أعضاء"],
          ["to", "أن"],
          ["work", "يعملوا"],
          ["across", "عبر"],
          ["time", "الوقت"],
          ["zones", "مناطق"]
        ]
      }
    ])
  },

  // Lesson 7: Workplace Conflict Resolution
  {
    id: "workplace_7",
    lessonNumber: 7,
    titleEn: "Conflict Resolution & Mediation",
    titleAr: "حل النزاعات والتوسّط في بيئة العمل",
    coverEmoji: "🕊️",
    descriptionEn: "Handle professional disagreements diplomatically, active listening, find common ground, and maintain harmony.",
    descriptionAr: "إدارة الخلافات المهنية بدبلوماسية، الاستماع الفعال، إيجاد أرضية مشتركة والحفاظ على التناغم.",
    keywords: [
      { eng: "Conflict", arb: "النزاع والخلاف" },
      { eng: "Mediation", arb: "الوساطة للتوفيق" },
      { eng: "Diplomacy", arb: "الدبلوماسية واللباقة" },
      { eng: "Perspective", arb: "وجهة نظر الطرف الآخر" },
      { eng: "Common Ground", arb: "أرضية مشتركة" },
      { eng: "Compromise", arb: "تسوية وحل وسط" },
      { eng: "Disagreement", arb: "اختلاف الرأي" },
      { eng: "Empathy", arb: "تفهم المشاعر" },
      { eng: "Resolution", arb: "التوصل لحل" },
      { eng: "De-escalate", arb: "تهدئة الموقف" }
    ],
    text: "Disagreements are natural when diverse teams collaborate on complex projects. Resolving workplace conflicts requires active listening and emotional intelligence. Avoid taking disputes personally; focus on the business issue rather than personal differences. Seek a fair compromise that establishes common ground and preserves professional respect among colleagues.",
    sentences: makeSentences([
      {
        english: "Let us address this disagreement calmly and professionally.",
        arabic: "دعنا نتعامل مع هذا الخلاف بهدوء واحترافية.",
        words: [
          ["Let", "دعنا"],
          ["us", "نحن"],
          ["address", "نتعامل مع"],
          ["this", "هذا"],
          ["disagreement", "الخلاف"],
          ["calmly", "بهدوء"],
          ["and", "و"],
          ["professionally", "باحترافية"]
        ]
      },
      {
        english: "I understand your perspective, but let us look at the data.",
        arabic: "أنا أفهم وجهة نظرك، ولكن دعنا ننظر إلى البيانات والواقع.",
        words: [
          ["I", "أنا"],
          ["understand", "أفهم"],
          ["your", "وجهة نظرك"],
          ["perspective", "منظور"],
          ["but", "ولكن"],
          ["let", "دعنا"],
          ["us", "نحن"],
          ["look", "ننظر"],
          ["at", "إلى"],
          ["the", "الـ"],
          ["data", "البيانات"]
        ]
      },
      {
        english: "Our HR manager will act as a neutral mediator in this dispute.",
        arabic: "سيعمل مدير الموارد البشرية لدينا كوسيط محايد في هذا النزاع.",
        words: [
          ["Our", "مديرنا"],
          ["HR", "الموارد البشرية"],
          ["manager", "مدير"],
          ["will", "سوف"],
          ["act", "يعمل"],
          ["as", "كـ"],
          ["a", "ـ"],
          ["neutral", "محايد"],
          ["mediator", "وسيط"],
          ["in", "في"],
          ["this", "هذا"],
          ["dispute", "النزاع"]
        ]
      },
      {
        english: "Finding common ground helps us reach a win-win compromise.",
        arabic: "إيجاد أرضية مشتركة يساعدنا في التوصل لتسوية رابحة للطرفين.",
        words: [
          ["Finding", "إيجاد"],
          ["common", "مشتركة"],
          ["ground", "أرضية"],
          ["helps", "يساعد"],
          ["us", "ـنا"],
          ["reach", "الوصول إلى"],
          ["a", "ـ"],
          ["win-win", "رابحة للطرفين"],
          ["compromise", "تسوية وحل وسط"]
        ]
      },
      {
        english: "Maintaining mutual respect is key to effective team collaboration.",
        arabic: "الحفاظ على الاحترام المتبادل هو المفتاح لتعاون الفريق الفعال.",
        words: [
          ["Maintaining", "الحفاظ على"],
          ["mutual", "المتبادل"],
          ["respect", "الاحترام"],
          ["is", "يكون"],
          ["key", "مفتاح"],
          ["to", "لـ"],
          ["effective", "الفعال"],
          ["team", "الفريق"],
          ["collaboration", "تعاون"]
        ]
      }
    ])
  },

  // Lesson 8: Project Management & Task Delegation
  {
    id: "workplace_8",
    lessonNumber: 8,
    titleEn: "Project Management & Delegation",
    titleAr: "إدارة المشاريع وتوزيع المهام",
    coverEmoji: "📋",
    descriptionEn: "Delegate tasks effectively, track project milestones, empower team members, and ensure accountability.",
    descriptionAr: "تفويض المهام بكفاءة، متابعة مراحل المشروع، تمكين أعضاء الفريق وضمان المسؤولية.",
    keywords: [
      { eng: "Delegation", arb: "تفويض المهام" },
      { eng: "Milestone", arb: "مرحلة انجاز رئيسية" },
      { eng: "Accountability", arb: "المسؤولية والمساءلة" },
      { eng: "Empowerment", arb: "التمكين" },
      { eng: "Timeline", arb: "الجدول الزمني للمشروع" },
      { eng: "Deliverable", arb: "المخرج النهائي" },
      { eng: "Scope", arb: "نطاق العمل" },
      { eng: "Gantt Chart", arb: "مخطط الإنجاز" },
      { eng: "Check-in", arb: "متابعة دورية" },
      { eng: "Ownership", arb: "ملكية وتولي المهمة" }
    ],
    text: "Effective project managers know how to delegate tasks based on each team member's strengths. Clear delegation involves specifying the deliverable scope, target timeline, and individual ownership. Schedule regular status check-ins to monitor progress along project milestones without micromanaging. This empowers your team while ensuring full project accountability.",
    sentences: makeSentences([
      {
        english: "I am delegating the market research module to Sarah.",
        arabic: "أنا أفوض وحدة أبحاث السوق لسارة.",
        words: [
          ["I", "أنا"],
          ["am", "أكون"],
          ["delegating", "أفوض"],
          ["the", "الـ"],
          ["market", "السوق"],
          ["research", "أبحاث"],
          ["module", "وحدة"],
          ["to", "لـ"],
          ["Sarah", "سارة"]
        ]
      },
      {
        english: "We must clearly define the project scope and key milestones.",
        arabic: "يجب أن نحدد بوضوح نطاق المشروع والمراحل الرئيسية.",
        words: [
          ["We", "نحن"],
          ["must", "يجب أن"],
          ["clearly", "بوضوح"],
          ["define", "نحدد"],
          ["the", "الـ"],
          ["project", "المشروع"],
          ["scope", "نطاق"],
          ["and", "و"],
          ["key", "الرئيسية"],
          ["milestones", "المراحل"]
        ]
      },
      {
        english: "Who takes primary ownership for this deliverable task?",
        arabic: "من يتولى الملكية والمسؤولية الأساسية لهذه المهمة؟",
        words: [
          ["Who", "من"],
          ["takes", "يتولى"],
          ["primary", "الأساسية"],
          ["ownership", "الملكية والمسؤولية"],
          ["for", "عن"],
          ["this", "هذه"],
          ["deliverable", "المخرج"],
          ["task", "المهمة"]
        ]
      },
      {
        english: "Let us schedule a weekly check-in call to monitor progress.",
        arabic: "دعنا نحدد مكالمة متابعة أسبوعية لمراقبة التقدم.",
        words: [
          ["Let", "دعنا"],
          ["us", "نحن"],
          ["schedule", "نحدد"],
          ["a", "ـ"],
          ["weekly", "أسبوعية"],
          ["check-in", "متابعة"],
          ["call", "مكالمة"],
          ["to", "لـ"],
          ["monitor", "مراقبة"],
          ["progress", "التقدم"]
        ]
      },
      {
        english: "Empowering team members leads to higher project quality.",
        arabic: "تمكين أعضاء الفريق يؤدي إلى جودة أعلى في المشروعات.",
        words: [
          ["Empowering", "تمكين"],
          ["team", "الفريق"],
          ["members", "أعضاء"],
          ["leads", "يؤدي"],
          ["to", "إلى"],
          ["higher", "أعلى"],
          ["project", "المشروع"],
          ["quality", "جودة"]
        ]
      }
    ])
  },

  // Lesson 9: Salary Negotiation & Career Advancement
  {
    id: "workplace_9",
    lessonNumber: 9,
    titleEn: "Salary Negotiation & Career Promotion",
    titleAr: "التفاوض على الراتب والترقية الوظيفية",
    coverEmoji: "💼",
    descriptionEn: "Articulate professional accomplishments, request salary reviews, negotiate compensation packages, and advance your career.",
    descriptionAr: "عرض الإنجازات المهنية بقوة، طلب مراجعة الراتب، تفاوض الباقة المالية والترقي في المسار الوظيفي.",
    keywords: [
      { eng: "Compensation", arb: "التعويض والمستحقات المالية" },
      { eng: "Negotiation", arb: "المفاوضات" },
      { eng: "Promotion", arb: "الترقية الوظيفية" },
      { eng: "Accomplishment", arb: "الإنجاز العظيم" },
      { eng: "Benchmark", arb: "مؤشر أسعار السوق" },
      { eng: "Salary Review", arb: "مراجعة الراتب" },
      { eng: "Benefits", arb: "المزايا الوظيفية" },
      { eng: "Advancement", arb: "التقدم والارتقاء" },
      { eng: "Merit", arb: "الاستحقاق والجدارة" },
      { eng: "Value Add", arb: "القيمة المضافة" }
    ],
    text: "Preparing for a salary negotiation or promotion discussion requires gathering evidence of your professional value add. Benchmark market compensation rates for your job title and geographic region. Schedule a meeting with your department lead to present your track record of accomplishments. Highlight how your expanded responsibilities merit an updated compensation package and career advancement.",
    sentences: makeSentences([
      {
        english: "I would like to schedule a meeting to discuss a salary review.",
        arabic: "أود تحديد موعد اجتماع لمناقشة مراجعة الراتب.",
        words: [
          ["I", "أنا"],
          ["would", "أود"],
          ["like", "أن"],
          ["to", "أن"],
          ["schedule", "أحدد"],
          ["a", "ـ"],
          ["meeting", "اجتماعاً"],
          ["to", "لـ"],
          ["discuss", "مناقشة"],
          ["a", "ـ"],
          ["salary", "الراتب"],
          ["review", "مراجعة"]
        ]
      },
      {
        english: "Over the past year, I led three key revenue-generating initiatives.",
        arabic: "خلال العام الماضي، قدت ثلاث مبادارات رئيسية جالبة للإيرادات.",
        words: [
          ["Over", "خلال"],
          ["the", "الـ"],
          ["past", "الماضي"],
          ["year", "العام"],
          ["I", "أنا"],
          ["led", "قدت"],
          ["three", "ثلاث"],
          ["key", "رئيسية"],
          ["revenue-generating", "جالبة للإيرادات"],
          ["initiatives", "مبادرات"]
        ]
      },
      {
        english: "Based on industry benchmarks, my role merits an adjusted compensation.",
        arabic: "بناءً على مقاييس السوق، تستحق مدركاري تعويضاً مالياً معدلاً.",
        words: [
          ["Based", "بناءً"],
          ["on", "على"],
          ["industry", "الصناعة والسوق"],
          ["benchmarks", "مقاييس"],
          ["my", "دوري"],
          ["role", "دور"],
          ["merits", "يستحق"],
          ["an", "ـ"],
          ["adjusted", "معدلاً"],
          ["compensation", "تعويضاً"]
        ]
      },
      {
        english: "Are there clear criteria for career promotion to Senior Director?",
        arabic: "هل هناك معايير واضحة للترقية الوظيفية إلى مدير أول؟",
        words: [
          ["Are", "هل"],
          ["there", "هناك"],
          ["clear", "واضحة"],
          ["criteria", "معايير"],
          ["for", "لـ"],
          ["career", "المهنية"],
          ["promotion", "الترقية"],
          ["to", "إلى"],
          ["Senior", "أول"],
          ["Director", "مدير"]
        ]
      },
      {
        english: "Thank you for recognizing my achievements and granting this promotion.",
        arabic: "شكراً لك على التعرّف على إنجازاتي ومنحي هذه الترقية.",
        words: [
          ["Thank", "شكراً"],
          ["you", "لك"],
          ["for", "على"],
          ["recognizing", "التقدير والاعتراف"],
          ["my", "إنجازاتي"],
          ["achievements", "إنجازات"],
          ["and", "و"],
          ["granting", "منح"],
          ["this", "هذه"],
          ["promotion", "الترقية"]
        ]
      }
    ])
  },

  // Lesson 10: Offboarding & Exit Interview
  {
    id: "workplace_10",
    lessonNumber: 10,
    titleEn: "Offboarding & Exit Interview",
    titleAr: "إنهاء الخدمة ومقابلة المغادرة المهنية",
    coverEmoji: "👋",
    descriptionEn: "Complete task handovers, participate in HR exit interviews, return company assets, and preserve network ties.",
    descriptionAr: "إكمال تسليم المهام، المشاركة في مقابلة الخروج مع HR، تسليم عهدة الشركة والحفاظ على الروابط.",
    keywords: [
      { eng: "Offboarding", arb: "إجراءات إنهاء الخدمة" },
      { eng: "Exit Interview", arb: "مقابلة المغادرة" },
      { eng: "Handoff", arb: "تسليم المسؤوليات والملفات" },
      { eng: "Resignation", arb: "الاستقالة" },
      { eng: "Assets", arb: "عهدة وممتلكات الشركة" },
      { eng: "Transition", arb: "المرحلة الانتقالية" },
      { eng: "Notice Period", arb: "فترة الإشعار المسبق" },
      { eng: "Network", arb: "شبكة العلاقات المهنية" },
      { eng: "Knowledge Transfer", arb: "نقل المعرفة والخبرة" },
      { eng: "Clearance", arb: "إخلاء الطرف" }
    ],
    text: "Concluding your tenure at a company professionally requires a smooth offboarding process. Submit comprehensive handoff documentation to ensure seamless knowledge transfer to your replacement. During your exit interview with HR, provide honest, constructive feedback about your employment experience. Return all company assets and laptop equipment to obtain final clearance while maintaining your professional network.",
    sentences: makeSentences([
      {
        english: "I have prepared a detailed handoff document for my upcoming transition.",
        arabic: "لقد أعددت وثيقة تسليم مفصلة لمرحلتي الانتقالية القادمة.",
        words: [
          ["I", "أنا"],
          ["have", "ـت"],
          ["prepared", "أعددت"],
          ["a", "ـ"],
          ["detailed", "مفصلة"],
          ["handoff", "تسليم"],
          ["document", "وثيقة"],
          ["for", "لـ"],
          ["my", "مرحلتي"],
          ["upcoming", "القادمة"],
          ["transition", "الانتقالية"]
        ]
      },
      {
        english: "Thank you for scheduling my HR exit interview session.",
        arabic: "شكراً لك على تحديد موعد جلسة مقابلة المغادرة مع الموارد البشرية.",
        words: [
          ["Thank", "شكراً"],
          ["you", "لك"],
          ["for", "على"],
          ["scheduling", "تحديد موعد"],
          ["my", "جلسة"],
          ["HR", "الموارد البشرية"],
          ["exit", "المغادرة"],
          ["interview", "مقابلة"],
          ["session", "جلسة"]
        ]
      },
      {
        english: "I will return all company laptop equipment and access badges today.",
        arabic: "سأعيد جميع أجهزة الكمبيوتر المحمول العهدة وبطاقات الدخول اليوم.",
        words: [
          ["I", "أنا"],
          ["will", "سوف"],
          ["return", "أعيد"],
          ["all", "جميع"],
          ["company", "الشركة"],
          ["laptop", "المحمول"],
          ["equipment", "معدات"],
          ["and", "و"],
          ["access", "الدخول"],
          ["badges", "بطاقات"],
          ["today", "اليوم"]
        ]
      },
      {
        english: "Ensuring smooth knowledge transfer prevents operational disruption.",
        arabic: "ضمان نقل المعرفة السلس يمنع حدوث أي ارتباك تشغيلي.",
        words: [
          ["Ensuring", "ضمان"],
          ["smooth", "السلس"],
          ["knowledge", "المعرفة"],
          ["transfer", "نقل"],
          ["prevents", "يمنع"],
          ["operational", "التشغيلي"],
          ["disruption", "الارتباك والتعطيل"]
        ]
      },
      {
        english: "It has been a true privilege working with this extraordinary team.",
        arabic: "لقد كان شرفاً حقيقياً العمل مع هذا الفريق الاستثنائي.",
        words: [
          ["It", "لقد"],
          ["has", "كان"],
          ["been", "يكون"],
          ["a", "ـ"],
          ["true", "حقيقياً"],
          ["privilege", "شرفاً"],
          ["working", "العمل"],
          ["with", "مع"],
          ["this", "هذا"],
          ["extraordinary", "الاستثنائي"],
          ["team", "الفريق"]
        ]
      }
    ])
  }
];
