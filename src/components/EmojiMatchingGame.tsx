/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { speakText } from "../utils/speech";
import { 
  Volume2, 
  CheckCircle2, 
  HelpCircle, 
  ArrowRight, 
  ArrowLeft,
  RotateCcw, 
  Check, 
  X, 
  Award,
  Sparkles,
  Trophy,
  Star,
  Play,
  Heart
} from "lucide-react";

interface EmojiMatchingGameProps {
  currentLevelId: "a1" | "a2" | "b1" | "b2" | "c1" | null;
  onClose: () => void;
  onAwardXP?: (amount: number, reasonAr: string, reasonEn: string) => void;
}

interface EmojiQuestion {
  emoji: string;
  word: string;
  arabic: string;
  options: string[];
}

interface EmojiWordItem {
  emoji: string;
  word: string;
  arabic: string;
}

const SHUFFLED_LEVELS = [
  { id: "a1", label: "A1", descEn: "A1 Beginner", descAr: "مستوى A1 - مبتدئ" },
  { id: "a2", label: "A2", descEn: "A2 Elementary", descAr: "مستوى A2 - فوق المبتدئ" },
  { id: "b1", label: "B1", descEn: "B1 Intermediate", descAr: "مستوى B1 - متوسط" },
  { id: "b2", label: "B2", descEn: "B2 Upper-Intermediate", descAr: "مستوى B2 - فوق المتوسط" },
  { id: "c1", label: "C1", descEn: "C1 Advanced", descAr: "مستوى C1 - متقدم" }
];

