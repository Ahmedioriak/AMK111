/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TravelKeyword {
  eng: string;
  arb: string;
}

export interface TravelSentence {
  english: string;
  arabic: string;
  words: { en: string; ar: string }[];
}

export interface TravelLesson {
  id: string;
  lessonNumber: number;
  titleEn: string;
  titleAr: string;
  coverEmoji: string;
  descriptionEn: string;
  descriptionAr: string;
  keywords: TravelKeyword[];
  text: string;
  sentences: TravelSentence[];
}

interface CompactSentence {
  eng: string;
  arb: string;
  words: [string, string][];
}

function makeSentences(arr: CompactSentence[]): TravelSentence[] {
  return arr.map(item => ({
    english: item.eng,
    arabic: item.arb,
    words: item.words.map(([en, ar]) => ({ en, ar }))
  }));
}

export const TRAVEL_LESSONS: TravelLesson[] = [
  // 1. Airport
  {
    id: "travel_1",
    lessonNumber: 1,
    titleEn: "At the Airport",
    titleAr: "في المطار",
    coverEmoji: "✈️",
    descriptionEn: "Master essential travel vocabulary at the departure gate, passport control, and baggage claim.",
    descriptionAr: "أتقن مفردات السفر الأساسية عند بوابة المغادرة، جوازات السفر، واستلام الأمتعة.",
    keywords: [
      { eng: "Boarding pass", arb: "بطاقة صعود الطائرة" },
      { eng: "Gate", arb: "بوابة السفر" },
      { eng: "Baggage claim", arb: "منطقة استلام الأمتعة" },
      { eng: "Customs", arb: "الجمارك" },
      { eng: "Passport control", arb: "جوازات السفر" },
      { eng: "Departure", arb: "المغادرة" },
      { eng: "Arrival", arb: "الوصول" },
      { eng: "Delay", arb: "تأخير" },
      { eng: "Luggage / Baggage", arb: "الأمتعة / الحقائب" },
      { eng: "Security check", arb: "التفتيش الأمني" }
    ],
    text: "Welcome to the international airport. Please show your boarding pass and passport at the departure counter. Put your heavy luggage on the belt for the security check. After passport control, check your gate number on the screen. If there is a flight delay, wait in the departure lounge. Upon arrival, collect your baggage claim items and clear customs smoothly.",
    sentences: makeSentences([
      { eng: "Please show your boarding pass at the counter.", arb: "يرجى إظهار بطاقة صعود الطائرة عند الكاونتر.", words: [["Please", "من فضلك"], ["show", "أظهر"], ["your", "خاصتك"], ["boarding pass", "بطاقة صعود الطائرة"], ["at", "عند"], ["the", "الـ"], ["counter", "الكاونتر"]] },
      { eng: "Where is gate number twelve?", arb: "أين تقع البوابة رقم اثني عشر؟", words: [["Where", "أين"], ["is", "تكون"], ["gate", "بوابة"], ["number", "رقم"], ["twelve", "اثني عشر"]] },
      { eng: "Collect your heavy baggage at baggage claim.", arb: "استلم أمتعتك الثقيلة في منطقة استلام الأمتعة.", words: [["Collect", "استلم"], ["your", "خاصتك"], ["heavy", "الثقيلة"], ["baggage", "أمتعة"], ["at", "في"], ["baggage claim", "منطقة استلام الأمتعة"]] },
      { eng: "Go through customs after passport control.", arb: "امرُر عبر الجمارك بعد مراقبة جوازات السفر.", words: [["Go", "اذهب"], ["through", "عبر"], ["customs", "الجمارك"], ["after", "بعد"], ["passport control", "جوازات السفر"]] },
      { eng: "Check the flight departure and arrival times.", arb: "تحقق من مواعيد مغادرة ووصول الرحلات.", words: [["Check", "تحقق من"], ["the", "الـ"], ["flight", "رحلة الطيران"], ["departure", "المغادرة"], ["and", "و"], ["arrival", "الوصول"], ["times", "أوقات"]] },
      { eng: "We apologize for the unexpected flight delay.", arb: "نعتذر عن التأخير غير المتوقع في الرحلة.", words: [["We", "نحن"], ["apologize", "نعتذر"], ["for", "عن"], ["the", "الـ"], ["unexpected", "غير المتوقع"], ["flight", "رحلة"], ["delay", "تأخير"]] },
      { eng: "Keep your luggage safe during the security check.", arb: "حافظ على سلامة أمتعتك أثناء التفتيش الأمني.", words: [["Keep", "احفظ"], ["your", "خاصتك"], ["luggage", "أمتعة"], ["safe", "آمنة"], ["during", "أثناء"], ["the", "الـ"], ["security check", "التفتيش الأمني"]] }
    ])
  },

  // 2. Hotel
  {
    id: "travel_2",
    lessonNumber: 2,
    titleEn: "At the Hotel",
    titleAr: "في الفندق",
    coverEmoji: "🏨",
    descriptionEn: "Learn how to make a reservation, check in, ask for room keys, and request housekeeping.",
    descriptionAr: "تعلم كيفية إجراء حجز، تسجيل الوصول، طلب مفاتيح الغرفة، وخدمة الغرف.",
    keywords: [
      { eng: "Reservation", arb: "حجز" },
      { eng: "Check-in", arb: "تسجيل الوصول" },
      { eng: "Check-out", arb: "تسجيل المغادرة" },
      { eng: "Reception", arb: "الاستقبال" },
      { eng: "Room key", arb: "مفتاح الغرفة" },
      { eng: "Single/Double room", arb: "غرفة مفردة/مزدوجة" },
      { eng: "Housekeeping", arb: "خدمة الغرف/التنظيف" },
      { eng: "Breakfast included", arb: "الإفطار مشمول" },
      { eng: "Luggage storage", arb: "مخزن الحقائب" },
      { eng: "Floor", arb: "الطابق" }
    ],
    text: "I have a hotel reservation under my name. Please go to the reception desk for check-in. The receptionist will hand you your electronic room key for a cozy double room. Daily housekeeping ensures fresh towels. Good news, hot breakfast is included every morning! You can leave your bags in the luggage storage until check-out time. Your room is on the third floor.",
    sentences: makeSentences([
      { eng: "I have a reservation for a double room.", arb: "لدي حجز لغرفة مزدوجة.", words: [["I", "أنا"], ["have", "لدي"], ["a", ""], ["reservation", "حجز"], ["for", "لـ"], ["a", ""], ["double room", "غرفة مزدوجة"]] },
      { eng: "Check-in starts at two o'clock at reception.", arb: "يبدأ تسجيل الوصول في الساعة الثانية في الاستقبال.", words: [["Check-in", "تسجيل الوصول"], ["starts", "يبدأ"], ["at", "في"], ["two", "اثنان"], ["o'clock", "تماماً"], ["at", "في"], ["reception", "الاستقبال"]] },
      { eng: "Please return your room key at check-out.", arb: "يرجى إعادة مفتاح الغرفة عند تسجيل المغادرة.", words: [["Please", "من فضلك"], ["return", "أعد"], ["your", "خاصتك"], ["room key", "مفتاح الغرفة"], ["at", "عند"], ["check-out", "تسجيل المغادرة"]] },
      { eng: "Housekeeping provides fresh towels every day.", arb: "تقدم خدمة التنظيف مناشف جديدة كل يوم.", words: [["Housekeeping", "خدمة التنظيف"], ["provides", "تقدم"], ["fresh", "طازجة / جديدة"], ["towels", "مناشف"], ["every", "كل"], ["day", "يوم"]] },
      { eng: "Delicious breakfast is included on the second floor.", arb: "الإفطار اللذيذ مشمول في الطابق الثاني.", words: [["Delicious", "لذيذ"], ["breakfast", "إفطار"], ["is", "يكون"], ["included", "مشمولاً"], ["on", "في"], ["the", "الـ"], ["second", "الثاني"], ["floor", "الطابق"]] },
      { eng: "Is there a luggage storage area downstairs?", arb: "هل توجد منطقة لمخزن الحقائب في الأسفل؟", words: [["Is", "هل"], ["there", "هناك"], ["a", ""], ["luggage storage", "مخزن الحقائب"], ["area", "منطقة"], ["downstairs", "في الأسفل"]] }
    ])
  },

  // 3. Restaurant & Café
  {
    id: "travel_3",
    lessonNumber: 3,
    titleEn: "At the Restaurant & Café",
    titleAr: "في المطعم والمقهى",
    coverEmoji: "🍽️",
    descriptionEn: "Order delicious food, ask for the menu, request the bill, and decide between takeaway or dining in.",
    descriptionAr: "اطلب طعاماً لذيذاً، اطلب قائمة الطعام، اطلب الفاتورة، واختر بين السفري أو المحالي.",
    keywords: [
      { eng: "Menu", arb: "قائمة الطعام" },
      { eng: "Waiter", arb: "النادل" },
      { eng: "Bill / Check", arb: "الفاتورة" },
      { eng: "Tip", arb: "الإكرامية" },
      { eng: "Order", arb: "طلب" },
      { eng: "Reservation", arb: "حجز طاولة" },
      { eng: "Main course", arb: "الطبق الرئيسي" },
      { eng: "Appetizer", arb: "مقبلات" },
      { eng: "Dessert", arb: "حلى / تحلية" },
      { eng: "Takeaway / To go", arb: "للسفري / محلي" }
    ],
    text: "We made a dinner reservation for two people. The polite waiter brought us the menu right away. First, we chose a warm soup as an appetizer. For the main course, we ordered grilled chicken. Later, we enjoyed a sweet chocolate cake for dessert. When we finished, we asked for the bill and left a generous tip. You can also order coffee to go as a takeaway.",
    sentences: makeSentences([
      { eng: "Could you bring us the menu, please?", arb: "هل يمكنك إحضار قائمة الطعام لنا من فضلك؟", words: [["Could", "هل يمكنك"], ["you", "أنت"], ["bring", "إحضار"], ["us", "لنا"], ["the", "الـ"], ["menu", "قائمة الطعام"], ["please", "من فضلك"]] },
      { eng: "The polite waiter is ready to take our order.", arb: "النادل اللطيف جاهز لأخذ طلبنا.", words: [["The", "الـ"], ["polite", "لطيف"], ["waiter", "نادل"], ["is", "يكون"], ["ready", "جاهزاً"], ["to", "لـ"], ["take", "أخذ"], ["our", "خاصتنا"], ["order", "طلب"]] },
      { eng: "What would you like for the main course?", arb: "ماذا ترغب للطبق الرئيسي؟", words: [["What", "ماذا"], ["would", "ترغب"], ["you", "أنت"], ["like", "تفضل"], ["for", "لـ"], ["the", "الـ"], ["main course", "الطبق الرئيسي"]] },
      { eng: "Let's order a salad as an appetizer.", arb: "دعنا نطلب سلطة كمقبلات.", words: [["Let's", "دعنا"], ["order", "نطلب"], ["a", ""], ["salad", "سلطة"], ["as", "كـ"], ["an", ""], ["appetizer", "مقبلات"]] },
      { eng: "Can I have the bill and pay a tip?", arb: "هل يمكنني الحصول على الفاتورة ودفع الإكرامية؟", words: [["Can", "هل يمكنني"], ["I", "أنا"], ["have", "الحصول على"], ["the", "الـ"], ["bill", "الفاتورة"], ["and", "و"], ["pay", "دفع"], ["a", ""], ["tip", "إكرامية"]] },
      { eng: "Is this coffee for here or takeaway?", arb: "هل هذه القهوة هنا أم للسفري؟", words: [["Is", "هل"], ["this", "هذه"], ["coffee", "قهوة"], ["for", "لـ"], ["here", "هنا"], ["or", "أم"], ["takeaway", "سفري"]] }
    ])
  },

  // 4. Taxi & Public Transport
  {
    id: "travel_4",
    lessonNumber: 4,
    titleEn: "Taxi & Public Transport",
    titleAr: "سيارة الأجرة والمواصلات العامة",
    coverEmoji: "🚕",
    descriptionEn: "Navigate taxis, buses, and subways, buy tickets at machines, and check transport schedules.",
    descriptionAr: "تنقل بالتكسي والحافلات والمترو، اشترِ التذاكر من الأجهزة، وتحقق من مواعيد الرحلات.",
    keywords: [
      { eng: "Fare", arb: "أجرة الركوب" },
      { eng: "Receipt", arb: "إيصال" },
      { eng: "Station", arb: "محطة" },
      { eng: "Ticket machine", arb: "جهاز التذاكر" },
      { eng: "Driver", arb: "السائق" },
      { eng: "Destination", arb: "الوجهة" },
      { eng: "Subway / Metro", arb: "مترو الأنفاق" },
      { eng: "Bus stop", arb: "موقف الحافلات" },
      { eng: "Schedule", arb: "الجدول الزمني / المواعيد" },
      { eng: "Platform", arb: "رصيف القطار" }
    ],
    text: "Getting around the city is very convenient. You can take a taxi and tell the friendly driver your final destination. At the end of the trip, pay the total fare and ask for a receipt. Alternatively, walk to the nearest train station or bus stop. Buy a daily pass from the automated ticket machine. Ride the fast subway and wait on platform number three according to the posted timetable schedule.",
    sentences: makeSentences([
      { eng: "How much is the taxi fare to downtown?", arb: "كم أجرة التاكسي إلى وسط المدينة؟", words: [["How", "كم"], ["much", "قدر"], ["is", "تكون"], ["the", "الـ"], ["taxi", "تاكسي"], ["fare", "أجرة"], ["to", "إلى"], ["downtown", "وسط المدينة"]] },
      { eng: "Please give me a printed receipt.", arb: "من فضلك أعطني إيصالاً مطبوعاً.", words: [["Please", "من فضلك"], ["give", "أعطِ"], ["me", "ني"], ["a", ""], ["printed", "مطبوعاً"], ["receipt", "إيصالاً"]] },
      { eng: "The driver is heading to our destination.", arb: "السائق يتجه إلى وجهتنا.", words: [["The", "الـ"], ["driver", "سائق"], ["is", "يكون"], ["heading", "متجهاً"], ["to", "إلى"], ["our", "خاصتنا"], ["destination", "وجهة"]] },
      { eng: "Buy your metro ticket at the machine.", arb: "اشترِ تذكرة المترو من الجهاز.", words: [["Buy", "اشترِ"], ["your", "خاصتك"], ["metro", "مترو"], ["ticket", "تذكرة"], ["at", "عند"], ["the", "الـ"], ["machine", "جهاز"]] },
      { eng: "Wait for line two at the train platform.", arb: "انتظر الخط رقم اثنين عند رصيف القطار.", words: [["Wait", "انتظر"], ["for", "لـ"], ["line", "خط"], ["two", "اثنان"], ["at", "عند"], ["the", "الـ"], ["train", "قطار"], ["platform", "رصيف"]] },
      { eng: "Check the bus schedule at the bus stop.", arb: "تحقق من جدول الحافلات في موقف الحافلات.", words: [["Check", "تحقق من"], ["the", "الـ"], ["bus", "حافلة"], ["schedule", "جدول"], ["at", "في"], ["the", "الـ"], ["bus stop", "موقف الحافلات"]] }
    ])
  },

  // 5. Shopping & Supermarket
  {
    id: "travel_5",
    lessonNumber: 5,
    titleEn: "Shopping & Supermarket",
    titleAr: "التسوق والسوبرماركت",
    coverEmoji: "🛒",
    descriptionEn: "Find discounts, try clothes in fitting rooms, navigate aisles, and request receipts or refunds.",
    descriptionAr: "اعثر على الخصومات، جرب الملابس في غرفة القياس، تنقل بين الممرات، واطلب الفاتورة أو الاسترداد.",
    keywords: [
      { eng: "Discount", arb: "خصم" },
      { eng: "Fitting room", arb: "غرفة القياس" },
      { eng: "Cashier", arb: "الصراف" },
      { eng: "Receipt", arb: "إيصال الدفع" },
      { eng: "Price", arb: "السعر" },
      { eng: "Size", arb: "المقاس" },
      { eng: "Sale", arb: "تخفيضات" },
      { eng: "Shopping cart", arb: "عربة التسوق" },
      { eng: "Aisle", arb: "ممر/قسم في المتجر" },
      { eng: "Refund", arb: "استرداد الأموال" }
    ],
    text: "Let's go shopping today because there is a huge seasonal sale! Grab a shopping cart and walk down aisle number four for organic groceries. If you like this blue shirt, check the price tag and try your size in the fitting room. Look for items with a special discount. At checkout, pay the cashier, keep your payment receipt, and ask about the return policy if you need a refund.",
    sentences: makeSentences([
      { eng: "Is there a discount on these shoes?", arb: "هل يوجد خصم على هذه الأحذية؟", words: [["Is", "هل"], ["there", "هناك"], ["a", ""], ["discount", "خصم"], ["on", "على"], ["these", "هذه"], ["shoes", "أحذية"]] },
      { eng: "Where is the fitting room located?", arb: "أين تقع غرفة القياس؟", words: [["Where", "أين"], ["is", "تكون"], ["the", "الـ"], ["fitting room", "غرفة القياس"], ["located", "واقعة"]] },
      { eng: "The cashier will scan items in your cart.", arb: "سيقوم الصراف بمسح المواد الموجودة في عربتك.", words: [["The", "الـ"], ["cashier", "أمك الصندوق / الصراف"], ["will", "سوف"], ["scan", "يمسح"], ["items", "مواد"], ["in", "في"], ["your", "خاصتك"], ["cart", "عربة"]] },
      { eng: "What is the price and size of this jacket?", arb: "ما هو سعر ومقاس هذا الجاكيت؟", words: [["What", "ما"], ["is", "يكون"], ["the", "الـ"], ["price", "سعر"], ["and", "و"], ["size", "مقاس"], ["of", "لـ"], ["this", "هذا"], ["jacket", "جاكيت"]] },
      { eng: "Everything in aisle three is on sale.", arb: "كل شيء في الممر رقم ثلاثة معروض للتخفيضات.", words: [["Everything", "كل شيء"], ["in", "في"], ["aisle", "ممر"], ["three", "ثلاثة"], ["is", "يكون"], ["on", "في"], ["sale", "تخفيضات"]] },
      { eng: "Keep your receipt to request a full refund.", arb: "احتفظ بإيصالك لطلب استرداد كامل للمبلغ.", words: [["Keep", "احتفظ بـ"], ["your", "خاصتك"], ["receipt", "إيصال"], ["to", "لـ"], ["request", "طلب"], ["a", ""], ["full", "كامل"], ["refund", "استرداد أموال"]] }
    ])
  },

  // 6. Hospital & Pharmacy
  {
    id: "travel_6",
    lessonNumber: 6,
    titleEn: "Hospital & Pharmacy",
    titleAr: "المستشفيات والصيدليات",
    coverEmoji: "🏥",
    descriptionEn: "Describe symptoms, ask for medication, book doctor appointments, and deal with emergencies.",
    descriptionAr: "اصف الأعراض، اطلب الدواء، احجز المواعيد الطبية، وتصرف في حالات الطوارئ.",
    keywords: [
      { eng: "Prescription", arb: "وصفة طبية" },
      { eng: "Pain", arb: "ألم" },
      { eng: "Emergency", arb: "طوارئ" },
      { eng: "Pharmacy", arb: "صيدلية" },
      { eng: "Medicine / Medication", arb: "دواء" },
      { eng: "Doctor", arb: "طبيب" },
      { eng: "Nurse", arb: "ممرض/ممرضة" },
      { eng: "Appointment", arb: "موعد طبي" },
      { eng: "Allergy", arb: "حساسية" },
      { eng: "Symptoms", arb: "أعراض المرض" }
    ],
    text: "If you feel severe pain or sudden illness, go to the hospital emergency room immediately. A kind doctor and attentive nurse will check your vital symptoms. Tell them if you have any drug allergy. The physician will schedule a follow-up appointment and write a medical prescription. Take it to the nearest local pharmacy to pick up your daily pain relief medication.",
    sentences: makeSentences([
      { eng: "I need to see a doctor for severe stomach pain.", arb: "أحتاج لمقابلة طبيب لألم شديد في المعدة.", words: [["I", "أنا"], ["need", "أحتاج"], ["to", "أن"], ["see", "أقابل"], ["a", ""], ["doctor", "طبيباً"], ["for", "لـ"], ["severe", "شديد"], ["stomach", "معدة"], ["pain", "ألم"]] },
      { eng: "Where is the emergency department?", arb: "أين يقع قسم الطوارئ؟", words: [["Where", "أين"], ["is", "يكون"], ["the", "الـ"], ["emergency", "طوارئ"], ["department", "قسم"]] },
      { eng: "The nurse measured my temperature and symptoms.", arb: "قاست الممرضة درجة حرارتي وأعراضي.", words: [["The", "الـ"], ["nurse", "ممرضة"], ["measured", "قاست"], ["my", "خاصتي"], ["temperature", "حرارة"], ["and", "و"], ["symptoms", "أعراض"]] },
      { eng: "I have a food allergy to penicillin.", arb: "لدي حساسية غذائية تجاه البنسلين.", words: [["I", "أنا"], ["have", "لدي"], ["a", ""], ["food", "غذائية"], ["allergy", "حساسية"], ["to", "تجاه"], ["penicillin", "بنسلين"]] },
      { eng: "Bring your prescription to the pharmacy.", arb: "أحضر وصفتك الطبية إلى الصيدلية.", words: [["Bring", "أحضر"], ["your", "خاصتك"], ["prescription", "وصفة طبية"], ["to", "إلى"], ["the", "الـ"], ["pharmacy", "صيدلية"]] },
      { eng: "Take this medicine twice a day.", arb: "تناول هذا الدواء مرتين في اليوم.", words: [["Take", "تناول"], ["this", "هذا"], ["medicine", "دواء"], ["twice", "مرتين"], ["a", "في"], ["day", "يوم"]] }
    ])
  },

  // 7. Bank & Currency Exchange
  {
    id: "travel_7",
    lessonNumber: 7,
    titleEn: "Bank & Currency Exchange",
    titleAr: "البنك والصرافة",
    coverEmoji: "🏦",
    descriptionEn: "Withdraw cash, check exchange rates, locate ATMs, check account balances, and exchange currency.",
    descriptionAr: "اسحب أموالاً، تحقق من سعر الصرف، حدد موقع الصراف الآلي، وافحص الرصيد والعملات.",
    keywords: [
      { eng: "Withdraw", arb: "سحب أموال" },
      { eng: "Deposit", arb: "إيداع أموال" },
      { eng: "Exchange rate", arb: "سعر الصرف" },
      { eng: "ATM", arb: "صراف آلي" },
      { eng: "Account", arb: "حساب بنكي" },
      { eng: "Fee", arb: "رسوم" },
      { eng: "Currency", arb: "عملة" },
      { eng: "Balance", arb: "الرصيد" },
      { eng: "Signature", arb: "توقيع" },
      { eng: "Passport", arb: "جواز السفر - للتحقق" }
    ],
    text: "When traveling abroad, you may need local currency. Visit a bank or currency exchange desk. Check the current exchange rate on the board before you exchange dollars into euros. If you want to withdraw cash or check your account balance, use a nearby ATM machine. The teller might ask for your original passport for identification and request your signature on the deposit slip. Note that international transfers may include a small transaction fee.",
    sentences: makeSentences([
      { eng: "I want to withdraw cash from the ATM.", arb: "أريد سحب أموال نقدية من الصراف الآلي.", words: [["I", "أنا"], ["want", "أريد"], ["to", "أن"], ["withdraw", "أسحب"], ["cash", "نقداً"], ["from", "من"], ["the", "الـ"], ["ATM", "صراف آلي"]] },
      { eng: "What is today's currency exchange rate?", arb: "ما هو سعر صرف العملات اليوم؟", words: [["What", "ما"], ["is", "يكون"], ["today's", "اليوم"], ["currency", "عملة"], ["exchange rate", "سعر الصرف"]] },
      { eng: "Check your bank account balance online.", arb: "تحقق من رصيد حسابك البنكي عبر الإنترنت.", words: [["Check", "تحقق من"], ["your", "خاصتك"], ["bank", "بنكي"], ["account", "حساب"], ["balance", "رصيد"], ["online", "عبر الإنترنت"]] },
      { eng: "Please put your official signature here.", arb: "يرجى وضع توقيعك الرسمي هنا.", words: [["Please", "من فضلك"], ["put", "ضع"], ["your", "خاصتك"], ["official", "رسمي"], ["signature", "توقيع"], ["here", "هنا"]] },
      { eng: "Show your passport to deposit money.", arb: "أظهر جواز سفرك لإيداع الأموال.", words: [["Show", "أظهر"], ["your", "خاصتك"], ["passport", "جواز السفر"], ["to", "لـ"], ["deposit", "إيداع"], ["money", "أموال"]] },
      { eng: "Is there a transaction fee for this card?", arb: "هل هناك رسوم عملية لهذه البطاقة؟", words: [["Is", "هل"], ["there", "هناك"], ["a", ""], ["transaction", "عملية"], ["fee", "رسوم"], ["for", "لـ"], ["this", "هذه"], ["card", "بطاقة"]] }
    ])
  },

  // 8. Gas Station
  {
    id: "travel_8",
    lessonNumber: 8,
    titleEn: "At the Gas Station",
    titleAr: "في محطة الوقود",
    coverEmoji: "⛽",
    descriptionEn: "Refuel your rental car, choose unleaded or diesel, check tire air pressure, and pay cash or card.",
    descriptionAr: "تزود بالوقود لسيارتك المستأجرة، اختر البنزين أو الديزل، وافحص ضغط الهواء والدفع.",
    keywords: [
      { eng: "Unleaded", arb: "بنزين بدون رصاص" },
      { eng: "Pump", arb: "مضخة الوقود" },
      { eng: "Diesel", arb: "ديزل" },
      { eng: "Full tank", arb: "خزان ممتلئ" },
      { eng: "Fuel", arb: "وقود" },
      { eng: "Gas station", arb: "محطة وقود" },
      { eng: "Air pressure", arb: "ضغط هواء الإطارات" },
      { eng: "Windshield cleaner", arb: "منظف الزجاج" },
      { eng: "Convenience store", arb: "متجر صغير ملحق بالمحطة" },
      { eng: "Cash / Card", arb: "نقداً أو بالبطاقة" }
    ],
    text: "During a road trip, pull over at the highway gas station when your fuel level is low. Drive up to pump number four. Choose between unleaded gasoline or diesel depending on your car motor. Ask the worker for a full tank. While waiting, check your tire air pressure and clean the front glass with windshield cleaner fluid. Step inside the convenience store to buy drinks and pay with cash or credit card.",
    sentences: makeSentences([
      { eng: "Fill the tank with unleaded fuel, please.", arb: "املأ الخزان ببنزين بدون رصاص، من فضلك.", words: [["Fill", "املأ"], ["the", "الـ"], ["tank", "خزان"], ["with", "بـ"], ["unleaded", "خالٍ من الرصاص"], ["fuel", "وقود"], ["please", "من فضلك"]] },
      { eng: "Drive to pump number three for diesel.", arb: "قد إلى المضخة رقم ثلاثة للديزل.", words: [["Drive", "قد"], ["to", "إلى"], ["pump", "مضخة"], ["number", "رقم"], ["three", "ثلاثة"], ["for", "لـ"], ["diesel", "ديزل"]] },
      { eng: "I need a full tank of gas.", arb: "أحتاج إلى خزان وقود ممتلئ.", words: [["I", "أنا"], ["need", "أحتاج"], ["a", ""], ["full tank", "خزان ممتلئ"], ["of", "من"], ["gas", "وقود / بنزين"]] },
      { eng: "Check tire air pressure before long drives.", arb: "افحص ضغط هواء الإطارات قبل القيادة الطويلة.", words: [["Check", "افحص"], ["tire", "إطار"], ["air pressure", "ضغط الهواء"], ["before", "قبل"], ["long", "طويلة"], ["drives", "قيادة"]] },
      { eng: "Use the windshield cleaner on dirty windows.", arb: "استخدم منظف الزجاج الأمامي على النوافذ المتسخة.", words: [["Use", "استخدم"], ["the", "الـ"], ["windshield cleaner", "منظف الزجاج"], ["on", "على"], ["dirty", "متسخة"], ["windows", "نوافذ"]] },
      { eng: "Pay at the convenience store by cash or card.", arb: "ادفع في المتجر الصغير نقداً أو بالبطاقة.", words: [["Pay", "ادفع"], ["at", "في"], ["the", "الـ"], ["convenience store", "المتجر الصغير"], ["by", "بـ"], ["cash", "نقداً"], ["or", "أو"], ["card", "بطاقة"]] }
    ])
  },

  // 9. Asking for Directions
  {
    id: "travel_9",
    lessonNumber: 9,
    titleEn: "Asking for Directions",
    titleAr: "الاستعلام عن الاتجاهات والشارع",
    coverEmoji: "🗺️",
    descriptionEn: "Ask pedestrians for help, understand left/right turns, traffic lights, maps, and distance.",
    descriptionAr: "اسأل المارة للمساعدة، افهم الانعطاف يميناً ويساراً، الإشارات الضوئية، الخرائط، والمسافات.",
    keywords: [
      { eng: "Straight ahead", arb: "إلى الأمام مباشرة" },
      { eng: "Turn left", arb: "اتجه يساراً" },
      { eng: "Turn right", arb: "اتجه يميناً" },
      { eng: "Traffic light", arb: "إشارة مرورية" },
      { eng: "Near", arb: "قريب" },
      { eng: "Far", arb: "بعيد" },
      { eng: "Corner", arb: "الزاوية/التقاطع" },
      { eng: "Crosswalk", arb: "منطقة عبور المشاة" },
      { eng: "Map", arb: "خريطة" },
      { eng: "Block", arb: "مربع سكني / حي" }
    ],
    text: "If you get lost in a new city, open your navigation map app or ask someone for help. Go straight ahead for two blocks until you reach the second traffic light. Turn left at the corner and cross the street at the pedestrian crosswalk. The city museum is very near, right behind the park. It is not far at all. Remember to turn right after the bank.",
    sentences: makeSentences([
      { eng: "Go straight ahead for two blocks.", arb: "اذهب إلى الأمام مباشرة لمربعين سكنيين.", words: [["Go", "اذهب"], ["straight ahead", "إلى الأمام مباشرة"], ["for", "لـ"], ["two", "اثنان"], ["blocks", "مربعات سكنية"]] },
      { eng: "Turn left at the next traffic light.", arb: "اتجه يساراً عند الإشارة المرورية القادمة.", words: [["Turn left", "اتجه يساراً"], ["at", "عند"], ["the", "الـ"], ["next", "قادمة"], ["traffic light", "إشارة مرورية"]] },
      { eng: "Turn right at the street corner.", arb: "اتجه يميناً عند زاوية الشارع.", words: [["Turn right", "اتجه يميناً"], ["at", "عند"], ["the", "الـ"], ["street", "شارع"], ["corner", "زاوية"]] },
      { eng: "Cross safely using the marked crosswalk.", arb: "اعبر بأمان باستخدام ممر المشاة المحدد.", words: [["Cross", "اعبر"], ["safely", "بأمان"], ["using", "باستخدام"], ["the", "الـ"], ["marked", "محدد"], ["crosswalk", "ممر المشاة"]] },
      { eng: "Is the central station near or far?", arb: "هل المحطة المركزية قريبة أم بعيدة؟", words: [["Is", "هل"], ["the", "الـ"], ["central", "مركزية"], ["station", "محطة"], ["near", "قريبة"], ["or", "أم"], ["far", "بعيدة"]] },
      { eng: "Check your location on the city map.", arb: "تحقق من موقعك على خريطة المدينة.", words: [["Check", "تحقق من"], ["your", "خاصتك"], ["location", "موقع"], ["on", "على"], ["the", "الـ"], ["city", "مدينة"], ["map", "خريطة"]] }
    ])
  },

  // 10. Job Interview
  {
    id: "travel_10",
    lessonNumber: 10,
    titleEn: "Job Interview & Career",
    titleAr: "مقابلة العمل والمسار المهني",
    coverEmoji: "💼",
    descriptionEn: "Talk about professional skills, qualifications, salary expectations, experience, and teamwork.",
    descriptionAr: "تحدث عن المهارات المهنية، المؤهلات، توقعات الراتب، الخبرة، والعمل الجماعي.",
    keywords: [
      { eng: "Experience", arb: "خبرة" },
      { eng: "Strengths", arb: "نقاط القوة" },
      { eng: "Qualifications", arb: "مؤهلات" },
      { eng: "Resume / CV", arb: "السيرة الذاتية" },
      { eng: "Skills", arb: "مهارات" },
      { eng: "Weaknesses", arb: "نقاط الضعف" },
      { eng: "Salary", arb: "الراتب" },
      { eng: "Position / Role", arb: "المنصب الوظيفي" },
      { eng: "Background", arb: "الخلفية المهنية" },
      { eng: "Teamwork", arb: "العمل الجماعي" }
    ],
    text: "Preparing for a job interview requires confidence. First, send an updated copy of your resume or CV highlighting your educational qualifications and professional background. During the interview for the manager position, speak clearly about your key strengths and practical skills. When asked about weaknesses, demonstrate how you overcome challenges. Mention your past work experience, passion for effective teamwork, and reasonable salary expectations for this role.",
    sentences: makeSentences([
      { eng: "Please submit your updated resume or CV.", arb: "يرجى تقديم سيرتك الذاتية المحدثة.", words: [["Please", "من فضلك"], ["submit", "قدم"], ["your", "خاصتك"], ["updated", "محدثة"], ["resume", "سيرة ذاتية"], ["or", "أو"], ["CV", "سيرة ذاتية"]] },
      { eng: "I have five years of work experience.", arb: "لدي خمس سنوات من الخبرة العقلية.", words: [["I", "أنا"], ["have", "لدي"], ["five", "خمس"], ["years", "سنوات"], ["of", "من"], ["work", "عمل"], ["experience", "خبرة"]] },
      { eng: "What are your key strengths and skills?", arb: "ما هي نقاط قوتك ومهاراتك الرئيسية؟", words: [["What", "ما"], ["are", "تكون"], ["your", "خاصتك"], ["key", "رئيسية"], ["strengths", "نقاط قوة"], ["and", "و"], ["skills", "مهارات"]] },
      { eng: "Teamwork is crucial for this position.", arb: "العمل الجماعي أمر حاسم لهذا المنصب.", words: [["Teamwork", "العمل الجماعي"], ["is", "يكون"], ["crucial", "حاسماً / ضرورياً"], ["for", "لـ"], ["this", "هذا"], ["position", "منصب"]] },
      { eng: "Tell me about your educational qualifications.", arb: "أخبرني عن مؤهلاتك التعليمية.", words: [["Tell", "أخبر"], ["me", "ني"], ["about", "عن"], ["your", "خاصتك"], ["educational", "تعليمية"], ["qualifications", "مؤهلات"]] },
      { eng: "What is your expected monthly salary?", arb: "ما هو راتبك الشهري المتوقع؟", words: [["What", "ما"], ["is", "يكون"], ["your", "خاصتك"], ["expected", "متوقع"], ["monthly", "شهري"], ["salary", "راتب"]] }
    ])
  },

  // 11. Police Station & Emergency
  {
    id: "travel_11",
    lessonNumber: 11,
    titleEn: "Police Station & Emergency",
    titleAr: "مكتب الطوارئ والشرطة",
    coverEmoji: "🚨",
    descriptionEn: "Report lost or stolen items, file police reports, call for help in dangerous situations.",
    descriptionAr: "أبلغ عن الأشياء المفقودة أو المسروقة، قدم بلاغاً للشرطة، واطلب المساعدة في حالات الخطر.",
    keywords: [
      { eng: "Stolen", arb: "مسروق" },
      { eng: "Passport", arb: "جواز سفر" },
      { eng: "Accident", arb: "حادث" },
      { eng: "Help", arb: "مساعدة" },
      { eng: "Thief", arb: "لص" },
      { eng: "Report", arb: "بلاغ/تقرير" },
      { eng: "Emergency", arb: "طوارئ" },
      { eng: "Danger", arb: "خطر" },
      { eng: "Officer", arb: "ضابط شرطة" },
      { eng: "Lost", arb: "مفقود" }
    ],
    text: "In case of an urgent emergency, stay calm and call for help immediately. If your wallet or passport is lost or stolen by a thief, visit the nearest police station. Tell the police officer what happened so they can write an official incident report. If you witness a traffic accident or face danger, dial emergency services right away for quick assistance.",
    sentences: makeSentences([
      { eng: "Help! Someone stole my bag!", arb: "النجدة! أحدهم سرق حقيبتي!", words: [["Help", "النجدة / مساعدة"], ["Someone", "أحدهم"], ["stole", "سرق"], ["my", "خاصتي"], ["bag", "حقيبة"]] },
      { eng: "My passport was lost at the station.", arb: "فُقد جواز سفري في المحطة.", words: [["My", "خاصتي"], ["passport", "جواز سفر"], ["was", "كان"], ["lost", "مفقوداً"], ["at", "في"], ["the", "الـ"], ["station", "محطة"]] },
      { eng: "File an official police report with the officer.", arb: "قدم بلاغ شرطة رسمي لدى الضابط.", words: [["File", "قدم / سجل"], ["an", ""], ["official", "رسمي"], ["police", "شرطة"], ["report", "تقرير / بلاغ"], ["with", "مع"], ["the", "الـ"], ["officer", "ضابط"]] },
      { eng: "Call 911 in case of real danger or accident.", arb: "اتصل بالطوارئ في حالة الخطر الحقيقي أو الحادث.", words: [["Call", "اتصل بـ"], ["911", "الطوارئ"], ["in", "في"], ["case", "حالة"], ["of", "من / لـ"], ["real", "حقيقي"], ["danger", "خطر"], ["or", "أو"], ["accident", "حادث"]] },
      { eng: "The alert officer caught the thief quickly.", arb: "أمسك الضابط اليقظ باللص بسرعة.", words: [["The", "الـ"], ["alert", "يقظ"], ["officer", "ضابط"], ["caught", "أمسك"], ["the", "الـ"], ["thief", "لص"], ["quickly", "بسرعة"]] }
    ])
  },

  // 12. Hair Salon & Barbershop
  {
    id: "travel_12",
    lessonNumber: 12,
    titleEn: "Hair Salon & Barbershop",
    titleAr: "صالون الحلاقة والعناية الشخصية",
    coverEmoji: "💈",
    descriptionEn: "Request haircuts, beard trims, hair dyeing, shampoos, and styling from a barber or stylist.",
    descriptionAr: "اطلب قص الشعر، تشذيب اللحية، صبغة الشعر، والشامبو والتصفيف عند الحلاق.",
    keywords: [
      { eng: "Haircut", arb: "قصة شعر" },
      { eng: "Beard", arb: "لحية" },
      { eng: "Trim", arb: "تشذيب" },
      { eng: "Appointment", arb: "موعد" },
      { eng: "Shave", arb: "حلاقة" },
      { eng: "Stylist / Barber", arb: "مصفف شعر / حلاق" },
      { eng: "Shampoo", arb: "شامبو" },
      { eng: "Layers", arb: "قص طبقات" },
      { eng: "Sideburns", arb: "السوالف" },
      { eng: "Dye / Color", arb: "صبغة شعر" }
    ],
    text: "I booked an afternoon appointment at the local barbershop. I asked the talented barber for a modern haircut and a smooth beard shave. He washed my hair with fragrant shampoo and trimmed my sideburns carefully. If you visit a hair salon, you can ask the stylist for layers or change your look with new hair dye color.",
    sentences: makeSentences([
      { eng: "I'd like a simple haircut and beard trim.", arb: "أود الحصول على قصة شعر بسيطة وتشذيب للحية.", words: [["I'd", "أنا أود"], ["like", "أن أحصل"], ["a", ""], ["simple", "بسيطة"], ["haircut", "قصة شعر"], ["and", "و"], ["beard", "لحية"], ["trim", "تشذيب"]] },
      { eng: "Did you book an appointment with the barber?", arb: "هل حجزت موعداً مع الحلاق؟", words: [["Did", "هل"], ["you", "أنت"], ["book", "حجزت"], ["an", ""], ["appointment", "موعداً"], ["with", "مع"], ["the", "الـ"], ["barber", "حلاق"]] },
      { eng: "Wash my hair with fresh shampoo, please.", arb: "اغسل شعري بالشامبو المنعش، من فضلك.", words: [["Wash", "اغسل"], ["my", "خاصتي"], ["hair", "شعر"], ["with", "بـ"], ["fresh", "منعش"], ["shampoo", "شامبو"], ["please", "من فضلك"]] },
      { eng: "Cut my hair in short layers.", arb: "قص شعري بطبقات قصيرة.", words: [["Cut", "قص"], ["my", "خاصتي"], ["hair", "شعر"], ["in", "في"], ["short", "قصيرة"], ["layers", "طبقات"]] },
      { eng: "Trim my sideburns and shave my cheeks.", arb: "شذّب سوالفي واحلق خدّي.", words: [["Trim", "شذّب"], ["my", "خاصتي"], ["sideburns", "سوالف"], ["and", "و"], ["shave", "احلق"], ["my", "خاصتي"], ["cheeks", "خدين"]] },
      { eng: "She wants to dye her hair dark brown.", arb: "تريد صبغ شعرها بالبني الغامق.", words: [["She", "هي"], ["wants", "تريد"], ["to", "أن"], ["dye", "تصبغ"], ["her", "خاصتها"], ["hair", "شعر"], ["dark", "داكن"], ["brown", "بني"]] }
    ])
  },

  // 13. Cinema & Entertainment
  {
    id: "travel_13",
    lessonNumber: 13,
    titleEn: "Cinema & Entertainment",
    titleAr: "السينما والترفيه",
    coverEmoji: "🎬",
    descriptionEn: "Buy cinema tickets, pick seats, order popcorn and snacks, and watch movie trailers with subtitles.",
    descriptionAr: "اشترِ تذاكر السينما، اختر المقاعد، اطلب الفشار والوجبات الخفيفة، وشاهد الإعلانات المترجمة.",
    keywords: [
      { eng: "Ticket", arb: "تذكرة" },
      { eng: "Row", arb: "صف المقاعد" },
      { eng: "Popcorn", arb: "فشار" },
      { eng: "Subtitles", arb: "ترجمة مكتوبة" },
      { eng: "Screen", arb: "شاشة العرض" },
      { eng: "Seat", arb: "مقعد" },
      { eng: "Trailer", arb: "إعلان الفيلم" },
      { eng: "Snacks", arb: "وجبات خفيفة" },
      { eng: "Session / Showtime", arb: "وقت العرض" },
      { eng: "Genre", arb: "نوع الفيلم" }
    ],
    text: "Let's watch an exciting action film at the cinema tonight! Check the movie showtime schedule and buy your entrance ticket online. Choose comfortable seats in row F in front of the giant IMAX screen. Before entering, buy fresh butter popcorn and cold drinks from the snack counter. During the movie trailer, make sure the subtitles are enabled. Action is my favorite film genre!",
    sentences: makeSentences([
      { eng: "How much is one cinema ticket?", arb: "كم سعر تذكرة السينما الواحدة؟", words: [["How", "كم"], ["much", "قدر"], ["is", "تكون"], ["one", "واحدة"], ["cinema", "سينما"], ["ticket", "تذكرة"]] },
      { eng: "Our seats are in row D, numbers four and five.", arb: "مقاعدنا في الصف D، رقم أربعة وخمسة.", words: [["Our", "خاصتنا"], ["seats", "مقاعد"], ["are", "تكون"], ["in", "في"], ["row", "صف"], ["D", "D"], ["numbers", "أرقام"], ["four", "أربعة"], ["and", "و"], ["five", "خمسة"]] },
      { eng: "Buy large popcorn and delicious snacks.", arb: "اشترِ فشاراً كبيراً ووجبات خفيفة لذيذة.", words: [["Buy", "اشترِ"], ["large", "كبير"], ["popcorn", "فشار"], ["and", "و"], ["delicious", "لذيذة"], ["snacks", "وجبات خفيفة"]] },
      { eng: "This foreign movie has Arabic subtitles.", arb: "هذا الفيلم الأجنبي يحتوي على ترجمة عربية.", words: [["This", "هذا"], ["foreign", "أجنبي"], ["movie", "فيلم"], ["has", "يحتوي على"], ["Arabic", "عربية"], ["subtitles", "ترجمة مكتوبة"]] },
      { eng: "What showtime session fits your evening?", arb: "ما هو وقت العرض المناسب لأمسيتك؟", words: [["What", "ما"], ["showtime", "وقت العرض"], ["session", "جلسة / عرض"], ["fits", "يقتضي / يناسب"], ["your", "خاصتك"], ["evening", "أمسية"]] },
      { eng: "I watched an awesome trailer on the screen.", arb: "شاهدت إعلاناً تشويقياً رائعاً على الشاشة.", words: [["I", "أنا"], ["watched", "شاهدت"], ["an", ""], ["awesome", "رائعاً"], ["trailer", "إعلان تشويقي"], ["on", "على"], ["the", "الـ"], ["screen", "شاشة"]] }
    ])
  },

  // 14. Museum & Sightseeing
  {
    id: "travel_14",
    lessonNumber: 14,
    titleEn: "Museum & Sightseeing",
    titleAr: "المتحف والأماكن السياحية",
    coverEmoji: "🏛️",
    descriptionEn: "Explore historical landmarks, hire audio guides, check museum opening hours, and buy entrance tickets.",
    descriptionAr: "استكشف المعالم التاريخية، استأجر الدليل الصوتي، تحقق من ساعات العمل، واشترِ تذاكر الدخول.",
    keywords: [
      { eng: "Guide", arb: "مرشد سياحي" },
      { eng: "Ticket office", arb: "شباك التذاكر" },
      { eng: "Exhibition", arb: "معرض" },
      { eng: "Photography allowed", arb: "التصوير مسموح" },
      { eng: "Audio guide", arb: "دليل صوتي" },
      { eng: "Entrance fee", arb: "رسوم الدخول" },
      { eng: "Artifact", arb: "قطعة أثرية" },
      { eng: "Closed", arb: "مغلق" },
      { eng: "Opening hours", arb: "ساعات العمل" },
      { eng: "Tour", arb: "جولة سياحية" }
    ],
    text: "Visiting historic monuments is a great vacation activity. Go to the ticket office to pay the entrance fee. You can hire a knowledgeable tour guide or rent an electronic audio guide. The museum exhibition features ancient Egyptian artifacts. Check the official opening hours because the gallery is closed on Mondays. Look at signs to see if flash photography is allowed inside.",
    sentences: makeSentences([
      { eng: "Our tour guide explained the ancient history.", arb: "شرح مرشدنا السياحي التاريخ القديم.", words: [["Our", "خاصتنا"], ["tour", "سياحية"], ["guide", "مرشد"], ["explained", "شرح"], ["the", "الـ"], ["ancient", "قديم"], ["history", "تاريخ"]] },
      { eng: "Pay the entrance fee at the ticket office.", arb: "ادفع رسوم الدخول عند شباك التذاكر.", words: [["Pay", "ادفع"], ["the", "الـ"], ["entrance fee", "رسوم الدخول"], ["at", "عند"], ["the", "الـ"], ["ticket office", "شباك التذاكر"]] },
      { eng: "Is flash photography allowed inside the exhibition?", arb: "هل التصوير بالفلاش مسموح داخل المعرض؟", words: [["Is", "هل"], ["flash", "فلاش"], ["photography", "تصوير"], ["allowed", "مسموح"], ["inside", "داخل"], ["the", "الـ"], ["exhibition", "معرض"]] },
      { eng: "Rent an audio guide for detailed commentary.", arb: "استأجر دليلاً صوتياً للتعليقات المفصلة.", words: [["Rent", "استأجر"], ["an", ""], ["audio guide", "دليل صوتي"], ["for", "لـ"], ["detailed", "مفصلة"], ["commentary", "شروحات"]] },
      { eng: "This golden artifact is thousands of years old.", arb: "هذه القطعة الأثرية الذهبية عمرها آلاف السنين.", words: [["This", "هذه"], ["golden", "ذهبية"], ["artifact", "قطعة أثرية"], ["is", "تكون"], ["thousands", "آلاف"], ["of", "من"], ["years", "سنوات"], ["old", "عمرها"]] },
      { eng: "What are the weekend museum opening hours?", arb: "ما هي ساعات عمل المتحف في عطلة نهاية الأسبوع؟", words: [["What", "ما"], ["are", "تكون"], ["the", "الـ"], ["weekend", "عطلة نهاية الأسبوع"], ["museum", "متحف"], ["opening hours", "ساعات العمل"]] }
    ])
  },

  // 15. Car Rental
  {
    id: "travel_15",
    lessonNumber: 15,
    titleEn: "Car Rental",
    titleAr: "استئجار السيارات",
    coverEmoji: "🚗",
    descriptionEn: "Rent vehicles, present driver's licenses, select insurance coverage, check mileage, and confirm return dates.",
    descriptionAr: "استأجر المركبات، قدّم رخصة القيادة، اختر التأمين، تحقق من عدد الأميال وتاريخ الإعادة.",
    keywords: [
      { eng: "Driver's license", arb: "رخصة قيادة" },
      { eng: "Insurance", arb: "تأمين" },
      { eng: "Mileage", arb: "عدد الأميال المقطوعة" },
      { eng: "Deposit", arb: "مبلغ تأمين" },
      { eng: "Fuel policy", arb: "سياسة الوقود" },
      { eng: "Keyless entry", arb: "دخول بدون مفتاح" },
      { eng: "Unlimited", arb: "غير محدود" },
      { eng: "Damage", arb: "أضرار/خدوش في السيارة" },
      { eng: "Automatic / Manual", arb: "ناقل حركة أوتوماتيكي/عادي" },
      { eng: "Return date", arb: "تاريخ الإعادة" }
    ],
    text: "Renting a car gives you ultimate freedom. Show your valid driver's license and credit card for the security deposit. Choose full insurance coverage to protect against any car damage. Decide if you prefer an automatic or manual transmission vehicle. Enjoy unlimited mileage and convenient keyless entry. Make sure you read the fuel policy carefully and respect the agreed return date.",
    sentences: makeSentences([
      { eng: "Please show your valid driver's license.", arb: "يرجى تقديم رخصة قيادتك السارية.", words: [["Please", "من فضلك"], ["show", "أظهر"], ["your", "خاصتك"], ["valid", "سارية المفعول"], ["driver's license", "رخصة قيادة"]] },
      { eng: "Full coverage insurance protects against scratch damage.", arb: "التأمين الشامل يحمي ضد أضرار الخدوش.", words: [["Full", "شامل"], ["coverage", "تغطية"], ["insurance", "تأمين"], ["protects", "يحمي"], ["against", "ضد"], ["scratch", "خدش"], ["damage", "أضرار"]] },
      { eng: "This car package includes unlimited daily mileage.", arb: "تتضمن حزمة السيارة هذه عدداً غير محدود من الأميال اليومية.", words: [["This", "هذه"], ["car", "سيارة"], ["package", "حزمة"], ["includes", "تتضمن"], ["unlimited", "غير محدود"], ["daily", "يومي"], ["mileage", "عدد الأميال"]] },
      { eng: "Do you prefer an automatic or manual gear car?", arb: "هل تفضل سيارة بنقال حركة أوتوماتيكي أم عادي؟", words: [["Do", "هل"], ["you", "أنت"], ["prefer", "تفضل"], ["an", ""], ["automatic", "أوتوماتيكي"], ["or", "أم"], ["manual", "يدوي/عادي"], ["gear", "ناقل حركة"], ["car", "سيارة"]] },
      { eng: "The car key features remote keyless entry.", arb: "يتميز مفتاح السيارة بخاصية الدخول بدون مفتاح عن بُعد.", words: [["The", "الـ"], ["car", "سيارة"], ["key", "مفتاح"], ["features", "يتميز بـ"], ["remote", "عن بعد"], ["keyless entry", "دخول بدون مفتاح"]] },
      { eng: "What is the specified car return date?", arb: "ما هو تاريخ تسليم وإعادة السيارة المحدد؟", words: [["What", "ما"], ["is", "يكون"], ["the", "الـ"], ["specified", "محدد"], ["car", "سيارة"], ["return date", "تاريخ الإعادة"]] }
    ])
  },

  // 16. Post Office
  {
    id: "travel_16",
    lessonNumber: 16,
    titleEn: "At the Post Office",
    titleAr: "في مكتب البريد",
    coverEmoji: "✉️",
    descriptionEn: "Send parcels and envelopes, buy postage stamps, track shipping numbers, and specify receivers.",
    descriptionAr: "أرسل الطرود والظروف، اشترِ طوابع البريد، تتبع الشحنات، وحدد المرسل والمستلم.",
    keywords: [
      { eng: "Parcel", arb: "طرد" },
      { eng: "Envelope", arb: "ظرف" },
      { eng: "Stamp", arb: "طابع بريد" },
      { eng: "Shipping", arb: "شحن" },
      { eng: "Weight", arb: "الوزن" },
      { eng: "Receiver", arb: "المستلم" },
      { eng: "Sender", arb: "المرسل" },
      { eng: "Express delivery", arb: "توصيل سريع" },
      { eng: "Tracking number", arb: "رقم تتبع الشحنة" },
      { eng: "P.O. Box", arb: "صندوق بريد" }
    ],
    text: "I went to the post office to send a heavy parcel and a letter envelope abroad. The postal clerk weighed the box to calculate the exact shipping cost based on weight. I bought a commemorative postage stamp and wrote the sender and receiver addresses clearly. I chose express delivery for fast arrival and received a tracking number to follow the package to the P.O. Box.",
    sentences: makeSentences([
      { eng: "I want to ship a small parcel to London.", arb: "أريد شحن طرد صغير إلى لندن.", words: [["I", "أنا"], ["want", "أريد"], ["to", "أن"], ["ship", "أشحن"], ["a", ""], ["small", "صغير"], ["parcel", "طرد"], ["to", "إلى"], ["London", "لندن"]] },
      { eng: "Put the letter inside a clean paper envelope.", arb: "ضع الرسالة داخل ظرف ورقي نظيف.", words: [["Put", "ضع"], ["the", "الـ"], ["letter", "رسالة"], ["inside", "داخل"], ["a", ""], ["clean", "نظيف"], ["paper", "ورقي"], ["envelope", "ظرف"]] },
      { eng: "Stick a postage stamp on the top right corner.", arb: "ألصق طابع بريد على الزاوية اليمنى العليا.", words: [["Stick", "ألصق"], ["a", ""], ["postage", "بريدي"], ["stamp", "طابع"], ["on", "على"], ["the", "الـ"], ["top", "أعلى"], ["right", "يمين"], ["corner", "زاوية"]] },
      { eng: "The postal worker checked the parcel weight.", arb: "تحقق موظف البريد من وزن الطرد.", words: [["The", "الـ"], ["postal", "بريد"], ["worker", "عامل / موظف"], ["checked", "تحقق من"], ["the", "الـ"], ["parcel", "طرد"], ["weight", "وزن"]] },
      { eng: "Use express delivery for next-day shipping.", arb: "استخدم التوصيل السريع للشحن في اليوم التالي.", words: [["Use", "استخدم"], ["express delivery", "توصيل سريع"], ["for", "لـ"], ["next-day", "اليوم التالي"], ["shipping", "شحن"]] },
      { eng: "Use your tracking number to trace your box online.", arb: "استخدم رقم التتبع لمتابعة صندوقك عبر الإنترنت.", words: [["Use", "استخدم"], ["your", "خاصتك"], ["tracking number", "رقم التتبع"], ["to", "لـ"], ["trace", "تتبع"], ["your", "خاصتك"], ["box", "صندوق"], ["online", "عبر الإنترنت"]] }
    ])
  },

  // 17. Real Estate & Housing
  {
    id: "travel_17",
    lessonNumber: 17,
    titleEn: "Real Estate & Housing",
    titleAr: "استئجار شقة أو سكن",
    coverEmoji: "🏠",
    descriptionEn: "Rent apartments, negotiate leases, pay deposits, understand utilities, and deal with maintenance.",
    descriptionAr: "استأجر شقاقاً، تفاوض على عقود الإيجار، ادفع التأمين، افهم الفواتير والصيانة.",
    keywords: [
      { eng: "Rent", arb: "إيجار" },
      { eng: "Deposit", arb: "مبلغ التأمين" },
      { eng: "Utilities", arb: "فواتير الخدمات مثل الماء والكهرباء" },
      { eng: "Landlord", arb: "صاحب الشقة/المؤجر" },
      { eng: "Tenant", arb: "المستأجر" },
      { eng: "Lease agreement", arb: "عقد الإيجار" },
      { eng: "Furnished", arb: "مفروش" },
      { eng: "Unfurnished", arb: "غير مفروش" },
      { eng: "Maintenance", arb: "صيانة" },
      { eng: "Notice period", arb: "فترة الإنذار للإخلاء" }
    ],
    text: "Looking for an apartment to rent requires signing a legal lease agreement. The landlord and new tenant agreed on the monthly rent price. The tenant paid a security deposit upfront before moving into the modern furnished flat. Monthly utilities like water, gas, and electricity are billed separately. The property manager handles free plumbing maintenance, and the contract specifies a one-month notice period before moving out.",
    sentences: makeSentences([
      { eng: "How much is the monthly rent for this flat?", arb: "كم يبلغ الإيجار الشهري لهذه الشقة؟", words: [["How", "كم"], ["much", "قدر"], ["is", "يكون"], ["the", "الـ"], ["monthly", "شهري"], ["rent", "إيجار"], ["for", "لـ"], ["this", "هذه"], ["flat", "شقة"]] },
      { eng: "Sign the lease agreement with the landlord.", arb: "وقع عقد الإيجار مع صاحب الشقة.", words: [["Sign", "وقع"], ["the", "الـ"], ["lease agreement", "عقد الإيجار"], ["with", "مع"], ["the", "الـ"], ["landlord", "صاحب الشقة"]] },
      { eng: "Is this apartment fully furnished or unfurnished?", arb: "هل هذه الشقة مفروشة بالكامل أم غير مفروشة؟", words: [["Is", "هل"], ["this", "هذه"], ["apartment", "شقة"], ["fully", "بالكامل"], ["furnished", "مفروشة"], ["or", "أم"], ["unfurnished", "غير مفروشة"]] },
      { eng: "Water and electricity utilities are included in rent.", arb: "فواتير المياه والكهرباء مشمولة في الإيجار.", words: [["Water", "ماء"], ["and", "و"], ["electricity", "كهرباء"], ["utilities", "فواتير الخدمات"], ["are", "تكون"], ["included", "مشمولة"], ["in", "في"], ["rent", "إيجار"]] },
      { eng: "Call building maintenance for air conditioner repair.", arb: "اتصل بصيانة المبنى لإصلاح المكيف.", words: [["Call", "اتصل بـ"], ["building", "مبنى"], ["maintenance", "صيانة"], ["for", "لـ"], ["air conditioner", "مكيف الهواء"], ["repair", "إصلاح"]] },
      { eng: "Give a 30-day notice period before leaving.", arb: "قدم فترة إنذار مدتها 30 يوماً قبل المغادرة.", words: [["Give", "قدم"], ["a", ""], ["30-day", "30 يوماً"], ["notice period", "فترة إنذار"], ["before", "قبل"], ["leaving", "مغادرة"]] }
    ])
  },

  // 18. Bookstore & Stationery
  {
    id: "travel_18",
    lessonNumber: 18,
    titleEn: "Bookstore & Stationery",
    titleAr: "مكتبة الكتب والقرطاسية",
    coverEmoji: "📚",
    descriptionEn: "Buy novels, notebooks, pens, highlighters, erasers, and bestsellers in various book sections.",
    descriptionAr: "اشترِ الروايات، الدفاتير، الأقلام، المظهلات، والممحاة والكتب الأكثر مبيعاً في أقسام الكتب.",
    keywords: [
      { eng: "Novel", arb: "رواية" },
      { eng: "Pen", arb: "قلم حبر جاف" },
      { eng: "Notebook", arb: "دفتر ملاحظات" },
      { eng: "Section", arb: "قسم الكتب" },
      { eng: "Hardcover / Paperback", arb: "غلاف مقوى / غلاف ورقي" },
      { eng: "Bestseller", arb: "الأكثر مبيعاً" },
      { eng: "Eraser", arb: "ممحاة/محاية" },
      { eng: "Pencil", arb: "قلم رصاص" },
      { eng: "Highlighter", arb: "قلم تظليل" },
      { eng: "Author", arb: "مؤلف/كاتب" }
    ],
    text: "I love spending my weekends browsing in the quiet bookstore. Walk to the fiction section to find the latest bestseller novel by a famous international author. You can choose between a sturdy hardcover or a light paperback edition. Head to the stationery department to buy a blue ink pen, a wooden pencil, a soft rubber eraser, a yellow highlighter marker, and a grid notebook for study notes.",
    sentences: makeSentences([
      { eng: "I am reading a bestselling novel by my favorite author.", arb: "أنا أقرأ رواية أكثر مبيعاً لكاتبي المفضل.", words: [["I", "أنا"], ["am", "أكون"], ["reading", "أقرأ"], ["a", ""], ["bestselling", "الأكثر مبيعاً"], ["novel", "رواية"], ["by", "لـ"], ["my", "خاصتي"], ["favorite", "مفضل"], ["author", "مؤلف"]] },
      { eng: "Where is the language learning book section?", arb: "أين يقع قسم كتب تعلم اللغات؟", words: [["Where", "أين"], ["is", "يكون"], ["the", "الـ"], ["language", "لغة"], ["learning", "تعلم"], ["book", "كتاب"], ["section", "قسم"]] },
      { eng: "Do you prefer a hardcover or paperback book?", arb: "هل تفضل كتاباً بغلاف مقوى أم ورقي؟", words: [["Do", "هل"], ["you", "أنت"], ["prefer", "تفضل"], ["a", ""], ["hardcover", "غلاف مقوى"], ["or", "أم"], ["paperback", "غلاف ورقي"], ["book", "كتاب"]] },
      { eng: "Buy a notebook, pen, and yellow highlighter for class.", arb: "اشترِ دفتر ملاحظات، قلماً، وقلم تظليل أصفر للحصة.", words: [["Buy", "اشترِ"], ["a", ""], ["notebook", "دفتر ملاحظات"], ["pen", "قلم"], ["and", "و"], ["yellow", "أصفر"], ["highlighter", "قلم تظليل"], ["for", "لـ"], ["class", "حصة"]] },
      { eng: "Erase pencil mistakes using a soft eraser.", arb: "امحُ أخطاء قلم الرصاص باستخدام ممحاة ناعمة.", words: [["Erase", "امحُ"], ["pencil", "قلم رصاص"], ["mistakes", "أخطاء"], ["using", "باستخدام"], ["a", ""], ["soft", "ناعمة"], ["eraser", "ممحاة"]] }
    ])
  },

  // 19. Gym & Fitness Center
  {
    id: "travel_19",
    lessonNumber: 19,
    titleEn: "Gym & Fitness Center",
    titleAr: "صالة اللياقة البدنية الجيم",
    coverEmoji: "🏋️",
    descriptionEn: "Join gym memberships, work out on treadmills and dumbbells, store bags in lockers, and train with personal trainers.",
    descriptionAr: "انضم لعضوية الجيم، تمرن على أجهزة المشي والأوزان، احفظ حقيبتك في الخزانة، وتمرن مع مدرب.",
    keywords: [
      { eng: "Membership", arb: "عضوية" },
      { eng: "Trainer", arb: "مدرب" },
      { eng: "Equipment", arb: "معدات رياضية" },
      { eng: "Locker", arb: "خزانة ملابس" },
      { eng: "Dumbbells", arb: "أوزان حرة / دمبلز" },
      { eng: "Treadmill", arb: "جهاز المشي الكهربائي" },
      { eng: "Workout", arb: "تمرين رياضي" },
      { eng: "Schedule", arb: "جدول حصص اللياقة" },
      { eng: "Locker room", arb: "غرفة تبديل الملابس" },
      { eng: "Stamina / Cardio", arb: "كارديو / لياقة قلبية" }
    ],
    text: "Staying fit during travel is essential. Sign up for a monthly gym membership at the fitness center. Change your clothes in the locker room and lock your belongings in a personal locker. Start your daily workout session with twenty minutes on the treadmill for cardio stamina. Then, lift heavy dumbbells and use resistance training equipment guided by a professional personal trainer according to the weekly schedule.",
    sentences: makeSentences([
      { eng: "I renewed my gym membership for three months.", arb: "جددت عضويتي في الجيم لمدة ثلاثة أشهر.", words: [["I", "أنا"], ["renewed", "جددت"], ["my", "خاصتي"], ["gym", "جيم"], ["membership", "عضوية"], ["for", "لـ"], ["three", "ثلاثة"], ["months", "أشهر"]] },
      { eng: "Store your clothes safely inside the locker room.", arb: "احفظ ملابسك بأمان داخل غرفة تبديل الملابس.", words: [["Store", "احفظ"], ["your", "خاصتك"], ["clothes", "ملابس"], ["safely", "بأمان"], ["inside", "داخل"], ["the", "الـ"], ["locker room", "غرفة تبديل الملابس"]] },
      { eng: "Run for thirty minutes on the treadmill for cardio stamina.", arb: "اركض لمدة ثلاثين دقيقة على جهاز المشي للياقة القلبية.", words: [["Run", "اركض"], ["for", "لـ"], ["thirty", "ثلاثين"], ["minutes", "دقائق"], ["on", "على"], ["the", "الـ"], ["treadmill", "جهاز المشي"], ["for", "لـ"], ["cardio", "تمارين القلب"], ["stamina", "لياقة / قدرة تحمل"]] },
      { eng: "The personal trainer demonstrated how to lift dumbbells.", arb: "عرض المدرب الشخصي كيفية رفع الأوزان الحرة.", words: [["The", "الـ"], ["personal", "شخصي"], ["trainer", "مدرب"], ["demonstrated", "عرض / أوضح"], ["how", "كيفية"], ["to", "أن"], ["lift", "يرفع"], ["dumbbells", "أوزان حرة / دمبلز"]] },
      { eng: "Clean all fitness equipment after your workout.", arb: "نظّف جميع المعدات الرياضية بعد تمرينك.", words: [["Clean", "نظّف"], ["all", "جميع"], ["fitness", "لياقة"], ["equipment", "معدات"], ["after", "بعد"], ["your", "خاصتك"], ["workout", "تمرين"]] }
    ])
  },

  // 20. Passport Control / Immigration
  {
    id: "travel_20",
    lessonNumber: 20,
    titleEn: "Passport Control & Immigration",
    titleAr: "المطار والمعبر الحدودي والجوازات",
    coverEmoji: "🛂",
    descriptionEn: "Answer immigration questions, declare items, show return tickets and visa stamps, and confirm stay duration.",
    descriptionAr: "أجب عن أسئلة ضابط الجوازات والهجرة، أقر عن الأغراض، أظهر تذكرة العودة والفيزا وختم الدخول.",
    keywords: [
      { eng: "Purpose of visit", arb: "غرض الزيارة" },
      { eng: "Tourist", arb: "سائح" },
      { eng: "Business", arb: "عمل / تجارة" },
      { eng: "Stay duration", arb: "مدة الإقامة" },
      { eng: "Immigration officer", arb: "ضابط الجوازات والهجرة" },
      { eng: "Stamp", arb: "ختم الدخول" },
      { eng: "Visa", arb: "تأشيرة الدخول" },
      { eng: "Return ticket", arb: "تذكرة العودة" },
      { eng: "Hotel reservation", arb: "حجز الفندق - للتحقق" },
      { eng: "Declaration", arb: "الإقرار الجمركي" }
    ],
    text: "At passport control, line up to speak with the immigration officer. Hand over your valid passport and official entry visa. The officer will ask about the main purpose of your visit—whether you enter as a tourist or on commercial business. State your intended stay duration and present proof of your return ticket and hotel reservation confirmation. Complete your customs declaration form before receiving your official entry stamp.",
    sentences: makeSentences([
      { eng: "What is the purpose of your visit?", arb: "ما هو غرض زيارتك؟", words: [["What", "ما"], ["is", "يكون"], ["the", "الـ"], ["purpose", "غرض"], ["of", "من / لـ"], ["your", "خاصتك"], ["visit", "زيارة"]] },
      { eng: "I am visiting as a tourist for two weeks.", arb: "أنا أزور كسائح لمدة أسبوعين.", words: [["I", "أنا"], ["am", "أكون"], ["visiting", "زائراً"], ["as", "كـ"], ["a", ""], ["tourist", "سائح"], ["for", "لـ"], ["two", "اثنان"], ["weeks", "أسابيع"]] },
      { eng: "My stay duration will be ten days.", arb: "ستكون مدة إقامتي عشرة أيام.", words: [["My", "خاصتي"], ["stay duration", "مدة الإقامة"], ["will", "سوف"], ["be", "تكون"], ["ten", "عشرة"], ["days", "أيام"]] },
      { eng: "Show your return ticket and hotel reservation.", arb: "أظهر تذكرة العودة وحجز الفندق.", words: [["Show", "أظهر"], ["your", "خاصتك"], ["return ticket", "تذكرة العودة"], ["and", "و"], ["hotel reservation", "حجز الفندق"]] },
      { eng: "The immigration officer stamped my visa.", arb: "ختم ضابط الجوازات على تأشيرتي.", words: [["The", "الـ"], ["immigration officer", "ضابط الجوازات والهجرة"], ["stamped", "ختم"], ["my", "خاصتي"], ["visa", "تأشيرة الدخول"]] },
      { eng: "Fill out the customs declaration form.", arb: "اطبع واملأ نموذج الإقرار الجمركي.", words: [["Fill out", "املأ"], ["the", "الـ"], ["customs declaration", "الإقرار الجمركي"], ["form", "نموذج"]] }
    ])
  },

  // 21. Cinema / Movie Theater
  {
    id: "travel_21",
    lessonNumber: 21,
    titleEn: "At the Cinema",
    titleAr: "في السينما والمسرح السينمائي",
    coverEmoji: "🍿",
    descriptionEn: "Buy movie tickets, select seating, order popcorn and soft drinks, and check screening showtimes.",
    descriptionAr: "اشترِ تذاكر السينما، اختر المقاعد، اطلب الفشار والمشروبات، وتحقق من مواعيد العرض.",
    keywords: [
      { eng: "Movie ticket", arb: "تذكرة سينما" },
      { eng: "Popcorn", arb: "فشار" },
      { eng: "Screen", arb: "شاشة العرض" },
      { eng: "Showtime", arb: "موعد العرض" },
      { eng: "Row / Seat", arb: "صف / مقعد" },
      { eng: "Box office", arb: "شباك التذاكر" },
      { eng: "Trailer", arb: "إعلان الفيلم" },
      { eng: "3D Glasses", arb: "نظارات ثلاثية الأبعاد" },
      { eng: "Concession stand", arb: "كشك المبيعات والمشروبات" },
      { eng: "Subtitles", arb: "ترجمة الشاشة" }
    ],
    text: "Visiting the cinema is a great way to enjoy a night out. Head to the box office or automated kiosk to buy your movie ticket. Choose your preferred row and seat number before heading to the screening hall. Stop at the concession stand to order a large bucket of salty popcorn and a cold soft drink. Check the movie showtime on the digital display, put on your 3D glasses if required, watch the upcoming movie trailers, and enjoy the English subtitles.",
    sentences: makeSentences([
      { eng: "I bought two tickets for the 8 PM movie showtime.", arb: "اشتريت تذكرتين لموعد عرض الفيلم في الساعة 8 مساءً.", words: [["I", "أنا"], ["bought", "اشتريت"], ["two", "اثنتين"], ["tickets", "تذاكر"], ["for", "لـ"], ["the", "الـ"], ["8 PM", "الثامنة مساءً"], ["movie", "فيلم"], ["showtime", "موعد عرض"]] },
      { eng: "Which row and seat number do you prefer?", arb: "أي صف ورقم مقعد تفضل؟", words: [["Which", "أي"], ["row", "صف"], ["and", "و"], ["seat", "مقعد"], ["number", "رقم"], ["do", "هل"], ["you", "أنت"], ["prefer", "تفضل"]] },
      { eng: "Let us get popcorn and a drink at the concession stand.", arb: "لنحصل على الفشار ومشروب عند كشك المبيعات.", words: [["Let us", "دعنا"], ["get", "نحصل على"], ["popcorn", "فشار"], ["and", "و"], ["a", ""], ["drink", "مشروب"], ["at", "عند"], ["the", "الـ"], ["concession stand", "كشك المبيعات"]] },
      { eng: "Wear 3D glasses to watch the action scene.", arb: "ارتدِ النظارات ثلاثية الأبعاد لمشاهدة مشهد الأكشن.", words: [["Wear", "ارتدِ"], ["3D glasses", "نظارات ثلاثية الأبعاد"], ["to", "لـ"], ["watch", "مشاهدة"], ["the", "الـ"], ["action", "أكشن"], ["scene", "مشهد"]] },
      { eng: "The movie has clear English subtitles on the screen.", arb: "الفيلم يحتوي على ترجمة إنجليزية واضحة على الشاشة.", words: [["The", "الـ"], ["movie", "فيلم"], ["has", "يملك / به"], ["clear", "واضحة"], ["English", "إنجليزية"], ["subtitles", "ترجمة شاشة"], ["on", "على"], ["the", "الـ"], ["screen", "شاشة"]] }
    ])
  },

  // 22. Car Rental Agency
  {
    id: "travel_22",
    lessonNumber: 22,
    titleEn: "Car Rental Agency",
    titleAr: "في شركة تأجير السيارات",
    coverEmoji: "🚗",
    descriptionEn: "Rent a vehicle, check driver's licenses, select insurance coverage, inspect fuel levels, and return cars.",
    descriptionAr: "استأجر سيارة، استعرض رخصة القيادة، اختر التأمين المناسب، افحص مستوى الوقود، وأعد السيارة.",
    keywords: [
      { eng: "Driver's license", arb: "رخصة قيادة" },
      { eng: "Rental agreement", arb: "عقد الإيجار" },
      { eng: "Full insurance", arb: "تأمين شامل" },
      { eng: "Deposit", arb: "عربون / مبلغ التأمين" },
      { eng: "GPS navigation", arb: "نظام الملاحة GPS" },
      { eng: "Fuel tank", arb: "خزان الوقود" },
      { eng: "Pick-up / Drop-off", arb: "استلام / تسليم السيارة" },
      { eng: "Compact / SUV", arb: "سيارة صغيرة / سيارة دفع رباعي" },
      { eng: "Automatic transmission", arb: "ناقل حركة أوتوماتيكي" },
      { eng: "Roadside assistance", arb: "خدمة المساعدة على الطريق" }
    ],
    text: "Renting a car gives you full freedom during your trip. Present your international driver's license and credit card at the rental agency counter. Read the rental agreement carefully and select full insurance coverage for peace of mind. Choose between an economical compact car or a spacious SUV with automatic transmission and GPS navigation. Before pick-up, inspect the body for scratches, check the fuel tank, and confirm the drop-off location and time.",
    sentences: makeSentences([
      { eng: "Show your driver's license to sign the rental agreement.", arb: "أظهر رخصة قيادتك لتوقيع عقد الإيجار.", words: [["Show", "أظهر"], ["your", "خاصتك"], ["driver's license", "رخصة القيادة"], ["to", "لـ"], ["sign", "توقيع"], ["the", "الـ"], ["rental agreement", "عقد الإيجار"]] },
      { eng: "I prefer an automatic compact car with GPS navigation.", arb: "أفضل سيارة صغيرة أوتوماتيكية مع نظام ملاحة GPS.", words: [["I", "أنا"], ["prefer", "أفضل"], ["an", ""], ["automatic", "أوتوماتيكية"], ["compact car", "سيارة صغيرة"], ["with", "مع"], ["GPS navigation", "نظام ملاحة GPS"]] },
      { eng: "Is full insurance coverage included in the daily price?", arb: "هل التأمين الشامل مشمول في السعر اليومي؟", words: [["Is", "هل"], ["full insurance", "تأمين شامل"], ["coverage", "تغطية"], ["included", "مشمول"], ["in", "في"], ["the", "الـ"], ["daily", "يومي"], ["price", "سعر"]] },
      { eng: "Inspect the car body before driving off.", arb: "افحص هيكل السيارة قبل الانطلاق بها.", words: [["Inspect", "افحص"], ["the", "الـ"], ["car body", "هيكل السيارة"], ["before", "قبل"], ["driving off", "الانطلاق بالسيارة"]] },
      { eng: "Return the car with a full fuel tank at drop-off.", arb: "أعد السيارة بخزان وقود ممتلئ عند التسليم.", words: [["Return", "أعد"], ["the", "الـ"], ["car", "سيارة"], ["with", "بـ"], ["a", ""], ["full", "ممتلئ"], ["fuel tank", "خزان وقود"], ["at", "عند"], ["drop-off", "تسليم السيارة"]] }
    ])
  },

  // 23. Train Station & Metro
  {
    id: "travel_23",
    lessonNumber: 23,
    titleEn: "Train Station & Metro",
    titleAr: "في محطة القطار وشبكة المترو",
    coverEmoji: "🚆",
    descriptionEn: "Navigate platforms, tap transit cards, check train timetables, and board express trains.",
    descriptionAr: "تنقل بين أرصفة المحطة، استخدم بطاقة المواصلات، تحقق من مواعيد القطارات، واركب القطار السريع.",
    keywords: [
      { eng: "Platform", arb: "رصيف المحطة" },
      { eng: "Timetable / Schedule", arb: "جدول مواعيد القطارات" },
      { eng: "Transit card", arb: "بطاقة مواصلات" },
      { eng: "Express train", arb: "قطار سريع" },
      { eng: "Round trip", arb: "ذهاب وإياد" },
      { eng: "Carriage / Car", arb: "عربة القطار" },
      { eng: "Ticket barrier", arb: "بوابة التذاكر الذكية" },
      { eng: "Announcement", arb: "إعلان صوتي بالمحطة" },
      { eng: "Track", arb: "مسار/سكة القطار" },
      { eng: "Transfer / Change trains", arb: "تبديل/تغيير القطار" }
    ],
    text: "Public transit in major cities is fast and convenient. Tap your reloadable transit card at the ticket barrier to enter the metro station. Consult the digital timetable to find out which platform your express train departs from. Listen carefully to the loudspeaker announcements for any platform changes. Board the correct carriage, find a comfortable seat, and prepare to transfer to line two if you need to change trains.",
    sentences: makeSentences([
      { eng: "Which platform does the express train depart from?", arb: "من أي رصيف يغادر القطار السريع؟", words: [["Which", "أي"], ["platform", "رصيف"], ["does", "هل"], ["the", "الـ"], ["express train", "قطار سريع"], ["depart", "يغادر"], ["from", "من"]] },
      { eng: "Tap your transit card on the ticket barrier to enter.", arb: "امسح بطاقة المواصلات الخاصة بك على بوابة التذاكر للدخول.", words: [["Tap", "امسح / اضغط"], ["your", "خاصتك"], ["transit card", "بطاقة مواصلات"], ["on", "على"], ["the", "الـ"], ["ticket barrier", "بوابة التذاكر"], ["to", "لـ"], ["enter", "الدخول"]] },
      { eng: "Check the timetable for the next arrival time.", arb: "تحقق من جدول المواعيد لمعرفة وقت الوصول القادم.", words: [["Check", "تحقق من"], ["the", "الـ"], ["timetable", "جدول المواعيد"], ["for", "لـ"], ["the", "الـ"], ["next", "القادم"], ["arrival", "وصول"], ["time", "وقت"]] },
      { eng: "Change trains at the central transfer station.", arb: "قم بتغيير القطارات في محطة التحويل المركزية.", words: [["Change", "غير"], ["trains", "قطارات"], ["at", "في"], ["the", "الـ"], ["central", "مركزية"], ["transfer station", "محطة تحويل"]] },
      { eng: "Mind the gap between the train carriage and platform.", arb: "انتبه للفراغ بين عربة القطار ورصيف المحطة.", words: [["Mind", "انتبه لـ"], ["the", "الـ"], ["gap", "فراغ"], ["between", "بين"], ["the", "الـ"], ["train carriage", "عربة القطار"], ["and", "و"], ["platform", "رصيف"]] }
    ])
  },

  // 24. Dental Clinic & Medical Center
  {
    id: "travel_24",
    lessonNumber: 24,
    titleEn: "Dental Clinic & Medical Center",
    titleAr: "في عيادة الأسنان والمركز الطبي",
    coverEmoji: "🦷",
    descriptionEn: "Describe symptoms, book medical checkups, receive prescriptions, and handle health emergencies.",
    descriptionAr: "اشرح الأعراض المرضية، احجز موعد كشف، استلم الوصفة الطبية، وتعامل مع الحالات الطبية.",
    keywords: [
      { eng: "Toothache", arb: "ألم الأسنان" },
      { eng: "Appointment", arb: "موعد كشف طبي" },
      { eng: "Dentist / Doctor", arb: "طبيب أسنان / طبيب" },
      { eng: "Prescription", arb: "وصفة طبية" },
      { eng: "Painkiller", arb: "مسكن آلام" },
      { eng: "Examination", arb: "فحص / كشف طبي" },
      { eng: "Cavity", arb: "تسوس أسنان" },
      { eng: "Symptom", arb: "عرض مرضي" },
      { eng: "Medical insurance", arb: "تأمين طبي" },
      { eng: "Waiting room", arb: "غرفة الانتظار" }
    ],
    text: "If you feel sudden health trouble while traveling, visit a medical center or dental clinic. Call ahead to schedule an urgent appointment. Relax in the waiting room until the doctor calls your name. Explain your symptoms clearly, such as a sharp toothache or fever. The dentist will perform a detailed examination to check for cavities. Afterward, receive a written prescription for effective painkillers and antibiotics from the nearby pharmacy.",
    sentences: makeSentences([
      { eng: "I need an urgent appointment with the dentist today.", arb: "أحتاج إلى موعد عاجل مع طبيب الأسنان اليوم.", words: [["I", "أنا"], ["need", "أحتاج"], ["an", ""], ["urgent", "عاجل"], ["appointment", "موعد"], ["with", "مع"], ["the", "الـ"], ["dentist", "طبيب أسنان"], ["today", "اليوم"]] },
      { eng: "I have a severe toothache and need a painkiller.", arb: "لدي ألم شديد في الأسنان وأحتاج إلى مسكن آلام.", words: [["I", "أنا"], ["have", "أملك / لدي"], ["a", ""], ["severe", "شديد"], ["toothache", "ألم أسنان"], ["and", "و"], ["need", "أحتاج"], ["a", ""], ["painkiller", "مسكن آلام"]] },
      { eng: "The doctor will examine your teeth for cavities.", arb: "سيفحص الطبيب أسنانك للتأكد من وجود تسوس.", words: [["The", "الـ"], ["doctor", "طبيب"], ["will", "سوف"], ["examine", "يفحص"], ["your", "خاصتك"], ["teeth", "أسنان"], ["for", "لـ"], ["cavities", "تسوس"]] },
      { eng: "Please take this prescription to the nearby pharmacy.", arb: "يرجى أخذ هذه الوصفة الطبية إلى الصيدلية القريبة.", words: [["Please", "من فضلك"], ["take", "خذ"], ["this", "هذه"], ["prescription", "وصفة طبية"], ["to", "إلى"], ["the", "الـ"], ["nearby", "قريبة"], ["pharmacy", "صيدلية"]] },
      { eng: "Does your medical insurance cover dental treatment?", arb: "هل يغطي تأمينك الطبي علاج الأسنان؟", words: [["Does", "هل"], ["your", "خاصتك"], ["medical insurance", "تأمين طبي"], ["cover", "يغطي"], ["dental treatment", "علاج الأسنان"]] }
    ])
  },

  // 25. Bakery & Pastry Shop
  {
    id: "travel_25",
    lessonNumber: 25,
    titleEn: "Bakery & Pastry Shop",
    titleAr: "في المخبز ومتجر الحلويات والمخبوزات",
    coverEmoji: "🥐",
    descriptionEn: "Order fresh bread, croissants, pastries, custom cakes, and espresso coffee.",
    descriptionAr: "اطلب الخبز الطازج، الكرواسون، الحلويات والمخبوزات، الكعك المخصص، والقهوة.",
    keywords: [
      { eng: "Fresh bread", arb: "خبز طازج" },
      { eng: "Croissant", arb: "كرواسون" },
      { eng: "Pastry", arb: "فطائر وحلويات" },
      { eng: "Cake", arb: "كعكة / كيك" },
      { eng: "Baker", arb: "خباز" },
      { eng: "Whole wheat", arb: "قمح كامل / بر" },
      { eng: "Glazed", arb: "مغلف بالسكر" },
      { eng: "Tongs", arb: "ملاقط المخبوزات" },
      { eng: "Oven", arb: "فرن" },
      { eng: "Slice", arb: "شريحة" }
    ],
    text: "Nothing smells better than a warm neighborhood bakery in the morning. Ask the friendly baker for a freshly baked loaf of sourdough or whole wheat bread. Browse the glass display case filled with buttery croissants, fruit tarts, and chocolate glazed pastries. Use tongs to place your items on a clean tray. You can also order a slice of birthday cake or a dozen fresh rolls packaged neatly to take away.",
    sentences: makeSentences([
      { eng: "I would like two butter croissants and whole wheat bread.", arb: "أرغب في قطعتين كرواسون بالزبدة وخبز قمح كامل.", words: [["I", "أنا"], ["would like", "أرغب في"], ["two", "اثنتين"], ["butter", "زبدة"], ["croissants", "كرواسون"], ["and", "و"], ["whole wheat", "قمح كامل"], ["bread", "خبز"]] },
      { eng: "Is this chocolate pastry freshly baked today?", arb: "هل هذه الفطيرة بالشوكولاتة مخبوزة طازجة اليوم؟", words: [["Is", "هل"], ["this", "هذه"], ["chocolate", "شوكولاتة"], ["pastry", "فطيرة"], ["freshly", "طازجة"], ["baked", "مخبوزة"], ["today", "اليوم"]] },
      { eng: "Can I order a custom birthday cake for tomorrow?", arb: "هل يمكنني طلب كعكة عيد ميلاد مخصصة للغد؟", words: [["Can", "هل يمكن"], ["I", "أنا"], ["order", "أطلب"], ["a", ""], ["custom", "مخصصة"], ["birthday cake", "كعكة عيد ميلاد"], ["for", "لـ"], ["tomorrow", "الغد"]] },
      { eng: "Use the metal tongs to pick your pastries.", arb: "استخدم الملاقط المعدنية لالتقاط مخبوزاتك.", words: [["Use", "استخدم"], ["the", "الـ"], ["metal", "معدنية"], ["tongs", "ملاقط"], ["to", "لـ"], ["pick", "التقاط"], ["your", "خاصتك"], ["pastries", "مخبوزات"]] },
      { eng: "Pack half a dozen cinnamon rolls to go, please.", arb: "غلف نصف درزن من لفائف القرفة للأخذ معاً، من فضلك.", words: [["Pack", "غلف / احزم"], ["half a dozen", "نصف درزن"], ["cinnamon rolls", "لفائف القرفة"], ["to go", "للذهاب / سفري"], ["please", "من فضلك"]] }
    ])
  },

  // 26. Gas Station & Highway Rest Stop
  {
    id: "travel_26",
    lessonNumber: 26,
    titleEn: "Gas Station & Highway Rest Stop",
    titleAr: "في محطة الوقود واستراحة الطريق السريع",
    coverEmoji: "⛽",
    descriptionEn: "Refuel vehicles, check tire pressure, purchase road snacks, and utilize highway services.",
    descriptionAr: "تزود بالوقود، افحص ضغط الإطارات، اشترِ وجبات خفيفة للرحلة، واستفد من خدمات الطريق السريع.",
    keywords: [
      { eng: "Gas pump", arb: "مضخة الوقود" },
      { eng: "Unleaded gasoline", arb: "بنزين خالي من الرصاص" },
      { eng: "Full tank", arb: "تعبئة فل / خزان ممتلئ" },
      { eng: "Tire pressure", arb: "ضغط الإطارات" },
      { eng: "Windshield washer", arb: "منظف زجاج السيارة" },
      { eng: "Restroom", arb: "دورات المياه" },
      { eng: "Convenience store", arb: "متجر المحطة" },
      { eng: "Highway", arb: "طريق سريع" },
      { eng: "Snack", arb: "وجبة خفيفة" },
      { eng: "EV charging station", arb: "شاحن سيارات كهربائية" }
    ],
    text: "During long road trips, pulling into a gas station rest stop is essential. Drive up to the gas pump and select unleaded gasoline or diesel. Ask the attendant for a full tank or operate the self-service pump using your credit card. Check your vehicle's tire pressure at the air pump station and clean your dusty windshield. Visit the 24/7 convenience store to grab cold beverages, road trip snacks, and use the clean highway restrooms.",
    sentences: makeSentences([
      { eng: "Fill it up with unleaded gasoline, please.", arb: "عّبئ الخزان بالكامل ببنزين خالي من الرصاص، من فضلك.", words: [["Fill", "عّبئ"], ["it", "هو"], ["up", "بالكامل"], ["with", "بـ"], ["unleaded gasoline", "بنزين خالي من الرصاص"], ["please", "من فضلك"]] },
      { eng: "Where is the air pump to check my tire pressure?", arb: "أين تقع مضخة الهواء لفحص ضغط إطاراتي؟", words: [["Where", "أين"], ["is", "تكون"], ["the", "الـ"], ["air pump", "مضخة الهواء"], ["to", "لـ"], ["check", "فحص"], ["my", "خاصتي"], ["tire pressure", "ضغط الإطارات"]] },
      { eng: "Let us stop at the next rest area for snacks.", arb: "لنقف في منطقة الاستراحة القادمة للوجبات الخفيفة.", words: [["Let us", "دعنا"], ["stop", "نقف"], ["at", "في"], ["the", "الـ"], ["next", "القادمة"], ["rest area", "منطقة استراحة"], ["for", "لـ"], ["snacks", "وجبات خفيفة"]] },
      { eng: "The gas station convenience store is open 24 hours.", arb: "متجر محطة الوقود مفتوح على مدار 24 ساعة.", words: [["The", "الـ"], ["gas station", "محطة وقود"], ["convenience store", "متجر المستلزمات"], ["is", "يكون"], ["open", "مفتوحاً"], ["24 hours", "24 ساعة"]] },
      { eng: "Clean the front windshield using the squeegee.", arb: "نظف الزجاج الأمامي للسيارة باستخدام الممسحة.", words: [["Clean", "نظف"], ["the", "الـ"], ["front", "أمامي"], ["windshield", "زجاج السيارة"], ["using", "باستخدام"], ["the", "الـ"], ["squeegee", "ممسحة مطاطية"]] }
    ])
  },

  // 27. Museum & Art Gallery
  {
    id: "travel_27",
    lessonNumber: 27,
    titleEn: "Museum & Art Gallery",
    titleAr: "في المتحف والمعرض الفني",
    coverEmoji: "🏛️",
    descriptionEn: "Explore historical exhibits, view art paintings, book guided audio tours, and buy souvenirs.",
    descriptionAr: "استكشف المعروضات التاريخية، شاهد اللوحات الفنية، احجز جولة صوتية، واشترِ التذكارات.",
    keywords: [
      { eng: "Exhibition", arb: "معرض" },
      { eng: "Artifact", arb: "قطعة أثرية" },
      { eng: "Audio guide", arb: "دليل صوتي إرشادي" },
      { eng: "Gallery", arb: "قاعة عرض الفنون" },
      { eng: "Tour guide", arb: "مرشد سياحي" },
      { eng: "Ticket office", arb: "مكتب التذاكر" },
      { eng: "Ancient history", arb: "تاريخ قديم" },
      { eng: "Painting", arb: "لوحة فنية" },
      { eng: "Souvenir shop", arb: "متجر الهدايا التذكارية" },
      { eng: "No flash photography", arb: "ممنوع التصوير بالفلاش" }
    ],
    text: "A visit to a national museum offers rich cultural immersion. Purchase your admission ticket and rent a multilingual audio guide at the entrance. Walk through the ancient history halls to admire rare archaeological artifacts and marble sculptures. In the fine art gallery, stand in awe before world-famous oil paintings and masterworks. Remember to follow museum rules: do not touch the exhibits and strictly observe the no flash photography policy.",
    sentences: makeSentences([
      { eng: "Where can I rent an audio guide for the exhibition?", arb: "أين يمكنني استئجار دليل صوتي للمعرض؟", words: [["Where", "أين"], ["can", "يمكن"], ["I", "أنا"], ["rent", "استئجار"], ["an", ""], ["audio guide", "دليل صوتي"], ["for", "لـ"], ["the", "الـ"], ["exhibition", "معرض"]] },
      { eng: "This gallery displays famous paintings and ancient sculptures.", arb: "يعرض هذا المعرض لوحات شهيرة وتماثيل أثرية قديمة.", words: [["This", "هذا"], ["gallery", "معرض الفنون"], ["displays", "يعرض"], ["famous", "شهيرة"], ["paintings", "لوحات"], ["and", "و"], ["ancient", "قديمة"], ["sculptures", "تماثيل"]] },
      { eng: "Please remember that flash photography is not allowed.", arb: "تذكر من فضلك أن التصوير بالفلاش غير مسموح به.", words: [["Please", "من فضلك"], ["remember", "تذكر"], ["that", "أن"], ["flash photography", "التصوير بالفلاش"], ["is", "يكون"], ["not", "غير"], ["allowed", "مسموح به"]] },
      { eng: "The tour guide explained the history of this artifact.", arb: "شرح المرشد السياحي تاريخ هذه القطعة الأثرية.", words: [["The", "الـ"], ["tour guide", "مرشد سياحي"], ["explained", "شرح"], ["the", "الـ"], ["history", "تاريخ"], ["of", "لـ"], ["this", "هذه"], ["artifact", "قطعة أثرية"]] },
      { eng: "Buy miniature souvenirs at the museum gift shop.", arb: "اشترِ هدايا تذكارية مصغرة من متجر هدايا المتحف.", words: [["Buy", "اشترِ"], ["miniature", "مصغرة"], ["souvenirs", "هدايا تذكارية"], ["at", "من"], ["the", "الـ"], ["museum", "متحف"], ["gift shop", "متجر الهدايا"]] }
    ])
  },

  // 28. Police Station & Lost Property
  {
    id: "travel_28",
    lessonNumber: 28,
    titleEn: "Police Station & Lost Property",
    titleAr: "في مركز الشرطة ومكتب المفقودات",
    coverEmoji: "👮",
    descriptionEn: "Report lost items, file police official reports, describe stolen belongings, and seek urgent help.",
    descriptionAr: "بلغ عن المفقودات، حرر بلاغ شرطة رسمي، اصف الأغراض المسروقة، واطلب المساعدة الطارئة.",
    keywords: [
      { eng: "Police officer", arb: "ضابط شرطة" },
      { eng: "Official report", arb: "بلاغ/تقرير رسمي" },
      { eng: "Lost and found", arb: "مكتب المفقودات" },
      { eng: "Wallet", arb: "محفظة" },
      { eng: "Stolen / Missing", arb: "مسروق / مفقود" },
      { eng: "Description", arb: "وصف دقيق" },
      { eng: "Identification", arb: "إثبات شخصية / هوية" },
      { eng: "Emergency line", arb: "خط الطوارئ" },
      { eng: "Serial number", arb: "رقم تسلسلي" },
      { eng: "Reference number", arb: "رقم المرجعية للبلاغ" }
    ],
    text: "If you lose your belongings or face an emergency while abroad, locate the nearest police station or lost and found office. Inform the duty police officer that you need to file an official report for a missing wallet or stolen mobile phone. Provide a detailed description of the item, including color, brand, and serial number. Keep the official report reference number safely, as your insurance company will require it for compensation claims.",
    sentences: makeSentences([
      { eng: "I need to file an official police report for a lost passport.", arb: "أحتاج إلى تحرير بلاغ شرطة رسمي عن جواز سفر مفقود.", words: [["I", "أنا"], ["need", "أحتاج"], ["to", "أن"], ["file", "أحرر / أقدم"], ["an", ""], ["official", "رسمي"], ["police report", "بلاغ شرطة"], ["for", "عن"], ["a", ""], ["lost", "مفقود"], ["passport", "جواز سفر"]] },
      { eng: "Where is the lost and found office in this city?", arb: "أين يقع مكتب المفقودات في هذه المدينة؟", words: [["Where", "أين"], ["is", "يقع / يكون"], ["the", "الـ"], ["lost and found", "المفقودات"], ["office", "مكتب"], ["in", "في"], ["this", "هذه"], ["city", "مدينة"]] },
      { eng: "Please describe your missing leather wallet in detail.", arb: "يرجى وصف محفظتك الجلدية المفقودة بالتفصيل.", words: [["Please", "من فضلك"], ["describe", "اصف"], ["your", "خاصتك"], ["missing", "مفقودة"], ["leather wallet", "محفظة جلدية"], ["in detail", "بالتفصيل"]] },
      { eng: "The officer gave me a case reference number.", arb: "أعطاني الضابط رقم مرجعية للقضية.", words: [["The", "الـ"], ["officer", "ضابط"], ["gave", "أعطى"], ["me", "لي"], ["a", ""], ["case", "قضية"], ["reference number", "رقم مرجعية"]] },
      { eng: "Call the emergency police number for immediate help.", arb: "اتصل برقم الشرطة المخصص للطوارئ للحصول على مساعدة فورية.", words: [["Call", "اتصل بـ"], ["the", "الـ"], ["emergency", "طوارئ"], ["police number", "رقم الشرطة"], ["for", "لـ"], ["immediate", "فورية"], ["help", "مساعدة"]] }
    ])
  },

  // 29. Barbershop & Beauty Salon
  {
    id: "travel_29",
    lessonNumber: 29,
    titleEn: "Barbershop & Beauty Salon",
    titleAr: "في صالون الحلاقة والتجميل",
    coverEmoji: "💈",
    descriptionEn: "Book haircut appointments, ask for specific trims, beard styling, hair coloring, and pampering services.",
    descriptionAr: "احجز موعد حلاقة، اطلب قصة شعر محدده، تشذيب اللحية، تلوين الشعر، وخدمات العناية.",
    keywords: [
      { eng: "Haircut", arb: "قصة شعر" },
      { eng: "Barber", arb: "حلاق" },
      { eng: "Beard trim", arb: "تشذيب اللحية" },
      { eng: "Shampoo", arb: "شامبو غسيل شعر" },
      { eng: "Hair color", arb: "صبغة شعر" },
      { eng: "Blow dry", arb: "تجفيف بالمجفف" },
      { eng: "Scissors", arb: "مقص" },
      { eng: "Appointment", arb: "موعد حجز" },
      { eng: "Mirror", arb: "مرآة" },
      { eng: "Scalp massage", arb: "تدليك فروة الرأس" }
    ],
    text: "Looking sharp and well-groomed makes travel photos look great. Walk into a modern barbershop or beauty salon and request a haircut appointment with a skilled hairstylist. Explain how much length you want trimmed off using clippers or scissors. You can request a clean razor shave, precise beard styling, a relaxing shampoo wash, or a blow-dry finish. Look in the mirror to verify the final style.",
    sentences: makeSentences([
      { eng: "I would like a short haircut and a beard trim, please.", arb: "أرغب في قصة شعر قصيرة وتشذيب للحية، من فضلك.", words: [["I", "أنا"], ["would like", "أرغب في"], ["a", ""], ["short", "قصيرة"], ["haircut", "قصة شعر"], ["and", "و"], ["a", ""], ["beard trim", "تشذيب لحية"], ["please", "من فضلك"]] },
      { eng: "Just trim a little off the top using scissors.", arb: "فقط قص قليلاً من الأعلى باستخدام المقص.", words: [["Just", "فقط"], ["trim", "قص / شذب"], ["a little", "قليلاً"], ["off", "من"], ["the", "الـ"], ["top", "أعلى"], ["using", "باستخدام"], ["scissors", "مقص"]] },
      { eng: "Wash my hair with soothing shampoo before styling.", arb: "اغسل شعري بشامبو مهدئ قبل التسريح.", words: [["Wash", "اغسل"], ["my", "خاصتي"], ["hair", "شعر"], ["with", "بـ"], ["soothing", "مهدئ"], ["shampoo", "شامبو"], ["before", "قبل"], ["styling", "تسريح"]] },
      { eng: "How does the back look in the mirror?", arb: "كيف يبدو الجزء الخلفي في المرآة؟", words: [["How", "كيف"], ["does", "هل"], ["the", "الـ"], ["back", "خلف"], ["look", "يبدو"], ["in", "في"], ["the", "الـ"], ["mirror", "مرآة"]] },
      { eng: "Do I need to book an appointment in advance?", arb: "هل أحتاج إلى حجز موعد مسبقاً؟", words: [["Do", "هل"], ["I", "أنا"], ["need", "أحتاج"], ["to", "أن"], ["book", "أحجز"], ["an", ""], ["appointment", "موعد"], ["in advance", "مسبقاً"]] }
    ])
  },

  // 30. Theme Park & Amusement Park
  {
    id: "travel_30",
    lessonNumber: 30,
    titleEn: "Theme Park & Amusement Park",
    titleAr: "في مدينة الألعاب والمنتزه الترفيهي",
    coverEmoji: "🎢",
    descriptionEn: "Buy day passes, ride roller coasters, check height requirements, queue in line, and watch parades.",
    descriptionAr: "اشترِ تذاكر اليوم الكامل، اركب الأفعوانية، تحقق من شروط الطول، انتظر في الطابور، وشاهد العروض.",
    keywords: [
      { eng: "Roller coaster", arb: "أفعوانية / قطار الموت" },
      { eng: "Fast pass", arb: "تذكرة سريعة" },
      { eng: "Height restriction", arb: "شرط حد الطول" },
      { eng: "Queue / Line", arb: "طابور الانتظار" },
      { eng: "Ferris wheel", arb: "عجلة الملاهي الدوارة" },
      { eng: "Parade", arb: "موكب استعراضي" },
      { eng: "Safety harness", arb: "حزام وقفل الأمان" },
      { eng: "Water slide", arb: "منزلق مائي" },
      { eng: "Souvenir photo", arb: "صورة تذكارية" },
      { eng: "Arcade games", arb: "ألعاب الجوائز والفيشة" }
    ],
    text: "An amusement park is packed with excitement and thrill rides for all ages. Buy an all-day admission ticket or upgrade to a fast pass to skip the long queue. Before riding the massive roller coaster, check the height restriction chart to ensure safety for children. Fasten your safety harness securely before the ride launches. Enjoy views from the high Ferris wheel, watch colorful mascot parades, and grab a souvenir photo taken during the ride.",
    sentences: makeSentences([
      { eng: "Get a fast pass ticket to skip the long queue.", arb: "احصل على تذكرة سريعة لتجاوز طابور الانتظار الطويل.", words: [["Get", "احصل على"], ["a", ""], ["fast pass", "تذكرة سريعة"], ["ticket", "تذكرة"], ["to", "لـ"], ["skip", "تجاوز"], ["the", "الـ"], ["long", "طويل"], ["queue", "طابور"]] },
      { eng: "Check if your child meets the minimum height restriction.", arb: "تحقق مما إذا كان طفلك يستوفي شرط الحد الأدنى للطول.", words: [["Check", "تحقق"], ["if", "إذا"], ["your", "خاصتك"], ["child", "طفل"], ["meets", "يستوفي"], ["the", "الـ"], ["minimum", "حد أدنى"], ["height restriction", "شرط الطول"]] },
      { eng: "Fasten your safety harness before the ride starts.", arb: "اربط حزام الأمان جيداً قبل بدء اللعبة.", words: [["Fasten", "اربط / أثبت"], ["your", "خاصتك"], ["safety harness", "حزام وقفل الأمان"], ["before", "قبل"], ["the", "الـ"], ["ride", "لعبة / ركوبة"], ["starts", "تبدأ"]] },
      { eng: "The view from top of the Ferris wheel is amazing.", arb: "المشهد من أعلى عجلة الملاهي الدوارة رائع جداً.", words: [["The", "الـ"], ["view", "مشهد"], ["from", "من"], ["top", "أعلى"], ["of", "من"], ["the", "الـ"], ["Ferris wheel", "عجلة الملاهي"], ["is", "يكون"], ["amazing", "مذهلاً"]] },
      { eng: "Look at the camera to capture your souvenir photo.", arb: "انظر إلى الكاميرا لالتقاط صورتك التذكارية.", words: [["Look", "انظر"], ["at", "إلى"], ["the", "الـ"], ["camera", "كاميرا"], ["to", "لـ"], ["capture", "التقاط"], ["your", "خاصتك"], ["souvenir photo", "صورة تذكارية"]] }
    ])
  }
];

