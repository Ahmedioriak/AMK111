/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  CheckCircle2,
  Zap,
  Grid,
  Star,
  Award
} from "lucide-react";
import { speakWord } from "../utils/speech";

interface WordPairMatchGameProps {
  currentLevelId: "a1" | "a2" | "b1" | "b2" | "c1" | null;
  onClose: () => void;
  onAwardXP?: (amount: number, reasonAr: string, reasonEn: string) => void;
}

interface PairItem {
  id: string;
  eng: string;
  ar: string;
  phonetic?: string;
}

const LEVEL_PAIRS_DATA: Record<string, PairItem[]> = {
  a1: [
    { id: "1", eng: "Book", ar: "كتاب" },
    { id: "2", eng: "Water", ar: "ماء" },
    { id: "3", eng: "Friend", ar: "صديق" },
    { id: "4", eng: "School", ar: "مدرسة" },
    { id: "5", eng: "Family", ar: "عائلة" },
    { id: "6", eng: "Teacher", ar: "معلم" },
    { id: "7", eng: "Airport", ar: "مطار" },
    { id: "8", eng: "Coffee", ar: "قهوة" },
  ],
  a2: [
    { id: "1", eng: "Journey", ar: "رحلة" },
    { id: "2", eng: "Schedule", ar: "جدول أوقات" },
    { id: "3", eng: "Luggage", ar: "أمتعة" },
    { id: "4", eng: "Hospital", ar: "مستشفى" },
    { id: "5", eng: "Weather", ar: "الطقس" },
    { id: "6", eng: "Passport", ar: "جواز سفر" },
    { id: "7", eng: "Market", ar: "سوق" },
    { id: "8", eng: "Bicycle", ar: "دراجة" },
  ],
  b1: [
    { id: "1", eng: "Achievement", ar: "إنجاز" },
    { id: "2", eng: "Opportunity", ar: "فرصة" },
    { id: "3", eng: "Environment", ar: "بيئة" },
    { id: "4", eng: "Knowledge", ar: "معرفة" },
    { id: "5", eng: "Community", ar: "مجتمع" },
    { id: "6", eng: "Confidence", ar: "ثقة" },
    { id: "7", eng: "Strategy", ar: "استراتيجية" },
    { id: "8", eng: "Challenge", ar: "تحدي" },
  ],
  b2: [
    { id: "1", eng: "Ambiguity", ar: "غموض" },
    { id: "2", eng: "Innovation", ar: "ابتكار" },
    { id: "3", eng: "Perspective", ar: "منظور / وجهة نظر" },
    { id: "4", eng: "Resilience", ar: "مرونة / صمود" },
    { id: "5", eng: "Infrastructure", ar: "بنية تحتية" },
    { id: "6", eng: "Negotiation", ar: "تفاوض" },
    { id: "7", eng: "Prosperity", ar: "ازدهار" },
    { id: "8", eng: "Hypothesis", ar: "فرضية" },
  ],
  c1: [
    { id: "1", eng: "Ubiquitous", ar: "واسع الانتشار" },
    { id: "2", eng: "Sovereignty", ar: "سيادة" },
    { id: "3", eng: "Pragmatic", ar: "عملي / واقعي" },
    { id: "4", eng: "Eloquence", ar: "بلاغة / فصاحة" },
    { id: "5", eng: "Ineffable", ar: "لا يُوصف" },
    { id: "6", eng: "Meticulous", ar: "دقيق جداً" },
    { id: "7", eng: "Paradigm", ar: "نموذج فكري" },
    { id: "8", eng: "Scrutinize", ar: "يدقق بتمحيص" },
  ],
};