// ------------------------------------------------------------
// FULL DATASET (FROM USER SPECIFICATION)
// ------------------------------------------------------------
const EMOJI_DATA_BY_LEVEL: Record<string, EmojiWordItem[]> = {
  a1: [
    { emoji: "😨", word: "afraid", arabic: "خائف" },
    { emoji: "🤝", word: "agree", arabic: "يوافق / متفق" },
    { emoji: "🛫", word: "airport", arabic: "مطار" },
    { emoji: "😠", word: "angry", arabic: "غاضب" },
    { emoji: "🍎", word: "apple", arabic: "تفاحة" },
    { emoji: "👶", word: "baby", arabic: "طفل رضيع" },
    { emoji: "👜", word: "bag", arabic: "حقيبة" },
    { emoji: "⚽", word: "ball", arabic: "كرة" },
    { emoji: "🍌", word: "banana", arabic: "موز" },
    { emoji: "🦇", word: "bat", arabic: "خفاش" },
    { emoji: "🛁", word: "bath", arabic: "استحمام" },
    { emoji: "🔋", word: "battery", arabic: "بطارية" },
    { emoji: "🏖️", word: "beach", arabic: "شاطئ" },
    { emoji: "🐻", word: "bear", arabic: "دب" },
    { emoji: "🛏️", word: "bed", arabic: "سرير" },
    { emoji: "🍺", word: "beer", arabic: "بيرة" },
    { emoji: "🚲", word: "bicycle", arabic: "دراجة هوائية" },
    { emoji: "🐦", word: "bird", arabic: "طائر" },
    { emoji: "⚫", word: "black", arabic: "أسود" },
    { emoji: "🔵", word: "blue", arabic: "أزرق" },
    { emoji: "⛵", word: "boat", arabic: "قارب" },
    { emoji: "💣", word: "bomb", arabic: "قنبلة" },
    { emoji: "👢", word: "boot", arabic: "حذاء طويل" },
    { emoji: "😐", word: "bored", arabic: "ملان / ضجر" },
    { emoji: "🍾", word: "bottle", arabic: "زجاجة" },
    { emoji: "📦", word: "box", arabic: "صندوق" },
    { emoji: "👦", word: "boy", arabic: "ولد" },
    { emoji: "🍞", word: "bread", arabic: "خبز" },
    { emoji: "🌉", word: "bridge", arabic: "جسر" },
    { emoji: "🟤", word: "brown", arabic: "بني" },
    { emoji: "🔨", word: "build", arabic: "يبني" },
    { emoji: "🐂", word: "bull", arabic: "ثور" },
    { emoji: "🚌", word: "bus", arabic: "حافلة" },
    { emoji: "🧈", word: "butter", arabic: "زبدة" },
    { emoji: "🍰", word: "cake", arabic: "كعكة / كيك" },
    { emoji: "🃏", word: "card", arabic: "بطاقة" },
    { emoji: "🥕", word: "carrot", arabic: "جزر" },
    { emoji: "🏰", word: "castle", arabic: "قلعة" },
    { emoji: "🐱", word: "cat", arabic: "قطة" },
    { emoji: "🪑", word: "chair", arabic: "كرسي" },
    { emoji: "📊", word: "chart", arabic: "مخطط بياني" },
    { emoji: "🧀", word: "cheese", arabic: "جبن" },
    { emoji: "🐔", word: "chicken", arabic: "دجاج" },
    { emoji: "🍫", word: "chocolate", arabic: "شوكولاتة" },
    { emoji: "⛪", word: "church", arabic: "كنيسة" },
    { emoji: "🎬", word: "cinema", arabic: "سينما" },
    { emoji: "🏙️", word: "city", arabic: "مدينة" },
    { emoji: "🧹", word: "clean", arabic: "نظيف / ينظف" },
    { emoji: "🧗", word: "climb", arabic: "يتسلق" },
    { emoji: "🕐", word: "clock", arabic: "ساعة حائط" },
    { emoji: "☁️", word: "cloud", arabic: "سحابة" },
    { emoji: "🧥", word: "coat", arabic: "معطف" },
    { emoji: "🥶", word: "cold", arabic: "بارد" },
    { emoji: "🎓", word: "college", arabic: "كلية" },
    { emoji: "💻", word: "computer", arabic: "حاسوب" },
    { emoji: "😕", word: "confused", arabic: "محتار / مرتبك" },
    { emoji: "🍳", word: "cook", arabic: "يطبخ" },
    { emoji: "😎", word: "cool", arabic: "رائع / لطيف" },
    { emoji: "🐄", word: "cow", arabic: "بقرة" },
    { emoji: "🤪", word: "crazy", arabic: "مجنون" },
    { emoji: "👑", word: "crown", arabic: "تاج" },
    { emoji: "😢", word: "cry", arabic: "يبكي" },
    { emoji: "☕", word: "cup", arabic: "كوب" },
    { emoji: "💃", word: "dance", arabic: "يرقص" },
    { emoji: "📅", word: "date", arabic: "تاريخ / تمر" },
    { emoji: "💀", word: "dead", arabic: "ميت" },
    { emoji: "🏜️", word: "desert", arabic: "صحراء" },
    { emoji: "💎", word: "diamond", arabic: "ألماس" },
    { emoji: "🩺", word: "doctor", arabic: "طبيب" },
    { emoji: "🐶", word: "dog", arabic: "كلب" },
    { emoji: "💵", word: "dollar", arabic: "دولار" },
    { emoji: "🚪", word: "door", arabic: "باب" },
    { emoji: "🐉", word: "dragon", arabic: "تنين" },
    { emoji: "🎨", word: "draw", arabic: "يرسم" },
    { emoji: "👗", word: "dress", arabic: "فستان" },
    { emoji: "🥤", word: "drink", arabic: "يشرب" },
    { emoji: "🚗", word: "drive", arabic: "يقود" },
    { emoji: "👂", word: "ear", arabic: "أذن" },
    { emoji: "🍽️", word: "eat", arabic: "يأكل" },
    { emoji: "🥚", word: "egg", arabic: "بيضة" },
    { emoji: "8️⃣", word: "eight", arabic: "ثمانية" },
    { emoji: "🐘", word: "elephant", arabic: "فيل" },
    { emoji: "📧", word: "email", arabic: "بريد إلكتروني" },
    { emoji: "💶", word: "euro", arabic: "يورو" },
    { emoji: "😈", word: "evil", arabic: "شرير" },
    { emoji: "📝", word: "exam", arabic: "امتحان" },
    { emoji: "🤩", word: "excited", arabic: "متحمس" },
    { emoji: "🏋️", word: "exercise", arabic: "يتمرن" },
    { emoji: "👁️", word: "eye", arabic: "عين" },
    { emoji: "🏭", word: "factory", arabic: "مصنع" },
    { emoji: "🚜", word: "farm", arabic: "مزرعة" },
    { emoji: "🥊", word: "fight", arabic: "يقاتل" },
    { emoji: "🐟", word: "fish", arabic: "سمكة" },
    { emoji: "5️⃣", word: "five", arabic: "خمسة" },
    { emoji: "🔧", word: "fix", arabic: "يصلح" },
    { emoji: "🦶", word: "foot", arabic: "قدم" },
    { emoji: "🌲", word: "forest", arabic: "غابة" },
    { emoji: "4️⃣", word: "four", arabic: "أربعة" },
    { emoji: "🦊", word: "fox", arabic: "ثعلب" },
    { emoji: "🎮", word: "game", arabic: "لعبة" },
    { emoji: "🌷", word: "garden", arabic: "حديقة" },
    { emoji: "🎁", word: "gift", arabic: "هدية" },
    { emoji: "👧", word: "girl", arabic: "بنت" },
    { emoji: "👓", word: "glasses", arabic: "نظارات" },
    { emoji: "👴", word: "grandfather", arabic: "جد" },
    { emoji: "👵", word: "grandmother", arabic: "جدة" },
    { emoji: "🟢", word: "green", arabic: "أخضر" },
    { emoji: "🎸", word: "guitar", arabic: "قيثارة" },
    { emoji: "🔫", word: "gun", arabic: "مسدس" },
    { emoji: "✋", word: "hand", arabic: "يد" },
    { emoji: "😀", word: "happy", arabic: "سعيد" },
    { emoji: "🎩", word: "hat", arabic: "قبعة" },
    { emoji: "🍯", word: "honey", arabic: "عسل" },
    { emoji: "🐴", word: "horse", arabic: "حصان" },
    { emoji: "🏥", word: "hospital", arabic: "مستشفى" },
    { emoji: "🥵", word: "hot", arabic: "حار" },
    { emoji: "🏨", word: "hotel", arabic: "فندق" },
    { emoji: "💯", word: "hundred", arabic: "مئة" },
    { emoji: "🤕", word: "hurt", arabic: "مصاب / يتألم" },
    { emoji: "🍦", word: "ice cream", arabic: "أيس كريم" },
    { emoji: "😇", word: "innocent", arabic: "بريء" },
    { emoji: "🏝️", word: "island", arabic: "جزيرة" },
    { emoji: "🧃", word: "juice", arabic: "عصير" },
    { emoji: "🔑", word: "key", arabic: "مفتاح" },
    { emoji: "💋", word: "kiss", arabic: "قبلة" },
    { emoji: "🔪", word: "knife", arabic: "سكين" },
    { emoji: "😂", word: "laugh", arabic: "يضحك" },
    { emoji: "🦵", word: "leg", arabic: "ساق" },
    { emoji: "✉️", word: "letter", arabic: "رسالة / حرف" },
    { emoji: "📚", word: "library", arabic: "مكتبة" },
    { emoji: "🦁", word: "lion", arabic: "أسد" },
    { emoji: "🥰", word: "love", arabic: "حب" },
    { emoji: "👨", word: "man", arabic: "رجل" },
    { emoji: "🗺️", word: "map", arabic: "خريطة" },
    { emoji: "🍖", word: "meat", arabic: "لحم" },
    { emoji: "🥇", word: "medal", arabic: "ميدالية" },
    { emoji: "🥛", word: "milk", arabic: "حليب" },
    { emoji: "🪞", word: "mirror", arabic: "مرآة" },
    { emoji: "💰", word: "money", arabic: "نقود" },
    { emoji: "⛰️", word: "mountain", arabic: "جبل" },
    { emoji: "🐭", word: "mouse", arabic: "فأر" },
    { emoji: "👄", word: "mouth", arabic: "فم" },
    { emoji: "🏛️", word: "museum", arabic: "متحف" },
    { emoji: "🎵", word: "music", arabic: "موسيقى" },
    { emoji: "😰", word: "nervous", arabic: "متوتر" },
    { emoji: "📰", word: "newspaper", arabic: "صحيفة" },
    { emoji: "9️⃣", word: "nine", arabic: "تسعة" },
    { emoji: "👃", word: "nose", arabic: "أنف" },
    { emoji: "1️⃣", word: "one", arabic: "واحد" },
    { emoji: "🧅", word: "onion", arabic: "بصل" },
    { emoji: "🟠", word: "orange", arabic: "برتقال" },
    { emoji: "📄", word: "paper", arabic: "ورقة" },
    { emoji: "🏞️", word: "park", arabic: "حديقة عامة" },
    { emoji: "🖊️", word: "pen", arabic: "قلم حبر" },
    { emoji: "✏️", word: "pencil", arabic: "قلم رصاص" },
    { emoji: "📱", word: "phone", arabic: "هاتف" },
    { emoji: "📷", word: "photo", arabic: "صورة" },
    { emoji: "🎹", word: "piano", arabic: "بيانو" },
    { emoji: "🖼️", word: "picture", arabic: "لوحة / صورة" },
    { emoji: "🐷", word: "pig", arabic: "خنزير" },
    { emoji: "🍕", word: "pizza", arabic: "بيتزا" },
    { emoji: "✈️", word: "plane", arabic: "طائرة" },
    { emoji: "🪐", word: "planet", arabic: "كوكب" },
    { emoji: "🌱", word: "plant", arabic: "نبتة" },
    { emoji: "🥔", word: "potato", arabic: "بطاطس" },
    { emoji: "🙏", word: "pray", arabic: "يصلي" },
    { emoji: "😏", word: "proud", arabic: "فخور" },
    { emoji: "👊", word: "punch", arabic: "لكمة" },
    { emoji: "🟣", word: "purple", arabic: "بنفسجي" },
    { emoji: "🤫", word: "quiet", arabic: "هادئ" },
    { emoji: "📻", word: "radio", arabic: "راديو" },
    { emoji: "🌧️", word: "rain", arabic: "مطر" },
    { emoji: "📖", word: "read", arabic: "يقرأ" },
    { emoji: "🔴", word: "red", arabic: "أحمر" },
    { emoji: "🍚", word: "rice", arabic: "أرز" },
    { emoji: "💍", word: "ring", arabic: "خاتم" },
    { emoji: "🚀", word: "rocket", arabic: "صاروخ" },
    { emoji: "🏃", word: "run", arabic: "يجري" },
    { emoji: "😭", word: "sad", arabic: "حزين" },
    { emoji: "🥗", word: "salad", arabic: "سلطة" },
    { emoji: "🥪", word: "sandwich", arabic: "شطيرة" },
    { emoji: "🛰️", word: "satellite", arabic: "قمر صناعي" },
    { emoji: "😱", word: "scared", arabic: "خائف" },
    { emoji: "🏫", word: "school", arabic: "مدرسة" },
    { emoji: "🌊", word: "sea", arabic: "بحر" },
    { emoji: "7️⃣", word: "seven", arabic: "سبعة" },
    { emoji: "🐑", word: "sheep", arabic: "خروف" },
    { emoji: "🛡️", word: "shield", arabic: "درع" },
    { emoji: "👕", word: "shirt", arabic: "قميص" },
    { emoji: "👞", word: "shoe", arabic: "حذاء" },
    { emoji: "🤒", word: "sick", arabic: "مريض" },
    { emoji: "🎤", word: "sing", arabic: "يغني" },
    { emoji: "6️⃣", word: "six", arabic: "ستة" },
    { emoji: "🐍", word: "snake", arabic: "ثعبان" },
    { emoji: "❄️", word: "snow", arabic: "ثلج" },
    { emoji: "🍲", word: "soup", arabic: "حساء" },
    { emoji: "🏟️", word: "stadium", arabic: "ملعب / ستاد" },
    { emoji: "⭐", word: "star", arabic: "نجمة" },
    { emoji: "💪", word: "strong", arabic: "قوي" },
    { emoji: "☀️", word: "sun", arabic: "شمس" },
    { emoji: "🛒", word: "supermarket", arabic: "سوبرماركت" },
    { emoji: "😲", word: "surprised", arabic: "متفاجئ" },
    { emoji: "🏊", word: "swim", arabic: "يسبح" },
    { emoji: "🗡️", word: "sword", arabic: "سيف" },
    { emoji: "🗣️", word: "talk", arabic: "يتحدث" },
    { emoji: "🎯", word: "target", arabic: "هدف" },
    { emoji: "🚕", word: "taxi", arabic: "تاكسي" },
    { emoji: "🍵", word: "tea", arabic: "شاي" },
    { emoji: "☎️", word: "telephone", arabic: "هاتف" },
    { emoji: "电视", word: "television", arabic: "تلفزيون" },
    { emoji: "🛕", word: "temple", arabic: "معبد" },
    { emoji: "🔟", word: "ten", arabic: "عشرة" },
    { emoji: "🎭", word: "theatre", arabic: "مسرح" },
    { emoji: "🤔", word: "thinking", arabic: "تفكير" },
    { emoji: "🧵", word: "thread", arabic: "خيط" },
    { emoji: "3️⃣", word: "three", arabic: "ثلاثة" },
    { emoji: "🎫", word: "ticket", arabic: "تذكرة" },
    { emoji: "🐯", word: "tiger", arabic: "نمر" },
    { emoji: "😴", word: "tired", arabic: "تعبان / مرهق" },
    { emoji: "🍅", word: "tomato", arabic: "طماطم" },
    { emoji: "🦷", word: "tooth", arabic: "سن" },
    { emoji: "🗼", word: "tower", arabic: "برج" },
    { emoji: "🚆", word: "train", arabic: "قطار" },
    { emoji: "🌳", word: "tree", arabic: "شجرة" },
    { emoji: "👖", word: "trousers", arabic: "بنطال" },
    { emoji: "2️⃣", word: "two", arabic: "العالم" },
    { emoji: "☂️", word: "umbrella", arabic: "مظلة" },
    { emoji: "🚶", word: "walk", arabic: "يمشي" },
    { emoji: "⌚", word: "watch", arabic: "ساعة يد" },
    { emoji: "💧", word: "water", arabic: "ماء" },
    { emoji: "👋", word: "wave", arabic: "يروح بيده / موجة" },
    { emoji: "⚪", word: "white", arabic: "أبيض" },
    { emoji: "🌬️", word: "wind", arabic: "رياح" },
    { emoji: "🍷", word: "wine", arabic: "نبيذ" },
    { emoji: "🐺", word: "wolf", arabic: "ذئب" },
    { emoji: "👩", word: "woman", arabic: "امرأة" },
    { emoji: "🌍", word: "world", arabic: "عالم" },
    { emoji: "😥", word: "worried", arabic: "قلق" },
    { emoji: "✍️", word: "write", arabic: "يكتب" },
    { emoji: "🟡", word: "yellow", arabic: "أصفر" }
  ],
  a2: [
    { emoji: "🙄", word: "annoyed", arabic: "منزعج" },
    { emoji: "😬", word: "awkward", arabic: "محرج / غريب" },
    { emoji: "🥓", word: "bacon", arabic: "لحم مقدد" },
    { emoji: "🎈", word: "balloon", arabic: "بالون" },
    { emoji: "🐝", word: "bee", arabic: "نحلة" },
    { emoji: "🪣", word: "bucket", arabic: "دلو" },
    { emoji: "🦋", word: "butterfly", arabic: "فراشة" },
    { emoji: "🕯️", word: "candle", arabic: "شمعة" },
    { emoji: "🍬", word: "candy", arabic: "حلوى" },
    { emoji: "🍒", word: "cherry", arabic: "كرز" },
    { emoji: "🍸", word: "cocktail", arabic: "كوكتيل" },
    { emoji: "🥥", word: "coconut", arabic: "جوز الهند" },
    { emoji: "🍪", word: "cookie", arabic: "بسكويت" },
    { emoji: "🌽", word: "corn", arabic: "ذرة" },
    { emoji: "🍛", word: "curry", arabic: "كاري" },
    { emoji: "🦌", word: "deer", arabic: "غزال" },
    { emoji: "📀", word: "disc", arabic: "قرص" },
    { emoji: "🥁", word: "drum", arabic: "طبلة" },
    { emoji: "🦆", word: "duck", arabic: "بطة" },
    { emoji: "🦅", word: "eagle", arabic: "نسر" },
    { emoji: "😳", word: "embarpassed", arabic: "خجلان / محرج" },
    { emoji: "🌫️", word: "fog", arabic: "ضباب" },
    { emoji: "🍴", word: "fork", arabic: "شوكة" },
    { emoji: "🍟", word: "fries", arabic: "بطاطس مقلية" },
    { emoji: "🐸", word: "frog", arabic: "ضفدع" },
    { emoji: "🤬", word: "furious", arabic: "شديد الغضب" },
    { emoji: "🧄", word: "garlic", arabic: "ثوم" },
    { emoji: "🧤", word: "gloves", arabic: "قفازات" },
    { emoji: "🐐", word: "goat", arabic: "ماعز" },
    { emoji: "🎧", word: "headphones", arabic: "سماعات أذن" },
    { emoji: "🤗", word: "hug", arabic: "عناق" },
    { emoji: "⌨️", word: "keyboard", arabic: "لوحة المفاتيح" },
    { emoji: "🪜", word: "ladder", arabic: "سلم" },
    { emoji: "🍋", word: "lemon", arabic: "ليمون" },
    { emoji: "⚡", word: "lightning", arabic: "برق" },
    { emoji: "🐵", word: "monkey", arabic: "قرد" },
    { emoji: "🕌", word: "mosque", arabic: "مسجد" },
    { emoji: "🦉", word: "owl", arabic: "بومة" },
    { emoji: "🥜", word: "peanut", arabic: "فول سوداني" },
    { emoji: "💊", word: "pill", arabic: "حبوب الدواء" },
    { emoji: "🔌", word: "plug", arabic: "قابس كهربائي" },
    { emoji: "🖨️", word: "printer", arabic: "طابعة" },
    { emoji: "👛", word: "purse", arabic: "محفظة يد نسائية" },
    { emoji: "🧩", word: "puzzle", arabic: "لغز / أحجية" },
    { emoji: "🐰", word: "rabbit", arabic: "أرنب" },
    { emoji: "🌈", word: "rainbow", arabic: "قوس قزح" },
    { emoji: "😌", word: "relaxed", arabic: "مسترخي" },
    { emoji: "🪢", word: "rope", arabic: "حبل" },
    { emoji: "🦈", word: "shark", arabic: "قرش" },
    { emoji: "😮", word: "shocked", arabic: "مصدوم" },
    { emoji: "🥺", word: "shy", arabic: "خجول" },
    { emoji: "🧼", word: "soap", arabic: "صابون" },
    { emoji: "🧦", word: "socks", arabic: "جوارب" },
    { emoji: "🕷️", word: "spider", arabic: "عنكبوت" },
    { emoji: "🥄", word: "spoon", arabic: "ملعقة" },
    { emoji: "⛺", word: "tent", arabic: "خيمة" },
    { emoji: "🌪️", word: "tornado", arabic: "إعصار" },
    { emoji: "🏆", word: "trophy", arabic: "كأس / درع البطولة" },
    { emoji: "🚇", word: "tunnel", arabic: "نفق" },
    { emoji: "🐢", word: "turtle", arabic: "سلحفاة" },
    { emoji: "👝", word: "wallet", arabic: "محفظة رجالية" },
    { emoji: "🐳", word: "whale", arabic: "حوت" }
  ],
  b1: [
    { emoji: "🥑", word: "avocado", arabic: "أفوكادو" },
    { emoji: "🎒", word: "backpack", arabic: "حقيبة ظهر" },
    { emoji: "🥦", word: "broccoli", arabic: "بروكلي" },
    { emoji: "💡", word: "bulb", arabic: "مصباح كهربائي" },
    { emoji: "🐫", word: "camel", arabic: "جمل" },
    { emoji: "👏", word: "clap", arabic: "يصفق" },
    { emoji: "☄️", word: "comet", arabic: "مذنب" },
    { emoji: "🧭", word: "compass", arabic: "بوصلة" },
    { emoji: "🦀", word: "crab", arabic: "سلطعون" },
    { emoji: "🐊", word: "crocodile", arabic: "تمساح" },
    { emoji: "🥒", word: "cucumber", arabic: "خيار" },
    { emoji: "🎲", word: "dice", arabic: "نرد" },
    { emoji: "🦖", word: "dinosaur", arabic: "ديناصور" },
    { emoji: "🤢", word: "disgusted", arabic: "مشمئز" },
    { emoji: "🥴", word: "dizzy", arabic: "دايخ" },
    { emoji: "🐬", word: "dolphin", arabic: "دولفين" },
    { emoji: "🍩", word: "donut", arabic: "دونات" },
    { emoji: "🔦", word: "flashlight", arabic: "مصباح يدوي" },
    { emoji: "📁", word: "folder", arabic: "مجلد" },
    { emoji: "🦒", word: "giraffe", arabic: "زرافة" },
    { emoji: "🦍", word: "gorilla", arabic: "غوريلا" },
    { emoji: "🍇", word: "grape", arabic: "عنب" },
    { emoji: "🐹", word: "hamster", arabic: "هامستر" },
    { emoji: "🦘", word: "kangaroo", arabic: "كنغر" },
    { emoji: "🪁", word: "kite", arabic: "طائرة ورقية" },
    { emoji: "🦞", word: "lobster", arabic: "استاكوزا / جراد البحر" },
    { emoji: "🧴", word: "lotion", arabic: "لوشن / مرطب" },
    { emoji: "🧲", word: "magnet", arabic: "مغناطيس" },
    { emoji: "🥭", word: "mango", arabic: "مانجو" },
    { emoji: "🍄", word: "mushroom", arabic: "فطر" },
    { emoji: "🍜", word: "noodles", arabic: "نودلز" },
    { emoji: "🐙", word: "octopus", arabic: "أخطبوط" },
    { emoji: "🦉", word: "owl", arabic: "بومة" },
    { emoji: "🥞", word: "pancake", arabic: "بان كيك / شطيرة محلاة" },
    { emoji: "🦜", word: "parrot", arabic: "ببغاء" },
    { emoji: "🦚", word: "peacock", arabic: "طاووس" },
    { emoji: "🐧", word: "penguin", arabic: "بطريق" },
    { emoji: "🍍", word: "pineapple", arabic: "أناناس" },
    { emoji: "🎃", word: "pumpkin", arabic: "يقطين" },
    { emoji: "🐚", word: "seashell", arabic: "صدفة البحر" },
    { emoji: "🦢", word: "swan", arabic: "بجعة" }
  ],
  b2: [
    { emoji: "🦖", word: "dinosaur", arabic: "ديناصور" },
    { emoji: "🌋", word: "volcano", arabic: "بركان" },
    { emoji: "🪐", word: "saturn", arabic: "زحل" },
    { emoji: "🧬", word: "dna", arabic: "الحمض النووي" },
    { emoji: "🔬", word: "microscope", arabic: "مجهر / ميكروسكوب" },
    { emoji: "🔭", word: "telescope", arabic: "تلسكوب" },
    { emoji: "🧠", word: "brain", arabic: "دماغ" },
    { emoji: "🦷", word: "tooth", arabic: "سن" },
    { emoji: "🦴", word: "bone", arabic: "عظمة" },
    { emoji: "Compass", word: "compass", arabic: "بوصلة" },
    { emoji: "⚔️", word: "battle", arabic: "معركة" },
    { emoji: "🛡️", word: "shield", arabic: "درع" },
    { emoji: "🏰", word: "castle", arabic: "قلعة" },
    { emoji: "⚓", word: "anchor", arabic: "مرساة" },
    { emoji: "🛸", word: "ufo", arabic: "طبق طائر" }
  ]
};

