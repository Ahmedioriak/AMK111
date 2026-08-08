/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Gamepad2,
  Play,
  ArrowLeft,
  Sparkles,
  Trophy,
  Zap,
  Grid
} from "lucide-react";
import EmojiMatchingGame from "./EmojiMatchingGame";
import WordPairMatchGame from "./WordPairMatchGame";
import WordScrambleGame from "./WordScrambleGame";

interface GamesPageProps {
  key?: React.Key;
  userXP: number;
  currentLevelId: "a1" | "a2" | "b1" | "b2" | "c1" | null;
  onAwardXP?: (amount: number, reasonAr: string, reasonEn: string) => void;
  initialGame?: string | null;
}

export default function GamesPage({
  userXP,
  currentLevelId,
  onAwardXP,
  initialGame = null,
}: GamesPageProps) {
  const [activeGame, setActiveGame] = useState<string | null>(initialGame);

  // Dedicated Page for Emoji Matching Game
  if (activeGame === "emoji") {
    return (
      <div className="space-y-4 animate-fade-in max-w-7xl mx-auto px-2 sm:px-4 pb-12">
        <EmojiMatchingGame
          currentLevelId={currentLevelId}
          onClose={() => setActiveGame(null)}
          onAwardXP={onAwardXP}
        />
      </div>
    );
  }

  // Dedicated Page for Word Pair Match Game
  if (activeGame === "pairs") {
    return (
      <div className="space-y-4 animate-fade-in max-w-7xl mx-auto px-2 sm:px-4 pb-12">
        <WordPairMatchGame
          currentLevelId={currentLevelId}
          onClose={() => setActiveGame(null)}
          onAwardXP={onAwardXP}
        />
      </div>
    );
  }

  // Dedicated Page for Word Scramble Game
  if (activeGame === "scramble") {
    return (
      <div className="space-y-4 animate-fade-in max-w-7xl mx-auto px-2 sm:px-4 pb-12">
        <WordScrambleGame
          currentLevelId={currentLevelId}
          onClose={() => setActiveGame(null)}
          onAwardXP={onAwardXP}
        />
      </div>
    );
  }

  // Main Arcade Directory Page
  return (
    <div className="space-y-6 pb-12 text-left select-none animate-fade-in max-w-7xl mx-auto px-2 sm:px-4">
      {/* GAMES HERO BANNER */}
      <div
        id="games-hero-banner"
        className="bg-gradient-to-r from-indigo-800 via-purple-900 to-indigo-950 rounded-xl sm:rounded-3xl p-3.5 sm:p-6 text-white shadow-md relative overflow-hidden dir-rtl animate-fade-in border border-indigo-600/30"
      >
        <div className="absolute -top-10 -left-10 w-36 h-36 sm:w-48 sm:h-48 bg-purple-500/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-36 h-36 sm:w-48 sm:h-48 bg-indigo-900/40 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-row items-center justify-between gap-3 sm:gap-5 relative z-10">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-10 sm:w-16 h-10 sm:h-16 rounded-xl sm:rounded-2xl bg-indigo-700/60 border border-indigo-400/40 flex items-center justify-center text-xl sm:text-3xl shrink-0 shadow-inner">
              🎯
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 text-[9px] sm:text-xs font-black uppercase px-2.5 sm:px-3 py-0.5 rounded-full">
                  Interactive Arcade • الألعاب التعليمية المستقلة
                </span>
              </div>
              <h2 className="text-sm sm:text-2xl font-black text-white tracking-tight leading-tight">
                مركز الألعاب التفاعلية المخصصة لتعزيز اللغة والمفردات
              </h2>
              <p className="hidden sm:block text-xs sm:text-sm text-indigo-100/90 font-medium sm:font-semibold leading-relaxed max-w-2xl">
                كل لعبة تعمل في صفحة خاصة ومستقلة تماماً. اختر اللعبة المفضلة وابدأ التحدي والمنافسة لكسب نقاط XP!
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-3 shrink-0 bg-black/20 backdrop-blur-md border border-white/20 p-3 rounded-2xl text-xs font-black">
            <span className="text-indigo-200">🎯 صفحات لعب مخصصة</span>
            <span className="text-indigo-400">•</span>
            <span className="text-amber-300">🏆 كسب نقاط XP</span>
          </div>
        </div>
      </div>

      {/* Cards Grid for Games (Each game opens its own dedicated full page) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full">
        {/* Game 1: Emoji Matching */}
        <div className="w-full bg-white border border-gray-200 hover:border-purple-300 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-black text-2xl shrink-0 shadow-2xs">
                🎯
              </div>
              <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/60">
                صفحة مخصصة
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase text-purple-700 tracking-wider">
                Visual Connection Game
              </span>
              <h3 className="font-black text-base sm:text-xl text-gray-900 group-hover:text-purple-800 transition-colors">
                Emoji Word Match
              </h3>
              <p className="text-xs text-gray-600 font-bold dir-rtl text-right leading-relaxed pt-1">
                لعبة مطابقة الإيموجي بالكلمات الإنجليزية وسماع نطقها في صفحة تفاعلية خاصة مع 5 مستويات مختلفة.
              </p>
            </div>
          </div>

          <button
            id="start-game-emoji-btn"
            onClick={() => setActiveGame("emoji")}
            className="w-full py-3 bg-purple-800 hover:bg-purple-900 text-white font-black text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 min-h-[42px] mt-2"
          >
            <Play className="w-4 h-4 fill-current shrink-0" />
            <span>افتح صفحة اللعبة • ابدأ الان</span>
          </button>
        </div>

        {/* Game 2: Word Pair Match */}
        <div className="w-full bg-white border border-gray-200 hover:border-blue-300 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-black text-2xl shrink-0 shadow-2xs">
                🔗
              </div>
              <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200/60">
                صفحة مخصصة
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase text-blue-700 tracking-wider">
                Vocabulary Pair Game
              </span>
              <h3 className="font-black text-base sm:text-xl text-gray-900 group-hover:text-blue-800 transition-colors">
                Word Pair Match
              </h3>
              <p className="text-xs text-gray-600 font-bold dir-rtl text-right leading-relaxed pt-1">
                صفحة مستقلة لمطابقة الكلمات الإنجليزية مع ترجمتها العربية بدقة واختبار سرعة بديهتك وذاكرتك.
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveGame("pairs")}
            className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white font-black text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 min-h-[42px] mt-2"
          >
            <Play className="w-4 h-4 fill-current shrink-0" />
            <span>افتح صفحة اللعبة • ابدأ الان</span>
          </button>
        </div>

        {/* Game 3: Word Scramble */}
        <div className="w-full bg-white border border-gray-200 hover:border-indigo-300 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-black text-2xl shrink-0 shadow-2xs">
                🧩
              </div>
              <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200/60">
                صفحة مخصصة
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase text-indigo-700 tracking-wider">
                Spelling Puzzle Game
              </span>
              <h3 className="font-black text-base sm:text-xl text-gray-900 group-hover:text-indigo-800 transition-colors">
                Word Scramble
              </h3>
              <p className="text-xs text-gray-600 font-bold dir-rtl text-right leading-relaxed pt-1">
                صفحة كاملة لفك وترتيب أحرف الكلمات الإنجليزية المبعثرة مع تلميحات صوتية ونصية مساعدة.
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveGame("scramble")}
            className="w-full py-3 bg-indigo-700 hover:bg-indigo-800 text-white font-black text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 min-h-[42px] mt-2"
          >
            <Play className="w-4 h-4 fill-current shrink-0" />
            <span>افتح صفحة اللعبة • ابدأ الان</span>
          </button>
        </div>
      </div>
    </div>
  );
}
