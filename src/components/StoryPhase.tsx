/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { StoryData, VocabularyItem } from "../types";
import { speakText, speakWord, preloadAudioTexts } from "../utils/speech";
import { getArabicPronunciation, getSentenceArabicPronunciation } from "../utils/pronunciationAr";
import { Volume2, Play, Pause, Square, Shuffle, LayoutGrid, CheckCircle2, ArrowRight, BookOpen, AlertCircle } from "lucide-react";

interface StoryPhaseProps {
  story: StoryData;
  vocabulary: VocabularyItem[];
  onCompletePhase: () => void;
}

interface StoryToken {
  text: string;
  isWord: boolean;
  wordIndex?: number;
}

export default function StoryPhase({ story, vocabulary = [], onCompletePhase }: StoryPhaseProps) {
  const [activeTab, setActiveTab] = useState<"tracker" | "bilingual">("bilingual");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(0.8);
  const [sentenceSpeed, setSentenceSpeed] = useState<number>(0.8);
  const [currentWordIndex, setCurrentWordIndex] = useState<number | null>(null);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number | null>(null);
  const [activeSentenceWordIndex, setActiveSentenceWordIndex] = useState<number | null>(null);
  const [selectedWord, setSelectedWord] = useState<{ en: string; ar: string; pronunciation?: string } | null>(null);
  
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  
  // Timer fallback refs to ensure highlight tracking works even if browser SpeechSynthesis boundaries are blocked or laggy
  const fallbackTimerRef = useRef<any>(null);
  const hasReceivedBoundaryRef = useRef<boolean>(false);

  // Synchronous initial parsing of story tokens
  const parseStoryTokens = (text: string): StoryToken[] => {
    const tokens: StoryToken[] = [];
    const regex = /([a-zA-Z0-9']+)|([^a-zA-Z0-9'\s]+)|(\s+)/g;
    let match;
    let wordCounter = 0;
    
    while ((match = regex.exec(text)) !== null) {
      if (match[1]) {
        tokens.push({ text: match[1], isWord: true, wordIndex: wordCounter++ });
      } else {
        tokens.push({ text: match[0], isWord: false });
      }
    }
    return tokens;
  };

  const [storyTokens, setStoryTokens] = useState<StoryToken[]>(() => parseStoryTokens(story?.text || ""));

  // Sync story tokens when story.text changes
  useEffect(() => {
    setStoryTokens(parseStoryTokens(story?.text || ""));
  }, [story?.text]);

  // Preload audio for zero latency in StoryPhase
  useEffect(() => {
    if (story?.sentences && story.sentences.length > 0) {
      const texts = story.sentences.map(s => s.english).filter(Boolean);
      preloadAudioTexts(texts);
    }
    if (vocabulary && vocabulary.length > 0) {
      const vocabTexts = vocabulary.map(v => v.word).filter(Boolean);
      preloadAudioTexts(vocabTexts);
    }
  }, [story, vocabulary]);

  // Resolve Arabic word translation, phonetic pronunciation, and meanings instantly
  const getWordTranslationAndPronunciation = (wordText: string) => {
    const cleanWord = wordText.toLowerCase().replace(/[^a-z0-9']/g, "");
    
    // 1. Check vocabulary list
    const vocabMatch = (vocabulary || []).find(v => v.word.toLowerCase() === cleanWord);
    if (vocabMatch) {
      return {
        en: wordText,
        ar: vocabMatch.arabic,
        pronunciation: vocabMatch.pronunciation || "",
        arPronunciation: getArabicPronunciation(vocabMatch.word, vocabMatch.pronunciation)
      };
    }

    // 2. Search sentence word-maps
    for (const sentence of (story?.sentences || [])) {
      const match = (sentence?.words || []).find(w => w.en.toLowerCase() === cleanWord);
      if (match) {
        return {
          en: wordText,
          ar: match.ar,
          pronunciation: "",
          arPronunciation: getArabicPronunciation(match.en)
        };
      }
    }

    return {
      en: wordText,
      ar: "كلمة عامة",
      pronunciation: "",
      arPronunciation: getArabicPronunciation(cleanWord)
    };
  };

  // Hybrid Timing Engine refs
  const animationFrameRef = useRef<number | null>(null);
  const wordOffsetsRef = useRef<number[]>([]);
  const wordDurationsRef = useRef<number[]>([]);
  const speechStartTimeRef = useRef<number>(0);
  const speechPauseTimeRef = useRef<number>(0);
  const backupStartTimeoutRef = useRef<any>(null);

  // Clean up speech synthesis, timers, and animation frames when component unmounts
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
      }
      if (backupStartTimeoutRef.current) {
        clearTimeout(backupStartTimeoutRef.current);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Calibrate and estimate duration of each word based on phonetic length
  const estimateWordDurations = (words: string[], rate: number) => {
    return words.map(word => {
      const cleanText = word.toLowerCase().replace(/[^a-z0-9']/g, "");
      const vowels = (cleanText.match(/[aeiouy]/g) || []).length;
      const consonants = Math.max(0, cleanText.length - vowels);
      
      // Standardize duration calculations for A1 level speed
      let duration = 100 + (vowels * 80) + (consonants * 35);
      
      // Look for punctuation pause factor
      if (/[.?!]/.test(word)) {
        duration += 350; // Standard pause between sentences
      } else if (/,/.test(word)) {
        duration += 180; // Standard pause for comma
      } else if (/[:;]/.test(word)) {
        duration += 140;
      }
      return duration / rate;
    });
  };

  const startHybridTimerLoop = (isStory: boolean) => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    const tick = () => {
      if (speechStartTimeRef.current === 0) {
        animationFrameRef.current = requestAnimationFrame(tick);
        return;
      }

      const elapsed = performance.now() - speechStartTimeRef.current;
      const offsets = wordOffsetsRef.current;

      let activeIdx = 0;
      for (let i = 0; i < offsets.length; i++) {
        if (elapsed >= offsets[i]) {
          activeIdx = i;
        } else {
          break;
        }
      }

      if (isStory) {
        setCurrentWordIndex(activeIdx);
      } else {
        setActiveSentenceWordIndex(activeIdx);
      }

      animationFrameRef.current = requestAnimationFrame(tick);
    };

    animationFrameRef.current = requestAnimationFrame(tick);
  };

  const stopHybridTimerLoop = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (backupStartTimeoutRef.current) {
      clearTimeout(backupStartTimeoutRef.current);
      backupStartTimeoutRef.current = null;
    }
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    speechStartTimeRef.current = 0;
  };

  const handlePlayStory = () => {
    setActiveSentenceIndex(null);
    setActiveSentenceWordIndex(null);
    stopHybridTimerLoop();
    
    // Reset fallback tracking variables
    hasReceivedBoundaryRef.current = false;
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      setIsPaused(false);
      
      // Resume the hybrid timer loop with correct pause duration compensation
      if (speechStartTimeRef.current !== 0 && speechPauseTimeRef.current !== 0) {
        const pauseDuration = performance.now() - speechPauseTimeRef.current;
        speechStartTimeRef.current += pauseDuration;
      } else {
        speechStartTimeRef.current = performance.now();
      }
      startHybridTimerLoop(true);
      return;
    }

    setIsPlaying(true);
    setIsPaused(false);
    setCurrentWordIndex(0);

    // Calculate timings for all story words
    const words = storyTokens.filter(t => t.isWord).map(t => t.text);
    const durations = estimateWordDurations(words, speed);
    const offsets: number[] = [];
    let currentOffset = 0;
    for (let i = 0; i < words.length; i++) {
      offsets.push(currentOffset);
      currentOffset += durations[i];
    }
    wordDurationsRef.current = durations;
    wordOffsetsRef.current = offsets;

    const utterance = speakText(
      story.text,
      speed,
      (wordIdx) => {
        hasReceivedBoundaryRef.current = true;
        // Fine-tune and synchronize the timeline with exact hardware boundary
        const targetOffset = wordOffsetsRef.current[wordIdx];
        if (targetOffset !== undefined) {
          speechStartTimeRef.current = performance.now() - targetOffset;
        }
        setCurrentWordIndex(wordIdx);
      },
      () => {
        stopHybridTimerLoop();
        setIsPlaying(false);
        setIsPaused(false);
        setCurrentWordIndex(null);
      },
      () => {
        stopHybridTimerLoop();
        setIsPlaying(false);
        setIsPaused(false);
        setCurrentWordIndex(null);
      }
    );

    utteranceRef.current = utterance;

    if (utterance) {
      utterance.onstart = () => {
        if (speechStartTimeRef.current === 0) {
          speechStartTimeRef.current = performance.now();
          startHybridTimerLoop(true);
        }
      };
    }

    // Safety watchdog: if onstart fails to fire within 450ms due to browser/iframe rules,
    // start the high-precision virtual timing loop immediately to prevent lagging.
    fallbackTimerRef.current = setTimeout(() => {
      if (speechStartTimeRef.current === 0) {
        speechStartTimeRef.current = performance.now();
        startHybridTimerLoop(true);
      }
    }, 450);
  };

  const handlePauseStory = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.pause();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      speechPauseTimeRef.current = performance.now();
      setIsPlaying(false);
      setIsPaused(true);
    }
  };

  const handleStopStory = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    stopHybridTimerLoop();
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    hasReceivedBoundaryRef.current = false;
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentWordIndex(null);
    setActiveSentenceIndex(null);
    setActiveSentenceWordIndex(null);
  };

  const handlePlaySentence = (sentenceText: string, sentenceIdx: number, customSpeed?: number) => {
    handleStopStory(); // Cancel any existing speech/timers

    const chosenSpeed = customSpeed ?? sentenceSpeed;

    setActiveSentenceIndex(sentenceIdx);
    setActiveSentenceWordIndex(0);
    hasReceivedBoundaryRef.current = false;

    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }

    // Split sentence words and calculate phonetic timings based on selected speed
    const words = sentenceText.split(/\s+/);
    const durations = estimateWordDurations(words, chosenSpeed);
    const offsets: number[] = [];
    let currentOffset = 0;
    for (let i = 0; i < words.length; i++) {
      offsets.push(currentOffset);
      currentOffset += durations[i];
    }
    wordDurationsRef.current = durations;
    wordOffsetsRef.current = offsets;

    const utterance = speakText(
      sentenceText,
      chosenSpeed,
      (wordIdx) => {
        hasReceivedBoundaryRef.current = true;
        // Fine-tune and synchronize the timeline with exact hardware boundary
        const targetOffset = wordOffsetsRef.current[wordIdx];
        if (targetOffset !== undefined) {
          speechStartTimeRef.current = performance.now() - targetOffset;
        }
        setActiveSentenceWordIndex(wordIdx);
      },
      () => {
        stopHybridTimerLoop();
        setActiveSentenceIndex(null);
        setActiveSentenceWordIndex(null);
      },
      () => {
        stopHybridTimerLoop();
        setActiveSentenceIndex(null);
        setActiveSentenceWordIndex(null);
      }
    );

    utteranceRef.current = utterance;

    if (utterance) {
      utterance.onstart = () => {
        if (speechStartTimeRef.current === 0) {
          speechStartTimeRef.current = performance.now();
          startHybridTimerLoop(false); // isStory = false
        }
      };
    }

    // Safety watchdog for single sentence reading
    fallbackTimerRef.current = setTimeout(() => {
      if (speechStartTimeRef.current === 0 && activeSentenceIndex === sentenceIdx) {
        speechStartTimeRef.current = performance.now();
        startHybridTimerLoop(false);
      }
    }, 450);
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    if (isPlaying) {
      // Re-trigger with new speed
      handleStopStory();
      setTimeout(() => {
        setIsPlaying(true);
        setCurrentWordIndex(0);
        handlePlayStory();
      }, 100);
    }
  };

  const handleWordClick = (wordText: string) => {
    // Speak word individually
    speakWord(wordText);
    
    // Attempt to look up translation in vocabulary or sentences list
    const cleanWord = wordText.toLowerCase().replace(/[^a-z0-9']/g, "");
    
    // First check vocabulary items
    const vocabMatch = vocabulary.find(v => v.word.toLowerCase() === cleanWord);
    if (vocabMatch) {
      setSelectedWord({
        en: wordText,
        ar: vocabMatch.arabic,
        pronunciation: vocabMatch.pronunciation
      });
      return;
    }

    // Next search word token maps inside sentences
    for (const sentence of (story?.sentences || [])) {
      const match = sentence.words.find(w => w.en.toLowerCase() === cleanWord);
      if (match) {
        setSelectedWord({
          en: wordText,
          ar: match.ar,
        });
        return;
      }
    }

    // Default fallback if not found
    setSelectedWord({
      en: wordText,
      ar: "اضغط للترجمة",
    });
  };

  return (
    <div id="story-phase-container" className="space-y-8 animate-fade-in">
      {/* Phase Intro Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-soft pb-6">
        <div>
          <h2 className="text-2xl font-bold text-text-dark flex items-center gap-2">
            <span>Phase 2: Integrated Reading & Listening</span>
            <span className="text-xs bg-bg-cream border border-border-beige text-brand-brown px-2.5 py-1 rounded-full font-extrabold">35 Minutes</span>
          </h2>
          <p className="text-sm text-text-warm-gray mt-1 font-semibold">
            Listen to the story at your preferred speed and follow along as the words light up. Click any word to hear it pronounced.
          </p>
          <p className="text-xs text-brand-sage font-bold mt-1 dir-rtl">
            استمع إلى القصة بالسرعة المفضلة لديك وتتبع الكلمات المضاءة تلقائياً. اضغط على أي كلمة للاستماع لنطقها الفردي ومعرفة ترجمتها الفورية.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex bg-bg-cream p-1 rounded-2xl shrink-0 self-start md:self-center border border-border-beige">
          <button
            id="tab-tracker"
            onClick={() => setActiveTab("tracker")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "tracker"
                ? "bg-white text-text-dark border border-border-soft shadow-sm"
                : "text-text-warm-gray hover:text-text-dark"
            }`}
          >
            <Shuffle className="w-4 h-4 text-brand-sage" />
            Word Tracker • تتبع الكلمات
          </button>
          <button
            id="tab-bilingual"
            onClick={() => {
              handleStopStory();
              setActiveTab("bilingual");
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "bilingual"
                ? "bg-white text-text-dark border border-border-soft shadow-sm"
                : "text-text-warm-gray hover:text-text-dark"
            }`}
          >
            <LayoutGrid className="w-4 h-4 text-brand-sage" />
            Bilingual Mode • ثنائي اللغة
          </button>
        </div>
      </div>

      {activeTab === "tracker" ? (
        /* ================= TRACKER TAB ================= */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Story Panel */}
          <div className="lg:col-span-2 bg-bg-cream rounded-3xl border border-border-beige shadow-sm p-6 md:p-8 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-border-soft pb-4">
                <span className="text-xs text-brand-sage font-bold tracking-wider uppercase">
                  ACTIVE STORY READER
                </span>
                <span className="text-xs font-mono text-text-warm-gray bg-white border border-border-soft px-2 py-1 rounded-lg">
                  Level: A1 Beginner
                </span>
              </div>

              {/* Title Block */}
              <div>
                <h3 className="text-2xl font-extrabold text-text-dark leading-snug">
                  {story.title}
                </h3>
                <p className="text-sm font-bold text-brand-brown mt-0.5">
                  {story.arabicTitle}
                </p>
              </div>

              {/* Interactive Story Block */}
              <div id="story-tokens-wrapper" className="bg-white border border-border-soft rounded-2xl p-6 md:p-8 min-h-[160px] flex items-center justify-center">
                <div className="text-lg md:text-xl font-medium text-text-charcoal leading-relaxed md:leading-loose text-left select-text">
                  {storyTokens.map((token, idx) => {
                    if (!token.isWord) {
                      return <span key={idx}>{token.text}</span>;
                    }

                    const isActive = currentWordIndex === token.wordIndex;
                    const info = getWordTranslationAndPronunciation(token.text);
                    return (
                      <span key={idx} className="relative inline-block group">
                        <button
                          id={`story-token-${token.wordIndex}`}
                          onClick={() => handleWordClick(token.text)}
                          className={`transition-colors duration-100 inline-block px-1.5 py-0.5 mx-0.5 rounded-md cursor-pointer font-medium ${
                            isActive
                              ? "bg-emerald-500 text-white"
                              : "hover:bg-brand-sage-light hover:text-text-dark"
                          }`}
                        >
                          {token.text}
                        </button>
                        
                        {/* Hover Tooltip Translation / الترجمة عند تمرير مؤشر الماوس */}
                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[180px] bg-text-dark text-white text-xs rounded-xl py-2 px-3 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-30 text-center space-y-1 scale-95 group-hover:scale-100 block">
                          <span className="font-extrabold text-white text-[13px] block">{info.ar}</span>
                          {info.arPronunciation && (
                            <span className="text-[10px] text-amber-200 font-bold dir-rtl block">🗣️ {info.arPronunciation}</span>
                          )}
                          <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-text-dark block"></span>
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Real-time Word Translation & Pronunciation Tracker Subtitles */}
              {(isPlaying || currentWordIndex !== null) && (() => {
                const activeToken = storyTokens.find(t => t.isWord && t.wordIndex === currentWordIndex);
                if (!activeToken) return null;
                const info = getWordTranslationAndPronunciation(activeToken.text);
                return (
                  <div className="bg-brand-sage-light/60 border border-brand-sage/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
                    <div className="flex items-center gap-3">
                      <div className="bg-brand-sage text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs animate-pulse">
                        🗣️
                      </div>
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-black text-text-dark">{info.en}</span>
                          {info.pronunciation && (
                            <span className="text-xs font-mono text-text-warm-gray">{info.pronunciation}</span>
                          )}
                        </div>
                        <p className="text-[10px] text-text-warm-gray font-bold uppercase tracking-wider">
                          Currently Spoken • الكلمة المنطوقة الآن
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-2.5 sm:text-right sm:justify-end">
                      <div className="bg-white border border-brand-sage/10 px-3 py-1.5 rounded-xl shadow-sm">
                        <span className="text-xs text-text-warm-gray font-bold block leading-none mb-1">المعنى بالعربية</span>
                        <span className="text-sm font-black text-brand-brown">{info.ar}</span>
                      </div>
                      <div className="bg-white border border-brand-sage/10 px-3 py-1.5 rounded-xl shadow-sm">
                        <span className="text-xs text-text-warm-gray font-bold block leading-none mb-1">طريقة النطق بالعربي</span>
                        <span className="text-sm font-black text-brand-sage-dark">{info.arPronunciation}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Audio Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-soft pt-6 mt-6">
              {/* Play buttons */}
              <div className="flex items-center gap-2">
                {!isPlaying ? (
                  <button
                    id="audio-play-btn"
                    onClick={handlePlayStory}
                    className="flex items-center gap-2 bg-brand-sage hover:bg-brand-sage-dark text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-sm transition-all active:scale-95"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    Read Aloud • استمع للقصة
                  </button>
                ) : (
                  <button
                    id="audio-pause-btn"
                    onClick={handlePauseStory}
                    className="flex items-center gap-2 bg-brand-brown hover:bg-brand-brown/90 text-white px-5 py-3 rounded-2xl text-xs font-bold shadow-sm transition-all active:scale-95"
                  >
                    <Pause className="w-4 h-4 fill-white" />
                    Pause • مؤقت
                  </button>
                )}

                <button
                  id="audio-stop-btn"
                  onClick={handleStopStory}
                  disabled={!isPlaying && !isPaused}
                  className="p-3 bg-white hover:bg-bg-natural border border-border-soft text-text-warm-gray hover:text-text-charcoal disabled:opacity-40 rounded-2xl transition-colors"
                  title="Stop"
                >
                  <Square className="w-4 h-4 fill-current" />
                </button>
              </div>

              {/* Speed Buttons */}
              <div className="flex items-center gap-1.5 bg-bg-cream p-1.5 rounded-2xl border border-border-beige">
                <span className="text-[10px] font-bold text-text-warm-gray uppercase px-2">
                  SPEED
                </span>
                {[0.5, 0.8, 1.0, 1.2].map((s) => (
                  <button
                    id={`speed-btn-${s}`}
                    key={s}
                    onClick={() => handleSpeedChange(s)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all flex items-center gap-0.5 ${
                      speed === s
                        ? "bg-white text-text-dark border border-border-soft shadow-sm"
                        : "text-text-warm-gray hover:text-text-dark"
                    }`}
                  >
                    {s}x {s === 0.5 && "🐢"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dictionary / Info Sidebar */}
          <div className="space-y-6">
            {/* Word popover card */}
            {selectedWord ? (
              <div id="word-dictionary-panel" className="bg-bg-cream border border-border-beige rounded-3xl p-6 space-y-4 animate-scale-up">
                <div className="flex justify-between items-start border-b border-border-soft pb-3">
                  <span className="text-[10px] text-brand-sage font-bold tracking-wider uppercase">
                    IMMERSION TRANSLATOR
                  </span>
                  <button
                    id="speak-selected-word-btn"
                    onClick={() => speakWord(selectedWord.en)}
                    className="p-1.5 bg-brand-sage hover:bg-brand-sage-dark text-white rounded-lg transition-colors shadow-sm"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-3 text-center py-2">
                  <h4 className="text-3xl font-extrabold text-text-dark tracking-tight">
                    {selectedWord.en}
                  </h4>
                  {selectedWord.pronunciation && (
                    <p className="text-sm font-mono text-text-warm-gray font-bold">
                      {selectedWord.pronunciation}
                    </p>
                  )}
                  
                  <div className="text-xs font-bold text-brand-sage-dark bg-brand-sage-light/40 px-2.5 py-1 rounded-full inline-block">
                    🗣️ نطق: {getArabicPronunciation(selectedWord.en, selectedWord.pronunciation)}
                  </div>

                  <div className="inline-block px-4 py-2 bg-white border border-border-soft rounded-2xl shadow-sm">
                    <p className="text-lg font-bold text-brand-brown leading-none">
                      {selectedWord.ar}
                    </p>
                  </div>
                </div>

                <p className="text-[10px] text-brand-sage text-center leading-normal mt-2 italic font-bold uppercase">
                  Click any other word in the story to translate instantly
                </p>
              </div>
            ) : (
              <div className="bg-bg-cream border border-border-beige rounded-3xl p-6 text-center py-10 space-y-3">
                <BookOpen className="w-10 h-10 text-brand-sage/40 mx-auto" />
                <h4 className="font-bold text-text-dark text-sm">
                  Interactive Dictionary
                </h4>
                <p className="text-xs text-text-warm-gray leading-relaxed max-w-[200px] mx-auto font-semibold">
                  Click on any word inside the story block to view its translation and pronunciation!
                </p>
              </div>
            )}

            {/* Target Words Highlight Panel */}
            <div className="bg-bg-cream rounded-3xl border border-border-beige p-6 space-y-4 shadow-sm">
              <h4 className="text-xs font-extrabold text-text-warm-gray uppercase tracking-wider">
                Words In This Story
              </h4>
              <div className="space-y-2.5">
                {vocabulary.map((item, index) => (
                  <button
                    id={`vocab-shortcut-${index}`}
                    key={index}
                    onClick={() => handleWordClick(item.word)}
                    className="w-full flex items-center justify-between p-3 rounded-2xl border border-border-soft hover:border-brand-sage bg-white hover:bg-brand-sage-light text-left transition-all"
                  >
                    <span className="font-bold text-text-charcoal text-sm">{item.word}</span>
                    <span className="text-xs text-text-warm-gray font-bold">{item.arabic}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ================= BILINGUAL TAB ================= */
        <div className="bg-bg-cream rounded-3xl border border-border-beige p-6 md:p-8 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-border-soft pb-4 gap-3">
            <div>
              <span className="text-xs text-brand-sage font-bold tracking-wider uppercase block">
                LINE-BY-LINE SYNCHRONIZED BREAKDOWN
              </span>
              <p className="text-[11px] text-text-warm-gray font-semibold mt-0.5 dir-rtl">
                استمع للجمل بسرعات مختلفة مع تتبع الكلمات أثناء النطق
              </p>
            </div>

            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-2xl border border-border-soft shadow-2xs">
              <span className="text-[10px] font-bold text-text-warm-gray dir-rtl">سرعة النطق للجمل:</span>
              {[0.5, 0.8, 1.0].map((s) => (
                <button
                  key={s}
                  onClick={() => setSentenceSpeed(s)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-black transition-all ${
                    sentenceSpeed === s
                      ? "bg-brand-sage text-white shadow-2xs"
                      : "bg-bg-cream text-text-charcoal hover:bg-bg-natural border border-border-soft"
                  }`}
                >
                  {s === 0.5 ? "بطيء جداً (0.5x)" : s === 0.8 ? "بطيء (0.8x)" : "عادي (1.0x)"}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-border-soft space-y-8">
            {(story?.sentences || []).map((sentence, idx) => {
              const isSentenceActive = activeSentenceIndex === idx;
              return (
                <div id={`sentence-breakdown-${idx}`} key={idx} className={`pt-6 first:pt-0 space-y-4 rounded-2xl transition-all duration-300 ${isSentenceActive ? "bg-amber-50/40 -mx-4 px-4 py-4 border border-amber-100 shadow-sm" : ""}`}>
                  {/* Sentence main rows */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                    <div className="space-y-3">
                      <div className="flex flex-col gap-2">
                        {/* Play & Speed Bar for Sentence */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            id={`sentence-play-btn-${idx}`}
                            onClick={() => handlePlaySentence(sentence.english, idx, sentenceSpeed)}
                            className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 border shrink-0 ${
                              isSentenceActive 
                                ? "bg-amber-400 text-white border-amber-500 scale-105 shadow-md animate-pulse" 
                                : "bg-white text-brand-sage hover:bg-brand-sage-light border-border-soft"
                            }`}
                            title="Speak Sentence"
                          >
                            <Volume2 className="w-4 h-4" />
                            <span className="text-xs font-black">تشغيل الجملة</span>
                          </button>

                          {/* Sentence Speed Buttons */}
                          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-border-soft text-[10px]">
                            <span className="text-[9px] text-text-warm-gray font-bold px-1 dir-rtl">السرعة:</span>
                            {[0.5, 0.8, 1.0].map((s) => (
                              <button
                                key={s}
                                onClick={() => {
                                  setSentenceSpeed(s);
                                  handlePlaySentence(sentence.english, idx, s);
                                }}
                                className={`px-2 py-0.5 rounded-lg font-extrabold transition-all ${
                                  sentenceSpeed === s && isSentenceActive
                                    ? "bg-amber-500 text-white shadow-2xs"
                                    : sentenceSpeed === s
                                    ? "bg-brand-sage text-white"
                                    : "text-text-warm-gray hover:bg-bg-cream"
                                }`}
                                title={`استمع بسرعة ${s}x`}
                              >
                                {s === 0.5 ? "0.5x" : s === 0.8 ? "0.8x" : "1.0x"}
                              </button>
                            ))}
                          </div>
                        </div>

                        <p className="text-lg font-bold text-text-charcoal leading-relaxed text-left flex flex-wrap gap-x-1 gap-y-1 pt-1">
                          {sentence.english.split(/\s+/).map((word, wIdx) => {
                            const isActiveWord = isSentenceActive && activeSentenceWordIndex === wIdx;
                            return (
                              <span
                                key={wIdx}
                                className={`transition-colors duration-100 rounded px-1.5 py-0.5 font-bold ${
                                  isActiveWord 
                                    ? "bg-amber-300 text-black shadow-2xs" 
                                    : ""
                                }`}
                              >
                                {word}
                              </span>
                            );
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="md:border-l md:border-border-soft md:pl-6 space-y-2">
                      <p className={`text-base font-extrabold text-right leading-relaxed dir-rtl transition-all ${isSentenceActive ? "text-amber-900" : "text-brand-brown"}`}>
                        {sentence.arabic}
                      </p>
                    </div>
                  </div>

                  {/* Individual Word Mappings */}
                  <div className="bg-white border border-border-soft rounded-2xl p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-soft pb-2.5">
                      <span className="text-[10px] text-text-warm-gray font-bold uppercase tracking-wider block">
                        Word-by-word matching / كلمة بكلمة:
                      </span>
                      <span className="text-xs text-brand-sage-dark bg-brand-sage-light/40 border border-brand-sage/10 px-2.5 py-1 rounded-full font-bold inline-block">
                        🗣️ نطق الجملة كاملة بالعربية: {getSentenceArabicPronunciation(sentence.english)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {sentence.words.map((w, wIdx) => {
                        const isActiveWord = isSentenceActive && activeSentenceWordIndex === wIdx;
                        return (
                          <button
                            id={`sentence-word-token-${idx}-${wIdx}`}
                            key={wIdx}
                            onClick={() => speakWord(w.en)}
                            className={`flex flex-col items-center px-3 py-2 rounded-xl text-center border transition-colors text-xs ${
                              isActiveWord
                                ? "bg-amber-300 border-amber-400 text-black"
                                : "bg-bg-cream border-border-beige hover:border-brand-sage hover:bg-white text-text-charcoal"
                            }`}
                          >
                            <span className="text-text-charcoal font-extrabold">{w.en}</span>
                            <span className={`text-[10px] mt-0.5 font-semibold ${isActiveWord ? "text-amber-900" : "text-text-warm-gray"}`}>{w.ar}</span>
                            <span className="text-[9px] mt-0.5 font-bold text-brand-sage-dark/80">
                              {getArabicPronunciation(w.en)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Completion Banner */}
      <div id="story-phase-complete-banner" className="bg-bg-cream border border-border-beige rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-brand-sage text-white rounded-2xl shadow-sm shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-extrabold text-text-dark text-lg">
              Ready to Practice Speaking?
            </h4>
            <p className="text-sm text-text-warm-gray mt-0.5 leading-normal font-semibold">
              You have reviewed the vocabulary and read the complete lesson story. Now, test your speaking and spelling skills in an active dialogue.
            </p>
            <p className="text-xs text-brand-sage-dark font-bold mt-1 leading-normal dir-rtl">
              هل أنت جاهز لممارسة التحدث والكتابة؟ لقد أكملت قراءة القصة وتتبع مفرداتها. حان الوقت الآن لبدء مرحلة المحادثة التفاعلية مع المعلم.
            </p>
          </div>
        </div>

        <button
          id="proceed-to-chat-btn"
          onClick={onCompletePhase}
          className="flex items-center justify-center gap-2 bg-brand-sage hover:bg-brand-sage-dark text-white px-6 py-3.5 rounded-2xl text-sm font-extrabold shadow-sm transition-all shrink-0 active:scale-95 animate-pulse"
        >
          Start Conversation Phase
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
