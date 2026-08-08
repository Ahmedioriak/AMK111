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

export const COMPANY_LESSONS: TravelLesson[] = [
  // Lesson 1: Orientation & Welcome to HQ
  {
    id: "company_1",
    lessonNumber: 1,
    titleEn: "Company HQ Orientation & Welcome",
    titleAr: "الترحيب والجولة التعريفية في مقر الشركة",
    coverEmoji: "🏛️",
    descriptionEn: "Welcome new team members, tour company facilities, and introduce key departments at headquarters.",
    descriptionAr: "الترحيب بالأعضاء الجدد، أخذ جولة في أقسام الشركة ومرافق المقر الرئيسي والتعرف على فريق العمل.",
    keywords: [
      { eng: "Headquarters", arb: "المقر الرئيسي" },
      { eng: "Orientation", arb: "الجولة التعريفية" },
      { eng: "Department", arb: "القسم" },
      { eng: "Cubicle", arb: "مكتب العمل الفردي" },
      { eng: "Conference Room", arb: "قاعة الاجتماعات" },
      { eng: "Colleague", arb: "زميل العمل" },
      { eng: "Executive", arb: "المسؤول التنفيذي" },
      { eng: "Receptionist", arb: "موظف الاستقبال" },
      { eng: "Onboarding", arb: "إهيئة الموظف الجديد" },
      { eng: "Breakroom", arb: "غرفة الاستراحة" }
    ],
    text: "Welcome to our global company headquarters! I am pleased to show you around our main facility today. On the first floor, we have our welcoming reception and the main conference room where we host executive meetings. The second floor houses the software engineering and marketing departments. Every employee has an ergonomic cubicle with high-speed Internet access. You can relax and grab coffee in our breakroom on the third floor. We are thrilled to have you join our company team!",
    sentences: makeSentences([
      {
        english: "Welcome to our company headquarters in the main tower.",
        arabic: "مرحباً بك في المقر الرئيسي لشركتنا في البرج الرئيسي.",
        words: [
          ["Welcome", "مرحباً"],
          ["to", "في"],
          ["our", "شركتنا"],
          ["company", "الشركة"],
          ["headquarters", "المقر الرئيسي"],
          ["in", "في"],
          ["the", "الـ"],
          ["main", "الرئيسي"],
          ["tower", "البرج"]
        ]
      },
      {
        english: "Let me introduce you to your new colleagues and team leads.",
        arabic: "دعني أعرّفك بزيملائك الجدد وقادة الفرق.",
        words: [
          ["Let", "دعـ"],
          ["me", "ـني"],
          ["introduce", "أعرفك"],
          ["you", "بـك"],
          ["to", "إلى"],
          ["your", "ـك"],
          ["new", "الجدد"],
          ["colleagues", "زملاء"],
          ["and", "و"],
          ["team", "فريق"],
          ["leads", "قادة"]
        ]
      },
      {
        english: "Our onboarding program will guide you through company policies.",
        arabic: "برنامج التهيئة والتدريب سيوجهك عبر سياسات الشركة.",
        words: [
          ["Our", "برنامجنا"],
          ["onboarding", "التهيئة"],
          ["program", "البرنامج"],
          ["will", "سوف"],
          ["guide", "يرشد"],
          ["you", "ـك"],
          ["through", "خلال"],
          ["company", "الشركة"],
          ["policies", "سياسات"]
        ]
      },
      {
        english: "The executive conference room is located on the top floor.",
        arabic: "قاعة الاجتماعات التنفيذية تقع في الطابق العلوي.",
        words: [
          ["The", "الـ"],
          ["executive", "التنفيذي"],
          ["conference", "المؤتمرات"],
          ["room", "غرفة"],
          ["is", "تكون"],
          ["located", "تقع"],
          ["on", "في"],
          ["the", "الـ"],
          ["top", "العلوي"],
          ["floor", "الطابق"]
        ]
      },
      {
        english: "You can enjoy free espresso and tea in the breakroom.",
        arabic: "يمكنك الاستمتاع بإسبريسو وشاي مجاني في غرفة الاستراحة.",
        words: [
          ["You", "أنت"],
          ["can", "تستطيع"],
          ["enjoy", "الاستمتاع"],
          ["free", "مجاني"],
          ["espresso", "إسبريسو"],
          ["and", "و"],
          ["tea", "شاي"],
          ["in", "في"],
          ["the", "الـ"],
          ["breakroom", "غرفة الاستراحة"]
        ]
      }
    ])
  },

  // Lesson 2: Daily Team Standup Meeting
  {
    id: "company_2",
    lessonNumber: 2,
    titleEn: "Daily Standup & Team Sync",
    titleAr: "اجتماع الفريق اليومي ومتابعة المهام",
    coverEmoji: "👥",
    descriptionEn: "Conduct quick daily syncs with colleagues, share task updates, discuss blockers, and align deadlines.",
    descriptionAr: "إدارة الاجتماعات اليومية السريعة مع أعضاء الفريق، مشاركة تحديثات المهام ومناقشة العقبات والتعليمات.",
    keywords: [
      { eng: "Standup", arb: "الاجتماع اليومي السريع" },
      { eng: "Agenda", arb: "جدول الأعمال" },
      { eng: "Progress", arb: "التقدم والنجاز" },
      { eng: "Deadline", arb: "الموعد النهائي" },
      { eng: "Milestone", arb: "المرحلة الرئيسية" },
      { eng: "Action Item", arb: "مهمة تنفيذية" },
      { eng: "Blocker", arb: "عقبة أو عائق" },
      { eng: "Collaboration", arb: "التعاون الجماعي" },
      { eng: "Task", arb: "مهمة" },
      { eng: "Deliverable", arb: "مخرج نهائي" }
    ],
    text: "Good morning team! Let us start our morning standup meeting. Yesterday, our design team finalized the user interface mockups. Today, the software team is integrating the new features into the production server. Sarah mentioned a minor blocker regarding server database access, which our IT admin will resolve by noon. Please ensure all key deliverables are completed before Friday's deadline. Let us keep up the great collaboration!",
    sentences: makeSentences([
      {
        english: "Good morning everyone, let us begin our daily standup.",
        arabic: "صباح الخير جميعاً، لنبدأ اجتماعنا اليومي السريع.",
        words: [
          ["Good", "صباح"],
          ["morning", "الخير"],
          ["everyone", "جميعاً"],
          ["let", "دعنا"],
          ["us", "نحن"],
          ["begin", "نبدأ"],
          ["our", "ـنا"],
          ["daily", "اليومي"],
          ["standup", "الاجتماع"]
        ]
      },
      {
        english: "What progress did you make on your tasks yesterday?",
        arabic: "ما التقدم الذي حققته في مهامك يوم أمس؟",
        words: [
          ["What", "ما"],
          ["progress", "التقدم"],
          ["did", "هل"],
          ["you", "أنت"],
          ["make", "حققت"],
          ["on", "في"],
          ["your", "مهامك"],
          ["tasks", "المهام"],
          ["yesterday", "أمس"]
        ]
      },
      {
        english: "Does anyone have any technical blockers or impediments?",
        arabic: "هل لدى أي شخص أي عقبات أو عوائق تقنية؟",
        words: [
          ["Does", "هل"],
          ["anyone", "أحد"],
          ["have", "لديه"],
          ["any", "أي"],
          ["technical", "تقنية"],
          ["blockers", "عقبات"],
          ["or", "أو"],
          ["impediments", "عوائق"]
        ]
      },
      {
        english: "We need to hit our project milestone before the deadline.",
        arabic: "نحتاج للوصول إلى مرحلة المشروع الرئيسية قبل الموعد النهائي.",
        words: [
          ["We", "نحن"],
          ["need", "نحتاج"],
          ["to", "أن"],
          ["hit", "نحقق"],
          ["our", "مشروعنا"],
          ["project", "المشروع"],
          ["milestone", "المرحلة الرئيسية"],
          ["before", "قبل"],
          ["the", "الـ"],
          ["deadline", "الموعد النهائي"]
        ]
      },
      {
        english: "Thank you all for maintaining fantastic teamwork and collaboration.",
        arabic: "شكراً لكم جميعاً على الحفاظ على العمل الجماعي والتعاون الممتاز.",
        words: [
          ["Thank", "شكراً"],
          ["you", "لكم"],
          ["all", "جميعاً"],
          ["for", "على"],
          ["maintaining", "الحفاظ"],
          ["fantastic", "الممتاز"],
          ["teamwork", "العمل الجماعي"],
          ["and", "و"],
          ["collaboration", "التعاون"]
        ]
      }
    ])
  },

  // Lesson 3: Receiving VIP Clients & Customers at HQ
  {
    id: "company_3",
    lessonNumber: 3,
    titleEn: "Receiving Clients & VIP Visitors",
    titleAr: "استقبال العملاء والزوار الكبار في الشركة",
    coverEmoji: "🤝",
    descriptionEn: "Greet corporate clients warmly, extend professional hospitality, and guide them to the executive boardroom.",
    descriptionAr: "الترحيب بعملاء الشركة والمؤسسات بمهنية عالية، تقديم الضيافة وتوجيههم إلى قاعة الإدارة العليا.",
    keywords: [
      { eng: "Client", arb: "عميل" },
      { eng: "Visitor", arb: "زائر" },
      { eng: "Hospitality", arb: "الضيافة والاستقبال" },
      { eng: "Boardroom", arb: "قاعة مجلس الإدارة" },
      { eng: "Escort", arb: "مرافقة وتوجيه" },
      { eng: "Refreshments", arb: "المشروبات والمأكولات الخفيفة" },
      { eng: "Appointment", arb: "موعد مسبق" },
      { eng: "Visitor Badge", arb: "بطاقة دخول الزائر" },
      { eng: "Courtesy", arb: "اللباقة والأسلوب الرفيع" },
      { eng: "VIP", arb: "شخصية هامة / عميل مميز" }
    ],
    text: "Welcome to our company headquarters, Mr. Henderson! We have been looking forward to your visit today. Please print your visitor badge at the reception kiosk while I notify our Chief Executive Officer. Would you care for some fresh coffee or sparkling water while you wait? Our main boardroom is prepared for our afternoon strategic presentation. I will escort you upstairs now.",
    sentences: makeSentences([
      {
        english: "Welcome to our offices, Mr. Davis! It is a pleasure to meet you.",
        arabic: "مرحباً بك في مكاتبنا سيد ديفيس! يسعدنا جداً لقاؤك.",
        words: [
          ["Welcome", "مرحباً"],
          ["to", "في"],
          ["our", "مكاتبنا"],
          ["offices", "المكاتب"],
          ["Mr.", "سيد"],
          ["Davis", "ديفيس"],
          ["It", "إنه"],
          ["is", "يكون"],
          ["a", "ـ"],
          ["pleasure", "سرور"],
          ["to", "أن"],
          ["meet", "نلتقي"],
          ["you", "بـك"]
        ]
      },
      {
        english: "Please accept this guest badge for entry into our security gates.",
        arabic: "تفضل بتسلم بطاقة الزائر هذه للدخول عبر بوابات الأمان.",
        words: [
          ["Please", "لطفاً"],
          ["accept", "اقبل"],
          ["this", "هذه"],
          ["guest", "الضيف"],
          ["badge", "بطاقة"],
          ["for", "لـ"],
          ["entry", "الدخول"],
          ["into", "إلى"],
          ["our", "بواباتنا"],
          ["security", "الأمنية"],
          ["gates", "البوابات"]
        ]
      },
      {
        english: "Can I offer you coffee, tea, or water before our meeting?",
        arabic: "هل يمكنني تقديم القهوة أو الشاي أو الماء لك قبل اجتماعنا؟",
        words: [
          ["Can", "هل يمكن"],
          ["I", "أنا"],
          ["offer", "تقديم"],
          ["you", "لك"],
          ["coffee", "قهوة"],
          ["tea", "شاي"],
          ["or", "أو"],
          ["water", "ماء"],
          ["before", "قبل"],
          ["our", "اجتماعنا"],
          ["meeting", "الاجتماع"]
        ]
      },
      {
        english: "I will escort you directly to the executive boardroom now.",
        arabic: "سأرافقك مباشرة إلى قاعة مجلس الإدارة التنفيذي الآن.",
        words: [
          ["I", "أنا"],
          ["will", "سوف"],
          ["escort", "أرافق"],
          ["you", "ـك"],
          ["directly", "مباشرة"],
          ["to", "إلى"],
          ["the", "الـ"],
          ["executive", "التنفيذي"],
          ["boardroom", "قاعة المجلس"],
          ["now", "الآن"]
        ]
      },
      {
        english: "Our leadership team is eager to discuss our upcoming partnership.",
        arabic: "فريق القيادة لدينا متحمس جداً لمناقشة شراكتنا القادمة.",
        words: [
          ["Our", "فريقنا"],
          ["leadership", "القيادة"],
          ["team", "فريق"],
          ["is", "يكون"],
          ["eager", "متحمس"],
          ["to", "لـ"],
          ["discuss", "مناقشة"],
          ["our", "شراكتنا"],
          ["upcoming", "القادمة"],
          ["partnership", "الشراكة"]
        ]
      }
    ])
  },

  // Lesson 4: Presenting Product Demo to Key Clients
  {
    id: "company_4",
    lessonNumber: 4,
    titleEn: "Product Demo & Client Presentation",
    titleAr: "تقديم عرض المنتج والحلول للعملاء",
    coverEmoji: "📊",
    descriptionEn: "Present software or product demonstrations to enterprise clients, highlight core features, and answer questions.",
    descriptionAr: "تقديم العروض التوضيحية للمنتجات والحلول لعملاء الشركات، إبراز المزايا وإجابة استفسارات العميل.",
    keywords: [
      { eng: "Demonstration", arb: "عرض توضيحي" },
      { eng: "Feature", arb: "ميزة أو خاصية" },
      { eng: "Value Proposition", arb: "القيمة المضافة للعميل" },
      { eng: "Presentation", arb: "العرض التقديمي" },
      { eng: "Customization", arb: "التخصيص حسب طلب العميل" },
      { eng: "Pitch", arb: "طرح الفكرة والمنتج" },
      { eng: "Prototype", arb: "النموذج الأولي" },
      { eng: "Feedback", arb: "ملاحظات وآراء العميل" },
      { eng: "Benefit", arb: "فائدة وميزة" },
      { eng: "Overview", arb: "نظرة عامة شمولية" }
    ],
    text: "Thank you for joining our product demo session today. Our new enterprise platform is designed to automate workflow efficiency for your company. As you can see on screen, our intuitive dashboard provides real-time analytics and seamless integration with existing tools. We also offer full customization to tailor the platform to your specific business requirements. Let me pause here and answer any questions you may have.",
    sentences: makeSentences([
      {
        english: "Today I am excited to demonstrate our new software solution.",
        arabic: "اليوم أنا متحمس لتقديم عرض توضيحي لحلنا البرمجي الجديد.",
        words: [
          ["Today", "اليوم"],
          ["I", "أنا"],
          ["am", "أكون"],
          ["excited", "متحمس"],
          ["to", "لـ"],
          ["demonstrate", "تقديم عرض"],
          ["our", "ـنا"],
          ["new", "الجديد"],
          ["software", "البرمجي"],
          ["solution", "الحل"]
        ]
      },
      {
        english: "This key feature will save your team over ten hours per week.",
        arabic: "هذه الميزة الرئيسية ستوفر على فريقك أكثر من عشر ساعات أسبوعياً.",
        words: [
          ["This", "هذه"],
          ["key", "الرئيسية"],
          ["feature", "الميزة"],
          ["will", "سوف"],
          ["save", "توفر"],
          ["your", "فريقك"],
          ["team", "فريق"],
          ["over", "أكثر من"],
          ["ten", "عشر"],
          ["hours", "ساعات"],
          ["per", "في"],
          ["week", "الأسبوع"]
        ]
      },
      {
        english: "We can customize the user interface to match your corporate brand.",
        arabic: "يمكننا تخصيص واجهة المستخدم لتطابق الهوية التجارية لشركتك.",
        words: [
          ["We", "نحن"],
          ["can", "نستطيع"],
          ["customize", "تخصيص"],
          ["the", "الـ"],
          ["user", "المستخدم"],
          ["interface", "واجهة"],
          ["to", "لـ"],
          ["match", "تطابق"],
          ["your", "ـك"],
          ["corporate", "الشركة"],
          ["brand", "العلامة التجارية"]
        ]
      },
      {
        english: "How does this solution fit into your current business workflow?",
        arabic: "كيف يتناسب هذا الحل مع سير العمل الحالي في شركتك؟",
        words: [
          ["How", "كيف"],
          ["does", "هل"],
          ["this", "هذا"],
          ["solution", "الحل"],
          ["fit", "يتناسب"],
          ["into", "في"],
          ["your", "ـكم"],
          ["current", "الحالي"],
          ["business", "الأعمال"],
          ["workflow", "سير العمل"]
        ]
      },
      {
        english: "We appreciate your valuable feedback during this demonstration.",
        arabic: "نقدر ملاحظاتك القيمة للغاية أثناء هذا العرض التوضيحي.",
        words: [
          ["We", "نحن"],
          ["appreciate", "نقدر"],
          ["your", "ـك"],
          ["valuable", "القيمة"],
          ["feedback", "الملاحظات"],
          ["during", "خلال"],
          ["this", "هذا"],
          ["demonstration", "العرض التوضيحي"]
        ]
      }
    ])
  },

  // Lesson 5: Handling Customer Complaints & Support at HQ
  {
    id: "company_5",
    lessonNumber: 5,
    titleEn: "Customer Service & Complaint Resolution",
    titleAr: "خدمة العملاء وحل الشكاوى والمشكلات",
    coverEmoji: "🎧",
    descriptionEn: "Listen empathetically to customer concerns, troubleshoot issues professionally, and offer satisfying solutions.",
    descriptionAr: "الاستماع باهتمام وشعور للعميل، حل المشكلات بطريقة احترافية وتقديم التعويض والحل المرضي.",
    keywords: [
      { eng: "Complaint", arb: "شكوى العميل" },
      { eng: "Satisfaction", arb: "رضا العميل" },
      { eng: "Empathy", arb: "التعاطف والتفهم" },
      { eng: "Resolution", arb: "حل المشكلة" },
      { eng: "Escalation", arb: "تصعيد الموضوع للإدارة" },
      { eng: "Investigation", arb: "التحقيق وفحص المشكلة" },
      { eng: "Refund", arb: "استرداد المبلغ" },
      { eng: "Support", arb: "الدعم والمساعدة" },
      { eng: "Apology", arb: "الاعتذار اللبق" },
      { eng: "Assurance", arb: "طمأنة وتأكيد للعميل" }
    ],
    text: "Thank you for contacting our corporate customer support team. I sincerely apologize for the delay in processing your recent order. I completely understand your frustration and I am here to personally fix this issue. I have escalated your file to our logistics manager for an immediate investigation. Furthermore, we are waiving your shipping fee and issuing a full refund credit as an assurance of our high standards.",
    sentences: makeSentences([
      {
        english: "I understand your frustration, and I apologize for the inconvenience.",
        arabic: "أفهم تماماً إحباطك، وأعتذر عن أي إزعاج تسببنا به.",
        words: [
          ["I", "أنا"],
          ["understand", "أفهم"],
          ["your", "إحباطك"],
          ["frustration", "الإحباط"],
          ["and", "و"],
          ["I", "أنا"],
          ["apologize", "أعتذر"],
          ["for", "عن"],
          ["the", "الـ"],
          ["inconvenience", "الإزعاج"]
        ]
      },
      {
        english: "Let me investigate this account error with our billing department.",
        arabic: "دعني أفحص خطأ الحساب هذا مع قسم الفواتير لدينا.",
        words: [
          ["Let", "دعـ"],
          ["me", "ـني"],
          ["investigate", "أتحقق من"],
          ["this", "هذا"],
          ["account", "الحساب"],
          ["error", "خطأ"],
          ["with", "مع"],
          ["our", "قسمنا"],
          ["billing", "الفواتير"],
          ["department", "قسم"]
        ]
      },
      {
        english: "Your satisfaction is our top priority at this company.",
        arabic: "رضاك هو أولويتنا القصوى المطلقة في هذه الشركة.",
        words: [
          ["Your", "رضاك"],
          ["satisfaction", "الرضا"],
          ["is", "يكون"],
          ["our", "أولويتنا"],
          ["top", "القصوى"],
          ["priority", "الأولوية"],
          ["at", "في"],
          ["this", "هذه"],
          ["company", "الشركة"]
        ]
      },
      {
        english: "We will issue a full refund and credit to your account right away.",
        arabic: "سنقوم بإصدار استرداد كامل ورصيد لحسابك فوراً.",
        words: [
          ["We", "نحن"],
          ["will", "سوف"],
          ["issue", "نصدر"],
          ["a", "ـ"],
          ["full", "كامل"],
          ["refund", "استرداد"],
          ["and", "و"],
          ["credit", "رصيد"],
          ["to", "في"],
          ["your", "حسابك"],
          ["account", "الحساب"],
          ["right", "فوراً"],
          ["away", "الآن"]
        ]
      },
      {
        english: "I will follow up with you personally until this issue is solved.",
        arabic: "سأتابع معك شخصياً حتى يتم حل هذه المشكلة بالكامل.",
        words: [
          ["I", "أنا"],
          ["will", "سوف"],
          ["follow", "أتابع"],
          ["up", "معك"],
          ["with", "مع"],
          ["you", "أنت"],
          ["personally", "شخصياً"],
          ["until", "حتى"],
          ["this", "هذه"],
          ["issue", "المشكلة"],
          ["is", "تكون"],
          ["solved", "محلولة"]
        ]
      }
    ])
  },

  // Lesson 6: Team Brainstorming & Innovation Session
  {
    id: "company_6",
    lessonNumber: 6,
    titleEn: "Team Brainstorming & Strategy",
    titleAr: "جلسة العصف الذهني والتخطيط مع الفريق",
    coverEmoji: "💡",
    descriptionEn: "Collaborate with team members on creative campaign ideas, whiteboard innovative solutions, and build consensus.",
    descriptionAr: "التعاون مع أعضاء الفريق لطرح أفكار إبداعية، كتابة الحلول على السبورة والتوافق على الخطة.",
    keywords: [
      { eng: "Brainstorming", arb: "العصف الذهني" },
      { eng: "Innovation", arb: "الابتكار والتجديد" },
      { eng: "Strategy", arb: "الاستراتيجية" },
      { eng: "Whiteboard", arb: "السبورة التفاعلية" },
      { eng: "Insight", arb: "رؤية فكرية وعميقة" },
      { eng: "Perspective", arb: "وجهة نظر ومفهوم" },
      { eng: "Campaign", arb: "حملة تسويقية أو مشروع" },
      { eng: "Concept", arb: "مفهوم وفكرة" },
      { eng: "Consensus", arb: "التوافق والإجماع" },
      { eng: "Initiative", arb: "مبادرة جديدة" }
    ],
    text: "Welcome colleagues to our quarterly innovation workshop! Today's goal is to whiteboard fresh concepts for our upcoming marketing campaign. Every team member's perspective is valuable, so please share your boldest ideas freely. Mark suggested utilizing interactive video content, which gives us great creative leverage. Let us build consensus around our top three initiatives by the end of this brainstorming session.",
    sentences: makeSentences([
      {
        english: "Every member of our team has a valuable perspective to share.",
        arabic: "كل عضو في فريقنا لديه وجهة نظر قيمة ليشاركها.",
        words: [
          ["Every", "كل"],
          ["member", "عضو"],
          ["of", "من"],
          ["our", "فريقنا"],
          ["team", "فريق"],
          ["has", "لديه"],
          ["a", "ـ"],
          ["valuable", "قيمة"],
          ["perspective", "وجهة نظر"],
          ["to", "أن"],
          ["share", "يشارك"]
        ]
      },
      {
        english: "Let us whiteboard our creative ideas for the new campaign.",
        arabic: "دعونا نكتب أفكارنا الإبداعية على السبورة للحملة الجديدة.",
        words: [
          ["Let", "دعونا"],
          ["us", "نحن"],
          ["whiteboard", "نكتب على السبورة"],
          ["our", "أفكارنا"],
          ["creative", "الإبداعية"],
          ["ideas", "الأفكار"],
          ["for", "لـ"],
          ["the", "الـ"],
          ["new", "الجديدة"],
          ["campaign", "الحملة"]
        ]
      },
      {
        english: "That is an innovative concept that could boost customer engagement.",
        arabic: "هذا مفهوم مبتكر يمكن أن يعزز تفاعل واهتمام العملاء.",
        words: [
          ["That", "تلك"],
          ["is", "تكون"],
          ["an", "ـ"],
          ["innovative", "مبتكرة"],
          ["concept", "فكرة"],
          ["that", "التي"],
          ["could", "يمكن أن"],
          ["boost", "تعزز"],
          ["customer", "العملاء"],
          ["engagement", "تفاعل"]
        ]
      },
      {
        english: "How can we refine this strategic initiative for next quarter?",
        arabic: "كيف يمكننا تحسين هذه المبادرة الاستراتيجية للربع القادم؟",
        words: [
          ["How", "كيف"],
          ["can", "يمكن"],
          ["we", "نحن"],
          ["refine", "تحسين"],
          ["this", "هذه"],
          ["strategic", "الاستراتيجية"],
          ["initiative", "المبادرة"],
          ["for", "لـ"],
          ["next", "القادم"],
          ["quarter", "الربع"]
        ]
      },
      {
        english: "We have reached a strong consensus on our primary marketing plan.",
        arabic: "لقد وصلنا إلى توافق قوي وإجماع حول خطتنا التسويقية الأساسية.",
        words: [
          ["We", "نحن"],
          ["have", "ـنا"],
          ["reached", "وصلنا"],
          ["a", "ـ"],
          ["strong", "قوي"],
          ["consensus", "إجماع"],
          ["on", "حول"],
          ["our", "خطتنا"],
          ["primary", "الأساسية"],
          ["marketing", "التسويقية"],
          ["plan", "الخطة"]
        ]
      }
    ])
  },

  // Lesson 7: Budget & Financial Review with Management
  {
    id: "company_7",
    lessonNumber: 7,
    titleEn: "Budget & Financial Review",
    titleAr: "مراجعة الميزانية والمصروفات مع الإدارة",
    coverEmoji: "📈",
    descriptionEn: "Review quarterly budgets, analyze revenue forecasts, justify expenditures, and discuss company ROI.",
    descriptionAr: "مراجعة ميزانية الأرباع السنوية، تحليل توقعات الإيرادات وتبرير المصروفات والعائد الاستثماري.",
    keywords: [
      { eng: "Budget", arb: "الميزانية" },
      { eng: "Expenditure", arb: "المصروفات والإينفاق" },
      { eng: "Revenue", arb: "الإيرادات والعوائد" },
      { eng: "Profitability", arb: "الربحية" },
      { eng: "Allocation", arb: "تخصيص الموارد المادية" },
      { eng: "Forecast", arb: "توقعات مالية" },
      { eng: "Quarter", arb: "ربع سنوي (Q1-Q4)" },
      { eng: "Cost-effective", arb: "مجدٍ اقتصادياً وموفر" },
      { eng: "ROI", arb: "العائد على الاستثمار" },
      { eng: "Audit", arb: "التدقيق المالي" }
    ],
    text: "Good afternoon executives. Today we are reviewing our department's budget allocation for the upcoming quarter. Our annual revenue increased by fifteen percent thanks to strong enterprise client growth. However, we must remain prudent with our operational expenditures. Investing in automated software tools is highly cost-effective and will generate a strong ROI within six months. Let us examine the detailed financial statement together.",
    sentences: makeSentences([
      {
        english: "Our total revenue grew significantly during the third quarter.",
        arabic: "إجمالي إيراداتنا نما بشكل ملحوظ خلال الربع الثالث.",
        words: [
          ["Our", "إجمالي"],
          ["total", "الإجمالي"],
          ["revenue", "الإيرادات"],
          ["grew", "نما"],
          ["significantly", "بشكل ملحوظ"],
          ["during", "خلال"],
          ["the", "الـ"],
          ["third", "الثالث"],
          ["quarter", "الربع"]
        ]
      },
      {
        english: "We need to justify this capital expenditure to the board.",
        arabic: "نحتاج لتبرير هذا الإنفاق الرأسمالي لمجلس الإدارة.",
        words: [
          ["We", "نحن"],
          ["need", "نحتاج"],
          ["to", "أن"],
          ["justify", "نبرر"],
          ["this", "هذا"],
          ["capital", "الرأسمالي"],
          ["expenditure", "الإنفاق"],
          ["to", "لـ"],
          ["the", "الـ"],
          ["board", "مجلس الإدارة"]
        ]
      },
      {
        english: "What is the expected Return on Investment for this project?",
        arabic: "ما هو العائد على الاستثمار المتوقع لهذا المشروع؟",
        words: [
          ["What", "ما"],
          ["is", "يكون"],
          ["the", "الـ"],
          ["expected", "المتوقع"],
          ["Return", "العائد"],
          ["on", "على"],
          ["Investment", "الاستثمار"],
          ["for", "لـ"],
          ["this", "هذا"],
          ["project", "المشروع"]
        ]
      },
      {
        english: "Our quarterly financial audit confirms full compliance and health.",
        arabic: "التدقيق المالي الربعي يؤكد الالتزام التام والسلامة المالية.",
        words: [
          ["Our", "تدقيقنا"],
          ["quarterly", "الربعي"],
          ["financial", "المالي"],
          ["audit", "التدقيق"],
          ["confirms", "يؤكد"],
          ["full", "التام"],
          ["compliance", "الالتزام"],
          ["and", "و"],
          ["health", "الصحة المالية"]
        ]
      },
      {
        english: "Reallocating resources will optimize our department's profitability.",
        arabic: "إعادة تخصيص الموارد سيحسن ويحسن ربحية قسمنا.",
        words: [
          ["Reallocating", "إعادة تخصيص"],
          ["resources", "الموارد"],
          ["will", "سوف"],
          ["optimize", "يحسن"],
          ["our", "ربحية"],
          ["department's", "قسمنا"],
          ["profitability", "الربحية"]
        ]
      }
    ])
  },

  // Lesson 8: Cross-Departmental Collaboration at HQ
  {
    id: "company_8",
    lessonNumber: 8,
    titleEn: "Cross-Department Collaboration",
    titleAr: "التعاون والتنسيق بين الأقسام المختلفة",
    coverEmoji: "🔄",
    descriptionEn: "Coordinate projects between IT, Marketing, Sales, and HR teams to achieve shared organizational targets.",
    descriptionAr: "التنسيق بين أقسام تقنية المعلومات، التسويق، المبيعات والموارد البشرية لتحقيق الأهداف.",
    keywords: [
      { eng: "Cross-functional", arb: "مشترك بين عدة أقسام" },
      { eng: "Alignment", arb: "التوافق والانسجام" },
      { eng: "Synergy", arb: "التآزر وتكامل الجهود" },
      { eng: "Coordination", arb: "التنسيق الدائم" },
      { eng: "Resource", arb: "مورد بشري أو تقني" },
      { eng: "Interdepartmental", arb: "بين الأقسام" },
      { eng: "Workflow", arb: "سير العمل والإجراءات" },
      { eng: "Dependency", arb: "اعتمادية مهمة على أخرى" },
      { eng: "Handover", arb: "تسليم واستلام المهام" },
      { eng: "Success", arb: "النجاح المؤسسي" }
    ],
    text: "Effective cross-departmental collaboration is essential for our company's growth. Today, representatives from Engineering, Product, and Sales met to align our product launch workflow. Smooth handover between teams ensures that customer feedback directly informs our software updates. By breaking down departmental silos and creating synergy, we deliver far better results to our client base.",
    sentences: makeSentences([
      {
        english: "We are building a cross-functional team to tackle this initiative.",
        arabic: "نحن نشكل فريقاً متعدد الأقسام للتعامل مع هذه المبادرة.",
        words: [
          ["We", "نحن"],
          ["are", "نكون"],
          ["building", "نبني"],
          ["a", "ـ"],
          ["cross-functional", "متعدد الأقسام"],
          ["team", "فريق"],
          ["to", "لـ"],
          ["tackle", "التعامل مع"],
          ["this", "هذه"],
          ["initiative", "المبادرة"]
        ]
      },
      {
        english: "Close alignment between Sales and Marketing boosts customer acquisition.",
        arabic: "التوافق الوثيق بين المبيعات والتسويق يعزز جذب العملاء.",
        words: [
          ["Close", "الوثيق"],
          ["alignment", "التوافق"],
          ["between", "بين"],
          ["Sales", "المبيعات"],
          ["and", "و"],
          ["Marketing", "التسويق"],
          ["boosts", "يعزز"],
          ["customer", "العملاء"],
          ["acquisition", "جذب واستحواذ"]
        ]
      },
      {
        english: "Our IT team coordinated with HR to set up new workstations.",
        arabic: "نسق فريق تقنية المعلومات مع الموارد البشرية لتجهيز محطات العمل.",
        words: [
          ["Our", "فريقنا"],
          ["IT", "تقنية المعلومات"],
          ["team", "فريق"],
          ["coordinated", "نسق"],
          ["with", "مع"],
          ["HR", "الموارد البشرية"],
          ["to", "لـ"],
          ["set", "تجهيز"],
          ["up", "ـ"],
          ["new", "جديدة"],
          ["workstations", "محطات عمل"]
        ]
      },
      {
        english: "Smooth task handover minimizes delays and eliminates confusion.",
        arabic: "التسليم السلس للمهام يقلل التأخير ويقضي على التشتت.",
        words: [
          ["Smooth", "السلس"],
          ["task", "المهام"],
          ["handover", "تسليم"],
          ["minimizes", "يقلل"],
          ["delays", "التأخيرات"],
          ["and", "و"],
          ["eliminates", "يقضي على"],
          ["confusion", "التشتت والتضارب"]
        ]
      },
      {
        english: "Working together creates powerful synergies across the organization.",
        arabic: "العمل معاً يخلق تآزراً وتكاملاً قوياً عبر المؤسسة بأكملها.",
        words: [
          ["Working", "العمل"],
          ["together", "معاً"],
          ["creates", "يخلق"],
          ["powerful", "قوياً"],
          ["synergies", "تآزراً وتكاملاً"],
          ["across", "عبر"],
          ["the", "الـ"],
          ["organization", "المؤسسة"]
        ]
      }
    ])
  },

  // Lesson 9: Negotiating Contracts & Terms with Enterprise Clients
  {
    id: "company_9",
    lessonNumber: 9,
    titleEn: "Client Contract & Negotiation",
    titleAr: "تفاوض العقود والشروط مع كبار العملاء",
    coverEmoji: "📝",
    descriptionEn: "Negotiate enterprise agreement terms, review Service Level Agreements (SLAs), and finalize contracts with clients.",
    descriptionAr: "تفاوض بنود اتفاقيات الشركات، مراجعة مستوى الخدمة وتوقيع العقود النهائية مع العملاء.",
    keywords: [
      { eng: "Contract", arb: "العقد التجاري" },
      { eng: "Negotiation", arb: "المفاوضات" },
      { eng: "Clause", arb: "بند في العقد" },
      { eng: "Agreement", arb: "الاتفاقية" },
      { eng: "SLA", arb: "اتفاقية مستوى الخدمة" },
      { eng: "Payment Terms", arb: "شروط الدفع" },
      { eng: "Partnership", arb: "الشراكة الاستراتيجية" },
      { eng: "Enterprise", arb: "شركات ومؤسسات كبرى" },
      { eng: "Mutual", arb: "متبادل ومحقق للطرفين" },
      { eng: "Renewal", arb: "تجديد العقد" }
    ],
    text: "We are delighted to reach the final contract negotiation stage with your executive board. Our legal counsel has reviewed the service level agreement clause to guarantee ninety-nine percent uptime support. Furthermore, we agreed upon net-thirty payment terms for all customized enterprise software modules. This mutual partnership will provide long-term technological value for both our organizations.",
    sentences: makeSentences([
      {
        english: "Let us review the contract terms and conditions line by line.",
        arabic: "دعونا نراجع شروط وبنود العقد سطر بسطر.",
        words: [
          ["Let", "دعونا"],
          ["us", "نحن"],
          ["review", "نراجع"],
          ["the", "الـ"],
          ["contract", "العقد"],
          ["terms", "شروط"],
          ["and", "و"],
          ["conditions", "بنود"],
          ["line", "سطر"],
          ["by", "بـ"],
          ["line", "سطر"]
        ]
      },
      {
        english: "We offer a guaranteed SLA for 24/7 dedicated customer support.",
        arabic: "نقدم اتفاقية مستوى خدمة مضمونة لدعم عملاء مخصص على مدار الساعة.",
        words: [
          ["We", "نحن"],
          ["offer", "نقدم"],
          ["a", "ـ"],
          ["guaranteed", "مضمونة"],
          ["SLA", "اتفاقية مستوى الخدمة"],
          ["for", "لـ"],
          ["24/7", "24/7"],
          ["dedicated", "مخصص"],
          ["customer", "العملاء"],
          ["support", "دعم"]
        ]
      },
      {
        english: "Both parties agreed upon flexible net-thirty payment terms.",
        arabic: "اتفق الطرفان على شروط دفع مرنة خلال ثلاثين يوماً.",
        words: [
          ["Both", "كلا"],
          ["parties", "الطرفين"],
          ["agreed", "اتفقا"],
          ["upon", "على"],
          ["flexible", "مرنة"],
          ["net-thirty", "خلال 30 يوماً"],
          ["payment", "الدفع"],
          ["terms", "شروط"]
        ]
      },
      {
        english: "This agreement represents a win-win mutual strategic partnership.",
        arabic: "تمثل هذه الاتفاقية شراكة استراتيجية متبادلة مربحة للطرفين.",
        words: [
          ["This", "هذه"],
          ["agreement", "الاتفاقية"],
          ["represents", "تمثل"],
          ["a", "ـ"],
          ["win-win", "مربحة للطرفين"],
          ["mutual", "متبادلة"],
          ["strategic", "استراتيجية"],
          ["partnership", "شراكة"]
        ]
      },
      {
        english: "Sign on the dotted line to finalize our enterprise agreement.",
        arabic: "وقع على الخط المنقط لإتمام اتفاقية مؤسستنا رسمياً.",
        words: [
          ["Sign", "وقع"],
          ["on", "على"],
          ["the", "الـ"],
          ["dotted", "المنقط"],
          ["line", "الخط"],
          ["to", "لـ"],
          ["finalize", "إتمام"],
          ["our", "اتفاقيتنا"],
          ["enterprise", "المؤسسية"],
          ["agreement", "الاتفاقية"]
        ]
      }
    ])
  },

  // Lesson 10: All-Hands Town Hall & CEO Annual Address
  {
    id: "company_10",
    lessonNumber: 10,
    titleEn: "All-Hands Town Hall & CEO Vision",
    titleAr: "الاجتماع العام للشركة ورؤية الرئيس التنفيذي",
    coverEmoji: "🎤",
    descriptionEn: "Attend company-wide town halls, celebrate team milestones, honor top employees, and align with leadership vision.",
    descriptionAr: "حضور اللقاء الشامل للشركة، الاحتفال بالإنجازات وتكريم الموظفين المتميزين ومشاركة الرؤية.",
    keywords: [
      { eng: "Town Hall", arb: "اللقاء العام المفتوح" },
      { eng: "All-hands", arb: "اجتماع جميع موظفي الشركة" },
      { eng: "Executive", arb: "القيادة التنفيذية" },
      { eng: "Vision", arb: "الرؤية المستقبلية" },
      { eng: "Recognition", arb: "التقدير والتكريم" },
      { eng: "Milestone", arb: "إنجاز ومحطة نجاح" },
      { eng: "Leadership", arb: "القيادة الحكيمة" },
      { eng: "Achievement", arb: "الإنجاز" },
      { eng: "Growth", arb: "النمو والتوسع" },
      { eng: "Annual", arb: "السنوي" }
    ],
    text: "Welcome team to our annual all-hands town hall meeting! Today, our Chief Executive Officer will highlight our major company achievements over the past year. We opened three new international offices and expanded our client base by over forty percent. We also want to give special recognition to our top-performing team members and customer support leads. Together, we are building an extraordinary future for our company!",
    sentences: makeSentences([
      {
        english: "Welcome everyone to our annual company town hall meeting.",
        arabic: "أهلاً وسهلاً بالجميع في اجتماع اللقاء العام السنوي لشركتنا.",
        words: [
          ["Welcome", "أهلاً"],
          ["everyone", "بالجميع"],
          ["to", "في"],
          ["our", "اجتماعنا"],
          ["annual", "السنوي"],
          ["company", "الشركة"],
          ["town", "اللقاء"],
          ["hall", "العام"],
          ["meeting", "اجتماع"]
        ]
      },
      {
        english: "Our CEO presented an inspiring vision for our global expansion.",
        arabic: "قدم رئيسنا التنفيذي رؤية ملهمة للتوسع العالمي لشركتنا.",
        words: [
          ["Our", "رئيسنا"],
          ["CEO", "التنفيذي"],
          ["presented", "قدم"],
          ["an", "ـ"],
          ["inspiring", "ملهمة"],
          ["vision", "رؤية"],
          ["for", "لـ"],
          ["our", "توسعنا"],
          ["global", "العالمي"],
          ["expansion", "التوسع"]
        ]
      },
      {
        english: "We want to give special recognition to our employee of the month.",
        arabic: "نريد تقديم تكريم خاص لموظف الشهر المتميز لدينا.",
        words: [
          ["We", "نحن"],
          ["want", "نريد"],
          ["to", "أن"],
          ["give", "نقدم"],
          ["special", "خاصاً"],
          ["recognition", "تكريماً"],
          ["to", "لـ"],
          ["our", "موظفنا"],
          ["employee", "الموظف"],
          ["of", "في"],
          ["the", "الـ"],
          ["month", "الشهر"]
        ]
      },
      {
        english: "Celebrating these company milestones unites our global workforce.",
        arabic: "الاحتفال بمحطات إنجاز الشركة يوحد القوى العاملة العالمية لدينا.",
        words: [
          ["Celebrating", "الاحتفال"],
          ["these", "بـهذه"],
          ["company", "الشركة"],
          ["milestones", "محطات إنجاز"],
          ["unites", "يوحد"],
          ["our", "قوانا"],
          ["global", "العالمية"],
          ["workforce", "القوى العاملة"]
        ]
      },
      {
        english: "Thank you for your dedication to making our company a true leader.",
        arabic: "شكراً لتفانيكم في جعل شركتنا رائدة حقيقية في مجالها.",
        words: [
          ["Thank", "شكراً"],
          ["you", "لكم"],
          ["for", "على"],
          ["your", "تفانيكم"],
          ["dedication", "التفاني"],
          ["to", "في"],
          ["making", "جعل"],
          ["our", "شركتنا"],
          ["company", "الشركة"],
          ["a", "ـ"],
          ["true", "حقيقية"],
          ["leader", "رائدة"]
        ]
      }
    ])
  }
];