export default function WordPairMatchGame({
  currentLevelId,
  onClose,
  onAwardXP,
}: WordPairMatchGameProps) {
  const [selectedLevel, setSelectedLevel] = useState<string>(
    currentLevelId || "a1"
  );
  const [engSelected, setEngSelected] = useState<string | null>(null);
  const [arSelected, setArSelected] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [score, setScore] = useState<number>(0);
  const [shuffledEng, setShuffledEng] = useState<PairItem[]>([]);
  const [shuffledAr, setShuffledAr] = useState<PairItem[]>([]);
  const [wrongFlash, setWrongFlash] = useState<boolean>(false);
  const [isGameCompleted, setIsGameCompleted] = useState<boolean>(false);

  // Initialize pairs for chosen level
  useEffect(() => {
    const rawData = LEVEL_PAIRS_DATA[selectedLevel] || LEVEL_PAIRS_DATA.a1;
    setShuffledEng([...rawData].sort(() => Math.random() - 0.5));
    setShuffledAr([...rawData].sort(() => Math.random() - 0.5));
    setMatchedIds([]);
    setEngSelected(null);
    setArSelected(null);
    setIsGameCompleted(false);
  }, [selectedLevel]);

  const handleEngClick = (item: PairItem) => {
    speakWord(item.eng);
    setEngSelected(item.id);

    if (arSelected) {
      if (arSelected === item.id) {
        // Correct match
        const newMatched = [...matchedIds, item.id];
        setMatchedIds(newMatched);
        setScore((s) => s + 15);
        onAwardXP?.(15, "تطابق ممتاز للكلمات! +15 XP", "Perfect word pair match! +15 XP");
        setEngSelected(null);
        setArSelected(null);

        if (newMatched.length === (LEVEL_PAIRS_DATA[selectedLevel] || LEVEL_PAIRS_DATA.a1).length) {
          setIsGameCompleted(true);
          onAwardXP?.(200, "إكمال تمرين ولعبة مطابقة الكلمات بنجاح! +200 XP", "Completed Word Pair Match game exercise! +200 XP");
        }
      } else {
        // Wrong match
        setWrongFlash(true);
        setTimeout(() => {
          setWrongFlash(false);
          setEngSelected(null);
          setArSelected(null);
        }, 600);
      }
    }
  };

  const handleArClick = (item: PairItem) => {
    setArSelected(item.id);

    if (engSelected) {
      if (engSelected === item.id) {
        // Correct match
        const newMatched = [...matchedIds, item.id];
        setMatchedIds(newMatched);
        setScore((s) => s + 15);
        onAwardXP?.(15, "تطابق ممتاز للكلمات! +15 XP", "Perfect word pair match! +15 XP");
        setEngSelected(null);
        setArSelected(null);

        if (newMatched.length === (LEVEL_PAIRS_DATA[selectedLevel] || LEVEL_PAIRS_DATA.a1).length) {
          setIsGameCompleted(true);
          onAwardXP?.(200, "إكمال تمرين ولعبة مطابقة الكلمات بنجاح! +200 XP", "Completed Word Pair Match game exercise! +200 XP");
        }
      } else {
        // Wrong match
        setWrongFlash(true);
        setTimeout(() => {
          setWrongFlash(false);
          setEngSelected(null);
          setArSelected(null);
        }, 600);
      }
    }
  };

  const handleRestart = () => {
    const rawData = LEVEL_PAIRS_DATA[selectedLevel] || LEVEL_PAIRS_DATA.a1;
    setShuffledEng([...rawData].sort(() => Math.random() - 0.5));
    setShuffledAr([...rawData].sort(() => Math.random() - 0.5));
    setMatchedIds([]);
    setEngSelected(null);
    setArSelected(null);
    setIsGameCompleted(false);
  };

  const totalPairsCount = (LEVEL_PAIRS_DATA[selectedLevel] || LEVEL_PAIRS_DATA.a1).length;

  return (
    <div className="min-h-[80vh] flex flex-col space-y-4 sm:space-y-6 pb-12 animate-fade-in max-w-5xl mx-auto px-2 sm:px-4">
      {/* Top Header Bar */}
      <div className="bg-white border border-gray-200 rounded-2xl sm:rounded-3xl p-3 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-3 dir-rtl">
        <button
          onClick={onClose}
          className="flex items-center gap-2 text-xs font-black text-gray-700 hover:text-emerald-700 bg-gray-100 hover:bg-emerald-50 border border-gray-200 px-3.5 py-2 rounded-xl transition-all cursor-pointer active:scale-95"
        >
          <ArrowLeft className="w-4 h-4 rotate-180 text-emerald-600" />
          <span>العودة لمركز الألعاب</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xl p-1.5 bg-blue-100 rounded-xl">🔗</span>
          <div>
            <h2 className="text-sm sm:text-base font-black text-gray-900">Word Pair Match • مطابقة الكلمات</h2>
            <p className="text-[10px] sm:text-xs text-gray-500 font-bold">طابق الكلمة الإنجليزية بالترجمة العربية المناسبة</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-amber-800 font-black text-xs">
          <Trophy className="w-4 h-4 text-amber-600" />
          <span>النقاط: {score} XP</span>
        </div>
      </div>

      {/* Level Selector Tabs */}
      <div className="flex items-center justify-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 dir-rtl">
        {["a1", "a2", "b1", "b2", "c1"].map((lvl) => (
          <button
            key={lvl}
            onClick={() => setSelectedLevel(lvl)}
            className={`px-3 sm:px-5 py-1.5 sm:py-2 rounded-xl font-black text-xs sm:text-sm uppercase transition-all cursor-pointer min-h-[38px] ${
              selectedLevel === lvl
                ? "bg-blue-600 text-white shadow-md scale-102"
                : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
            }`}
          >
            المستوى {lvl.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Progress Indicator */}
      <div className="bg-white border border-gray-200 rounded-2xl p-3 sm:p-4 shadow-2xs space-y-2">
        <div className="flex items-center justify-between text-xs font-black text-gray-700 dir-rtl">
          <span>التقدم في الجولة: {matchedIds.length} / {totalPairsCount} أزواج</span>
          <span className="text-blue-600 font-mono">{Math.round((matchedIds.length / totalPairsCount) * 100)}%</span>
        </div>
        <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-300 rounded-full"
            style={{ width: `${(matchedIds.length / totalPairsCount) * 100}%` }}
          />
        </div>
      </div>

      {/* Completion Victory Screen */}
      {isGameCompleted ? (
        <div className="bg-gradient-to-b from-blue-50 via-white to-emerald-50 border-2 border-emerald-400 rounded-3xl p-6 sm:p-10 text-center space-y-5 shadow-xl animate-scale-up max-w-lg mx-auto my-6 dir-rtl">
          <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto text-4xl shadow-inner animate-bounce">
            🏆
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-gray-900">أحسنت! أكملت كل المطابقات بنجاح!</h3>
            <p className="text-xs sm:text-sm text-gray-600 font-bold">
              لقد أتقنت المفردات الخاصة بالمستوى <span className="uppercase font-mono text-blue-700">{selectedLevel}</span> ومطابقتها بدقة.
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-gray-200 inline-block shadow-2xs">
            <span className="text-xs font-black text-emerald-700 flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" /> مجموع المكافأة: +{score} XP
            </span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={handleRestart}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة الجولة</span>
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-black text-xs rounded-xl transition-all cursor-pointer"
            >
              العودة للألعاب
            </button>
          </div>
        </div>
      ) : (
        /* Matching Game Columns */
        <div className="bg-white border-2 border-blue-100 rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-md space-y-4">
          <p className="text-xs font-extrabold text-gray-500 text-center dir-rtl">
            اضغط على الكلمة بالإنجليزية لسماع صوتها، ثم اختر الكلمة المناسبة بالعربية لمطابقتها!
          </p>

          <div className="grid grid-cols-2 gap-3 sm:gap-6 max-w-2xl mx-auto py-2">
            {/* English Column */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-black uppercase text-blue-700 tracking-wider text-center bg-blue-50 py-1 rounded-lg">
                English Words 🇬🇧
              </p>
              {shuffledEng.map((item) => {
                const isMatched = matchedIds.includes(item.id);
                const isSelected = engSelected === item.id;
                return (
                  <button
                    key={item.id}
                    disabled={isMatched}
                    onClick={() => handleEngClick(item)}
                    className={`w-full py-3.5 px-3 sm:px-4 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm transition-all flex items-center justify-between shadow-2xs active:scale-98 cursor-pointer ${
                      isMatched
                        ? "bg-emerald-100 text-emerald-800 border-2 border-emerald-300 opacity-60 cursor-not-allowed"
                        : isSelected
                        ? wrongFlash
                          ? "bg-rose-500 text-white border-2 border-rose-600 animate-shake"
                          : "bg-blue-600 text-white border-2 border-blue-700 shadow-md scale-102"
                        : "bg-slate-50 hover:bg-blue-50 text-gray-900 border border-gray-200 hover:border-blue-300"
                    }`}
                  >
                    <span>{item.eng}</span>
                    <Volume2 className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-white" : "text-gray-400"}`} />
                  </button>
                );
              })}
            </div>

            {/* Arabic Column */}
            <div className="space-y-2.5 dir-rtl">
              <p className="text-[11px] font-black uppercase text-indigo-700 tracking-wider text-center bg-indigo-50 py-1 rounded-lg">
                الترجمة بالعربية 🇸🇦
              </p>
              {shuffledAr.map((item) => {
                const isMatched = matchedIds.includes(item.id);
                const isSelected = arSelected === item.id;
                return (
                  <button
                    key={item.id}
                    disabled={isMatched}
                    onClick={() => handleArClick(item)}
                    className={`w-full py-3.5 px-3 sm:px-4 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm transition-all flex items-center justify-between shadow-2xs active:scale-98 cursor-pointer ${
                      isMatched
                        ? "bg-emerald-100 text-emerald-800 border-2 border-emerald-300 opacity-60 cursor-not-allowed"
                        : isSelected
                        ? wrongFlash
                          ? "bg-rose-500 text-white border-2 border-rose-600 animate-shake"
                          : "bg-indigo-600 text-white border-2 border-indigo-700 shadow-md scale-102"
                        : "bg-slate-50 hover:bg-indigo-50 text-gray-900 border border-gray-200 hover:border-indigo-300"
                    }`}
                  >
                    <span>{item.ar}</span>
                    {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
