/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User } from "firebase/auth";
import { fetchLeaderboardEntries, getInitials, LeaderboardEntry } from "../firebase";
import { StatsAndCommunityView } from "./StatsAndCommunityView";
import {
  BookMarked,
  FileText,
  Headphones,
  Mic,
  Volume2,
  Compass,
  CheckSquare,
  BarChart3,
  Trophy,
  Award,
  Settings,
  Search,
  Play,
  VolumeX,
  Sparkles,
  Flame,
  Star,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
  ArrowRight,
  RefreshCw,
  Clock,
  BookOpen,
  BookOpenCheck,
  ArrowLeft,
  Check
} from "lucide-react";
import { GrammarTenStepsPlayer } from "./GrammarTenStepsPlayer";
import { OXFORD_3000_BY_LEVEL } from "../utils/oxfordWords";
import {
  GRAMMAR_LESSONS,
  convertGrammarLessonToLessonData,
  getGrammarListeningGuide,
  getGrammarMemoryTips,
  getGrammarUsageGuide
} from "../data/grammarLessons";
import { 
  DEFAULT_LISTENING_VIDEOS, 
  ALL_LISTENING_PLAYLISTS, 
  ListeningPlaylist, 
  ListeningVideo, 
  getYouTubeEmbedUrl, 
  getYouTubeDirectUrl 
} from "../data/listeningLessons";
import { TRAVEL_LESSONS } from "../data/travelLessons";
import { COMPANY_LESSONS } from "../data/companyLessons";
import { WORKPLACE_LESSONS } from "../data/workplaceLessons";
import { COMPANY_DIALOGUES } from "../data/companyDialogues";
import { A1_STORIES, A1Story, convertStoryToLessonData } from "../data/a1Stories";

const ALL_PRACTICE_LESSONS = [...COMPANY_DIALOGUES, ...COMPANY_LESSONS, ...WORKPLACE_LESSONS, ...TRAVEL_LESSONS];
import { speakWord, speakText } from "../utils/speech";

interface SectionViewProps {
  userXP: number;
  userLevel: number;
  onAwardXP?: (amount: number, reasonAr: string, reasonEn: string) => void;
  onStartLesson?: (lessonObj: any) => void;
}

