/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { VocabularyItem } from "../types";
import { speakWord, speakText } from "../utils/speech";
import { getArabicPronunciation } from "../utils/pronunciationAr";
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
  BookOpen,
  PenTool,
  Grid,
  GraduationCap,
  Clock,
  ThumbsUp,
  Activity,
  Zap
} from "lucide-react";

interface VocabularyReviewProps {
  vocabulary: VocabularyItem[];
  onClose: () => void;
  onAwardXP?: (amount: number, reasonAr: string, reasonEn: string) => void;
  reviewType?: "last" | "all";
  onComplete?: () => void;
}

interface ChoiceQuestion {
  item: VocabularyItem;
  options: string[];
  correctAnswer: string;
  isEngToAr: boolean;
}

interface TFQuestion {
  item: VocabularyItem;
  presentedArabic: string;
  isCorrectTranslation: boolean;
}

export default function VocabularyReview({ vocabulary, onClose, onAwardXP, reviewType = "all", onComplete }: VocabularyReviewProps) {
  // Active review workflow states
  const [reviewStarted, setReviewStarted] = useState(false);
  const [reviewFinished, setReviewFinished] = useState(false);

  useEffect(() => {
    if (reviewFinished && onComplete) {
      onComplete();
    }
  }, [reviewFinished, onComplete]);
  const [currentStage, setCurrentStage] = useState<number>(1); // Stages 1 to 5
  const [reviewSpeed, setReviewSpeed] = useState<number>(1.0);

  // Stats across stages
  const [stageStats, setStageStats] = useState({
    stage1Correct: 0,
    stage2Time: 0, // matching time in seconds
    stage3Correct: 0,
    stage4Correct: 0,
    stage5Correct: 0,
  });

  // ==========================================
  // STAGE 1: MULTIPLE CHOICE (ENG -> AR)
  // ==========================================
  const [s1Questions, setS1Questions] = useState<ChoiceQuestion[]>([]);
  const [s1Idx, setS1Idx] = useState(0);
  const [s1Selected, setS1Selected] = useState<string | null>(null);
  const [s1Answered, setS1Answered] = useState(false);
  const [s1Score, setS1Score] = useState(0);

  // ==========================================
  // STAGE 2: MATCHING GAME (5 PAIRS)
  // ==========================================
  const [s2EngCards, setS2EngCards] = useState<{ id: string; word: string; isMatched: boolean }[]>([]);
  const [s2ArCards, setS2ArCards] = useState<{ id: string; translation: string; englishWord: string; isMatched: boolean }[]>([]);
  const [s2SelectedEngId, setS2SelectedEngId] = useState<string | null>(null);
  const [s2SelectedArId, setS2SelectedArId] = useState<string | null>(null);
  const [s2WrongPair, setS2WrongPair] = useState<{ engId: string; arId: string } | null>(null);
  const [s2StartTime, setS2StartTime] = useState<number>(0);
  const [s2ElapsedTime, setS2ElapsedTime] = useState<number | null>(null);

  // ==========================================
  // STAGE 3: AUDIO TO CHOICE (AUDIO -> CHOICES)
  // ==========================================
  const [s3Questions, setS3Questions] = useState<ChoiceQuestion[]>([]);
  const [s3Idx, setS3Idx] = useState(0);
  const [s3Selected, setS3Selected] = useState<string | null>(null);
  const [s3Answered, setS3Answered] = useState(false);
  const [s3Score, setS3Score] = useState(0);

  // ==========================================
  // STAGE 4: QUICK TRUE / FALSE (صح أم خطأ)
  // ==========================================
  const [s4Questions, setS4Questions] = useState<TFQuestion[]>([]);
  const [s4Idx, setS4Idx] = useState(0);
  const [s4Selected, setS4Selected] = useState<boolean | null>(null); // true = clicked "True", false = clicked "False"
  const [s4Answered, setS4Answered] = useState(false);
  const [s4Score, setS4Score] = useState(0);

  // ==========================================
  // STAGE 5: WRITING & SPELLING (AUDIO + MEANING -> TEXT)
  // ==========================================
  const [s5Questions, setS5Questions] = useState<VocabularyItem[]>([]);
  const [s5Idx, setS5Idx] = useState(0);
  const [s5Typed, setS5Typed] = useState("");
  const [s5Answered, setS5Answered] = useState(false);
  const [s5IsCorrect, setS5IsCorrect] = useState<boolean | null>(null);
  const [s5Score, setS5Score] = useState(0);
  const [s5ShowHint, setS5ShowHint] = useState(false);

  // Helper: Shuffle Array
  const shuffleArray = <T,>(arr: T[]): T[] => {
    return [...arr].sort(() => Math.random() - 0.5);
  };

  // Helper: Safe sampler that pads if vocab is small
  const getSample = (arr: any[], size: number) => {
    const shuffled = shuffleArray(arr);
    if (shuffled.length >= size) {
      return shuffled.slice(0, size);
    }
    const result = [...shuffled];
    while (result.length < size && shuffled.length > 0) {
      result.push(...shuffleArray(shuffled));
    }
    return result.slice(0, size);
  };

  const isMobileDevice = () => {
    if (typeof window === "undefined" || typeof navigator === "undefined") return false;
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  };

  // ==========================================
  // SPEECH TRIGGER FOR AUDIO-DRIVEN STAGES
  // ==========================================
  useEffect(() => {
    if (reviewStarted && currentStage === 3 && s3Questions.length > 0 && !reviewFinished) {
      const currentWord = s3Questions[s3Idx]?.item.word;
      if (currentWord && !isMobileDevice()) {
        speakText(currentWord, reviewSpeed);
      }
    }
  }, [reviewStarted, currentStage, s3Idx, s3Questions, reviewFinished, reviewSpeed]);

  useEffect(() => {
    if (reviewStarted && currentStage === 5 && s5Questions.length > 0 && !reviewFinished) {
      const currentWord = s5Questions[s5Idx]?.word;
      if (currentWord && !isMobileDevice()) {
        speakText(currentWord, reviewSpeed);
      }
    }
  }, [reviewStarted, currentStage, s5Idx, s5Questions, reviewFinished, reviewSpeed]);

  // ==========================================
  // INITIALIZER FOR THE 5-STAGE GRAND REVIEW
  // ==========================================
  const startGrandReview = () => {
    // Filter out "bath" and "bathroom" completely
    const filteredVocab = vocabulary.filter(v => {
      const w = v.word.trim().toLowerCase();
      return w !== "bath" && w !== "bathroom";
    });

    if (filteredVocab.length === 0) return;

    // 1. Stage 1: English to Arabic Multiple Choice
    const s1Sample = getSample(filteredVocab, 4);
    const allAr = filteredVocab.map(v => v.arabic);
    const questions1 = s1Sample.map(item => {
      const correctAnswer = item.arabic;
      const pool = shuffleArray(allAr.filter(a => a !== correctAnswer)).slice(0, 3);
      const options = shuffleArray([correctAnswer, ...pool]);
      return { item, options, correctAnswer, isEngToAr: true };
    });
    setS1Questions(questions1);
    setS1Idx(0);
    setS1Selected(null);
    setS1Answered(false);
    setS1Score(0);

    // 2. Stage 2: Matching Game (4 Pairs)
    const s2Sample = getSample(filteredVocab, 4);
    const eCards = s2Sample.map((v, i) => ({
      id: `eng-${i}-${v.word}`,
      word: v.word,
      isMatched: false
    }));
    const aCards = s2Sample.map((v, i) => ({
      id: `ar-${i}-${v.word}`,
      translation: v.arabic,
      englishWord: v.word,
      isMatched: false
    }));
    setS2EngCards(shuffleArray(eCards));
    setS2ArCards(shuffleArray(aCards));
    setS2SelectedEngId(null);
    setS2SelectedArId(null);
    setS2WrongPair(null);
    setS2ElapsedTime(null);
    setS2StartTime(performance.now());

    // 3. Stage 3: Audio -> Choice (Arabic Prompt, English Options)
    const s3Sample = getSample(filteredVocab, 4);
    const allEn = filteredVocab.map(v => v.word);
    const questions3 = s3Sample.map(item => {
      const correctAnswer = item.word;
      const pool = shuffleArray(allEn.filter(e => e !== correctAnswer)).slice(0, 3);
      const options = shuffleArray([correctAnswer, ...pool]);
      return { item, options, correctAnswer, isEngToAr: false };
    });
    setS3Questions(questions3);
    setS3Idx(0);
    setS3Selected(null);
    setS3Answered(false);
    setS3Score(0);

    // 4. Stage 4: True or False
    const s4Sample = getSample(filteredVocab, 4);
    const questions4 = s4Sample.map((item) => {
      const isCorrectTranslation = Math.random() > 0.5;
      let presentedArabic = item.arabic;
      if (!isCorrectTranslation) {
        const alternative = filteredVocab.find(v => v.word !== item.word);
        presentedArabic = alternative ? alternative.arabic : "معنى عشوائي";
      }
      return { item, presentedArabic, isCorrectTranslation };
    });
    setS4Questions(questions4);
    setS4Idx(0);
    setS4Selected(null);
    setS4Answered(false);
    setS4Score(0);

    // 5. Stage 5: Spelling/Writing
    const s5Sample = getSample(filteredVocab, 4);
    setS5Questions(s5Sample);
    setS5Idx(0);
    setS5Typed("");
    setS5Answered(false);
    setS5IsCorrect(null);
    setS5Score(0);
    setS5ShowHint(false);

    // Initial workflow states
    setStageStats({
      stage1Correct: 0,
      stage2Time: 0,
      stage3Correct: 0,
      stage4Correct: 0,
      stage5Correct: 0,
    });
    setCurrentStage(1);
    setReviewStarted(true);
    setReviewFinished(false);
  };

  // ==========================================
  // GAMEPLAY HANDLERS: STAGE 1
  // ==========================================
  const handleS1Select = (option: string) => {
    if (s1Answered) return;
    setS1Selected(option);
  };

  const handleS1Verify = () => {
    if (!s1Selected || s1Answered) return;
    const q = s1Questions[s1Idx];
    const isCorrect = s1Selected === q.correctAnswer;
    if (isCorrect) {
      setS1Score(prev => prev + 1);
    }
    speakText(q.item.word, reviewSpeed);
    setS1Answered(true);
  };

  const handleS1Next = () => {
    if (s1Idx < s1Questions.length - 1) {
      setS1Idx(prev => prev + 1);
      setS1Selected(null);
      setS1Answered(false);
    } else {
      setStageStats(prev => ({ ...prev, stage1Correct: s1Score }));
      setCurrentStage(2);
      setS2StartTime(performance.now());
    }
  };

  // ==========================================
  // GAMEPLAY HANDLERS: STAGE 2
  // ==========================================
  const handleS2EngCardClick = (id: string, word: string) => {
    if (s2WrongPair) return;
    speakText(word, reviewSpeed);
    if (s2SelectedEngId === id) {
      setS2SelectedEngId(null);
      return;
    }
    setS2SelectedEngId(id);

    if (s2SelectedArId) {
      const arCard = s2ArCards.find(c => c.id === s2SelectedArId);
      if (arCard && arCard.englishWord === word) {
        setS2EngCards(prev => prev.map(c => c.id === id ? { ...c, isMatched: true } : c));
        setS2ArCards(prev => prev.map(c => c.id === s2SelectedArId ? { ...c, isMatched: true } : c));
        setS2SelectedEngId(null);
        setS2SelectedArId(null);
      } else {
        setS2WrongPair({ engId: id, arId: s2SelectedArId });
        setTimeout(() => {
          setS2SelectedEngId(null);
          setS2SelectedArId(null);
          setS2WrongPair(null);
        }, 1000);
      }
    }
  };

  const handleS2ArCardClick = (id: string, englishWord: string) => {
    if (s2WrongPair) return;
    if (s2SelectedArId === id) {
      setS2SelectedArId(null);
      return;
    }
    setS2SelectedArId(id);

    if (s2SelectedEngId) {
      const engCard = s2EngCards.find(c => c.id === s2SelectedEngId);
      if (engCard && engCard.word === englishWord) {
        setS2EngCards(prev => prev.map(c => c.id === s2SelectedEngId ? { ...c, isMatched: true } : c));
        setS2ArCards(prev => prev.map(c => c.id === id ? { ...c, isMatched: true } : c));
        setS2SelectedEngId(null);
        setS2SelectedArId(null);
      } else {
        setS2WrongPair({ engId: s2SelectedEngId, arId: id });
        setTimeout(() => {
          setS2SelectedEngId(null);
          setS2SelectedArId(null);
          setS2WrongPair(null);
        }, 1000);
      }
    }
  };

  // Monitor Stage 2 progress
  useEffect(() => {
    if (reviewStarted && currentStage === 2 && s2EngCards.length > 0) {
      const allMatched = s2EngCards.every(c => c.isMatched);
      if (allMatched && s2ElapsedTime === null) {
        const elapsed = Math.max(1, Math.round((performance.now() - s2StartTime) / 1000));
        setS2ElapsedTime(elapsed);
        setStageStats(prev => ({ ...prev, stage2Time: elapsed }));
      }
    }
  }, [s2EngCards, reviewStarted, currentStage, s2StartTime, s2ElapsedTime]);

  const handleS2Continue = () => {
    setCurrentStage(3);
  };

  // ==========================================
  // GAMEPLAY HANDLERS: STAGE 3
  // ==========================================
  const handleS3Select = (option: string) => {
    if (s3Answered) return;
    setS3Selected(option);
  };

  const handleS3Verify = () => {
    if (!s3Selected || s3Answered) return;
    const q = s3Questions[s3Idx];
    const isCorrect = s3Selected === q.correctAnswer;
    if (isCorrect) {
      setS3Score(prev => prev + 1);
    }
    speakText(q.item.word, reviewSpeed);
    setS3Answered(true);
  };

  const handleS3Next = () => {
    if (s3Idx < s3Questions.length - 1) {
      setS3Idx(prev => prev + 1);
      setS3Selected(null);
      setS3Answered(false);
    } else {
      setStageStats(prev => ({ ...prev, stage3Correct: s3Score }));
      setCurrentStage(4);
    }
  };

  // ==========================================
  // GAMEPLAY HANDLERS: STAGE 4
  // ==========================================
  const handleS4Select = (option: boolean) => {
    if (s4Answered) return;
    setS4Selected(option);
  };

  const handleS4Verify = () => {
    if (s4Selected === null || s4Answered) return;
    const q = s4Questions[s4Idx];
    const isCorrect = s4Selected === q.isCorrectTranslation;
    if (isCorrect) {
      setS4Score(prev => prev + 1);
    }
    speakText(q.item.word, reviewSpeed);
    setS4Answered(true);
  };

  const handleS4Next = () => {
    if (s4Idx < s4Questions.length - 1) {
      setS4Idx(prev => prev + 1);
      setS4Selected(null);
      setS4Answered(false);
    } else {
      setStageStats(prev => ({ ...prev, stage4Correct: s4Score }));
      setCurrentStage(5);
    }
  };

  // ==========================================
  // GAMEPLAY HANDLERS: STAGE 5
  // ==========================================
  const handleS5Verify = () => {
    if (s5Answered) return;
    const q = s5Questions[s5Idx];
    const cleanedTyped = s5Typed.trim().toLowerCase().replace(/[^a-z0-9']/g, "");
    const cleanedCorrect = q.word.trim().toLowerCase().replace(/[^a-z0-9']/g, "");
    
    const correct = cleanedTyped === cleanedCorrect;
    setS5IsCorrect(correct);
    if (correct) {
      setS5Score(prev => prev + 1);
    }
    speakText(q.word, reviewSpeed);
    setS5Answered(true);
  };

  const handleS5Next = () => {
    if (s5Idx < s5Questions.length - 1) {
      setS5Idx(prev => prev + 1);
      setS5Typed("");
      setS5Answered(false);
      setS5IsCorrect(null);
      setS5ShowHint(false);
    } else {
      // Complete review & accumulate stats
      const finalStats = {
        ...stageStats,
        stage5Correct: s5Score
      };
      setStageStats(finalStats);
      setReviewFinished(true);

      // Total correct answers out of 16 (S1=4, S3=4, S4=4, S5=4)
      const totalCorrect = s1Score + s3Score + s4Score + s5Score;
      let xpAwarded = 200;
      onAwardXP?.(xpAwarded, "إكمال تمرين ومراجعة المفردات بنجاح +200 XP", `Completing the 5-Stage Grand Vocabulary Challenge with a score of ${totalCorrect}/16 (+200 XP)`);
    }
  };

  // Metadata describing the 5 distinct challenges
  const stagesMeta = [
    { num: 1, labelEn: "1. Choice", labelAr: "١. اختيار" },
    { num: 2, labelEn: "2. Match", labelAr: "٢. توصيل" },
    { num: 3, labelEn: "3. Audio Choice", labelAr: "٣. استماع" },
    { num: 4, labelEn: "4. True / False", labelAr: "٤. صح/خطأ" },
    { num: 5, labelEn: "5. Spelling", labelAr: "٥. إملاء" },
  ];

  return (
    <div className="bg-[#FAF9F5] border border-border-beige rounded-3xl p-6 md:p-8 space-y-8 shadow-sm text-left animate-fade-in max-w-4xl mx-auto">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-soft pb-5">
        <div className="flex items-center gap-3">
          <div className="bg-amber-100 p-2.5 rounded-2xl text-amber-800 shadow-sm">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black text-text-dark tracking-tight">
              {!reviewStarted && (
                reviewType === "last" 
                  ? "Latest Lesson Review • مراجعة الدرس الأخير" 
                  : "Bilingual Review Terminal • محطة المراجعة الكبرى"
              )}
              {reviewStarted && !reviewFinished && (
                <>
                  {currentStage === 1 && "Stage 1: Word Definitions • المرحلة الأولى: معاني الكلمات"}
                  {currentStage === 2 && "Stage 2: Matching Pairs • المرحلة الثانية: لعبة التوصيل الثنائية"}
                  {currentStage === 3 && "Stage 3: Audio Dictation Choice • المرحلة الثالثة: الاستماع والاختيار"}
                  {currentStage === 4 && "Stage 4: Speed True or False • المرحلة الرابعة: صح أم خطأ السريع"}
                  {currentStage === 5 && "Stage 5: High-Precision Spelling • المرحلة الخامسة: الإملاء والكتابة الدقيقة"}
                </>
              )}
              {reviewFinished && (
                reviewType === "last"
                  ? "Lesson Review Complete • حصاد مراجعة الدرس"
                  : "Grand Review Results • حصاد المراجعة الكبرى"
              )}
            </h2>
            <p className="text-xs text-text-warm-gray font-semibold mt-0.5">
              {!reviewStarted 
                ? (
                  reviewType === "last"
                    ? "Practicing studied terms from your latest completed lesson in an immersive 5-stage challenge"
                    : "Practicing studied terms from completed lessons in an immersive 5-stage challenge"
                )
                : reviewFinished 
                  ? (
                    reviewType === "last"
                      ? "Completed the 5-stage vocabulary challenge for your latest lesson"
                      : "Completed the comprehensive 5-stage vocabulary challenge"
                  )
                  : `Stage ${currentStage} of 5 challenges designed for deep retention`
              }
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            if (reviewStarted) {
              setReviewStarted(false);
              setReviewFinished(false);
            } else {
              onClose();
            }
          }}
          className="inline-flex items-center justify-center gap-2 text-xs font-black text-brand-brown hover:text-text-dark bg-white border border-border-soft px-4 py-2.5 rounded-xl shadow-sm transition-all active:scale-95 shrink-0"
        >
          <ArrowLeft className="w-4 h-4 text-brand-sage" />
          {reviewStarted ? "Exit Review • إنهاء المراجعة" : "Back to Classes • العودة للمسار"}
        </button>
      </div>

      {/* STEP INDICATOR BAR FOR ACTIVE REVIEW */}
      {reviewStarted && !reviewFinished && (
        <div className="space-y-4">
          <div className="grid grid-cols-5 gap-2 pb-1">
            {stagesMeta.map((s) => {
              const isActive = currentStage === s.num;
              const isCompleted = currentStage > s.num;
              return (
                <div 
                  key={s.num} 
                  className={`p-2 rounded-xl text-center border transition-all ${
                    isActive 
                      ? "bg-amber-100 border-amber-400 ring-2 ring-amber-200/50 scale-[1.02]" 
                      : isCompleted 
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
                        : "bg-white border-border-soft text-text-warm-gray/60"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="text-[10px] font-black">{s.labelAr}</span>
                    {isCompleted && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                  </div>
                  <span className="text-[9px] font-mono font-bold uppercase hidden sm:block mt-0.5">
                    {s.labelEn}
                  </span>
                </div>
              );
            })}
          </div>

          {/* General Review Speed Selector */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-bg-cream/50 border border-border-beige px-4 py-2.5 rounded-2xl max-w-sm mx-auto shadow-xs text-xs font-bold">
            <span className="text-xs font-black text-text-charcoal flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-brand-sage-dark animate-pulse" />
              Playback Speed • سرعة النطق:
            </span>
            <div className="flex items-center bg-white border border-border-soft rounded-xl p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setReviewSpeed(1.0)}
                className={`px-2.5 py-1 rounded-lg font-black transition-all ${
                  reviewSpeed === 1.0
                    ? "bg-brand-sage text-white shadow-xs"
                    : "text-text-warm-gray hover:text-text-dark"
                }`}
              >
                1.0x
              </button>
              <button
                type="button"
                onClick={() => setReviewSpeed(0.5)}
                className={`px-2.5 py-1 rounded-lg font-black transition-all flex items-center gap-0.5 ${
                  reviewSpeed === 0.5
                    ? "bg-amber-500 text-white shadow-xs"
                    : "text-text-warm-gray hover:text-text-dark"
                }`}
              >
                0.5x 🐢
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* 1. SELECTION SCREEN */}
      {/* ========================================================== */}
      {!reviewStarted && (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200/50 rounded-2xl p-5 text-left dir-rtl space-y-1">
            <p className="text-sm font-black text-amber-950 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-600 inline" />
              أهلاً بك في تحدي المراجعة الكبرى المطور!
            </p>
            <p className="text-xs text-amber-800 font-medium leading-relaxed">
              لقد قمنا بتطوير مراجعة المفردات لتصبح **تحدياً شاملاً** يمر عبر **5 مراحل ذكية ومتنوعة** تقيس مدى تمكنك من الكلمات من عدة نواحي (معاني الكلمات، التوصيل الثنائي، الاستماع والفهم، التقييم السريع صح/خطأ، والكتابة الإملائية). أكمل التحدي للحصول على نقاط الخبرة الإضافية!
            </p>
          </div>

          {vocabulary.length === 0 ? (
            <div className="bg-white border border-border-beige rounded-3xl p-8 text-center space-y-4 shadow-sm max-w-md mx-auto">
              <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center text-amber-600 mx-auto text-xl">
                🔒
              </div>
              <h3 className="text-base font-black text-text-dark">No vocabulary words unlocked yet • لا توجد مفردات متاحة بعد</h3>
              <p className="text-xs text-text-warm-gray font-semibold leading-relaxed">
                Please complete at least one class in this level to unlock vocab review! (Or turn on Dev Mode to unlock instantly).
              </p>
              <p className="text-[11px] text-brand-brown font-bold dir-rtl">
                يرجى إكمال درس واحد على الأقل في هذا القسم لفتح مراجعة المفردات! (أو قم بتفعيل طور التجربة Dev Mode للوصول الفوري).
              </p>
            </div>
          ) : (
            <div className="bg-white border border-border-beige rounded-3xl p-8 text-center max-w-lg mx-auto space-y-6 shadow-sm">
              <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-700 mx-auto">
                <Activity className="w-7 h-7" />
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-black text-text-dark">
                  {reviewType === "last" ? "تحدي مراجعة الدرس الأخير" : "تحدي المراجعة الشامل"}
                </h3>
                <p className="text-[11px] font-bold text-text-warm-gray uppercase tracking-wider">
                  {reviewType === "last" ? "The Latest Lesson Challenge" : "The Vocabulary Grand Arena"}
                </p>
                <p className="text-xs text-text-warm-gray font-semibold leading-relaxed px-4">
                  {reviewType === "last" 
                    ? "تحدي ممتع يتكون من ٥ محطات تفاعلية مخصصة لكلمات الدرس الأخير لتثبيت اللفظ والكتابة بشكل مركز."
                    : "تحدي متتابع وممتع يتكون من ٥ محطات راندوم تفاعلية لتثبيت الكلمات وتنمية مهارات النطق والسمع والإملاء."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-left dir-rtl max-w-sm mx-auto bg-bg-cream border border-border-beige p-4 rounded-2xl text-xs font-bold text-brand-brown">
                <div className="flex items-center gap-1.5">🛡️ 5 مراحل متتالية</div>
                <div className="flex items-center gap-1.5">⚡ مراجعة سريعة وممتعة</div>
                <div className="flex items-center gap-1.5">🏆 مكافأة نقاط XP كبيرة</div>
                <div className="flex items-center gap-1.5">🗣️ مهارات نطق واستماع</div>
              </div>

              <button
                onClick={startGrandReview}
                className="w-full bg-brand-sage hover:bg-brand-sage-dark text-white text-xs font-black py-4 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 active:scale-95"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>Start 5-Stage Challenge • ابدأ التحدي الخماسي</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ========================================================== */}
      {/* STAGE 1: MULTIPLE CHOICE */}
      {/* ========================================================== */}
      {reviewStarted && !reviewFinished && currentStage === 1 && s1Questions.length > 0 && (
        <div className="space-y-6 max-w-xl mx-auto">
          {/* Progress & Info */}
          <div className="flex items-center justify-between border-b border-border-soft pb-3">
            <span className="text-xs font-mono font-bold text-text-warm-gray">
              Challenge {s1Idx + 1} of {s1Questions.length}
            </span>
            <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
              Score: {s1Score} / {s1Questions.length}
            </span>
          </div>

          {/* Question Prompt Card */}
          <div className="bg-white border border-border-beige rounded-2xl p-6 text-center space-y-4 shadow-sm">
            <span className="text-[10px] font-black uppercase text-brand-sage tracking-wider block">
              Choose the correct Arabic translation
            </span>

            <div className="flex items-center justify-center gap-3">
              <h3 className="text-3xl font-black text-text-dark tracking-tight font-sans">
                {s1Questions[s1Idx]?.item?.word || ""}
              </h3>
              <button
                onClick={() => speakText(s1Questions[s1Idx]?.item?.word || "", reviewSpeed)}
                className="p-2 bg-brand-sage-light/30 hover:bg-brand-sage-light/60 text-brand-sage-dark rounded-xl transition-all"
                title="Listen"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs font-bold text-brand-sage-dark bg-brand-sage-light/40 px-2.5 py-1 rounded-full inline-block font-mono">
              🗣️ Pronounce: {getArabicPronunciation(s1Questions[s1Idx]?.item?.word || "", s1Questions[s1Idx]?.item?.pronunciation || "")}
            </p>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 gap-3">
            {(s1Questions[s1Idx]?.options || []).map((option, idx) => {
              const isSelected = s1Selected === option;
              const isCorrectAnswer = option === s1Questions[s1Idx]?.correctAnswer;
              
              let btnStyle = "bg-white border-border-beige hover:border-brand-sage text-text-charcoal";
              let checkIcon = null;

              if (s1Answered) {
                if (isCorrectAnswer) {
                  btnStyle = "bg-emerald-50 border-emerald-300 text-emerald-800 font-extrabold ring-4 ring-emerald-100";
                  checkIcon = <Check className="w-4 h-4 text-emerald-600 shrink-0" />;
                } else if (isSelected) {
                  btnStyle = "bg-rose-50 border-rose-300 text-rose-800 font-extrabold ring-4 ring-rose-100";
                  checkIcon = <X className="w-4 h-4 text-rose-600 shrink-0" />;
                } else {
                  btnStyle = "bg-white border-border-soft text-text-warm-gray opacity-60";
                }
              } else if (isSelected) {
                btnStyle = "bg-amber-300 border-amber-500 text-black font-extrabold ring-4 ring-amber-100 scale-[1.01]";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleS1Select(option)}
                  disabled={s1Answered}
                  className={`w-full py-4 px-5 rounded-2xl border text-sm font-extrabold transition-all text-left flex items-center justify-between shadow-sm ${btnStyle}`}
                >
                  <span className="font-bold">{option}</span>
                  {checkIcon}
                </button>
              );
            })}
          </div>

          {/* Bottom Actions */}
          <div className="flex justify-end pt-2">
            {!s1Answered ? (
              <button
                onClick={handleS1Verify}
                disabled={!s1Selected}
                className={`px-6 py-3 rounded-2xl text-xs font-black shadow-sm transition-all flex items-center gap-2 ${
                  s1Selected
                    ? "bg-brand-sage text-white hover:bg-brand-sage-dark active:scale-95"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed border border-gray-300"
                }`}
              >
                <span>Check Answer • تحقق</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleS1Next}
                className="bg-brand-sage hover:bg-brand-sage-dark text-white text-xs font-black px-6 py-3 rounded-2xl shadow-sm transition-all flex items-center gap-2 active:scale-95"
              >
                <span>
                  {s1Idx < s1Questions.length - 1 ? "Next Word • الكلمة التالية" : "Go to Stage 2 • انتقال للمرحلة الثانية"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* STAGE 2: MATCHING GAME */}
      {/* ========================================================== */}
      {reviewStarted && !reviewFinished && currentStage === 2 && s2EngCards.length > 0 && (
        <div className="space-y-6">
          {s2ElapsedTime === null ? (
            <div className="space-y-6">
              <div className="bg-[#FAF9F5] border border-border-beige rounded-2xl p-4 text-center">
                <p className="text-xs font-bold text-text-warm-gray">
                  Pair English words on the left with their Arabic translations on the right. Click cards to pair.
                </p>
                <p className="text-xs text-brand-brown font-extrabold dir-rtl mt-1">
                  طابق الكلمة الإنجليزية في اليسار بالترجمة العربية الصحيحة في اليمين. اضغط لتوصيل الكلمتين.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6 items-start max-w-2xl mx-auto">
                {/* English Column */}
                <div className="space-y-3">
                  <span className="text-[10px] font-black uppercase text-text-warm-gray tracking-wider block text-left">
                    English Words
                  </span>
                  {s2EngCards.map((card) => {
                    const isSelected = s2SelectedEngId === card.id;
                    const isWrong = s2WrongPair?.engId === card.id;
                    return (
                      <button
                        key={card.id}
                        onClick={() => !card.isMatched && handleS2EngCardClick(card.id, card.word)}
                        disabled={card.isMatched}
                        className={`w-full py-4 px-4 rounded-2xl text-sm font-black transition-all shadow-sm border flex items-center justify-between text-left ${
                          card.isMatched
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800 opacity-50 cursor-default"
                            : isWrong
                              ? "bg-rose-50 border-rose-300 text-rose-800 animate-wiggle"
                              : isSelected
                                ? "bg-amber-300 border-amber-500 text-black ring-4 ring-amber-100"
                                : "bg-white border-border-beige hover:border-brand-sage text-text-dark"
                        }`}
                      >
                        <span className="font-mono">{card.word}</span>
                        {card.isMatched ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Volume2 className="w-4 h-4 text-text-warm-gray" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Arabic Column */}
                <div className="space-y-3">
                  <span className="text-[10px] font-black uppercase text-text-warm-gray tracking-wider block text-right">
                    الترجمة العربية
                  </span>
                  {s2ArCards.map((card) => {
                    const isSelected = s2SelectedArId === card.id;
                    const isWrong = s2WrongPair?.arId === card.id;
                    return (
                      <button
                        key={card.id}
                        onClick={() => !card.isMatched && handleS2ArCardClick(card.id, card.englishWord)}
                        disabled={card.isMatched}
                        className={`w-full py-4 px-4 rounded-2xl text-sm font-black transition-all shadow-sm border flex items-center justify-between text-right dir-rtl ${
                          card.isMatched
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800 opacity-50 cursor-default"
                            : isWrong
                              ? "bg-rose-50 border-rose-300 text-rose-800 animate-wiggle"
                              : isSelected
                                ? "bg-amber-300 border-amber-500 text-black ring-4 ring-amber-100"
                                : "bg-white border-border-beige hover:border-brand-sage text-text-dark"
                        }`}
                      >
                        <span>{card.translation}</span>
                        {card.isMatched && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* STAGE 2 COMPLETED SUMMARY */
            <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-8 text-center space-y-6 max-w-md mx-auto animate-scale-up">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto text-3xl shadow-inner">
                🎉
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black text-emerald-950">Stage 2 Cleared! • توصيل ممتاز!</h3>
                <p className="text-xs text-emerald-700 font-semibold">
                  You successfully paired all matching cards in <span className="font-bold text-emerald-900">{s2ElapsedTime} seconds</span>!
                </p>
                <p className="text-xs text-brand-brown font-bold dir-rtl">
                  لقد قمت بتوصيل جميع الكلمات بنجاح في غضون **{s2ElapsedTime} ثانية**! جاهز للانتقال للمرحلة الثالثة؟
                </p>
              </div>

              <button
                onClick={handleS2Continue}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black py-3.5 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                <span>Continue to Stage 3 • الانتقال للمرحلة الثالثة</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ========================================================== */}
      {/* STAGE 3: AUDIO TO CHOICE */}
      {/* ========================================================== */}
      {reviewStarted && !reviewFinished && currentStage === 3 && s3Questions.length > 0 && (
        <div className="space-y-6 max-w-xl mx-auto">
          {/* Progress & Info */}
          <div className="flex items-center justify-between border-b border-border-soft pb-3">
            <span className="text-xs font-mono font-bold text-text-warm-gray">
              Listening dictation {s3Idx + 1} of {s3Questions.length}
            </span>
            <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
              Score: {s3Score} / {s3Questions.length}
            </span>
          </div>

          {/* Question Prompter */}
          <div className="bg-white border border-border-beige rounded-2xl p-6 text-center space-y-4 shadow-sm">
            <span className="text-[10px] font-black uppercase text-brand-sage tracking-wider block">
              Listen to the word and select its correct English spelling:
            </span>

            <div className="flex flex-col items-center gap-2">
              <button
                onClick={() => speakText(s3Questions[s3Idx]?.item?.word || "", reviewSpeed)}
                className="p-4 bg-brand-sage text-white hover:bg-brand-sage-dark rounded-full transition-all shadow-md animate-pulse"
                title="Play Audio"
              >
                <Volume2 className="w-6 h-6" />
              </button>
              
              <div className="border-t border-border-soft pt-3 mt-1 w-full max-w-xs mx-auto">
                <span className="text-xs text-text-warm-gray font-bold block mb-1">المعنى بالعربية</span>
                <h3 className="text-2xl font-black text-brand-brown">
                  {s3Questions[s3Idx]?.item?.arabic || ""}
                </h3>
              </div>
            </div>
          </div>

          {/* Choices Grid */}
          <div className="grid grid-cols-1 gap-3">
            {(s3Questions[s3Idx]?.options || []).map((option, idx) => {
              const isSelected = s3Selected === option;
              const isCorrectAnswer = option === s3Questions[s3Idx]?.correctAnswer;
              
              let btnStyle = "bg-white border-border-beige hover:border-brand-sage text-text-charcoal";
              let checkIcon = null;

              if (s3Answered) {
                if (isCorrectAnswer) {
                  btnStyle = "bg-emerald-50 border-emerald-300 text-emerald-800 font-extrabold ring-4 ring-emerald-100";
                  checkIcon = <Check className="w-4 h-4 text-emerald-600 shrink-0" />;
                } else if (isSelected) {
                  btnStyle = "bg-rose-50 border-rose-300 text-rose-800 font-extrabold ring-4 ring-rose-100";
                  checkIcon = <X className="w-4 h-4 text-rose-600 shrink-0" />;
                } else {
                  btnStyle = "bg-white border-border-soft text-text-warm-gray opacity-60";
                }
              } else if (isSelected) {
                btnStyle = "bg-amber-300 border-amber-500 text-black font-extrabold ring-4 ring-amber-100 scale-[1.01]";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleS3Select(option)}
                  disabled={s3Answered}
                  className="w-full py-4 px-5 rounded-2xl border text-sm font-extrabold transition-all text-left flex items-center justify-between shadow-sm"
                  style={{ backgroundColor: isSelected && !s3Answered ? '#FCD34D' : undefined }}
                >
                  <span className="font-mono font-bold text-base">{option}</span>
                  {checkIcon}
                </button>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex justify-end pt-2">
            {!s3Answered ? (
              <button
                onClick={handleS3Verify}
                disabled={!s3Selected}
                className={`px-6 py-3 rounded-2xl text-xs font-black shadow-sm transition-all flex items-center gap-2 ${
                  s3Selected
                    ? "bg-brand-sage text-white hover:bg-brand-sage-dark active:scale-95"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed border border-gray-300"
                }`}
              >
                <span>Check Answer • تحقق</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleS3Next}
                className="bg-brand-sage hover:bg-brand-sage-dark text-white text-xs font-black px-6 py-3 rounded-2xl shadow-sm transition-all flex items-center gap-2 active:scale-95"
              >
                <span>
                  {s3Idx < s3Questions.length - 1 ? "Next Word • الكلمة التالية" : "Go to Stage 4 • انتقال للمرحلة الرابعة"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* STAGE 4: QUICK TRUE / FALSE */}
      {/* ========================================================== */}
      {reviewStarted && !reviewFinished && currentStage === 4 && s4Questions.length > 0 && (
        <div className="space-y-6 max-w-xl mx-auto animate-fade-in">
          {/* Progress & Score */}
          <div className="flex items-center justify-between border-b border-border-soft pb-3">
            <span className="text-xs font-mono font-bold text-text-warm-gray">
              True or False {s4Idx + 1} of {s4Questions.length}
            </span>
            <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
              Score: {s4Score} / {s4Questions.length}
            </span>
          </div>

          {/* Prompt card */}
          <div className="bg-white border border-border-beige rounded-2xl p-6 text-center space-y-6 shadow-sm">
            <span className="text-[10px] font-black uppercase text-amber-700 tracking-wider block">
              💡 Speed translation check • تقييم سريع للترجمة
            </span>

            <div className="space-y-3">
              <span className="text-xs text-text-warm-gray font-extrabold block">هل هذه الكلمة تعني:</span>
              
              <div className="flex flex-col items-center justify-center gap-2">
                <span className="text-3xl font-black text-brand-brown font-mono">{s4Questions[s4Idx]?.item?.word || ""}</span>
                <div className="text-lg text-text-warm-gray font-bold">⬇️</div>
                <span className="text-2xl font-black text-emerald-800 bg-emerald-50 px-4 py-1.5 rounded-xl border border-emerald-100">
                  {s4Questions[s4Idx]?.presentedArabic || ""}
                </span>
              </div>
            </div>

            <p className="text-xs font-bold text-brand-sage-dark bg-brand-sage-light/30 px-2.5 py-1 rounded-full inline-block font-mono">
              🗣️ Pronounce: {getArabicPronunciation(s4Questions[s4Idx]?.item?.word || "", s4Questions[s4Idx]?.item?.pronunciation || "")}
            </p>
          </div>

          {/* Quick Fire TF Buttons */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleS4Select(true)}
              disabled={s4Answered}
              className={`py-5 px-6 rounded-2xl border text-base font-black transition-all flex flex-col items-center gap-1 shadow-sm ${
                s4Answered
                  ? s4Questions[s4Idx]?.isCorrectTranslation
                    ? "bg-emerald-100 border-emerald-400 text-emerald-900 ring-4 ring-emerald-50"
                    : s4Selected === true
                      ? "bg-rose-100 border-rose-400 text-rose-900 ring-4 ring-rose-50"
                      : "opacity-40"
                  : s4Selected === true
                    ? "bg-emerald-500 border-emerald-600 text-white shadow-md scale-[1.02]"
                    : "bg-white border-emerald-200 hover:bg-emerald-50 text-emerald-800"
              }`}
            >
              <span className="text-xl">✅</span>
              <span>صح • True</span>
            </button>

            <button
              onClick={() => handleS4Select(false)}
              disabled={s4Answered}
              className={`py-5 px-6 rounded-2xl border text-base font-black transition-all flex flex-col items-center gap-1 shadow-sm ${
                s4Answered
                  ? !s4Questions[s4Idx]?.isCorrectTranslation
                    ? "bg-emerald-100 border-emerald-400 text-emerald-900 ring-4 ring-emerald-50"
                    : s4Selected === false
                      ? "bg-rose-100 border-rose-400 text-rose-900 ring-4 ring-rose-50"
                      : "opacity-40"
                  : s4Selected === false
                    ? "bg-rose-500 border-rose-600 text-white shadow-md scale-[1.02]"
                    : "bg-white border-rose-200 hover:bg-rose-50 text-rose-800"
              }`}
            >
              <span className="text-xl">❌</span>
              <span>خطأ • False</span>
            </button>
          </div>

          {/* Action validation */}
          <div className="flex justify-end pt-2">
            {!s4Answered ? (
              <button
                onClick={handleS4Verify}
                disabled={s4Selected === null}
                className={`px-6 py-3 rounded-2xl text-xs font-black shadow-sm transition-all flex items-center gap-2 ${
                  s4Selected !== null
                    ? "bg-brand-sage text-white hover:bg-brand-sage-dark active:scale-95"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed border border-gray-300"
                }`}
              >
                <span>Check Answer • تحقق</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleS4Next}
                className="bg-brand-sage hover:bg-brand-sage-dark text-white text-xs font-black px-6 py-3 rounded-2xl shadow-sm transition-all flex items-center gap-2 active:scale-95"
              >
                <span>
                  {s4Idx < s4Questions.length - 1 ? "Next Card • الكارت التالي" : "Go to Stage 5 • انتقل للمرحلة الخامسة والأخيرة"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* STAGE 5: WRITING & SPELLING */}
      {/* ========================================================== */}
      {reviewStarted && !reviewFinished && currentStage === 5 && s5Questions.length > 0 && (
        <div className="space-y-6 max-w-xl mx-auto">
          {/* Progress & Score */}
          <div className="flex items-center justify-between border-b border-border-soft pb-3">
            <span className="text-xs font-mono font-bold text-text-warm-gray">
              Spelling word {s5Idx + 1} of {s5Questions.length}
            </span>
            <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
              Spelled Correct: {s5Score} / {s5Questions.length}
            </span>
          </div>

          {/* Word Prompter */}
          <div className="bg-white border border-border-beige rounded-2xl p-6 text-center space-y-4 shadow-sm">
            <span className="text-[10px] font-black uppercase text-brand-sage tracking-wider block">
              Listen to English and type the correct word:
            </span>
            
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => speakText(s5Questions[s5Idx]?.word || "", reviewSpeed)}
                  className="p-3.5 bg-brand-sage text-white hover:bg-brand-sage-dark rounded-full transition-all shadow-md animate-bounce"
                  title="Hear Spoken Word"
                >
                  <Volume2 className="w-6 h-6" />
                </button>
                <span className="text-xs text-text-warm-gray font-extrabold">استمع للنطق</span>
              </div>
              
              <div className="border-t border-border-soft pt-3 mt-1 w-full max-w-xs mx-auto">
                <span className="text-xs text-text-warm-gray font-bold block mb-1">المعنى بالعربية</span>
                <h3 className="text-2xl font-black text-brand-brown">
                  {s5Questions[s5Idx]?.arabic || ""}
                </h3>
              </div>
            </div>

            {/* Hint Helper toggler */}
            <div className="pt-2">
              <button
                onClick={() => setS5ShowHint(!s5ShowHint)}
                className="text-[10px] font-extrabold text-brand-sage hover:underline"
              >
                {s5ShowHint ? "Hide Hint • إخفاء المساعدة" : "Show Arabic Pronunciation Hint • إظهار طريقة النطق بالعربي"}
              </button>
              {s5ShowHint && (
                <div className="bg-amber-50 border border-amber-200/50 rounded-xl p-2.5 mt-2 animate-fade-in text-center">
                  <p className="text-xs text-amber-900 font-bold">
                    🔊 طريقة النطق التقريبية: {getArabicPronunciation(s5Questions[s5Idx]?.word || "", s5Questions[s5Idx]?.pronunciation || "")}
                  </p>
                  <p className="text-[10px] text-amber-700 font-semibold mt-0.5">
                    Word length: {s5Questions[s5Idx]?.word?.length || 0} letters • الكلمة تتكون من {s5Questions[s5Idx]?.word?.length || 0} أحرف
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Text Input area */}
          <div className="space-y-4">
            <div className="relative">
              <input
                id="writing-word-input"
                type="text"
                value={s5Typed}
                onChange={(e) => !s5Answered && setS5Typed(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && s5Typed.trim() && !s5Answered) {
                    handleS5Verify();
                  }
                }}
                placeholder="Type English word here... اكتب الكلمة الإنجليزية هنا"
                disabled={s5Answered}
                className={`w-full py-4 px-5 rounded-2xl border font-mono text-center text-lg font-bold focus:outline-none focus:ring-2 focus:ring-brand-sage shadow-sm transition-all ${
                  s5Answered
                    ? s5IsCorrect
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800 ring-4 ring-emerald-100"
                      : "bg-rose-50 border-rose-300 text-rose-800 ring-4 ring-rose-100"
                    : "bg-white border-border-beige focus:bg-white"
                }`}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
              />
              {s5Answered && (
                <div className="absolute top-1/2 -translate-y-1/2 right-4">
                  {s5IsCorrect ? (
                    <Check className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <X className="w-5 h-5 text-rose-600" />
                  )}
                </div>
              )}
            </div>

            {/* Checked Solution display */}
            {s5Answered && (
              <div className={`rounded-2xl p-4 text-center animate-scale-up ${
                s5IsCorrect ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-rose-50 text-rose-800 border border-rose-200"
              }`}>
                {s5IsCorrect ? (
                  <p className="text-xs font-black">🌟 Perfect Spelling! • هجاء صحيح وممتاز!</p>
                ) : (
                  <div className="space-y-1">
                    <p className="text-xs font-bold">Incorrect spelling • خطأ إملائي</p>
                    <p className="text-sm font-black">
                      Correct word: <span className="font-mono bg-white px-2.5 py-0.5 border border-rose-200 rounded text-rose-700">{s5Questions[s5Idx]?.word || ""}</span>
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end pt-2">
            {!s5Answered ? (
              <button
                onClick={handleS5Verify}
                disabled={!s5Typed.trim()}
                className={`px-6 py-3 rounded-2xl text-xs font-black shadow-sm transition-all flex items-center gap-2 ${
                  s5Typed.trim()
                    ? "bg-brand-sage text-white hover:bg-brand-sage-dark active:scale-95"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed border border-gray-300"
                }`}
              >
                <span>Check Answer • تحقق</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleS5Next}
                className="bg-brand-sage hover:bg-brand-sage-dark text-white text-xs font-black px-6 py-3 rounded-2xl shadow-sm transition-all flex items-center gap-2 active:scale-95"
              >
                <span>
                  {s5Idx < s5Questions.length - 1 ? "Next Word • الكلمة التالية" : "Show Results • عرض النتائج النهائية"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* 5-STAGE GRAND REVIEW FINISHED */}
      {/* ========================================================== */}
      {reviewFinished && (
        <div className="max-w-xl mx-auto space-y-6 text-center">
          <div className="bg-amber-50 border border-amber-200 rounded-3xl p-8 space-y-6 animate-scale-up">
            <div className="w-20 h-20 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto text-3xl shadow-inner animate-pulse">
              🏆
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-amber-950">
                {reviewType === "last" ? "Lesson Review Complete! • تكللت مراجعة الدرس بالنجاح!" : "Grand Review Complete! • تكلل التحدي بالنجاح!"}
              </h3>
              <p className="text-xs text-amber-800 font-extrabold">
                {reviewType === "last" 
                  ? "You successfully mastered our custom lesson retention challenge!" 
                  : "You successfully mastered our deep retention challenge!"}
              </p>
              <p className="text-xs text-brand-brown font-semibold leading-relaxed">
                {reviewType === "last"
                  ? "لقد أنجزت بنجاح مراحل مراجعة الدرس الأخير الخماسية لتمكين وحفظ المفردات المدروسة بشكل كامل وعميق."
                  : "لقد أنجزت بنجاح مراحل المراجعة الخماسية الشاملة لتمكين وحفظ المفردات المدروسة بشكل كامل وعميق لجميع الدروس المنجزة."}
              </p>
            </div>

            {/* Detailed Stage Stats Dashboard */}
            <div className="border-t border-amber-200/50 pt-5 mt-4 space-y-3 text-left dir-rtl">
              <h4 className="text-xs font-black text-amber-950 mb-2">📊 تفاصيل الأداء عبر المحطات الخمس:</h4>
              
              <div className="grid grid-cols-1 gap-2.5">
                <div className="flex items-center justify-between bg-white/70 px-4 py-2.5 rounded-xl border border-amber-200/30">
                  <span className="text-xs text-brand-brown font-extrabold">المرحلة الأولى: اختيار من متعدد</span>
                  <span className="font-mono text-xs font-black text-emerald-700">{stageStats.stage1Correct} / 4 صحيحة</span>
                </div>

                <div className="flex items-center justify-between bg-white/70 px-4 py-2.5 rounded-xl border border-amber-200/30">
                  <span className="text-xs text-brand-brown font-extrabold">المرحلة الثانية: مطابقة وتوصيل الكلمات</span>
                  <span className="font-mono text-xs font-black text-emerald-700">أُنجزت في {stageStats.stage2Time} ثانية ⚡</span>
                </div>

                <div className="flex items-center justify-between bg-white/70 px-4 py-2.5 rounded-xl border border-amber-200/30">
                  <span className="text-xs text-brand-brown font-extrabold">المرحلة الثالثة: دقة الاستماع والاختيار</span>
                  <span className="font-mono text-xs font-black text-emerald-700">{stageStats.stage3Correct} / 4 صحيحة</span>
                </div>

                <div className="flex items-center justify-between bg-white/70 px-4 py-2.5 rounded-xl border border-amber-200/30">
                  <span className="text-xs text-brand-brown font-extrabold">المرحلة الرابعة: صح أم خطأ السريع</span>
                  <span className="font-mono text-xs font-black text-emerald-700">{stageStats.stage4Correct} / 4 صحيحة</span>
                </div>

                <div className="flex items-center justify-between bg-white/70 px-4 py-2.5 rounded-xl border border-amber-200/30">
                  <span className="text-xs text-brand-brown font-extrabold">المرحلة الخامسة: الإملاء والكتابة الدقيقة</span>
                  <span className="font-mono text-xs font-black text-emerald-700">{stageStats.stage5Correct} / 4 صحيحة</span>
                </div>
              </div>

              {/* Total correct out of 16 stats bubble */}
              <div className="bg-emerald-500 text-white rounded-2xl p-4 text-center space-y-1 mt-4 shadow-sm">
                <span className="text-xs font-bold uppercase tracking-wider block">إجمالي الإجابات الصحيحة</span>
                <span className="text-3xl font-black block">
                  {stageStats.stage1Correct + stageStats.stage3Correct + stageStats.stage4Correct + stageStats.stage5Correct} / 16
                </span>
                <span className="text-[10px] font-bold block text-emerald-100">
                  {stageStats.stage1Correct + stageStats.stage3Correct + stageStats.stage4Correct + stageStats.stage5Correct >= 14
                    ? "أداء أسطوري ممتاز! تستحق +120 نقطة خبرة XP! 👑"
                    : "أداء مذهل! استمر في الممارسة والتعلم! 🔥"
                  }
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={startGrandReview}
                className="flex-1 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black py-3 px-4 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Repeat Challenge • أعد التحدي</span>
              </button>
              
              <button
                onClick={() => {
                  setReviewStarted(false);
                  setReviewFinished(false);
                }}
                className="flex-1 bg-white hover:bg-amber-100/50 text-amber-800 border border-amber-200 text-xs font-black py-3 px-4 rounded-2xl shadow-sm transition-all active:scale-95"
              >
                Back to Lobby • القائمة الرئيسية
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
