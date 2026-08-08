/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from "react";
import { LessonData } from "../types";
import { speakText, speakWord, parseWordTokens } from "../utils/speech";
import { getArabicPronunciation, getSentenceArabicPronunciation } from "../utils/pronunciationAr";
import { 
  Volume2, 
  CheckCircle2, 
  ArrowRight, 
  GraduationCap, 
  Sparkles, 
  Check, 
  RotateCcw, 
  Play, 
  Award, 
  Zap,
  VolumeX,
  Smile,
  Eye,
  EyeOff
} from "lucide-react";

interface ConversationPhaseProps {
  lesson: LessonData;
  onCompletePhase: () => void;
}

interface RenderedPiece {
  text: string;
  isWord: boolean;
  wordIndex?: number;
}

export default function ConversationPhase({ lesson, onCompletePhase }: ConversationPhaseProps) {
  // Extract drill sentences containing the lesson's target vocabulary
  const drillSentences = React.useMemo(() => {
    let list = lesson.vocabulary.map((v) => ({
      english: v.example || `This is a sentence containing ${v.word}.`,
      arabic: v.exampleArabic || `هذه جملة تحتوي على ${v.arabic}.`,
      targetWord: v.word,
      wordTranslation: v.arabic,
      pronunciation: v.pronunciation
    })).filter((s) => s.english.trim().length > 0);

    // Fallback if no vocabulary examples exist
    if (list.length === 0 && lesson.story?.sentences?.length > 0) {
      list = lesson.story.sentences.map((s) => ({
        english: s.english,
        arabic: s.arabic,
        targetWord: "",
        wordTranslation: "",
        pronunciation: ""
      }));
    }

    return list;
  }, [lesson]);

  // Practice progress states
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeStep, setActiveStep] = useState<'practice' | 'done'>('practice');
  const [speechState, setSpeechState] = useState<'idle' | 'tutor-speaking' | 'sentence-playing' | 'listening-user'>('idle');
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [isTranslationHidden, setIsTranslationHidden] = useState(true);
  const [convoSpeed, setConvoSpeed] = useState<number>(1.0);
  
  // Scoring/Statistics
  const [completedSentences, setCompletedSentences] = useState<number[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  // Helper to tokenize sentence for rendering with karaoke highlight
  const tokenizedPieces = React.useMemo(() => {
    const currentSentence = drillSentences[currentIndex];
    if (!currentSentence) return [];

    const pieces: RenderedPiece[] = [];
    const regex = /([a-zA-Z0-9']+)|([^a-zA-Z0-9'\s]+)|(\s+)/g;
    let match;
    let wordCounter = 0;
    
    while ((match = regex.exec(currentSentence.english)) !== null) {
      const raw = match[0];
      if (/[a-zA-Z0-9']/.test(raw)) {
        pieces.push({
          text: raw,
          isWord: true,
          wordIndex: wordCounter++
        });
      } else {
        pieces.push({
          text: raw,
          isWord: false
        });
      }
    }
    return pieces;
  }, [drillSentences, currentIndex]);

  // Main automated speech sequence trigger
  const triggerSpeechSequence = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    setActiveWordIndex(null);

    const currentSentence = drillSentences[currentIndex];
    if (!currentSentence) return;

    // Helper to play the English sentence itself
    const playSentenceContent = () => {
      setSpeechState('sentence-playing');
      const rate = convoSpeed; // Use selected conversation speed rate

      speakText(
        currentSentence.english,
        rate,
        (wordIdx) => {
          setActiveWordIndex(wordIdx);
        },
        () => {
          // Sentence ended, reset word highlights and change state to waiting for user repetition
          setActiveWordIndex(null);
          setSpeechState('listening-user');
          setHasPlayedOnce(true); // Flag that user has listened once

          // Only speak the tutor repeat prompt on the very first round (currentIndex === 0)
          if (currentIndex === 0) {
            const repeatPrompt = "Please repeat the sentence.";
            speakText(repeatPrompt, 1.0);
          }
        }
      );
    };

    // Only speak the tutor introductory instruction on the very first round (currentIndex === 0)
    if (currentIndex === 0) {
      setSpeechState('tutor-speaking');
      const instruction = "Please listen and repeat.";
      speakText(instruction, 1.0, undefined, () => {
        playSentenceContent();
      });
    } else {
      playSentenceContent();
    }
  }, [drillSentences, currentIndex, convoSpeed]);

  // Automatically start the practice cycle when a new sentence is loaded
  useEffect(() => {
    if (drillSentences.length > 0 && currentIndex < drillSentences.length) {
      setActiveStep('practice');
      setHasPlayedOnce(false); // Reset listen-once state for the new sentence
      setIsTranslationHidden(true); // Reset translation hidden to true for the new sentence (مخفية في الأصل)
      triggerSpeechSequence();
    }
  }, [currentIndex, drillSentences, triggerSpeechSequence]);

  // Clean up any ongoing speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleManualReplay = () => {
    if (activeStep === 'done') {
      // Play sentence normally
      speakText(drillSentences[currentIndex].english, convoSpeed, (idx) => setActiveWordIndex(idx), () => setActiveWordIndex(null));
    } else {
      triggerSpeechSequence();
    }
  };

  const handleStepComplete = () => {
    if (activeStep === 'practice') {
      // Completed practice, move to sentence success step
      setActiveStep('done');
      setSpeechState('idle');
      
      // Speak encouraging tutor word
      const praises = ["Excellent job!", "Perfect pronunciation!", "Superb repeating!", "Spot on!"];
      const randomPraise = praises[currentIndex % praises.length];
      speakText(randomPraise, 1.0);
      
      if (!completedSentences.includes(currentIndex)) {
        setCompletedSentences((prev) => [...prev, currentIndex]);
      }
    }
  };

  const handleNextSentence = () => {
    if (currentIndex < drillSentences.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsFinished(true);
    }
  };

  const handleRestartPractice = () => {
    setCurrentIndex(0);
    setActiveStep('practice');
    setCompletedSentences([]);
    setIsFinished(false);
  };

  const currentSentence = drillSentences[currentIndex];

  return (
    <div id="conversation-phase-container" className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      {/* Header Info */}
      <div className="bg-white border border-border-beige p-6 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-text-dark tracking-tight flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-brand-sage" />
            Oral Repetition Practice • تمرين التكرار اللفظي
          </h2>
          <p className="text-xs text-text-warm-gray mt-1 leading-normal font-semibold">
            Listen to each short sentence containing your target words and repeat it once.
          </p>
          <p className="text-xs text-brand-sage font-extrabold mt-1 dir-rtl text-left">
            استمع إلى الجمل القصيرة التي تحتوي على كلمات الدرس وكررها بصوتك مرة واحدة لتثبيت النطق والمفردات!
          </p>
        </div>

        {/* Global Progress Indicators */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-bg-cream text-text-charcoal px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border border-border-beige">
            Progress • التقدم: <span className="text-brand-sage-dark font-black">{completedSentences.length}</span> / {drillSentences.length}
          </div>
        </div>
      </div>

      {isFinished ? (
        /* VICTORY / END OF PRACTICE SCREEN */
        <div className="bg-gradient-to-b from-white to-brand-sage-light/10 border border-brand-sage/20 rounded-3xl p-8 shadow-sm text-center space-y-6 animate-scale-up">
          <div className="text-6xl animate-bounce">🏆</div>
          
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-text-dark tracking-tight leading-tight">
              Oral Repetition Completed!
            </h3>
            <h4 className="text-lg font-black text-brand-sage-dark dir-rtl">
              تم الانتهاء من تمرين التكرار الصوتي بنجاح! 🎉
            </h4>
            <p className="text-xs text-text-warm-gray font-semibold leading-relaxed max-w-md mx-auto">
              Outstanding work! You listened to and repeated all sentences with bilingual pronunciation and rhythm tracking. Your ear is tuned to natural English!
            </p>
            <p className="text-[11px] text-brand-sage-dark font-extrabold dir-rtl leading-relaxed max-w-md mx-auto">
              عمل استثنائي! لقد استمعت وكررت جميع الجمل باللفظ البطيء والطبيعي، مما يعزز مهارات الاستماع والمحادثة وقدرتك على استدعاء الكلمات وتوظيفها.
            </p>
          </div>

          <div className="bg-white border border-brand-sage/20 p-4 rounded-2xl inline-flex items-center gap-6 shadow-inner mx-auto">
            <div className="text-center">
              <span className="text-[9px] font-black text-text-warm-gray uppercase tracking-wider block">Sentences Spoken</span>
              <span className="text-lg font-black text-brand-sage-dark">{drillSentences.length} / {drillSentences.length}</span>
            </div>
            <div className="h-8 w-px bg-brand-sage/20" />
            <div className="text-center">
              <span className="text-[9px] font-black text-text-warm-gray uppercase tracking-wider block">Bonus XP</span>
              <span className="text-xs font-black text-brand-sage-dark bg-brand-sage-light border border-brand-sage/20 px-2.5 py-0.5 rounded-full mt-1 inline-block">+50 XP</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleRestartPractice}
              className="px-6 py-3.5 bg-white hover:bg-bg-natural border border-border-soft text-text-charcoal rounded-2xl text-xs font-black transition-all active:scale-95 flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              Practice Again • تكرار التمرين
            </button>
            <button
              id="proceed-to-writing-btn-final"
              onClick={onCompletePhase}
              className="px-8 py-3.5 bg-brand-sage hover:bg-brand-sage-dark text-white rounded-2xl text-xs font-black shadow-lg shadow-brand-sage-light/20 transition-all active:scale-95 flex items-center justify-center gap-2 animate-pulse"
            >
              <span>Proceed to Writing • الانتقال لتحدي الكتابة</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* ACTIVE PRACTICE LESSON DRILL */
        <div className="space-y-4">
          {/* Main Visual Arena Card */}
          <div className="bg-white border border-border-beige rounded-3xl p-5 md:p-6 shadow-sm space-y-6 relative overflow-hidden">
            {/* Motivational Banner / Pronunciation Lesson Intro */}
            <div className="bg-amber-50/70 border border-amber-200/60 rounded-2xl p-4 flex items-center gap-3 shadow-xs">
              <span className="text-2xl shrink-0 animate-bounce">🗣️</span>
              <div className="space-y-0.5 text-left">
                <p className="text-xs sm:text-sm font-black text-amber-950">
                  هذا درس نطق! لا تخجل وحاول نطق الجملة بصوت مسموع.
                </p>
                <p className="text-[10px] sm:text-xs text-amber-800/90 font-bold">
                  This is a pronunciation lesson! Don't be shy, try your best to speak the sentence aloud.
                </p>
              </div>
            </div>

            {/* Top Indicator */}
            <div className="flex items-center justify-between border-b border-border-soft pb-4">
              <span className="text-[10px] text-text-warm-gray font-black uppercase tracking-wider">
                Sentence {currentIndex + 1} of {drillSentences.length} • الجملة {currentIndex + 1} من {drillSentences.length}
              </span>

              {/* Status Badge & Hide Toggle */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 justify-end">
                <button
                  id="hide-translation-toggle"
                  onClick={() => setIsTranslationHidden(!isTranslationHidden)}
                  className="flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-black uppercase bg-bg-natural text-text-charcoal border border-border-soft hover:bg-bg-cream hover:border-brand-sage transition-all active:scale-95"
                  title={isTranslationHidden ? "Show Translation • إظهار الترجمة" : "Hide Translation • إخفاء الترجمة"}
                >
                  {isTranslationHidden ? (
                    <>
                      <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-brand-sage" />
                      <span>Trans • الترجمة</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-text-warm-gray" />
                      <span>Hide Trans • إخفاء الترجمة</span>
                    </>
                  )}
                </button>

                <span className={`text-[9px] sm:text-[10px] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full font-black uppercase ${
                  activeStep === 'practice'
                    ? 'bg-amber-50 text-amber-600 border border-amber-200'
                    : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                }`}>
                  {activeStep === 'practice' ? 'Repeat • كرر' : 'Done • تم'}
                </span>
              </div>
            </div>

            {/* Simulated WAVEFORM when Speaking */}
            {speechState !== 'idle' && speechState !== 'listening-user' && (
              <div className="absolute top-28 left-0 right-0 flex items-center justify-center gap-1 select-none pointer-events-none opacity-40">
                <span className="w-1 h-6 bg-brand-sage rounded animate-pulse delay-75"></span>
                <span className="w-1 h-10 bg-brand-sage rounded animate-pulse delay-150"></span>
                <span className="w-1 h-12 bg-brand-sage rounded animate-pulse delay-200"></span>
                <span className="w-1 h-8 bg-brand-sage rounded animate-pulse delay-100"></span>
                <span className="w-1 h-4 bg-brand-sage rounded animate-pulse delay-300"></span>
              </div>
            )}

            {/* Listen to Correct Pronunciation Button (Placed ABOVE the sentence text) */}
            <div className="flex flex-col items-center justify-center gap-2 pt-2">
              <button
                id="listen-correct-btn"
                onClick={handleManualReplay}
                className="w-full max-w-lg bg-brand-sage hover:bg-brand-sage-dark text-white py-3.5 px-5 rounded-2xl text-xs sm:text-sm font-black shadow-md shadow-brand-sage-light/20 transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <Volume2 className="w-5 h-5 text-white animate-pulse" />
                <span>Listen to Correct Pronunciation • استماع إلى النطق الصحيح</span>
              </button>

              <div className="flex items-center gap-2 text-[10px] font-bold text-text-warm-gray">
                <span>Speed • السرعة:</span>
                {[0.5, 0.8, 1.0].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => setConvoSpeed(spd)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      convoSpeed === spd
                        ? "bg-brand-sage text-white font-black shadow-2xs"
                        : "bg-bg-natural text-text-charcoal hover:bg-bg-cream border border-border-soft"
                    }`}
                  >
                    {spd === 0.5 ? "بطيء جداً (0.5x)" : spd === 0.8 ? "بطيء (0.8x)" : "عادي (1.0x)"}
                  </button>
                ))}
              </div>
            </div>

            {/* English Sentence Display with Real-Time Karaoke Highlight */}
            <div className="text-center space-y-4 py-2 relative">
              <div 
                id="sentence-text-container"
                className="text-2xl md:text-3xl font-extrabold text-text-dark tracking-tight leading-relaxed max-w-3xl mx-auto flex flex-wrap justify-center gap-1.5 md:gap-2"
              >
                {tokenizedPieces.map((piece, pIdx) => {
                  if (piece.isWord) {
                    const isHighlighted = activeWordIndex === piece.wordIndex;
                    const isTarget = currentSentence.targetWord && piece.text.toLowerCase().includes(currentSentence.targetWord.toLowerCase());
                    return (
                      <span
                        key={pIdx}
                        className={`transition-all duration-100 px-1 py-0.5 rounded ${
                          isHighlighted
                            ? "bg-brand-sage text-white scale-110 shadow-sm ring-4 ring-brand-sage-light"
                            : isTarget
                            ? "text-brand-brown underline decoration-wavy decoration-amber-400 font-black"
                            : "text-text-charcoal"
                        }`}
                      >
                        {piece.text}
                      </span>
                    );
                  } else {
                    return (
                      <span key={pIdx} className="text-text-warm-gray font-normal">
                        {piece.text}
                      </span>
                    );
                  }
                })}
              </div>

              {/* Phonetic Pronunciation Guide */}
              <div className="space-y-1">
                <p className="text-xs font-bold text-brand-sage-dark bg-brand-sage-light/40 border border-brand-sage/10 px-3 py-1.5 rounded-full inline-block">
                   نطق الجملة بالعربية: {getSentenceArabicPronunciation(currentSentence.english)}
                </p>
                {currentSentence.targetWord && (
                  <p className="text-[10px] font-bold text-text-warm-gray">
                    Focus Word: <span className="text-brand-brown font-black">{currentSentence.targetWord}</span> ({currentSentence.wordTranslation})
                  </p>
                )}
              </div>
            </div>

            {/* Bilingual Translation Banner */}
            <div 
              id="translation-container"
              onClick={() => isTranslationHidden && setIsTranslationHidden(false)}
              className={`bg-bg-cream border border-border-beige rounded-2xl p-4 md:p-5 text-center relative overflow-hidden transition-all duration-300 ${
                isTranslationHidden ? "cursor-pointer hover:bg-bg-natural" : ""
              }`}
            >
              <span className="absolute top-1 right-2 text-[8px] font-bold text-text-warm-gray uppercase tracking-wider select-none">
                Arabic Translation • الترجمة العربية
              </span>
              <p className={`text-base font-bold text-brand-brown leading-relaxed dir-rtl pt-1 transition-all duration-300 ${
                isTranslationHidden ? "filter blur-lg select-none opacity-10" : ""
              }`}>
                {currentSentence.arabic}
              </p>

              {isTranslationHidden && (
                <div 
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsTranslationHidden(false);
                  }}
                  className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer select-none bg-white/5 backdrop-blur-xs rounded-2xl"
                >
                  <span className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-black shadow-md flex items-center gap-1.5 transition-all active:scale-95">
                    <Eye className="w-4 h-4 animate-bounce" />
                    Reveal Translation • إظهار الترجمة
                  </span>
                </div>
              )}
            </div>

            {/* COMPACT MAIN ACTION PANEL */}
            <div className="py-2 border-t border-border-soft border-dashed">
              {activeStep === 'practice' && (
                <div className="space-y-3 w-full max-w-lg mx-auto animate-fade-in">
                  <button
                    onClick={handleStepComplete}
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white py-4 rounded-2xl text-sm font-black shadow-md shadow-amber-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <span>I Repeated It • لقد كررتها</span>
                    <Check className="w-4 h-4" />
                  </button>
                  <p className="text-[11px] text-text-warm-gray font-bold text-center">
                    📢 Listen to the sentence above, repeat it aloud, and tap completion! • استمع للفظ الجملة أعلاه، كررها بصوتك، ثم اضغط الإتمام!
                  </p>
                </div>
              )}

              {activeStep === 'done' && (
                <div className="space-y-3 w-full max-w-lg mx-auto animate-fade-in">
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-2xl text-xs font-black leading-relaxed flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    <div className="text-left">
                      <p>Awesome Recitation Complete! (+10 XP)</p>
                      <p className="text-[10px] font-bold text-emerald-700/80">لقد انتهيت من تكرار الجملة بامتياز!</p>
                    </div>
                  </div>
                  
                  {/* Play audio again even on completion */}
                  <button
                    id="listen-correct-btn-done"
                    onClick={handleManualReplay}
                    className="w-full bg-white hover:bg-bg-natural border border-border-soft text-text-charcoal py-3 px-4 rounded-2xl text-xs font-extrabold transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Volume2 className="w-4 h-4 text-brand-sage" />
                    <span>Listen Again • إعادة الاستماع للنطق الصحيح</span>
                  </button>

                  <button
                    onClick={handleNextSentence}
                    className="w-full bg-brand-sage hover:bg-brand-sage-dark text-white py-4 rounded-2xl text-sm font-black shadow-md shadow-brand-sage-light/20 transition-all active:scale-95 flex items-center justify-center gap-2 animate-pulse"
                  >
                    <span>
                      {currentIndex < drillSentences.length - 1 ? "Next Sentence • الجملة التالية" : "Complete Oral Practice • إنهاء التدريب الصوتي"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Layout Split: Tutor Layla & Audio Helpers */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border-soft items-center">
              {/* Left Column: Teacher Layla Avatar & Guidance */}
              <div className="md:col-span-2 flex items-start gap-4 bg-bg-cream/40 border border-border-beige/50 p-3.5 rounded-2xl">
                <div className="w-10 h-10 bg-brand-sage-light text-brand-sage rounded-full flex items-center justify-center shrink-0 border border-brand-sage/20 relative shadow-sm">
                  <Smile className="w-5 h-5 text-brand-sage" />
                  <span className="absolute -bottom-1 -right-1 text-xs">👩‍🏫</span>
                </div>
                
                <div className="space-y-1 text-left">
                  <h4 className="text-xs font-black text-text-dark">Tutor Layla • المعلمة ليلى</h4>
                  <p className="text-[11px] font-semibold text-text-charcoal leading-relaxed">
                    {speechState === 'tutor-speaking' && "I am explaining the task... Listen carefully."}
                    {speechState === 'sentence-playing' && "Speaking the sentence..."}
                    {speechState === 'listening-user' && "Now it's your turn! Read and repeat the sentence aloud."}
                    {speechState === 'idle' && activeStep === 'done' && "Perfect repetition! Ready to advance to the next sentence."}
                    {speechState === 'idle' && activeStep !== 'done' && "Click the button to listen and begin the drill."}
                  </p>
                  <p className="text-[10px] text-brand-sage font-bold dir-rtl text-right">
                    {speechState === 'tutor-speaking' && "أنا أشرح لك التدريب الآن... استمع بتركيز."}
                    {speechState === 'sentence-playing' && "أنطق الجملة الآن للتكرار..."}
                    {speechState === 'listening-user' && "حان دورك الآن! اقرأ الجملة وكررها بصوتك المسموع."}
                    {speechState === 'idle' && activeStep === 'done' && "تكرار ممتاز ونطق رائع! مستعد للانتقال للجملة التالية."}
                    {speechState === 'idle' && activeStep !== 'done' && "اضغط على زر الاستماع للبدء."}
                  </p>
                </div>
              </div>

              {/* Right Column: Audio Helpers */}
              <div className="flex flex-col gap-2 min-w-[170px]">
                {/* Speed Toggle */}
                <div className="flex items-center justify-between bg-bg-cream/80 border border-border-beige rounded-xl p-1 text-[11px] font-bold">
                  <span className="text-[10px] text-text-warm-gray px-1.5 font-black uppercase">Speed:</span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => setConvoSpeed(1.0)}
                      className={`px-2 py-1 rounded-lg font-black transition-all ${
                        convoSpeed === 1.0
                          ? "bg-brand-sage text-white shadow-xs"
                          : "text-text-warm-gray hover:text-text-dark"
                      }`}
                    >
                      1.0x
                    </button>
                    <button
                      type="button"
                      onClick={() => setConvoSpeed(0.5)}
                      className={`px-2.5 py-1 rounded-lg font-black transition-all flex items-center gap-0.5 ${
                        convoSpeed === 0.5
                          ? "bg-amber-500 text-white shadow-xs"
                          : "text-text-warm-gray hover:text-text-dark"
                      }`}
                    >
                      0.5x 🐢
                    </button>
                  </div>
                </div>

                <button
                  id="replay-btn"
                  onClick={handleManualReplay}
                  className="w-full flex items-center justify-center gap-2 bg-white hover:bg-bg-natural border border-border-soft hover:border-brand-sage text-text-charcoal hover:text-text-dark py-2.5 rounded-xl text-xs font-extrabold shadow-sm transition-all active:scale-95"
                  title="Replay Audio • إعادة الاستماع"
                >
                  <Volume2 className="w-3.5 h-3.5 text-brand-sage" />
                  Replay Audio • إعادة الاستماع
                </button>
                
                <button
                  id="pronounce-word-btn"
                  onClick={() => {
                    speakText(currentSentence.targetWord, convoSpeed);
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-brand-sage-light hover:bg-brand-sage/20 text-brand-sage-dark border border-brand-sage/10 py-2.5 rounded-xl text-xs font-extrabold shadow-sm transition-all active:scale-95"
                  title="Pronounce Word • نطق الكلمة"
                >
                  🗣️ Pronounce Word • نطق الكلمة
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
