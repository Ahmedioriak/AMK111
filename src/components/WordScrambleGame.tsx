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
  HelpCircle,
  Play,
  Check
} from "lucide-react";
import { speakWord } from "../utils/speech";

interface WordScrambleGameProps {
  currentLevelId: "a1" | "a2" | "b1" | "b2" | "c1" | null;
  onClose: () => void;
  onAwardXP?: (amount: number, reasonAr: string, reasonEn: string) => void;
}

interface ScrambleWordItem {
  word: string;
  arabic: string;
  hintEn: string;
}

const SCRAMBLE_DATA: Record<string, ScrambleWordItem[]> = {
  a1: [
    { word: "TEACHER", arabic: "معلم", hintEn: "A person who helps students learn" },
    { word: "AIRPORT", arabic: "مطار", hintEn: "A place where airplanes land and take off" },
    { word: "STUDENT", arabic: "طالب", hintEn: "A person who goes to school to study" },
    { word: "COFFEE", arabic: "قهوة", hintEn: "A hot morning beverage" },
    { word: "ENGLISH", arabic: "اللغة الإنجليزية", hintEn: "The language you are learning today!" },
    { word: "FRIEND", arabic: "صديق", hintEn: "A person you enjoy spending time with" },
  ],
  a2: [
    { word: "PASSPORT", arabic: "جواز سفر", hintEn: "An official document for travel abroad" },
    { word: "WEATHER", arabic: "الطقس", hintEn: "Sun, rain, wind, or snow conditions" },
    { word: "HOSPITAL", arabic: "مستشفى", hintEn: "A place for medical treatment" },
    { word: "LUGGAGE", arabic: "أمتعة", hintEn: "Bags and suitcases for traveling" },
    { word: "BICYCLE", arabic: "دراجة هواءية", hintEn: "A two-wheeled vehicle you pedal" },
  ],
  b1: [
    { word: "CHALLENGE", arabic: "تحدي", hintEn: "Something demanding that tests your abilities" },
    { word: "STRATEGY", arabic: "استراتيجية", hintEn: "A plan of action to achieve a goal" },
    { word: "KNOWLEDGE", arabic: "معرفة", hintEn: "Information, skills, and understanding" },
    { word: "COMMUNITY", arabic: "مجتمع", hintEn: "A group of people living or working together" },
    { word: "CONFIDENCE", arabic: "ثقة", hintEn: "Belief in yourself and your abilities" },
  ],
  b2: [
    { word: "INNOVATION", arabic: "ابتكار", hintEn: "Introducing new ideas or methods" },
    { word: "PERSPECTIVE", arabic: "منظور", hintEn: "A particular attitude or point of view" },
    { word: "RESILIENCE", arabic: "مرونة / صمود", hintEn: "Capacity to recover quickly from difficulties" },
    { word: "NEGOTIATION", arabic: "تفاوض", hintEn: "Discussion aimed at reaching an agreement" },
  ],
  c1: [
    { word: "UBIQUITOUS", arabic: "واسع الانتشار", hintEn: "Present, appearing, or found everywhere" },
    { word: "SOVEREIGNTY", arabic: "سيادة", hintEn: "Supreme power or authority" },
    { word: "METICULOUS", arabic: "دقيق جداً", hintEn: "Showing great attention to detail" },
    { word: "PARADIGM", arabic: "نموذج فكري", hintEn: "A typical pattern or model of something" },
  ],
};