// -------------------------------------------------------------
// 1. VOCABULARY VIEW
// -------------------------------------------------------------
export function VocabularySectionView({ userXP, onAwardXP }: SectionViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLevel, setSelectedLevel] = useState<string>("all");

  // Flatten words with level tag
  const allOxfordWords: { word: string; level: string }[] = [];
  Object.entries(OXFORD_3000_BY_LEVEL).forEach(([lvl, words]) => {
    words.forEach((w) => {
      allOxfordWords.push({ word: w, level: lvl });
    });
  });

  const filteredWords = allOxfordWords.filter((item) => {
    const matchesSearch = item.word.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLevel = selectedLevel === "all" || item.level === selectedLevel;
    return matchesSearch && matchesLevel;
  }).slice(0, 48);

  return (
    <div className="space-y-4 sm:space-y-6 pb-12 text-left select-none animate-fade-in">
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-xl sm:rounded-3xl p-2.5 sm:p-8 text-white shadow-md flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2 sm:gap-6">
        <div className="space-y-1 sm:space-y-2 max-w-lg">
          <div className="hidden sm:inline-flex items-center gap-2 bg-emerald-700/60 border border-emerald-500/50 px-3 py-1 rounded-full text-xs font-bold text-emerald-200">
            <BookMarked className="w-4 h-4" />
            <span>Oxford 3000 Vocabulary • قاموس أكسفورد التفاعلي</span>
          </div>
          <h2 className="text-sm sm:text-3xl font-black tracking-tight leading-tight">Oxford 3000 Words</h2>
          <p className="hidden sm:block text-xs sm:text-sm text-emerald-100/90 leading-relaxed font-medium dir-rtl text-right">
            استكشف أكثر من 3000 كلمة جوهرية في الإنجليزية مقسمة حسب المستويات من A1 إلى C1 مع النطق الصوتي الفوري.
          </p>
        </div>

        {/* Search Input */}
        <div className="w-full md:w-80 space-y-1.5 shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="ابحث عن كلمة... Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-1 sm:py-2.5 bg-white text-gray-900 rounded-lg sm:rounded-2xl border border-emerald-300/60 text-[11px] sm:text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400 min-h-[32px] sm:min-h-[44px]"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto pb-0.5 scrollbar-none">
            {["all", "a1", "a2", "b1", "b2", "c1"].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`px-2 py-0.5 sm:px-3 sm:py-1 rounded-lg sm:rounded-xl text-[9px] sm:text-[10px] font-black uppercase transition-all shrink-0 ${
                  selectedLevel === lvl
                    ? "bg-amber-400 text-amber-950 font-extrabold"
                    : "bg-white/10 hover:bg-white/20 text-white"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Words Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {filteredWords.map((item, idx) => (
          <div
            key={idx}
            className="p-3.5 bg-white border border-gray-200/80 hover:border-emerald-300 rounded-2xl shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between space-y-2 group"
          >
            <div className="flex items-start justify-between">
              <span className="text-[9px] font-black uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                {item.level.toUpperCase()}
              </span>

              <button
                onClick={() => speakWord(item.word)}
                className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors"
                title="Listen Pronunciation"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div>
              <h4 className="font-extrabold text-sm text-gray-900 capitalize">{item.word}</h4>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// -------------------------------------------------------------
// 2. GRAMMAR VIEW (All Levels A1, A2, B1, B2, C1 Rules & Practice)
// -------------------------------------------------------------
export function GrammarSectionView({ onStartLesson, onAwardXP }: SectionViewProps) {
  const [selectedLvl, setSelectedLvl] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [activeLessonModal, setActiveLessonModal] = useState<any | null>(null);
  const [modalTab, setModalTab] = useState<"rule" | "listening" | "memorize" | "usage">("rule");
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [selectedWordInfo, setSelectedWordInfo] = useState<{ en: string; ar: string } | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [hideArabicVocab, setHideArabicVocab] = useState<boolean>(false);

  const [completedGrammarIds, setCompletedGrammarIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("completed_grammar_ids");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleMarkGrammarCompleted = (grammarId: string) => {
    if (!completedGrammarIds.includes(grammarId)) {
      const updated = [...completedGrammarIds, grammarId];
      setCompletedGrammarIds(updated);
      localStorage.setItem("completed_grammar_ids", JSON.stringify(updated));
      if (onAwardXP) {
        onAwardXP(200, "إكمال دراسة وتمرين قاعدة القواعد بنجاح! +200 XP", "Successfully completed grammar rule exercise! +200 XP");
      }
    }
  };

  const filteredGrammar = GRAMMAR_LESSONS.filter((g) => {
    const matchesLevel = selectedLvl === "all" || g.level === selectedLvl;
    const matchesSearch =
      g.titleEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.titleAr.includes(searchTerm) ||
      g.descriptionEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.ruleExplanationAr.includes(searchTerm);
    return matchesLevel && matchesSearch;
  });

  const levelBadges: Record<string, { bg: string; text: string; border: string; nameAr: string }> = {
    a1: { bg: "bg-teal-50", text: "text-teal-800", border: "border-teal-200", nameAr: "مبتدئ A1" },
    a2: { bg: "bg-emerald-50", text: "text-emerald-800", border: "border-emerald-200", nameAr: "أساسي A2" },
    b1: { bg: "bg-blue-50", text: "text-blue-800", border: "border-blue-200", nameAr: "متوسط B1" },
    b2: { bg: "bg-indigo-50", text: "text-indigo-800", border: "border-indigo-200", nameAr: "فوق المتوسط B2" },
    c1: { bg: "bg-purple-50", text: "text-purple-800", border: "border-purple-200", nameAr: "متقدم C1" },
  };

  const levelsList = [
    { id: "all", label: "All" },
    { id: "a1", label: "A1" },
    { id: "a2", label: "A2" },
    { id: "b1", label: "B1" },
    { id: "b2", label: "B2" },
    { id: "c1", label: "C1" },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 px-2.5 sm:px-6 pb-20 sm:pb-12 text-left select-none animate-fade-in max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-indigo-950 rounded-xl sm:rounded-3xl p-2 sm:p-8 text-white shadow-lg flex flex-col md:flex-row items-stretch md:items-center justify-between gap-1.5 sm:gap-6 border border-teal-800/40">
        <div className="space-y-1 sm:space-y-3 max-w-2xl">
          <div className="hidden sm:inline-flex items-center gap-1.5 bg-teal-800/60 border border-teal-500/40 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold text-teal-200 shadow-2xs">
            <FileText className="w-3 h-3 sm:w-4 sm:h-4 text-teal-300 shrink-0" />
            <span className="line-clamp-1">Grammar Rules & Levels • قسم القواعد والمستويات (A1 - C1)</span>
          </div>
          <h2 className="text-xs sm:text-3xl font-black tracking-tight leading-tight">English Grammar Master Hub</h2>
          <p className="hidden sm:block text-xs sm:text-sm text-teal-100/90 leading-relaxed font-medium dir-rtl text-right">
            دليلك الشامل لقواعد اللغة الإنجليزية مرتبة حسب مستويات CEFR (A1, A2, B1, B2, C1). استكشف التراكيب النحوية، الأمثلة المترجمة، النطق الصوتي، والتمارين التفاعلية.
          </p>
          <div className="hidden sm:flex flex-wrap items-center gap-1 sm:gap-3 pt-0.5 sm:pt-1">
            <span className="bg-white/10 border border-white/15 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl text-[9px] sm:text-[11px] font-bold text-teal-200 flex items-center gap-1">
              📚 {GRAMMAR_LESSONS.length} درساً نحوياً
            </span>
            <span className="bg-white/10 border border-white/15 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl text-[9px] sm:text-[11px] font-bold text-teal-200 flex items-center gap-1">
              🎯 5 مستويات كرتية
            </span>
            <span className="bg-white/10 border border-white/15 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg sm:rounded-xl text-[9px] sm:text-[11px] font-bold text-teal-200 flex items-center gap-1">
              🎧 أمثلة ونطق صوتي
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="w-full md:w-80 shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-teal-400" />
            <input
              type="text"
              placeholder="ابحث عن قاعدة... Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-1 sm:py-2.5 bg-white/95 text-gray-900 rounded-lg sm:rounded-2xl border border-teal-300/60 text-[11px] sm:text-xs font-bold focus:outline-none focus:ring-2 focus:ring-teal-400 shadow-inner min-h-[30px] sm:min-h-[44px]"
            />
          </div>
        </div>
      </div>

      {/* Level Filters (Shortened A1, A2, B1, B2, C1 - 6-column grid on mobile so all fit on screen) */}
      <div className="grid grid-cols-6 gap-1 sm:flex sm:flex-wrap sm:items-center sm:gap-2 w-full pb-1">
        {levelsList.map((lvl) => {
          const isActive = selectedLvl === lvl.id;
          const count =
            lvl.id === "all"
              ? GRAMMAR_LESSONS.length
              : GRAMMAR_LESSONS.filter((g) => g.level === lvl.id).length;
          return (
            <button
              key={lvl.id}
              onClick={() => setSelectedLvl(lvl.id)}
              className={`px-1 sm:px-4 py-1.5 sm:py-2.5 rounded-xl text-[11px] sm:text-sm font-black transition-all flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 w-full sm:w-auto cursor-pointer min-h-[42px] sm:min-h-[38px] ${
                isActive
                  ? "bg-teal-700 text-white shadow-md border border-teal-600 scale-102"
                  : "bg-white text-gray-700 hover:bg-teal-50/60 border border-gray-200"
              }`}
            >
              <span>{lvl.label}</span>
              <span
                className={`text-[9px] sm:text-[10px] font-mono px-1 sm:px-1.5 py-0.2 sm:py-0.5 rounded-full ${
                  isActive ? "bg-white/20 text-white" : "bg-gray-100 text-gray-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grammar Cards Grid (2-columns side-by-side on mobile) */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4 lg:gap-6">
        {filteredGrammar.length === 0 ? (
          <div className="col-span-full bg-white border border-dashed border-gray-300 rounded-2xl sm:rounded-3xl py-10 px-4 text-center space-y-3">
            <FileText className="w-10 h-10 text-gray-300 mx-auto" />
            <h4 className="font-extrabold text-gray-900 text-sm">No grammar rules found</h4>
            <p className="text-xs text-gray-500 max-w-md mx-auto font-medium">
              لم نجد أي قاعدة تطابق البحث الحالي. يرجى تجربة بحث آخر أو اختيار مستوى مختلف.
            </p>
          </div>
        ) : (
          filteredGrammar.map((lesson) => {
            const isCompleted = completedGrammarIds.includes(lesson.id);
            const badgeMeta = levelBadges[lesson.level] || levelBadges.a1;
            const sampleSentence = lesson.sentences?.[0];

            return (
              <div
                key={lesson.id}
                className={`p-2.5 sm:p-5 bg-white border rounded-xl sm:rounded-3xl shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-2 sm:space-y-4 relative overflow-hidden group ${
                  isCompleted ? "border-teal-300 bg-teal-50/10" : "border-gray-200/80 hover:border-teal-300"
                }`}
              >
                <div className="space-y-1.5 sm:space-y-2">
                  {/* Top Bar */}
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-lg sm:text-2xl p-1 sm:p-2 bg-teal-50/80 rounded-lg sm:rounded-2xl border border-teal-100 shrink-0">
                      {lesson.coverEmoji}
                    </span>
                    <div className="flex flex-wrap items-center justify-end gap-1">
                      <span
                        className={`text-[9px] sm:text-[10px] font-black uppercase px-1.5 sm:px-2 py-0.5 rounded-full border ${badgeMeta.bg} ${badgeMeta.text} ${badgeMeta.border}`}
                      >
                        {lesson.level.toUpperCase()}
                      </span>
                      {isCompleted && (
                        <span className="text-[9px] sm:text-[10px] font-black uppercase px-1.5 py-0.5 rounded-full bg-emerald-600 text-white flex items-center gap-0.5">
                          <Check className="w-2.5 h-2.5" /> تم
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Lesson Title */}
                  <div>
                    <h3 className="font-black text-gray-900 text-xs sm:text-base group-hover:text-teal-800 transition-colors line-clamp-2 leading-tight">
                      {lesson.titleEn}
                    </h3>
                    <h4 className="text-[10px] sm:text-xs font-bold text-teal-900 dir-rtl text-right mt-0.5 line-clamp-1">
                      {lesson.titleAr}
                    </h4>
                  </div>
                </div>

                {/* Action Button: Start Lesson */}
                <div className="pt-2 border-t border-gray-100">
                  <button
                    onClick={() => {
                      if (onStartLesson) {
                        onStartLesson(convertGrammarLessonToLessonData(lesson));
                      } else {
                        setActiveLessonModal(lesson);
                        setModalTab("rule");
                        setSelectedWordInfo(null);
                        setQuizAnswers({});
                        setQuizSubmitted(false);
                      }
                    }}
                    className="w-full py-2.5 bg-gradient-to-r from-teal-700 to-indigo-800 hover:from-teal-800 hover:to-indigo-900 text-white font-black text-xs rounded-xl transition-all cursor-pointer shadow-xs flex items-center justify-center gap-1.5 active:scale-98 min-h-[40px]"
                  >
                    <Play className="w-4 h-4 fill-current text-amber-300" />
                    <span>دخول وتشغيل الدرس الآن</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Grammar Detail Modal (10-Stage Learning Engine) */}
      {activeLessonModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-4xl w-full border border-gray-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] sm:max-h-[90vh] flex flex-col text-left">
            <GrammarTenStepsPlayer
              lesson={activeLessonModal}
              onCompleteLesson={() => {
                handleMarkGrammarCompleted(activeLessonModal.id);
                if (onAwardXP) onAwardXP(50, "إتقان حصة القواعد النحوية كاملة", "Grammar Lesson Mastery");
                setActiveLessonModal(null);
              }}
              onBack={() => setActiveLessonModal(null)}
              onAwardXP={onAwardXP}
            />
          </div>
        </div>
      )}
    </div>
  );
}


// -------------------------------------------------------------
// READING PRACTICE VIEW (A1, A2, B1, B2, C1 Level Stories)
// -------------------------------------------------------------
export function ReadingSectionView({ onStartLesson, onAwardXP }: SectionViewProps) {
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedStory, setSelectedStory] = useState<A1Story | null>(null);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);
  const [selectedWordInfo, setSelectedWordInfo] = useState<{ en: string; ar: string } | null>(null);

  const [completedStoryIds, setCompletedStoryIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("completed_story_ids");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleMarkStoryCompleted = (storyId: string) => {
    if (!completedStoryIds.includes(storyId)) {
      const updated = [...completedStoryIds, storyId];
      setCompletedStoryIds(updated);
      localStorage.setItem("completed_story_ids", JSON.stringify(updated));
      if (onAwardXP) {
        onAwardXP(200, "إكمال قراءة القصة والتمرين بنجاح! +200 XP", "Successfully completing story reading exercise! +200 XP");
      }
    }
  };

  const filteredStories = A1_STORIES.filter((story) => {
    const matchesLevel = selectedLevel === "all" || story.level === selectedLevel;
    const matchesSearch =
      story.englishTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      story.arabicTitle.includes(searchTerm) ||
      story.descriptionEn.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesLevel && matchesSearch;
  });

  const levelsList = [
    { id: "all", label: "All" },
    { id: "a1", label: "A1" },
    { id: "a2", label: "A2" },
    { id: "b1", label: "B1" },
    { id: "b2", label: "B2" },
    { id: "c1", label: "C1" },
  ];

  if (selectedStory) {
    return (
      <div className="space-y-4 sm:space-y-6 px-3 sm:px-6 pb-20 sm:pb-12 text-left select-none animate-fade-in max-w-5xl mx-auto">
        <div className="bg-white border border-gray-200/80 rounded-2xl sm:rounded-3xl p-4 sm:p-8 space-y-4 sm:space-y-6 shadow-xs">
          {/* Header */}
          <div className="border-b border-gray-100 pb-4 sm:pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <span className="text-3xl sm:text-4xl p-2.5 sm:p-3 bg-emerald-50 rounded-xl sm:rounded-2xl border border-emerald-100 shrink-0">
                {selectedStory.coverEmoji}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Level {selectedStory.level.toUpperCase()}
                  </span>
                  {completedStoryIds.includes(selectedStory.id) && (
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                      <Check className="w-2.5 h-2.5" /> Completed • مكتمل
                    </span>
                  )}
                </div>
                <h3 className="font-black text-gray-900 text-base sm:text-xl">
                  {selectedStory.englishTitle}
                </h3>
                <h4 className="text-xs sm:text-sm font-bold text-emerald-900 dir-rtl">
                  {selectedStory.arabicTitle}
                </h4>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onStartLesson && (
                <button
                  onClick={() => {
                    onStartLesson(convertStoryToLessonData(selectedStory));
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 rounded-xl transition-all cursor-pointer text-xs font-black flex items-center justify-center gap-2 shadow-xs active:scale-95 min-h-[44px]"
                >
                  <Play className="w-4 h-4 fill-current text-amber-300" />
                  <span>دخول الدرس التفاعلي الخماسي (Story Lesson)</span>
                </button>
              )}
              <button
                onClick={() => {
                  setSelectedStory(null);
                  setActiveSentenceIdx(null);
                  setSelectedWordInfo(null);
                }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-200 px-4 py-2.5 rounded-xl transition-all cursor-pointer text-xs font-black flex items-center justify-center gap-2 shadow-2xs active:scale-95 min-h-[44px]"
              >
                <ArrowLeft className="w-4 h-4" /> العودة لقائمة القصص
              </button>
            </div>
          </div>

          {/* Story Description & Tip */}
          <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
            <div className="space-y-1">
              <p className="text-xs text-gray-800 font-semibold leading-relaxed">
                {selectedStory.descriptionEn}
              </p>
              <p className="text-xs text-emerald-900 font-bold dir-rtl text-right">
                {selectedStory.descriptionAr}
              </p>
            </div>
            <div className="shrink-0 bg-white border border-emerald-200 rounded-xl p-2.5 sm:p-3 text-center md:max-w-[240px]">
              <span className="text-[10px] font-black text-emerald-800 uppercase tracking-wider block mb-0.5">
                Interactive Reader • قارئ تفاعلي
              </span>
              <p className="text-[10px] text-gray-600 font-bold leading-relaxed">
                انقر على أي كلمة للاستماع لنطقها وترجمتها، أو اضغط رمز السماعة لسماع الجملة كاملة.
              </p>
            </div>
          </div>

          {/* Sentences */}
          <div className="space-y-3 sm:space-y-4">
            {selectedStory.sentences.map((sentence, sIdx) => {
              const isActive = activeSentenceIdx === sIdx;
              return (
                <div
                  key={sIdx}
                  className={`p-3.5 sm:p-5 rounded-xl sm:rounded-2xl transition-all border ${
                    isActive
                      ? "bg-emerald-50/50 border-emerald-300 ring-1 ring-emerald-300 shadow-xs"
                      : "bg-white border-gray-200/80 hover:border-emerald-200 hover:bg-emerald-50/20"
                  }`}
                >
                  <div className="flex items-start gap-2.5 sm:gap-4">
                    <button
                      onClick={() => {
                        setActiveSentenceIdx(sIdx);
                        speakText(sentence.english, 0.85, undefined, () => {
                          setActiveSentenceIdx(null);
                        });
                      }}
                      className={`p-2.5 rounded-xl border transition-all shrink-0 cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center ${
                        isActive
                          ? "bg-emerald-700 text-white border-emerald-800 shadow-xs scale-105"
                          : "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>

                    <div className="space-y-2 sm:space-y-3 flex-1 min-w-0">
                      <div className="flex flex-wrap gap-x-1 sm:gap-x-1.5 gap-y-1.5 text-sm sm:text-base font-bold text-gray-900 leading-relaxed tracking-wide">
                        {sentence.words.map((wToken, wIdx) => {
                          const cleanWord = wToken.en.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
                          const isWordSelected = selectedWordInfo?.en === cleanWord;
                          return (
                            <span
                              key={wIdx}
                              onClick={() => {
                                if (cleanWord.trim()) {
                                  speakWord(cleanWord);
                                  setSelectedWordInfo(wToken);
                                }
                              }}
                              className={`px-1.5 py-0.5 rounded-md cursor-pointer transition-colors ${
                                isWordSelected
                                  ? "bg-amber-200 text-amber-950 font-black scale-105 ring-1 ring-amber-300"
                                  : "hover:bg-emerald-100 hover:text-emerald-900"
                              }`}
                            >
                              {wToken.en}
                            </span>
                          );
                        })}
                      </div>

                      <div className="text-xs sm:text-sm font-bold text-gray-600 dir-rtl border-t border-gray-100 pt-2 leading-relaxed text-right">
                        {sentence.arabic}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-100 pt-4 sm:pt-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3 w-full md:w-auto">
              {selectedWordInfo ? (
                <div className="bg-amber-50 border border-amber-200 rounded-xl sm:rounded-2xl p-3 sm:p-4 flex items-center justify-between gap-3 w-full md:w-auto animate-scale-up">
                  <div className="flex items-center gap-2.5">
                    <div className="bg-amber-200 px-3 py-1 rounded-xl text-amber-950 font-black text-xs sm:text-sm font-mono shadow-inner">
                      {selectedWordInfo.en}
                    </div>
                    <div className="text-left">
                      <span className="block text-[10px] font-mono text-amber-700 font-bold uppercase leading-none">Meaning • المعنى</span>
                      <span className="text-xs sm:text-sm font-black text-amber-950 mt-0.5 block">
                        {selectedWordInfo.ar || "Article / Word • أداة / كلمة"}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => speakWord(selectedWordInfo.en)}
                    className="bg-amber-800 text-white p-2 rounded-lg text-xs font-bold min-h-[36px] min-w-[36px] flex items-center justify-center"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="text-xs text-gray-500 font-semibold bg-gray-50 border border-gray-200/60 px-3.5 py-2.5 sm:py-3 rounded-xl w-full">
                  💡 انقر على أي كلمة بالإنجليزية لمعرفة معناها فورياً وللاستماع لنطقها الصوتي!
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              {completedStoryIds.includes(selectedStory.id) ? (
                <div className="flex items-center justify-center gap-2 bg-emerald-100 border border-emerald-200 text-emerald-800 px-4 sm:px-5 py-3 rounded-xl text-xs font-black w-full sm:w-auto">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" /> Completed • لقد أنهيت قراءة هذه القصة بنجاح!
                </div>
              ) : (
                <button
                  onClick={() => handleMarkStoryCompleted(selectedStory.id)}
                  className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-3.5 rounded-xl text-xs font-black shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <CheckCircle2 className="w-4 h-4" /> Mark as Completed (+50 XP) • أكملت القراءة
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 px-3 sm:px-6 pb-20 sm:pb-12 text-left select-none animate-fade-in max-w-7xl mx-auto">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-emerald-950 rounded-2xl sm:rounded-3xl p-4 sm:p-8 text-white shadow-md flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 sm:gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 bg-emerald-700/60 border border-emerald-500/50 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold text-emerald-200">
            <BookOpenCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Reading Practice & Stories • قسم ممارسة القراءة والقصص</span>
          </div>
          <h2 className="text-xl sm:text-3xl font-black tracking-tight">Interactive Reading Library</h2>
          <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed font-medium dir-rtl text-right">
            مكتبة قصص تفاعلية متكاملة لجميع المستويات (A1, A2, B1, B2, C1). اختر مستواك وابدأ القراءة مع نطق صوتي فوري وترجمة كل كلمة.
          </p>
        </div>

        {/* Search */}
        <div className="w-full md:w-80 space-y-2 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search story... ابحث عن قصة"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white text-gray-900 rounded-2xl border border-emerald-300/60 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400 min-h-[44px]"
            />
          </div>
        </div>
      </div>

      {/* Level Filters (6-column grid on mobile so all fit on screen) */}
      <div className="grid grid-cols-6 gap-1 sm:flex sm:flex-wrap sm:items-center sm:gap-2 w-full pb-1">
        {levelsList.map((lvl) => {
          const isActive = selectedLevel === lvl.id;
          const count =
            lvl.id === "all"
              ? A1_STORIES.length
              : A1_STORIES.filter((s) => s.level === lvl.id).length;
          return (
            <button
              key={lvl.id}
              onClick={() => setSelectedLevel(lvl.id)}
              className={`px-1 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-sm font-black transition-all flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 w-full sm:w-auto cursor-pointer min-h-[42px] sm:min-h-[38px] ${
                isActive
                  ? "bg-emerald-700 text-white shadow-md border border-emerald-600 scale-102"
                  : "bg-white text-gray-700 hover:bg-emerald-50/60 border border-gray-200"
              }`}
            >
              <span>{lvl.label}</span>
              <span
                className={`text-[9px] sm:text-[10px] font-mono px-1 sm:px-1.5 py-0.2 sm:py-0.5 rounded-full ${
                  isActive ? "bg-white/20 text-white" : "bg-gray-100 text-gray-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Stories Grid (2-columns side-by-side on mobile) */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-5">
        {filteredStories.length === 0 ? (
          <div className="col-span-full bg-white border border-dashed border-gray-300 rounded-2xl sm:rounded-3xl py-10 px-4 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-gray-300 mx-auto" />
            <h4 className="font-extrabold text-gray-900 text-sm">No stories found for this filter</h4>
            <p className="text-xs text-gray-500 max-w-md mx-auto font-medium">
              لم نجد أي قصص تطابق البحث الحالي. يرجى تغيير المستوى أو تجربة بحث آخر.
            </p>
          </div>
        ) : (
          filteredStories.map((story, idx) => {
            const isCompleted = completedStoryIds.includes(story.id);
            return (
              <div
                key={story.id}
                onClick={() => {
                  setSelectedStory(story);
                  setActiveSentenceIdx(null);
                  setSelectedWordInfo(null);
                }}
                className={`p-2.5 sm:p-5 bg-white border rounded-xl sm:rounded-3xl shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group space-y-2 sm:space-y-3 ${
                  isCompleted ? "border-emerald-300 bg-emerald-50/20" : "border-gray-200/80 hover:border-emerald-300"
                }`}
              >
                <div className="space-y-1.5 sm:space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-lg sm:text-2xl p-1 sm:p-2 bg-emerald-50 rounded-lg sm:rounded-2xl border border-emerald-100 shrink-0">
                      {story.coverEmoji}
                    </span>
                    <div className="flex flex-wrap items-center justify-end gap-1">
                      <span className="text-[9px] sm:text-[10px] font-black uppercase px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {story.level.toUpperCase()}
                      </span>
                      {isCompleted && (
                        <span className="text-[9px] sm:text-[10px] font-black uppercase px-1.5 py-0.5 rounded-full bg-emerald-600 text-white flex items-center gap-0.5">
                          <Check className="w-2.5 h-2.5" /> تم
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-black text-gray-900 text-xs sm:text-base group-hover:text-emerald-700 transition-colors line-clamp-2 leading-tight">
                      {story.englishTitle}
                    </h3>
                    <h4 className="text-[10px] sm:text-xs font-bold text-emerald-900 dir-rtl text-right mt-0.5 line-clamp-1">
                      {story.arabicTitle}
                    </h4>
                  </div>
                </div>

                <div className="pt-1.5 border-t border-gray-100">
                  <button className="w-full py-1.5 sm:py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-black text-[11px] sm:text-xs rounded-lg sm:rounded-xl transition-all cursor-pointer shadow-xs flex items-center justify-center gap-1 active:scale-98 min-h-[36px] sm:min-h-[38px]">
                    <span>اقرأ القصة</span>
                    <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 3. LISTENING VIEW
// -------------------------------------------------------------
export function ListeningSectionView() {
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [selectedPlaylist, setSelectedPlaylist] = useState<ListeningPlaylist | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<ListeningVideo | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPlaylists = ALL_LISTENING_PLAYLISTS.filter((pl) => {
    if (selectedLevel !== "all" && pl.level !== selectedLevel) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        pl.title.toLowerCase().includes(q) ||
        pl.arabicTitle.includes(q) ||
        pl.description.toLowerCase().includes(q) ||
        pl.arabicDescription.includes(q)
      );
    }
    return true;
  });

  const handleSelectPlaylist = (playlist: ListeningPlaylist) => {
    setSelectedPlaylist(playlist);
    if (playlist.videos && playlist.videos.length > 0) {
      setSelectedVideo(playlist.videos[0]);
    } else {
      setSelectedVideo(null);
    }
  };

  return (
    <div className="space-y-6 pb-12 text-left select-none animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6 border border-blue-800/40">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 bg-blue-700/60 border border-blue-500/50 px-3.5 py-1 rounded-full text-xs font-bold text-blue-200 shadow-2xs">
            <Headphones className="w-4 h-4" />
            <span>Listening & Podcasts • معمل الاستماع وقوائم التشغيل</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Listening Playlists</h2>
          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed font-medium dir-rtl text-right">
            اختر المستوى ثم حدد قائمة تشغيل المقاطع المطلوبة للاستماع والمتابعة مع الملاحظات المترجمة.
          </p>
        </div>

        {selectedPlaylist && (
          <button
            onClick={() => {
              setSelectedPlaylist(null);
              setSelectedVideo(null);
            }}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>العودة لقوائم التشغيل • Back to Playlists</span>
          </button>
        )}
      </div>

      {/* STEP 1: PLAYLIST SELECTION (If no playlist selected) */}
      {!selectedPlaylist ? (
        <div className="space-y-6">
          {/* Level Selection Tabs */}
          <div className="bg-white border border-gray-200/80 rounded-3xl p-4 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">🎯</span>
                <h3 className="text-xs font-black text-gray-900 uppercase tracking-wider">
                  Select Level • اختر المستوى التعليمي
                </h3>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="بحث في قوائم التشغيل..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-3 py-1.5 text-xs font-medium text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 dir-rtl text-right"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: "all", label: "جميع المستويات All" },
                { id: "a1", label: "A1 • المبتدئ" },
                { id: "a2", label: "A2 • فوق المبتدئ" },
                { id: "b1", label: "B1 • المتوسط" },
                { id: "b2", label: "B2 • فوق المتوسط" },
                { id: "c1", label: "C1 • المتقدم" },
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  onClick={() => setSelectedLevel(lvl.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                    selectedLevel === lvl.id
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                      : "bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200"
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid of Playlists */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPlaylists.map((playlist) => (
              <div
                key={playlist.id}
                onClick={() => handleSelectPlaylist(playlist)}
                className="p-6 bg-white border border-gray-200/90 hover:border-indigo-400 rounded-3xl shadow-xs hover:shadow-lg transition-all flex flex-col justify-between space-y-5 cursor-pointer group relative overflow-hidden"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl p-2.5 bg-indigo-50 rounded-2xl border border-indigo-100/80 group-hover:scale-110 transition-transform">
                      {playlist.coverEmoji}
                    </span>
                    <span className="text-[10px] font-black uppercase bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full border border-indigo-200">
                      Level {playlist.level.toUpperCase()}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-extrabold text-base text-gray-900 group-hover:text-indigo-600 transition-colors">
                      {playlist.title}
                    </h3>
                    <p className="text-xs text-indigo-900 font-bold dir-rtl mt-1 text-right">
                      {playlist.arabicTitle}
                    </p>
                    <p className="text-xs text-gray-600 mt-2 line-clamp-2 leading-relaxed">
                      {playlist.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-500 flex items-center gap-1">
                    <span>🎬</span> {playlist.videos.length} مقطع صوتي / فيديو
                  </span>

                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow-2xs group-hover:bg-amber-500 group-hover:text-black transition-colors">
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>فتح القائمة ←</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* STEP 2: INSIDE PLAYLIST CONTENT VIEW */
        <div className="space-y-6 animate-fade-in">
          {/* Active Playlist Details Banner */}
          <div className="bg-white border border-indigo-100 rounded-3xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl p-3 bg-indigo-50 rounded-2xl border border-indigo-100">
                {selectedPlaylist.coverEmoji}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full">
                    Level {selectedPlaylist.level.toUpperCase()}
                  </span>
                  <span className="text-xs font-bold text-gray-500">
                    {selectedPlaylist.videos.length} مقاطع داخل القائمة
                  </span>
                </div>
                <h3 className="text-lg font-black text-gray-900 mt-0.5">{selectedPlaylist.title}</h3>
                <p className="text-xs text-indigo-900 font-bold dir-rtl text-right">{selectedPlaylist.arabicTitle}</p>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedPlaylist(null);
                setSelectedVideo(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-extrabold text-xs rounded-xl transition-all cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>اختيار قائمة تشغيل أخرى</span>
            </button>
          </div>

          {/* Videos Grid / Player Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Sidebar: Clips List inside this Playlist */}
            <div className="lg:col-span-1 bg-white border border-gray-200 rounded-3xl p-4 space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <h3 className="text-xs font-black text-gray-900 uppercase tracking-wider">
                  Playlist Clips • المقاطع المطلوبة
                </h3>
                <span className="text-[10px] font-bold bg-gray-100 px-2 py-0.5 rounded-md text-gray-600">
                  {selectedPlaylist.videos.length} عناصر
                </span>
              </div>

              <div className="space-y-2 max-h-[500px] overflow-y-auto text-left pr-1 scrollbar-thin">
                {selectedPlaylist.videos.map((video, idx) => {
                  const isActive = selectedVideo?.id === video.id;
                  return (
                    <div
                      key={video.id}
                      onClick={() => setSelectedVideo(video)}
                      className={`border rounded-2xl p-3.5 cursor-pointer transition-all flex justify-between items-center ${
                        isActive
                          ? "bg-indigo-50/80 border-indigo-400 ring-2 ring-indigo-200 shadow-xs"
                          : "bg-gray-50/60 border-gray-200 hover:border-indigo-200 hover:bg-white"
                      }`}
                    >
                      <div className="space-y-1 flex-1 min-w-0 pr-2 text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-indigo-600">#{idx + 1}</span>
                          <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                            مقطع
                          </span>
                        </div>
                        <h4 className="text-xs font-extrabold text-gray-900 truncate">
                          {video.title}
                        </h4>
                        <p className="text-[10px] font-bold text-gray-600 dir-rtl text-right truncate">
                          {video.arabicTitle}
                        </p>
                      </div>

                      <div className="shrink-0 flex items-center gap-1">
                        <Play className={`w-4 h-4 ${isActive ? "text-indigo-600 animate-pulse fill-current" : "text-gray-400"}`} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Video Player & Notes Area */}
            <div className="lg:col-span-2 space-y-6">
              {selectedVideo ? (
                <div className="space-y-6 bg-white border border-gray-200 rounded-3xl p-5 shadow-xs">
                  {/* YouTube Player */}
                  <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-lg border border-gray-200">
                    <iframe
                      src={getYouTubeEmbedUrl(selectedVideo.youtubeId)}
                      title={selectedVideo.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="absolute top-0 left-0 w-full h-full"
                    />
                  </div>

                  {/* Clip Info */}
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                      <div>
                        <h3 className="text-base font-extrabold text-gray-900">{selectedVideo.title}</h3>
                        <h4 className="text-xs font-bold text-indigo-900 dir-rtl text-right mt-0.5">{selectedVideo.arabicTitle}</h4>
                      </div>

                      <a
                        href={getYouTubeDirectUrl(selectedVideo.youtubeId)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs px-3.5 py-2 rounded-xl transition-all shadow-2xs shrink-0"
                      >
                        <span>فتح يوتيوب ↗</span>
                      </a>
                    </div>

                    <p className="text-xs text-gray-600 leading-relaxed">{selectedVideo.description}</p>
                    <p className="text-xs text-indigo-800 font-bold dir-rtl text-right">{selectedVideo.arabicDescription}</p>
                  </div>

                  {/* Vocabulary Notes */}
                  {selectedVideo.notes && selectedVideo.notes.length > 0 && (
                    <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 space-y-3">
                      <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider">
                        Lesson Notes & Vocabulary • ملاحظات ومفردات الدرس
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {selectedVideo.notes.map((note, nIdx) => (
                          <div
                            key={nIdx}
                            className="bg-white border border-indigo-100/80 rounded-xl p-3 flex items-center justify-between shadow-2xs"
                          >
                            <div className="space-y-0.5 text-left">
                              <span className="block font-bold text-xs text-gray-900">{note.en}</span>
                              <span className="block text-[11px] text-indigo-900 font-bold dir-rtl text-right">{note.ar}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => speakWord(note.en)}
                              className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg transition-colors cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white border border-gray-200 rounded-3xl p-12 text-center text-gray-400 font-bold">
                  الرجاء اختيار مقطع من قائمة التشغيل لعرضه.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// 4. SPEAKING & PRONUNCIATION VIEWS
// -------------------------------------------------------------
export function SpeakingSectionView() {
  return (
    <div className="space-y-6 pb-12 text-left select-none animate-fade-in">
      <div className="bg-gradient-to-r from-purple-900 to-emerald-900 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-lg">
          <div className="inline-flex items-center gap-2 bg-purple-700/60 border border-purple-500/50 px-3 py-1 rounded-full text-xs font-bold text-purple-200">
            <Mic className="w-4 h-4" />
            <span>AI Tutor Speaking • المحادثة الصوتية التفاعلية</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Speaking Practice with Layla</h2>
          <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed font-medium dir-rtl text-right">
            تحدث بالإنجليزية مع المعلمة الذكية ليلى لتصحيح النطق وبناء الثقة في المحادثات اليومية!
          </p>
        </div>
      </div>

      <div className="bg-white border border-gray-200/80 rounded-3xl p-8 shadow-xs text-center space-y-6 max-w-2xl mx-auto">
        <div className="w-20 h-20 rounded-full bg-purple-100 text-purple-700 mx-auto flex items-center justify-center shadow-inner">
          <Mic className="w-10 h-10" />
        </div>

        <div>
          <h3 className="font-extrabold text-lg text-gray-900">Practice Saying:</h3>
          <p className="text-xl font-black text-purple-900 mt-2">"How can I help you today?"</p>
          <p className="text-xs text-emerald-800 font-bold dir-rtl mt-1">كيف يمكنني مساعدتك اليوم؟</p>
        </div>

        <button
          onClick={() => speakText("How can I help you today?")}
          className="inline-flex items-center gap-2 px-6 py-3 bg-purple-700 hover:bg-purple-800 text-white font-extrabold text-xs rounded-2xl shadow-sm cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
          <span>Listen Native Audio • استمع للنطق الصحيح</span>
        </button>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 5. PRACTICE / TRAVEL VIEW
// -------------------------------------------------------------
export function PracticeSectionView({ onStartLesson, onAwardXP }: SectionViewProps) {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const completedStoryIds: string[] = React.useMemo(() => {
    try {
      const saved = localStorage.getItem("completed_lesson_ids");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }, []);

  const categoriesList = [
    { id: "all", label: "الكل" },
    { id: "company_dialogues", label: "💬 حوارات في الشركة" },
    { id: "company_hq", label: "🏢 مقر الشركة والعملاء" },
    { id: "work", label: "💼 الوظائف والعمل" },
    { id: "travel", label: "✈️ السفر" },
    { id: "dining", label: "🍽️ المطعم" },
    { id: "shopping", label: "🛍️ التسوق" },
    { id: "daily", label: "🏥 الخدمات اليومية" },
  ];

  const filteredLessons = React.useMemo(() => {
    return ALL_PRACTICE_LESSONS.filter((lesson) => {
      let matchesCategory = true;
      if (selectedCategory === "company_dialogues") {
        matchesCategory = lesson.id.startsWith("company_dialogue_") || /dialogue|interview|negotiation|brainstorming|zoom|complaint|reception|finance|mentorship|حوار/i.test(lesson.titleEn + lesson.titleAr + lesson.descriptionEn);
      } else if (selectedCategory === "company_hq") {
        matchesCategory = (lesson.id.startsWith("company_") && !lesson.id.startsWith("company_dialogue_")) || /headquarters|orientation|boardroom|client|standup|town hall/i.test(lesson.titleEn + lesson.descriptionEn);
      } else if (selectedCategory === "travel") {
        matchesCategory = /airport|flight|hotel|taxi|train|passport|customs|مطار|فندق|طائرة/i.test(
          lesson.titleEn + lesson.titleAr + lesson.descriptionEn
        ) && !lesson.id.startsWith("company_");
      } else if (selectedCategory === "dining") {
        matchesCategory = /restaurant|cafe|bakery|food|coffee|مطعم|مقهى|طعام/i.test(
          lesson.titleEn + lesson.titleAr + lesson.descriptionEn
        );
      } else if (selectedCategory === "shopping") {
        matchesCategory = /shop|mall|store|supermarket|buy|clothes|تسوق|متجر|سوبرماركت/i.test(
          lesson.titleEn + lesson.titleAr + lesson.descriptionEn
        );
      } else if (selectedCategory === "work") {
        matchesCategory = lesson.id.startsWith("workplace_") || /job|interview|office|work|business|workplace|ethics|email|time|kpi|review|stress|remote|conflict|project|salary|offboarding|عمل|وظيفة|مكتب/i.test(
          lesson.titleEn + lesson.titleAr + lesson.descriptionEn
        );
      } else if (selectedCategory === "daily") {
        matchesCategory = /doctor|pharmacy|bank|direction|emergency|طبيب|صيدلية|بنك|اتجاهات/i.test(
          lesson.titleEn + lesson.titleAr + lesson.descriptionEn
        ) && !lesson.id.startsWith("company_");
      }

      const matchesSearch =
        searchTerm.trim() === "" ||
        lesson.titleEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lesson.titleAr.includes(searchTerm) ||
        lesson.descriptionEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lesson.id.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchTerm]);

  const handleSelectLesson = (lesson: typeof ALL_PRACTICE_LESSONS[0]) => {
    if (onStartLesson) {
      const lessonData = {
        id: lesson.id,
        level: "a1",
        title: lesson.titleEn,
        arabicTitle: lesson.titleAr,
        vocabulary: lesson.keywords.map((kw, i) => ({
          word: kw.eng,
          arabic: kw.arb,
          pronunciation: kw.eng,
          example: (lesson.sentences && lesson.sentences.length > 0) ? lesson.sentences[i % lesson.sentences.length]?.english : `Practice using "${kw.eng}".`,
          exampleArabic: (lesson.sentences && lesson.sentences.length > 0) ? lesson.sentences[i % lesson.sentences.length]?.arabic : `تمرن على استخدام "${kw.arb}".`
        })),
        story: {
          title: lesson.titleEn,
          arabicTitle: lesson.titleAr,
          text: lesson.text || (lesson.sentences || []).map((s) => s.english).join(" "),
          sentences: lesson.sentences || [],
        },
        conversationPrompt: `Welcome to the "${lesson.titleEn}" scenario! Let's practice a real-life dialogue together.`,
        writingPrompts: [
          `Write 2 sentences about ${lesson.titleEn}.`,
          `اكتب جملتين بخصوص ${lesson.titleAr}.`
        ]
      };
      onStartLesson(lessonData);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 px-3 sm:px-6 pb-20 sm:pb-12 text-left select-none animate-fade-in max-w-7xl mx-auto">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-800 via-indigo-900 to-purple-950 rounded-2xl sm:rounded-3xl p-4 sm:p-8 text-white shadow-md flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 sm:gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 bg-purple-700/60 border border-purple-500/50 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold text-purple-200">
            <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Real Life Scenarios & Practice • قسم المواقف والتعامل المؤسسي</span>
          </div>
          <h2 className="text-xl sm:text-3xl font-black tracking-tight">Interactive Practice Library</h2>
          <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed font-medium dir-rtl text-right">
            مكتبة مواقف وتطبيقات عمليّة متكاملة (مقر الشركة والعملاء، المطار، الفندق، المطعم، التسوق، والعمل). اختر الموقف وابدأ التمرن والمحادثة مع ترجمة ونطق صوتي لكل كلمة.
          </p>
        </div>

        {/* Search */}
        <div className="w-full md:w-80 space-y-2 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search scenario... ابحث عن موقف"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white text-gray-900 rounded-2xl border border-purple-300/60 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-purple-400 min-h-[44px]"
            />
          </div>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 w-full pb-1 dir-rtl">
        {categoriesList.map((cat) => {
          const isActive = selectedCategory === cat.id;
          const count =
            cat.id === "all"
              ? ALL_PRACTICE_LESSONS.length
              : ALL_PRACTICE_LESSONS.filter((lesson) => {
                  if (cat.id === "company_dialogues") return lesson.id.startsWith("company_dialogue_") || /dialogue|interview|negotiation|brainstorming|zoom|complaint|reception|finance|mentorship|حوار/i.test(lesson.titleEn + lesson.titleAr + lesson.descriptionEn);
                  if (cat.id === "company_hq") return (lesson.id.startsWith("company_") && !lesson.id.startsWith("company_dialogue_")) || /headquarters|orientation|boardroom|client|standup|town hall/i.test(lesson.titleEn + lesson.descriptionEn);
                  if (cat.id === "travel") return /airport|flight|hotel|taxi|train|passport|customs|مطار|فندق|طائرة/i.test(lesson.titleEn + lesson.titleAr + lesson.descriptionEn) && !lesson.id.startsWith("company_");
                  if (cat.id === "dining") return /restaurant|cafe|bakery|food|coffee|مطعم|مقهى|طعام/i.test(lesson.titleEn + lesson.titleAr + lesson.descriptionEn);
                  if (cat.id === "shopping") return /shop|mall|store|supermarket|buy|clothes|تسوق|متجر|سوبرماركت/i.test(lesson.titleEn + lesson.titleAr + lesson.descriptionEn);
                  if (cat.id === "work") return lesson.id.startsWith("workplace_") || /job|interview|office|work|business|workplace|ethics|email|time|kpi|review|stress|remote|conflict|project|salary|offboarding|عمل|وظيفة|مكتب/i.test(lesson.titleEn + lesson.titleAr + lesson.descriptionEn);
                  if (cat.id === "daily") return /doctor|pharmacy|bank|direction|emergency|طبيب|صيدلية|بنك|اتجاهات/i.test(lesson.titleEn + lesson.titleAr + lesson.descriptionEn) && !lesson.id.startsWith("company_");
                  return true;
                }).length;

          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-1 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-sm font-black transition-all flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 w-full sm:w-auto cursor-pointer min-h-[42px] sm:min-h-[38px] ${
                isActive
                  ? "bg-purple-700 text-white shadow-md border border-purple-600 scale-102"
                  : "bg-white text-gray-700 hover:bg-purple-50/60 border border-gray-200"
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`text-[9px] sm:text-[10px] font-mono px-1 sm:px-1.5 py-0.2 sm:py-0.5 rounded-full ${
                  isActive ? "bg-white/20 text-white" : "bg-gray-100 text-gray-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Scenarios Grid (2-columns side-by-side on mobile, 3-columns on desktop/iPad) */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-5">
        {filteredLessons.length === 0 ? (
          <div className="col-span-full bg-white border border-dashed border-gray-300 rounded-2xl sm:rounded-3xl py-10 px-4 text-center space-y-3">
            <Compass className="w-10 h-10 text-gray-300 mx-auto" />
            <h4 className="font-extrabold text-gray-900 text-sm">No scenarios found for this filter</h4>
            <p className="text-xs text-gray-500 max-w-md mx-auto font-medium">
              لم نجد أي مواقف تطابق البحث الحالي. يرجى تغيير القسم أو تجربة بحث آخر.
            </p>
          </div>
        ) : (
          filteredLessons.map((lesson) => {
            const isCompleted = completedStoryIds.includes(lesson.id);
            return (
              <div
                key={lesson.id}
                onClick={() => handleSelectLesson(lesson)}
                className={`p-2.5 sm:p-5 bg-white border rounded-xl sm:rounded-3xl shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group space-y-2 sm:space-y-3 ${
                  isCompleted ? "border-purple-300 bg-purple-50/20" : "border-gray-200/80 hover:border-purple-300"
                }`}
              >
                <div className="space-y-1.5 sm:space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-lg sm:text-2xl p-1 sm:p-2 bg-purple-50 rounded-lg sm:rounded-2xl border border-purple-100 shrink-0">
                      {lesson.coverEmoji}
                    </span>
                    <div className="flex flex-wrap items-center justify-end gap-1">
                      <span className="text-[9px] sm:text-[10px] font-black uppercase px-1.5 sm:px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                        حصة {lesson.lessonNumber}
                      </span>
                      {isCompleted && (
                        <span className="text-[9px] sm:text-[10px] font-black uppercase px-1.5 py-0.5 rounded-full bg-emerald-600 text-white flex items-center gap-0.5">
                          <Check className="w-2.5 h-2.5" /> تم
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-black text-gray-900 text-xs sm:text-base group-hover:text-purple-700 transition-colors line-clamp-2 leading-tight">
                      {lesson.titleEn}
                    </h3>
                    <h4 className="text-[10px] sm:text-xs font-bold text-purple-900 dir-rtl text-right mt-0.5 line-clamp-1">
                      {lesson.titleAr}
                    </h4>
                  </div>
                </div>

                <div className="pt-1.5 border-t border-gray-100">
                  <button className="w-full py-1.5 sm:py-2 bg-purple-800 hover:bg-purple-900 text-white font-black text-[11px] sm:text-xs rounded-lg sm:rounded-xl transition-all cursor-pointer shadow-xs flex items-center justify-center gap-1 active:scale-98 min-h-[36px] sm:min-h-[38px]">
                    <span>{isCompleted ? "مراجعة الموقف" : "ابدأ الموقف"}</span>
                    <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// 6. PROGRESS, LEADERBOARD, ACHIEVEMENTS & COMMUNITY
// -------------------------------------------------------------
export function ProgressSectionView({ userXP, userLevel, currentUser }: SectionViewProps & { currentUser?: User | null }) {
  return (
    <StatsAndCommunityView
      userXP={userXP}
      userLevel={userLevel}
      currentUser={currentUser}
      defaultTab="stats"
    />
  );
}

export function LeaderboardSectionView({ userXP, userLevel = 1, currentUser }: SectionViewProps & { currentUser?: User | null }) {
  return (
    <StatsAndCommunityView
      userXP={userXP}
      userLevel={userLevel}
      currentUser={currentUser}
      defaultTab="leaderboard"
    />
  );
}

export function AchievementsSectionView() {
  return (
    <div className="space-y-6 pb-12 text-left select-none animate-fade-in">
      <div className="bg-white border border-gray-200/80 rounded-3xl p-6 shadow-xs space-y-4">
        <h2 className="font-extrabold text-xl text-gray-900">Achievements & Badges</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl text-center space-y-2">
            <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl mx-auto flex items-center justify-center font-black text-xl">
              🏆
            </div>
            <h4 className="font-extrabold text-xs text-gray-900">First Steps</h4>
            <p className="text-[10px] text-gray-500">Completed 1st lesson</p>
          </div>

          <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl text-center space-y-2">
            <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl mx-auto flex items-center justify-center font-black text-xl">
              Aa
            </div>
            <h4 className="font-extrabold text-xs text-gray-900">Word Master</h4>
            <p className="text-[10px] text-gray-500">Learned 100+ words</p>
          </div>

          <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl text-center space-y-2">
            <div className="w-12 h-12 bg-purple-600 text-white rounded-2xl mx-auto flex items-center justify-center font-black text-xl">
              🎧
            </div>
            <h4 className="font-extrabold text-xs text-gray-900">Listener</h4>
            <p className="text-[10px] text-gray-500">Completed 5 podcasts</p>
          </div>

          <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl text-center space-y-2">
            <div className="w-12 h-12 bg-orange-500 text-white rounded-2xl mx-auto flex items-center justify-center font-black text-xl">
              🔥
            </div>
            <h4 className="font-extrabold text-xs text-gray-900">Streak 7 Days</h4>
            <p className="text-[10px] text-gray-500">Studied 7 days in a row</p>
          </div>
        </div>
      </div>
    </div>
  );
}
