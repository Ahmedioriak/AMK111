/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  RotateCcw,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Clock,
  Volume2,
  BookMarked,
  ArrowLeft,
  FileText,
  Play
} from "lucide-react";
import VocabularyReview from "./VocabularyReview";
import { VocabularyItem } from "../types";

interface ReviewPageProps {
  key?: React.Key;
  completedVocabulary?: VocabularyItem[];
  onAwardXP?: (amount: number, reasonAr: string, reasonEn: string) => void;
}

export default function ReviewPage({ completedVocabulary = [], onAwardXP }: ReviewPageProps) {
  const [activeReviewMode, setActiveReviewMode] = useState<"last" | "all" | "oxford" | null>(null);

  // Fallback vocabulary matching VocabularyItem interface
  const safeCompletedVocab = Array.isArray(completedVocabulary) ? completedVocabulary : [];
  const sampleVocab: VocabularyItem[] = safeCompletedVocab.length > 0
    ? safeCompletedVocab
    : [
        { word: "Welcome", arabic: "أهلاً وسهلاً", pronunciation: "wel-kuhm", example: "Welcome to AMK English!", exampleArabic: "أهلاً بك في منصة AMK الإنجليزية!" },
        { word: "Learn", arabic: "يتعلم", pronunciation: "lurn", example: "I learn English every day.", exampleArabic: "أنا أتعلم الإنجليزية كل يوم." },
        { word: "Practice", arabic: "يمارس", pronunciation: "prak-tis", example: "Practice makes perfect.", exampleArabic: "الممارسة تؤدي إلى الإتقان." },
        { word: "Speaking", arabic: "المحادثة", pronunciation: "spee-king", example: "Speaking English is fun.", exampleArabic: "التحدث بالإنجليزية ممتع." },
        { word: "Grammar", arabic: "القواعد", pronunciation: "gram-er", example: "Grammar helps you build correct sentences.", exampleArabic: "القواعد تساعدك في بناء جمل صحيحة." },
      ];

  if (activeReviewMode === "last" || activeReviewMode === "all") {
    return (
      <div className="space-y-4 animate-fade-in text-left">
        <button
          onClick={() => setActiveReviewMode(null)}
          className="flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-emerald-700 bg-white border border-gray-200 px-3 py-1.5 rounded-xl cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Review Hub • العودة لمركز المراجعة</span>
        </button>

        <VocabularyReview
          vocabulary={sampleVocab}
          reviewType={activeReviewMode}
          onClose={() => setActiveReviewMode(null)}
          onAwardXP={onAwardXP}
          onComplete={() => setActiveReviewMode(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 text-left select-none animate-fade-in">

      {/* REVIEW HERO BANNER */}
      <div id="review-hero-banner" className="bg-gradient-to-r from-teal-800 via-emerald-900 to-teal-950 rounded-xl sm:rounded-3xl p-2.5 sm:p-6 text-white shadow-xs relative overflow-hidden dir-rtl animate-fade-in border border-teal-600/30">
        <div className="absolute -top-10 -left-10 w-36 h-36 sm:w-48 sm:h-48 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-36 h-36 sm:w-48 sm:h-48 bg-teal-900/40 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-row items-center justify-between gap-2.5 sm:gap-5 relative z-10">
          <div className="flex items-center gap-2.5 sm:gap-4">
            <div className="w-8 sm:w-16 h-8 sm:h-16 rounded-lg sm:rounded-2xl bg-teal-700/60 border border-teal-400/40 flex items-center justify-center text-base sm:text-3xl shrink-0 shadow-inner">
              🔄
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="bg-teal-500/30 text-teal-200 border border-teal-400/30 text-[8px] sm:text-xs font-black uppercase px-2 sm:px-3 py-0.5 rounded-full">
                  Smart Review Hub • مركز المراجعة الذكية
                </span>
              </div>
              <h2 className="text-xs sm:text-2xl font-black text-white tracking-tight leading-tight">
                المراجعة الذكية وتثبيت الكلمات وبنك Oxford 3000
              </h2>
              <p className="hidden sm:block text-xs sm:text-sm text-teal-100/90 font-medium sm:font-semibold leading-snug sm:leading-relaxed max-w-2xl">
                راجع الكلمات التي تعلمتها في دروسك السابقة واختبر ذاكرتك عبر بنك المفردات التفاعلي المعتمد على التكرار المتباعد لضمان ترسيخ المعلومة.
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-3 shrink-0 bg-black/20 backdrop-blur-md border border-white/20 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl text-[10px] sm:text-xs font-black self-stretch md:self-auto justify-center">
            <span className="text-teal-200">📚 مراجعة التكرار المتباعد</span>
            <span className="text-teal-400">•</span>
            <span className="text-emerald-300">⚡ بنك المفردات الشامل</span>
          </div>
        </div>
      </div>

      {/* Review Options Grid */}
      <div className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6 w-full">
        {/* Card 1: Review Last Lesson */}
        <div className="w-full bg-white border border-gray-200/80 hover:border-emerald-300 rounded-xl sm:rounded-3xl p-2.5 sm:p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-2.5 sm:space-y-4">
          <div className="space-y-1.5 sm:space-y-3">
            <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 sm:w-6 sm:h-6" />
            </div>
            <div>
              <span className="text-[9px] sm:text-[10px] font-black uppercase text-emerald-700 tracking-wider block">
                Recent Progress
              </span>
              <h3 className="font-extrabold text-xs sm:text-lg text-gray-900 mt-0.5 line-clamp-1">Review Last Lesson</h3>
              <p className="text-[10px] sm:text-xs text-gray-600 mt-0.5 font-medium leading-relaxed dir-rtl text-right line-clamp-2">
                مراجعة مكثفة للكلمات والمفاهيم الخاصة بآخر درس قمت بإكماله حديثاً.
              </p>
            </div>
          </div>

          <button
            id="review-last-lesson-btn"
            onClick={() => setActiveReviewMode("last")}
            className="w-full py-2 sm:py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-lg sm:rounded-2xl shadow-2xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 min-h-[36px]"
          >
            <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current shrink-0" />
            <span className="line-clamp-1">ابدأ مراجعة آخر درس</span>
          </button>
        </div>

        {/* Card 2: Review All Completed Lessons */}
        <div className="w-full bg-white border border-gray-200/80 hover:border-emerald-300 rounded-xl sm:rounded-3xl p-2.5 sm:p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-2.5 sm:space-y-4">
          <div className="space-y-1.5 sm:space-y-3">
            <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4 sm:w-6 sm:h-6" />
            </div>
            <div>
              <span className="text-[9px] sm:text-[10px] font-black uppercase text-blue-700 tracking-wider block">
                Comprehensive Bank
              </span>
              <h3 className="font-extrabold text-xs sm:text-lg text-gray-900 mt-0.5 line-clamp-1">Review All Completed</h3>
              <p className="text-[10px] sm:text-xs text-gray-600 mt-0.5 font-medium leading-relaxed dir-rtl text-right line-clamp-2">
                اختبار ومراجعة شاملا لكافة الكلمات المحفوظة في بنك المفردات.
              </p>
            </div>
          </div>

          <button
            id="review-all-lessons-btn"
            onClick={() => setActiveReviewMode("all")}
            className="w-full py-2 sm:py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-lg sm:rounded-2xl shadow-2xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 min-h-[36px]"
          >
            <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current shrink-0" />
            <span className="line-clamp-1">ابدأ المراجعة الشاملة</span>
          </button>
        </div>

        {/* Card 3: Oxford 3000 Flashcards */}
        <div className="w-full bg-white border border-gray-200/80 hover:border-emerald-300 rounded-xl sm:rounded-3xl p-2.5 sm:p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-2.5 sm:space-y-4 col-span-1 min-[400px]:col-span-2 lg:col-span-1">
          <div className="space-y-1.5 sm:space-y-3">
            <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center shrink-0">
              <BookMarked className="w-4 h-4 sm:w-6 sm:h-6" />
            </div>
            <div>
              <span className="text-[9px] sm:text-[10px] font-black uppercase text-purple-700 tracking-wider block">
                Oxford 3000 Bank
              </span>
              <h3 className="font-extrabold text-xs sm:text-lg text-gray-900 mt-0.5 line-clamp-1">Oxford 3000 Review</h3>
              <p className="text-[10px] sm:text-xs text-gray-600 mt-0.5 font-medium leading-relaxed dir-rtl text-right line-clamp-2">
                استعراض ومراجعة أهم 3000 كلمة في اللغة الإنجليزية مع النطق الصوتي.
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveReviewMode("all")}
            className="w-full py-2 sm:py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-lg sm:rounded-2xl shadow-2xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 min-h-[36px]"
          >
            <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current shrink-0" />
            <span className="line-clamp-1">مراجعة القاموس</span>
          </button>
        </div>
      </div>
    </div>
  );
}