export default function EmojiMatchingGame({ currentLevelId, onClose, onAwardXP }: EmojiMatchingGameProps) {
  const [selectedLevel, setSelectedLevel] = useState<"a1" | "a2" | "b1" | "b2" | "c1">(
    currentLevelId || "a1"
  );
  
  const [gameStep, setGameStep] = useState<"select" | "study" | "challenges" | "matching" | "results">("select");
  
  // 5 selected words for study and gameplay
  const [studiedWords, setStudiedWords] = useState<EmojiWordItem[]>([]);
  
  // Study Phase state
  const [studyIdx, setStudyIdx] = useState(0);

  // Challenges Phase state (4 MCQs from the 5 words)
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [selectedChallengeAns, setSelectedChallengeAns] = useState<string | null>(null);
  const [isChallengeAnswered, setIsChallengeAnswered] = useState(false);
  const [challengeQuestions, setChallengeQuestions] = useState<EmojiQuestion[]>([]);
  const [mcqScore, setMcqScore] = useState(0);
  const [challengeMistakes, setChallengeMistakes] = useState<{ emoji: string; word: string; chosen: string; arabic: string }[]>([]);

  // Matching Phase state
  const [matchingWords, setMatchingWords] = useState<EmojiWordItem[]>([]); // Shuffled words column
  const [matchingEmojis, setMatchingEmojis] = useState<EmojiWordItem[]>([]); // Shuffled emojis column
  const [selectedEmojiId, setSelectedEmojiId] = useState<string | null>(null); // Selected emoji word key
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null); // Selected word key
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]); // Array of correctly matched English word keys
  const [matchingAttempts, setMatchingAttempts] = useState(0);
  const [mismatchFlash, setMismatchFlash] = useState<{ emoji: string; word: string } | null>(null);

  // Sound play rate
  const [pronounceSpeed, setPronounceSpeed] = useState(1.0);

  // Shuffle Helper
  function shuffle<T>(arr: T[]): T[] {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  // Start a new game and load 5 words
  const startNewGame = (lvl: "a1" | "a2" | "b1" | "b2" | "c1") => {
    const list = EMOJI_DATA_BY_LEVEL[lvl] || EMOJI_DATA_BY_LEVEL.a1;
    // Pick exactly 5 words randomly
    const shuffledList = shuffle(list);
    const selectedWords = shuffledList.slice(0, 5);
    setStudiedWords(selectedWords);
    
    // Reset study states
    setStudyIdx(0);
    setGameStep("study");
    
    // Pronounce first word
    setTimeout(() => {
      if (selectedWords[0]) {
        speakText(selectedWords[0].word, pronounceSpeed);
      }
    }, 150);
  };

  // Automatically start game if level is provided
  useEffect(() => {
    if (currentLevelId) {
      setSelectedLevel(currentLevelId);
      startNewGame(currentLevelId);
    }
  }, [currentLevelId]);

  // Handle study index progression
  const handleNextStudyWord = () => {
    if (studyIdx + 1 < studiedWords.length) {
      const nextIdx = studyIdx + 1;
      setStudyIdx(nextIdx);
      // Auto-pronounce next word
      speakText(studiedWords[nextIdx].word, pronounceSpeed);
    } else {
      // Transition to Challenges Phase!
      startChallenges();
    }
  };

  // Generate 5 MCQ questions from the 5 studied words
  const startChallenges = () => {
    const list: EmojiWordItem[] = EMOJI_DATA_BY_LEVEL[selectedLevel] || EMOJI_DATA_BY_LEVEL.a1;
    
    // Choose all 5 distinct words from studiedWords
    const challengeItems = shuffle<EmojiWordItem>(studiedWords).slice(0, 5);
    
    const newQuestions: EmojiQuestion[] = challengeItems.map((item: EmojiWordItem) => {
      // Find 3 incorrect distractor options from the SAME level list (excluding current item)
      const otherWords = list
        .filter((x: EmojiWordItem) => x.word !== item.word)
        .map((x: EmojiWordItem) => x.word);
      const shuffledDistractors = shuffle(otherWords).slice(0, 3);
      const options = shuffle([...shuffledDistractors, item.word]);
      
      return {
        emoji: item.emoji,
        word: item.word,
        arabic: item.arabic,
        options
      };
    });

    setChallengeQuestions(newQuestions);
    setChallengeIdx(0);
    setSelectedChallengeAns(null);
    setIsChallengeAnswered(false);
    setMcqScore(0);
    setChallengeMistakes([]);
    setGameStep("challenges");
  };

  const handleChallengeAnswer = (option: string) => {
    if (isChallengeAnswered) return;
    setSelectedChallengeAns(option);
    setIsChallengeAnswered(true);

    const currentQ = challengeQuestions[challengeIdx];
    const isCorrect = option === currentQ.word;

    if (isCorrect) {
      setMcqScore(prev => prev + 1);
      speakText(currentQ.word, pronounceSpeed);
    } else {
      setChallengeMistakes(prev => [
        ...prev,
        { emoji: currentQ.emoji, word: currentQ.word, chosen: option, arabic: currentQ.arabic }
      ]);
    }
  };

  const handleNextChallenge = () => {
    if (challengeIdx + 1 < challengeQuestions.length) {
      setChallengeIdx(prev => prev + 1);
      setSelectedChallengeAns(null);
      setIsChallengeAnswered(false);
    } else {
      // Transition to Matching Board Phase!
      startMatching();
    }
  };

  // Generate Matching Board
  const startMatching = () => {
    const shuffledEmojis = shuffle(studiedWords);
    const shuffledWords = shuffle(studiedWords);
    
    setMatchingEmojis(shuffledEmojis);
    setMatchingWords(shuffledWords);
    setSelectedEmojiId(null);
    setSelectedWordId(null);
    setMatchedPairs([]);
    setMatchingAttempts(0);
    setMismatchFlash(null);
    setGameStep("matching");
  };

  // Verify match on select
  useEffect(() => {
    if (selectedEmojiId && selectedWordId) {
      if (selectedEmojiId === selectedWordId) {
        // Correct match!
        setMatchedPairs(prev => [...prev, selectedEmojiId]);
        speakText(selectedEmojiId, pronounceSpeed);
        setSelectedEmojiId(null);
        setSelectedWordId(null);
      } else {
        // Mismatch! Flash red
        const mismatchEmoji = selectedEmojiId;
        const mismatchWord = selectedWordId;
        setMismatchFlash({ emoji: mismatchEmoji, word: mismatchWord });
        setSelectedEmojiId(null);
        setSelectedWordId(null);
        
        setTimeout(() => {
          setMismatchFlash(null);
        }, 800);
      }
      setMatchingAttempts(prev => prev + 1);
    }
  }, [selectedEmojiId, selectedWordId]);

  const handleFinishGame = () => {
    // Award 200 XP to the user
    onAwardXP?.(
      200,
      "إكمال تمرين ولعبة الصور والكلمات المتشابهة بنجاح! +200 XP 🏆",
      "Successfully completing the Emoji Matching Game exercise! +200 XP 🏆"
    );
    setGameStep("results");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in text-left">
      
      {/* HEADER BAR */}
      <div className="flex items-center justify-between border-b border-border-soft pb-4">
        <button
          onClick={() => {
            if (gameStep !== "select" && gameStep !== "results") {
              if (window.confirm("Are you sure you want to quit the current game? • هل تريد مغادرة اللعبة الحالية؟")) {
                setGameStep("select");
              }
            } else {
              onClose();
            }
          }}
          className="inline-flex items-center gap-2 text-xs font-black text-brand-sage hover:text-brand-sage-dark bg-[#EBE9E2]/40 hover:bg-[#EBE9E2]/80 px-4 py-2.5 rounded-2xl transition-all shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Game • خروج من اللعبة</span>
        </button>
        <div className="text-right">
          <span className="text-[10px] font-black uppercase text-text-warm-gray block">A1-B2 CEFR ARCADE</span>
          <span className="text-xs font-black text-brand-sage-dark">
            🖼️ Emoji Matching Game • لعبة الصور المتشابهة
          </span>
        </div>
      </div>

      {/* 1. SELECTION SCREEN */}
      {gameStep === "select" && (
        <div className="bg-bg-cream border border-border-beige rounded-3xl p-6 md:p-8 space-y-8 shadow-sm">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-[40px] md:text-5xl animate-bounce block select-none">🧩</span>
            <h3 className="text-2xl font-black text-text-dark leading-tight tracking-tight">
              Emoji Matching Game • لعبة الصور المتشابهة
            </h3>
            <p className="text-xs text-text-warm-gray font-semibold leading-relaxed">
              Match the large, colorful emoji representing an English word to its correct written English word! Boost your visual memory, vocabulary recall, and pronunciation instantly.
            </p>
            <p className="text-xs text-brand-brown font-bold dir-rtl leading-relaxed">
              لعبة تفاعلية ممتعة تظهر لك إيموجي كبير ويمثل كلمة إنجليزية، ويجب عليك اختيار الكلمة الصحيحة المقابلة لها بالإنجليزية لتنمية مهارة الحفظ السريع بالصور!
            </p>
          </div>

          {/* LEVEL SELECTOR CARDS */}
          <div className="space-y-4">
            <h4 className="text-xs font-black text-text-dark uppercase tracking-wider text-center">
              Select Your Tier Level • اختر مستوى اللعب
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {SHUFFLED_LEVELS.map((lvl) => {
                const isActive = selectedLevel === lvl.id;
                const totalCount = EMOJI_DATA_BY_LEVEL[lvl.id]?.length || 0;
                
                return (
                  <button
                    key={lvl.id}
                    onClick={() => setSelectedLevel(lvl.id as any)}
                    className={`border p-5 rounded-2xl text-left transition-all relative flex flex-col justify-between gap-4 shadow-xs ${
                      isActive 
                        ? "bg-brand-sage/10 border-brand-sage ring-2 ring-brand-sage/20" 
                        : "bg-white border-border-soft hover:border-brand-sage/40"
                    }`}
                  >
                    <div>
                      <span className={`text-xs font-black uppercase px-2.5 py-0.5 rounded-full inline-block ${
                        isActive ? 'bg-brand-sage text-white' : 'bg-gray-100 text-gray-700'
                      }`}>
                        Level {lvl.label}
                      </span>
                      <h5 className="font-extrabold text-sm text-text-dark mt-2.5">
                        {lvl.descEn}
                      </h5>
                    </div>
                    <div className="border-t border-dashed border-gray-100 pt-2 flex items-center justify-between">
                      <span className="text-[10px] font-black text-text-warm-gray uppercase tracking-widest">
                        {totalCount} Words
                      </span>
                      <span className="text-[11px] font-bold text-brand-sage dir-rtl">
                        {lvl.descAr.split(" • ")[0]}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* START BUTTON */}
          <div className="pt-4 max-w-sm mx-auto">
            <button
              onClick={() => startNewGame(selectedLevel)}
              className="w-full bg-brand-sage hover:bg-brand-sage-dark text-white py-4 rounded-2xl font-black text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Emoji Game • ابدأ التحدي الآن</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. STUDY PHASE (5 words) */}
      {gameStep === "study" && studiedWords.length > 0 && (
        <div className="bg-bg-cream border border-border-beige rounded-3xl p-6 md:p-8 space-y-6 shadow-sm animate-scale-up text-center">
          
          {/* Phase Header Progress */}
          <div className="flex items-center justify-between pb-4 border-b border-border-soft">
            <span className="text-xs font-black uppercase text-brand-sage bg-white border border-border-soft px-3.5 py-1.5 rounded-xl">
              Phase 1: Study & Pronounce • مرحلة التعلم والنطق ({studyIdx + 1}/5)
            </span>
            <div className="flex gap-1.5">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div 
                  key={idx}
                  className={`h-2.5 w-6 rounded-full transition-all duration-300 ${
                    idx < studyIdx 
                      ? "bg-brand-sage" 
                      : idx === studyIdx 
                        ? "bg-amber-500 animate-pulse scale-105" 
                        : "bg-[#EBE9E2]"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="py-8 space-y-6 max-w-xl mx-auto bg-white rounded-2xl border border-border-soft p-6 shadow-xs relative">
            <div 
              className="text-8xl md:text-9xl animate-pulse select-none transform hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer drop-shadow-md py-4"
              onClick={() => speakText(studiedWords[studyIdx].word, pronounceSpeed)}
              title="Click to hear pronunciation • اضغط للاستماع"
            >
              {studiedWords[studyIdx].emoji}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2">
                <span className="text-3xl font-black text-text-dark uppercase tracking-tight">
                  {studiedWords[studyIdx].word}
                </span>
                <button
                  onClick={() => speakText(studiedWords[studyIdx].word, pronounceSpeed)}
                  className="p-2.5 bg-brand-sage-light/20 hover:bg-brand-sage-light/50 text-brand-sage-dark rounded-xl transition-all border border-brand-sage-light shadow-xs cursor-pointer"
                  title="Listen"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>
              <p className="text-lg font-bold text-text-warm-gray dir-rtl">
                {studiedWords[studyIdx].arabic}
              </p>
            </div>
          </div>

          <div className="max-w-xs mx-auto">
            <button
              onClick={handleNextStudyWord}
              className="w-full bg-brand-sage hover:bg-brand-sage-dark text-white py-4 rounded-2xl font-black text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {studyIdx === 4 ? "Start Quiz Challenges • ابدأ التحديات والأسئلة" : "Next Word • الكلمة التالية"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 3. CHALLENGE PHASE */}
      {gameStep === "challenges" && challengeQuestions.length > 0 && (
        <div className="space-y-6">
          {/* Progress Banner */}
          <div className="flex items-center justify-between bg-bg-cream/50 border border-border-soft p-4 rounded-2xl shadow-xs">
            <div className="flex items-center gap-3">
              <span className="text-xs font-black text-text-charcoal uppercase tracking-wider">
                Phase 2: Challenges • التحديات ({challengeIdx + 1}/{challengeQuestions.length})
              </span>
              <div className="flex gap-1">
                {challengeQuestions.map((_, idx) => (
                  <div 
                    key={idx}
                    className={`h-2 w-2 rounded-full transition-all duration-300 ${
                      idx < challengeIdx 
                        ? "bg-brand-sage" 
                        : idx === challengeIdx 
                          ? "bg-amber-500 scale-125" 
                          : "bg-[#EBE9E2]"
                    }`}
                  />
                ))}
              </div>
            </div>
            <span className="text-xs font-black text-brand-sage-dark bg-white border border-border-soft px-2.5 py-1 rounded-md">
              ⭐ {mcqScore} Correct
            </span>
          </div>

          {/* Gameplay stage layout */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-start">
            
            {/* Visual Panel */}
            <div className="md:col-span-3 bg-white border border-border-beige rounded-3xl p-8 flex flex-col items-center justify-center text-center space-y-6 min-h-[320px] shadow-sm relative overflow-hidden">
              <div 
                className="text-8xl md:text-9xl animate-pulse select-none transform hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer drop-shadow-md py-4"
                title="Hear pronunciation • اضغط للاستماع"
                onClick={() => speakText(challengeQuestions[challengeIdx].word, pronounceSpeed)}
              >
                {challengeQuestions[challengeIdx].emoji}
              </div>

              {isChallengeAnswered ? (
                <div className="space-y-2 animate-scale-up pt-4 border-t border-gray-100 w-full">
                  <div className="flex items-center justify-center gap-2">
                    <h4 className="text-xl font-black text-brand-sage-dark tracking-tight uppercase">
                      {challengeQuestions[challengeIdx].word}
                    </h4>
                    <button
                      onClick={() => speakText(challengeQuestions[challengeIdx].word, pronounceSpeed)}
                      className="p-2 bg-brand-sage-light/20 hover:bg-brand-sage-light/50 text-brand-sage-dark rounded-xl transition-all border border-brand-sage-light shadow-xs cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm font-bold text-text-dark dir-rtl">
                    {challengeQuestions[challengeIdx].arabic}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-text-warm-gray font-bold uppercase tracking-widest pt-4">
                  Choose the correct English word • اختر الكلمة الصحيحة بالإنجليزية
                </p>
              )}
            </div>

            {/* MCQ Options */}
            <div className="md:col-span-2 space-y-4">
              <h4 className="text-xs font-black text-text-dark uppercase tracking-wider">
                Select Option • حدد الإجابة
              </h4>

              <div className="space-y-3">
                {challengeQuestions[challengeIdx].options.map((option) => {
                  const isCorrectOption = option === challengeQuestions[challengeIdx].word;
                  const isSelectedOption = option === selectedChallengeAns;
                  
                  let btnStyle = "bg-white hover:bg-bg-cream/40 border-border-soft hover:border-brand-sage/40 text-text-charcoal";
                  
                  if (isChallengeAnswered) {
                    if (isCorrectOption) {
                      btnStyle = "bg-emerald-50 border-emerald-300 text-emerald-800 shadow-sm ring-2 ring-emerald-300/30 font-black";
                    } else if (isSelectedOption) {
                      btnStyle = "bg-rose-50 border-rose-300 text-rose-800 shadow-sm ring-2 ring-rose-300/30";
                    } else {
                      btnStyle = "bg-gray-50 border-gray-100 text-gray-400 opacity-50 cursor-not-allowed";
                    }
                  }

                  return (
                    <button
                      key={option}
                      onClick={() => handleChallengeAnswer(option)}
                      disabled={isChallengeAnswered}
                      className={`w-full text-left px-5 py-4 rounded-2xl border text-xs font-bold transition-all flex items-center justify-between shadow-xs active:scale-[0.99] cursor-pointer ${btnStyle}`}
                    >
                      <span className="uppercase tracking-wide">{option}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isChallengeAnswered && isCorrectOption && (
                          <div className="p-1 bg-emerald-100 text-emerald-800 rounded-lg">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                        {isChallengeAnswered && isSelectedOption && !isCorrectOption && (
                          <div className="p-1 bg-rose-100 text-rose-800 rounded-lg">
                            <X className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {isChallengeAnswered && (
                <div className="pt-4 animate-scale-up">
                  <button
                    onClick={handleNextChallenge}
                    className="w-full bg-brand-sage hover:bg-brand-sage-dark text-white py-3.5 rounded-2xl text-xs font-black shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {challengeIdx === challengeQuestions.length - 1 ? "Next: Matching Board • التالي: لوحة التوصيل" : "Next Question • السؤال التالي"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* 4. MATCHING BOARD PHASE */}
      {gameStep === "matching" && (
        <div className="bg-bg-cream border border-border-beige rounded-3xl p-6 md:p-8 space-y-6 shadow-sm animate-scale-up">
          <div className="text-center space-y-2">
            <span className="text-xs font-black uppercase text-brand-sage bg-white border border-border-soft px-3.5 py-1.5 rounded-xl inline-block">
              Phase 3: Matching Board • لوحة توصيل الكلمات والصور
            </span>
            <h3 className="text-xl font-black text-text-dark tracking-tight">
              Connect 5 Emojis with their 5 English Words!
            </h3>
            <p className="text-xs text-text-warm-gray font-bold dir-rtl">
              اضغط على الإيموجي ثم اضغط على الكلمة المقابلة بالإنجليزية لتوصيلهما معاً!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4 max-w-2xl mx-auto">
            
            {/* COLUMN A: EMOJIS */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-black uppercase tracking-wider text-text-warm-gray text-center md:text-left">
                Emojis • الصور والإيموجي
              </h4>
              {matchingEmojis.map((item) => {
                const isMatched = matchedPairs.includes(item.word);
                const isSelected = selectedEmojiId === item.word;
                const isFlashed = mismatchFlash?.emoji === item.word;

                let cardStyle = "bg-white border-border-soft hover:border-brand-sage/40 text-text-dark cursor-pointer";
                if (isMatched) {
                  cardStyle = "bg-emerald-50 border-emerald-300 text-emerald-800 opacity-80 cursor-not-allowed";
                } else if (isSelected) {
                  cardStyle = "bg-amber-50 border-amber-400 ring-2 ring-amber-300/30 text-amber-900 scale-[1.02]";
                } else if (isFlashed) {
                  cardStyle = "bg-rose-50 border-rose-300 text-rose-800 animate-shake";
                }

                return (
                  <button
                    key={item.word}
                    disabled={isMatched}
                    onClick={() => setSelectedEmojiId(item.word)}
                    className={`w-full text-left px-5 py-3.5 rounded-2xl border text-xs font-bold transition-all flex items-center justify-between shadow-xs ${cardStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-3xl select-none">{item.emoji}</span>
                      <span className="text-[11px] font-bold text-text-warm-gray dir-rtl block md:hidden">
                        {item.arabic}
                      </span>
                    </div>
                    <div>
                      {isMatched ? (
                        <div className="p-1 bg-emerald-100 text-emerald-800 rounded-lg">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      ) : (
                        <div className="h-4 w-4 rounded-full border border-gray-200" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* COLUMN B: ENGLISH WORDS */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-black uppercase tracking-wider text-text-warm-gray text-center md:text-left">
                English Words • الكلمات الإنجليزية
              </h4>
              {matchingWords.map((item) => {
                const isMatched = matchedPairs.includes(item.word);
                const isSelected = selectedWordId === item.word;
                const isFlashed = mismatchFlash?.word === item.word;

                let cardStyle = "bg-white border-border-soft hover:border-brand-sage/40 text-text-dark cursor-pointer";
                if (isMatched) {
                  cardStyle = "bg-emerald-50 border-emerald-300 text-emerald-800 opacity-80 cursor-not-allowed";
                } else if (isSelected) {
                  cardStyle = "bg-amber-50 border-amber-400 ring-2 ring-amber-300/30 text-amber-900 scale-[1.02]";
                } else if (isFlashed) {
                  cardStyle = "bg-rose-50 border-rose-300 text-rose-800 animate-shake";
                }

                return (
                  <button
                    key={item.word}
                    disabled={isMatched}
                    onClick={() => setSelectedWordId(item.word)}
                    className={`w-full text-left px-5 py-4 rounded-2xl border text-xs font-bold transition-all flex items-center justify-between shadow-xs uppercase tracking-wider ${cardStyle}`}
                  >
                    <span>{item.word}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-text-warm-gray capitalize font-bold dir-rtl">
                        {item.arabic}
                      </span>
                      {isMatched ? (
                        <div className="p-1 bg-emerald-100 text-emerald-800 rounded-lg">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      ) : (
                        <div className="h-4 w-4 rounded-full border border-gray-200" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

          </div>

          {/* ALL MATCHED PROGRESS ACTION BUTTON */}
          {matchedPairs.length === 5 ? (
            <div className="pt-6 border-t border-border-beige text-center max-w-sm mx-auto animate-scale-up">
              <button
                onClick={handleFinishGame}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-black text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 fill-white text-yellow-300 animate-spin" />
                <span>Finish Game & Award 100 XP • إنهاء اللعبة 🎉</span>
              </button>
            </div>
          ) : (
            <div className="text-center">
              <span className="text-[11px] font-black text-text-warm-gray uppercase tracking-widest bg-white border border-border-soft px-3.5 py-1.5 rounded-xl shadow-xs inline-block">
                Matches Locked: {matchedPairs.length} / 5
              </span>
            </div>
          )}
        </div>
      )}

      {/* 5. GAME COMPLETED SUMMARY SCREEN */}
      {gameStep === "results" && (
        <div className="bg-white border border-border-beige rounded-3xl p-6 md:p-8 space-y-6 shadow-sm animate-scale-up">
          
          <div className="text-center space-y-3 max-w-md mx-auto">
            <span className="text-5xl animate-bounce block select-none">🏆</span>
            <h3 className="text-2xl font-black text-text-dark tracking-tight">
              Round Completed! • تم إكمال التحدي بنجاح!
            </h3>
            <p className="text-xs text-text-warm-gray font-bold">
              Level {selectedLevel.toUpperCase()} CEFR Visual Trainer Complete
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            
            {/* SCORE CARD & XP REWARDED */}
            <div className="bg-gradient-to-br from-amber-50 to-amber-100/30 border border-amber-200/50 rounded-2xl p-6 space-y-4 flex flex-col justify-between text-left">
              <div className="space-y-2">
                <h4 className="text-xs font-black text-amber-950 uppercase tracking-wider">
                  Visual Mastery Rating • تقييم الحفظ البصري
                </h4>
                <div className="flex items-baseline gap-2 pt-2">
                  <span className="text-4xl font-black text-amber-700">
                    {Math.round(((mcqScore + 5) / ((challengeQuestions.length || 5) + 5)) * 100)}%
                  </span>
                  <span className="text-xs text-amber-900/80 font-black">Accuracy Verified ({mcqScore}/{challengeQuestions.length || 5} Questions + 5/5 Matches)</span>
                </div>
                <p className="text-[11px] text-amber-800 font-semibold pt-1 leading-relaxed">
                  {mcqScore === (challengeQuestions.length || 5) ? (
                    "Perfect round! You completed the study phase, answered correct options, and linked every visual emoji to its core English translation!"
                  ) : (
                    "Good effort! You completed the study phase, practiced vocabulary options, and matched all emojis. Try playing again to achieve 100%!"
                  )}
                </p>
                <p className="text-[10px] text-amber-900 font-black dir-rtl leading-relaxed border-t border-amber-200/40 pt-2 w-full text-right">
                  {mcqScore === (challengeQuestions.length || 5) ? (
                    "حفظ بصري أسطوري مميز! لقد أنهيت دراسة الكلمات بنجاح وأجبت على الأسئلة وقمت بتوصيل الكلمات بالإيموجي لتنمية الذاكرة البصرية وزيادة رصيد مفرداتك اللغوية."
                  ) : (
                    "محاولة رائعة! لقد أنهيت دراسة الكلمات وأجبت على الأسئلة وقمت بتوصيل الكلمات بالإيموجي. استمر في التدرب لتحسين الذاكرة البصرية وتحقيق النتيجة الكاملة!"
                  )}
                </p>
              </div>

              {/* XP Awarded badge */}
              <div className="bg-white border border-amber-200/60 rounded-xl p-3 flex items-center justify-between shadow-xs">
                <span className="text-[10px] font-black text-amber-950 uppercase">TOTAL XP EARNED:</span>
                <span className="text-xs font-black text-white bg-amber-500 px-3 py-1 rounded-md animate-pulse">
                  ⭐ +100 XP Awarded
                </span>
              </div>
            </div>

            {/* STUDY RECAP LIST */}
            <div className="border border-border-soft bg-bg-cream/30 rounded-2xl p-6 space-y-4 text-left">
              <h4 className="text-xs font-black text-text-dark uppercase tracking-wider">
                Words Studied in this Session • الكلمات المدروسة في هذه الجلسة
              </h4>

              <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
                {studiedWords.map((item, idx) => (
                  <div key={idx} className="bg-white border border-border-soft/60 p-2.5 rounded-xl flex items-center justify-between gap-2 shadow-xs text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl select-none">{item.emoji}</span>
                      <span className="font-mono font-black text-brand-sage-dark uppercase">{item.word}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-text-warm-gray">{item.arabic}</span>
                      <button 
                        onClick={() => speakText(item.word, pronounceSpeed)}
                        className="p-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600 transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100">
            <button
              onClick={() => startNewGame(selectedLevel)}
              className="flex-1 flex items-center justify-center gap-1.5 bg-brand-sage hover:bg-brand-sage-dark text-white py-3.5 rounded-2xl text-xs font-black transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again • العب مجدداً</span>
            </button>
            <button
              onClick={() => setGameStep("select")}
              className="px-6 bg-[#EBE9E2]/50 hover:bg-[#EBE9E2] text-text-charcoal py-3.5 rounded-2xl text-xs font-extrabold transition-all active:scale-95 text-center cursor-pointer"
            >
              Change Tier Level • تغيير المستوى
            </button>
            <button
              onClick={onClose}
              className="px-6 border border-border-soft hover:bg-bg-cream/40 text-text-charcoal py-3.5 rounded-2xl text-xs font-bold transition-all active:scale-95 text-center cursor-pointer"
            >
              Dashboard • لوحة التحكم
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