export default function WordScrambleGame({
  currentLevelId,
  onClose,
  onAwardXP,
}: WordScrambleGameProps) {
  const [selectedLevel, setSelectedLevel] = useState<string>(
    currentLevelId || "a1"
  );
  const [wordIdx, setWordIdx] = useState<number>(0);
  const [scrambledLetters, setScrambledLetters] = useState<string[]>([]);
  const [selectedLetterIndices, setSelectedLetterIndices] = useState<number[]>([]);
  const [userGuess, setUserGuess] = useState<string>("");
  const [score, setScore] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isRoundCompleted, setIsRoundCompleted] = useState<boolean>(false);

  const currentList = SCRAMBLE_DATA[selectedLevel] || SCRAMBLE_DATA.a1;
  const currentItem = currentList[wordIdx] || currentList[0];

  // Prepare scrambled letters when wordIdx or level changes
  useEffect(() => {
    if (!currentItem) return;
    const letters = currentItem.word.split("");
    // Shuffle
    let shuffled = [...letters].sort(() => Math.random() - 0.5);
    // Ensure it's not identical to origin unless 1-2 letters
    if (shuffled.join("") === currentItem.word && letters.length > 3) {
      shuffled = shuffled.reverse();
    }
    setScrambledLetters(shuffled);
    setSelectedLetterIndices([]);
    setUserGuess("");
    setStatusMessage(null);
  }, [wordIdx, selectedLevel]);

  const handleTileClick = (index: number) => {
    if (selectedLetterIndices.includes(index)) {
      // Remove last tile if clicking selected
      const updatedIndices = selectedLetterIndices.filter((i) => i !== index);
      setSelectedLetterIndices(updatedIndices);
      setUserGuess(updatedIndices.map((i) => scrambledLetters[i]).join(""));
    } else {
      const updatedIndices = [...selectedLetterIndices, index];
      setSelectedLetterIndices(updatedIndices);
      const newGuess = updatedIndices.map((i) => scrambledLetters[i]).join("");
      setUserGuess(newGuess);

      // Speak clicked letter or word preview
      speakWord(scrambledLetters[index]);
    }
  };

  const handleClear = () => {
    setSelectedLetterIndices([]);
    setUserGuess("");
    setStatusMessage(null);
  };

  const handleSubmit = () => {
    if (!currentItem) return;

    if (userGuess.trim().toUpperCase() === currentItem.word) {
      speakWord(currentItem.word);
      setStatusMessage({ text: "🎉 إجابة صحيحة وممتازة! +20 XP", isError: false });
      setScore((s) => s + 20);
      onAwardXP?.(20, "إجابة صحيحة في لغز الترتيب! +20 XP", "Correct word scramble answer! +20 XP");

      setTimeout(() => {
        if (wordIdx + 1 < currentList.length) {
          setWordIdx((prev) => prev + 1);
        } else {
          setIsRoundCompleted(true);
          onAwardXP?.(200, "إكمال تمرين وجولة ترتيب الحروف بنجاح! +200 XP", "Completed Word Scramble round exercise! +200 XP");
        }
      }, 1200);
    } else {
      setStatusMessage({ text: "❌ حاول مرة أخرى! ترتيب الحروف غير صحيح.", isError: true });
      setTimeout(() => setStatusMessage(null), 1500);
    }
  };

  const handleRestart = () => {
    setWordIdx(0);
    setIsRoundCompleted(false);
    setScore(0);
  };

  return (
    <div className="min-h-[80vh] flex flex-col space-y-4 sm:space-y-6 pb-12 animate-fade-in max-w-4xl mx-auto px-2 sm:px-4">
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
          <span className="text-xl p-1.5 bg-purple-100 rounded-xl">🧩</span>
          <div>
            <h2 className="text-sm sm:text-base font-black text-gray-900">Word Scramble • ترتيب الحروف</h2>
            <p className="text-[10px] sm:text-xs text-gray-500 font-bold">أعد ترتيب الحروف لتشكيل الكلمة الصحيحة</p>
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
            onClick={() => {
              setSelectedLevel(lvl);
              setWordIdx(0);
              setIsRoundCompleted(false);
            }}
            className={`px-3 sm:px-5 py-1.5 sm:py-2 rounded-xl font-black text-xs sm:text-sm uppercase transition-all cursor-pointer min-h-[38px] ${
              selectedLevel === lvl
                ? "bg-purple-700 text-white shadow-md scale-102"
                : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
            }`}
          >
            المستوى {lvl.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Round Progress Bar */}
      <div className="bg-white border border-gray-200 rounded-2xl p-3 sm:p-4 shadow-2xs space-y-2">
        <div className="flex items-center justify-between text-xs font-black text-gray-700 dir-rtl">
          <span>الكلمة {wordIdx + 1} من {currentList.length}</span>
          <span className="text-purple-700 font-mono">{Math.round(((wordIdx + 1) / currentList.length) * 100)}%</span>
        </div>
        <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-600 to-indigo-600 transition-all duration-300 rounded-full"
            style={{ width: `${((wordIdx + 1) / currentList.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Round Completion Modal */}
      {isRoundCompleted ? (
        <div className="bg-gradient-to-b from-purple-50 via-white to-emerald-50 border-2 border-purple-400 rounded-3xl p-6 sm:p-10 text-center space-y-5 shadow-xl animate-scale-up max-w-lg mx-auto my-6 dir-rtl">
          <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto text-4xl shadow-inner animate-bounce">
            🎉
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-gray-900">أبدعت! أنهيت جميع كلمات هذا المستوى!</h3>
            <p className="text-xs sm:text-sm text-gray-600 font-bold">
              لقد قمت بفك وترتيب جميع الكلمات المبعثرة لمستوى <span className="uppercase font-mono text-purple-700">{selectedLevel}</span>.
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-gray-200 inline-block shadow-2xs">
            <span className="text-xs font-black text-purple-800 flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" /> إجمالي نقاطك في الجولة: +{score} XP
            </span>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={handleRestart}
              className="px-6 py-3 bg-purple-700 hover:bg-purple-800 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة اللعب</span>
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
        /* Game Board */
        <div className="bg-white border-2 border-purple-200 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-md space-y-6 max-w-2xl mx-auto w-full">
          {/* Hint Card */}
          <div className="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 text-center space-y-2">
            <div className="flex items-center justify-center gap-2">
              <span className="text-xs font-black uppercase text-purple-800 bg-purple-200 px-2.5 py-0.5 rounded-full">
                تلميح الكلمة
              </span>
              <button
                type="button"
                onClick={() => speakWord(currentItem.word)}
                className="p-1.5 bg-white border border-purple-300 text-purple-800 hover:bg-purple-100 rounded-lg transition-all shadow-xs cursor-pointer"
                title="استمع للكلمة"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            <h3 className="text-base sm:text-lg font-black text-purple-950 dir-rtl">
              {currentItem.arabic}
            </h3>
            <p className="text-xs text-purple-900 font-medium italic">
              "{currentItem.hintEn}"
            </p>
          </div>

          {/* User Answer Slots */}
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase text-gray-400 text-center">إجابتك الحالية</p>
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap min-h-[56px] p-2 bg-slate-50 border border-gray-200 rounded-2xl">
              {currentItem.word.split("").map((_, idx) => {
                const char = userGuess[idx] || "";
                return (
                  <span
                    key={idx}
                    className={`w-9 h-11 sm:w-11 sm:h-13 rounded-xl border-2 font-black text-lg sm:text-xl flex items-center justify-center transition-all ${
                      char
                        ? "bg-purple-700 text-white border-purple-800 shadow-sm"
                        : "bg-white text-transparent border-dashed border-gray-300"
                    }`}
                  >
                    {char || "_"}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Scrambled Letter Tiles */}
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase text-gray-400 text-center">اضغط على الحروف لترتيبها</p>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {scrambledLetters.map((char, idx) => {
                const isUsed = selectedLetterIndices.includes(idx);
                return (
                  <button
                    key={idx}
                    disabled={isUsed}
                    onClick={() => handleTileClick(idx)}
                    className={`w-10 h-12 sm:w-12 sm:h-14 rounded-xl border-2 font-black text-lg sm:text-xl flex items-center justify-center shadow-xs transition-all cursor-pointer active:scale-90 ${
                      isUsed
                        ? "bg-gray-100 text-gray-300 border-gray-200 opacity-40 cursor-not-allowed scale-95"
                        : "bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-300 hover:scale-105"
                    }`}
                  >
                    {char}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status Alert */}
          {statusMessage && (
            <div
              className={`p-3 rounded-xl text-xs font-black text-center animate-fade-in ${
                statusMessage.isError
                  ? "bg-rose-100 text-rose-800 border border-rose-300"
                  : "bg-emerald-100 text-emerald-800 border border-emerald-300"
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={handleClear}
              className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              مسح الأحرف
            </button>

            <button
              onClick={handleSubmit}
              disabled={userGuess.length < currentItem.word.length}
              className={`px-6 py-2.5 rounded-xl font-black text-xs shadow-md transition-all cursor-pointer flex items-center gap-2 ${
                userGuess.length >= currentItem.word.length
                  ? "bg-purple-700 hover:bg-purple-800 text-white active:scale-95"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              <Check className="w-4 h-4" />
              <span>تحقق من الإجابة</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
