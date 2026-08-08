/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, MouseEvent, useEffect, useCallback } from "react";
import { VocabularyItem } from "../types";
import { speakWord, speakText, preloadAudioTexts } from "../utils/speech";
import { getArabicPronunciation } from "../utils/pronunciationAr";
import { 
  Volume2, 
  CheckCircle2, 
  HelpCircle, 
  ArrowRight, 
  Eye, 
  EyeOff, 
  Sparkles, 
  RotateCcw, 
  Check 
} from "lucide-react";

interface VocabularyPhaseProps {
  vocabulary: VocabularyItem[];
  onCompletePhase: () => void;
}

// Helper to classify if a token is a symbol (رمز), letter (حرف), number (رقم), or word (كلمة)
export function getItemTypeClassification(text: string) {
  const trimmed = text.trim();
  if (/^\d+$/.test(trimmed)) {
    return {
      type: "number" as const,
      labelAr: "رقم",
      labelEn: "Number",
      icon: "🔢",
      badgeClass: "bg-blue-100 text-blue-900 border-blue-200"
    };
  }
  if (/^[A-Za-z]$/.test(trimmed)) {
    return {
      type: "letter" as const,
      labelAr: "حرف",
      labelEn: "Letter",
      icon: "🔤",
      badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-200"
    };
  }
  if (/^[^\w\s]+$/.test(trimmed)) {
    return {
      type: "symbol" as const,
      labelAr: "رمز",
      labelEn: "Symbol",
      icon: "🔣",
      badgeClass: "bg-amber-100 text-amber-900 border-amber-200"
    };
  }
  return {
    type: "word" as const,
    labelAr: "كلمة",
    labelEn: "Word",
    icon: "📝",
    badgeClass: "bg-purple-100 text-purple-900 border-purple-200"
  };
}

export default function VocabularyPhase({ vocabulary = [], onCompletePhase }: VocabularyPhaseProps) {
  const [activeTab, setActiveTab] = useState<'cards' | 'spelling' | 'matching' | 'scramble'>('cards');
  const [learnedWords, setLearnedWords] = useState<string[]>([]);
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  const [showAllArabic, setShowAllArabic] = useState(true);

  // Preload audio for all vocabulary words in advance for zero latency
  useEffect(() => {
    if (vocabulary && vocabulary.length > 0) {
      const textsToPreload = vocabulary.flatMap((v) => [v.word, v.example]).filter(Boolean);
      preloadAudioTexts(textsToPreload);
    }
  }, [vocabulary]);

  // Spelling practice states
  const [spellingIndex, setSpellingIndex] = useState(0);
  const [spellingInput, setSpellingInput] = useState("");
  const [baseScrambled, setBaseScrambled] = useState<{ char: string; id: number }[]>([]);
  const [spellingSuccess, setSpellingSuccess] = useState(false);
  const [spelledWords, setSpelledWords] = useState<string[]>([]);
  const [spellingCompleted, setSpellingCompleted] = useState(false);
  const [hideEnglishWord, setHideEnglishWord] = useState(false);

  // Word matching challenge states
  const [matchingRound, setMatchingRound] = useState(1);
  const [matchingCompleted, setMatchingCompleted] = useState(false);
  const [matchingLeftWords, setMatchingLeftWords] = useState<string[]>([]);
  const [matchingRightWords, setMatchingRightWords] = useState<string[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({}); // Maps English -> Arabic
  const [wrongPair, setWrongPair] = useState<{ left: string; right: string } | null>(null);
  const [isRoundTransition, setIsRoundTransition] = useState(false);

  // Sentence scramble states
  const [scrambleItems, setScrambleItems] = useState<VocabularyItem[]>([]);
  const [scrambleIndex, setScrambleIndex] = useState(0);
  const [scrambleSelectedWords, setScrambleSelectedWords] = useState<string[]>([]);
  const [scrambleAvailableWords, setScrambleAvailableWords] = useState<{ id: number; text: string; isUsed: boolean }[]>([]);
  const [scrambleSuccess, setScrambleSuccess] = useState(false);
  const [scrambleCompleted, setScrambleCompleted] = useState(false);
  const [scrambleAttempts, setScrambleAttempts] = useState(0);
  const [scrambleSpeed, setScrambleSpeed] = useState<number>(1.0);
  const [cardSpeed, setCardSpeed] = useState<number>(1.0);
  const [spellingSpeed, setSpellingSpeed] = useState<number>(1.0);

  const handleSpeak = (e: MouseEvent, word: string) => {
    e.stopPropagation(); // Prevent card flipping on speak button click
    speakText(word, cardSpeed);
    markWordLearned(word);
  };

  const markWordLearned = (word: string) => {
    if (!learnedWords.includes(word)) {
      setLearnedWords((prev) => [...prev, word]);
    }
  };

  const toggleFlip = (index: number, word: string) => {
    setFlippedCards((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
    markWordLearned(word);
  };

  const allWordsLearned = learnedWords.length === vocabulary.length;

  // Initialize and scramble letters for the current word in the spelling game
  const initSpellingWord = useCallback((index: number) => {
    if (index >= vocabulary.length) return;
    const word = vocabulary[index].word;
    // Extract letters, clean punctuation, and convert to lowercase array
    const letters = word.toLowerCase().replace(/[^a-z]/g, "").split("");
    
    // Create uniquely-identifiable characters to handle duplicate letters
    const mapped = letters.map((char, i) => ({
      char,
      id: i,
    }));
    
    // Shuffle using Fisher-Yates
    const shuffled = [...mapped];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    // If by chance the shuffle matches the original word, reverse it
    if (shuffled.map(s => s.char).join("") === word.toLowerCase() && letters.length > 1) {
      shuffled.reverse();
    }
    
    setBaseScrambled(shuffled);
    setSpellingInput("");
    setSpellingSuccess(false);
    
    // Play pronunciation automatically when word is loaded
    speakText(word, spellingSpeed);
  }, [vocabulary, spellingSpeed]);

  // Synchronize spelling word initialization
  useEffect(() => {
    if (activeTab === 'spelling') {
      initSpellingWord(spellingIndex);
    }
  }, [activeTab, spellingIndex, initSpellingWord]);

  // Input validator for text input and button clicks
  const handleInputChange = (val: string) => {
    if (spellingSuccess) return;
    
    // Remove spacing and invalid character references
    const cleanInput = val.replace(/[^a-zA-Z]/g, "");
    setSpellingInput(cleanInput);
    
    if (!vocabulary || !vocabulary[spellingIndex]) return;
    const targetWord = vocabulary[spellingIndex].word.toLowerCase().replace(/[^a-z]/g, "");
    if (cleanInput.toLowerCase() === targetWord) {
      setSpellingSuccess(true);
      speakText(vocabulary[spellingIndex].word, spellingSpeed);
      // Mark as learned in general progress if not already
      markWordLearned(vocabulary[spellingIndex].word);
    }
  };

  // Click handler for scrambled letters
  const handleScrambledLetterClick = (char: string) => {
    if (spellingSuccess) return;
    const nextInput = spellingInput + char;
    handleInputChange(nextInput);
  };

  // Helper to mark scrambled letters as used dynamically based on typing
  const getMarkedScrambledLetters = () => {
    const marked = baseScrambled.map(item => ({ ...item, isUsed: false }));
    const inputChars = spellingInput.toLowerCase().split("");
    
    for (const char of inputChars) {
      const unusedMatch = marked.find(item => item.char === char && !item.isUsed);
      if (unusedMatch) {
        unusedMatch.isUsed = true;
      }
    }
    return marked;
  };

  const handleNextSpellingWord = () => {
    if (!vocabulary || !vocabulary[spellingIndex]) return;
    const currentWord = vocabulary[spellingIndex].word;
    if (!spelledWords.includes(currentWord)) {
      setSpelledWords((prev) => [...prev, currentWord]);
    }
    
    if (spellingIndex < vocabulary.length - 1) {
      setSpellingIndex((prev) => prev + 1);
    } else {
      setSpellingCompleted(true);
    }
  };

  const handleClearSpelling = () => {
    setSpellingInput("");
    setSpellingSuccess(false);
  };

  const handleReplaySpellingAudio = () => {
    if (vocabulary && vocabulary[spellingIndex]) {
      speakText(vocabulary[spellingIndex].word, spellingSpeed);
    }
  };

  const initMatchingRound = useCallback((roundNum: number) => {
    if (vocabulary.length === 0) return;
    
    // Pick 5 words. Shuffle vocabulary and take up to 5 items
    const shuffledVocab = [...vocabulary].sort(() => 0.5 - Math.random());
    const selectedCount = Math.min(5, vocabulary.length);
    const selectedItems = shuffledVocab.slice(0, selectedCount);
    
    // English words (left column)
    const left = selectedItems.map(item => item.word);
    const shuffledLeft = [...left].sort(() => 0.5 - Math.random());
    
    // Arabic words (right column)
    const right = selectedItems.map(item => item.arabic);
    const shuffledRight = [...right].sort(() => 0.5 - Math.random());
    
    setMatchingLeftWords(shuffledLeft);
    setMatchingRightWords(shuffledRight);
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedPairs({});
    setWrongPair(null);
    setIsRoundTransition(false);
  }, [vocabulary]);

  useEffect(() => {
    if (activeTab === 'matching' && matchingLeftWords.length === 0) {
      initMatchingRound(1);
    }
  }, [activeTab, matchingLeftWords.length, initMatchingRound]);

  const checkMatch = (left: string, right: string) => {
    const isCorrect = vocabulary.some(
      item => item.word.toLowerCase() === left.toLowerCase() && item.arabic === right
    );
    
    if (isCorrect) {
      const newMatched = { ...matchedPairs, [left]: right };
      setMatchedPairs(newMatched);
      setSelectedLeft(null);
      setSelectedRight(null);
      
      speakWord(left);
      
      if (Object.keys(newMatched).length === matchingLeftWords.length) {
        if (matchingRound < 3) {
          setIsRoundTransition(true);
        } else {
          setMatchingCompleted(true);
        }
      }
    } else {
      setWrongPair({ left, right });
      setTimeout(() => {
        setWrongPair(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 1000);
    }
  };

  const handleLeftClick = (word: string) => {
    if (wrongPair || matchedPairs[word]) return;
    
    if (selectedLeft === word) {
      setSelectedLeft(null);
      return;
    }
    
    setSelectedLeft(word);
    
    if (selectedRight) {
      checkMatch(word, selectedRight);
    }
  };

  const handleRightClick = (arabic: string) => {
    const isMatched = Object.values(matchedPairs).includes(arabic);
    if (wrongPair || isMatched) return;
    
    if (selectedRight === arabic) {
      setSelectedRight(null);
      return;
    }
    
    setSelectedRight(arabic);
    
    if (selectedLeft) {
      checkMatch(selectedLeft, arabic);
    }
  };

  const handleNextRound = () => {
    const nextRound = matchingRound + 1;
    setMatchingRound(nextRound);
    initMatchingRound(nextRound);
  };

  const handleRestartMatching = () => {
    setMatchingRound(1);
    setMatchingCompleted(false);
    initMatchingRound(1);
  };

  const initScrambleRound = useCallback((item: VocabularyItem) => {
    if (!item) return;
    
    // Clean and split the example sentence into English word tokens
    const tokens = item.example
      .split(/\s+/)
      .filter(t => t.length > 0)
      .map(t => t.replace(/^[.,\/#!$%\^&\*;:{}=\-_`~()?]+|[.,\/#!$%\^&\*;:{}=\-_`~()?]+$/g, ""));
    
    // Create uniquely-identifiable tokens
    const mapped = tokens.map((text, i) => ({
      id: i,
      text,
      isUsed: false
    }));
    
    // Scramble using Fisher-Yates
    const scrambled = [...mapped];
    for (let i = scrambled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [scrambled[i], scrambled[j]] = [scrambled[j], scrambled[i]];
    }
    
    // If by chance the scramble matches the original order, reverse it
    if (scrambled.map(s => s.text).join(" ") === tokens.join(" ") && tokens.length > 1) {
      scrambled.reverse();
    }
    
    setScrambleAvailableWords(scrambled);
    setScrambleSelectedWords([]);
    setScrambleSuccess(false);
    setScrambleAttempts(0);
    
    // Speak the correct full sentence!
    speakWord(item.example);
  }, []);

  const initScrambleChallenge = useCallback(() => {
    if (vocabulary.length === 0) return;
    // We select 5 randomly selected words from the 10 words so it's a fast, engaging challenge!
    const shuffled = [...vocabulary].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 5);
    setScrambleItems(selected);
    setScrambleIndex(0);
    setScrambleCompleted(false);
    initScrambleRound(selected[0]);
  }, [vocabulary, initScrambleRound]);

  // Synchronize scramble challenge initialization
  useEffect(() => {
    if (activeTab === 'scramble' && scrambleItems.length === 0) {
      initScrambleChallenge();
    }
  }, [activeTab, scrambleItems.length, initScrambleChallenge]);

  const checkScrambleCorrectness = (currentSelected: string[]) => {
    const item = scrambleItems[scrambleIndex];
    if (!item) return;
    
    const targetTokens = item.example
      .split(/\s+/)
      .filter(t => t.length > 0)
      .map(t => t.replace(/^[.,\/#!$%\^&\*;:{}=\-_`~()?]+|[.,\/#!$%\^&\*;:{}=\-_`~()?]+$/g, ""));
      
    // If the count of selected words matches target count, verify correctness
    if (currentSelected.length === targetTokens.length) {
      const isCorrect = currentSelected.every((w, i) => w.toLowerCase() === targetTokens[i].toLowerCase());
      if (isCorrect) {
        setScrambleSuccess(true);
        // Speak full sentence!
        speakWord(item.example);
        // Mark key word as learned in overall progress
        markWordLearned(item.word);
      } else {
        setScrambleAttempts(prev => prev + 1);
      }
    }
  };

  const handleScrambleWordClick = (wordObj: { id: number; text: string; isUsed: boolean }) => {
    if (scrambleSuccess) return;
    
    // Mark as used
    setScrambleAvailableWords(prev => 
      prev.map(w => w.id === wordObj.id ? { ...w, isUsed: true } : w)
    );
    
    // Add to selected
    const updatedSelected = [...scrambleSelectedWords, wordObj.text];
    setScrambleSelectedWords(updatedSelected);
    
    // Check if correct
    checkScrambleCorrectness(updatedSelected);
  };

  const handleRemoveSelectedWord = (text: string, selectedIdx: number) => {
    if (scrambleSuccess) return;
    
    // Remove the item from selected words
    const updatedSelected = scrambleSelectedWords.filter((_, i) => i !== selectedIdx);
    setScrambleSelectedWords(updatedSelected);
    
    // Find the matching available word token that is currently used, and mark isUsed = false.
    setScrambleAvailableWords(prev => {
      const copy = [...prev];
      const match = copy.find(w => w.text === text && w.isUsed);
      if (match) {
        match.isUsed = false;
      }
      return copy;
    });
  };

  const handleResetScramble = () => {
    const item = scrambleItems[scrambleIndex];
    if (item) {
      initScrambleRound(item);
    }
  };

  const handleNextScrambleWord = () => {
    if (scrambleIndex < scrambleItems.length - 1) {
      const nextIndex = scrambleIndex + 1;
      setScrambleIndex(nextIndex);
      initScrambleRound(scrambleItems[nextIndex]);
    } else {
      setScrambleCompleted(true);
    }
  };

  const renderedScrambledLetters = getMarkedScrambledLetters();

  return (
    <div id="vocab-phase-container" className="space-y-8 animate-fade-in">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-soft pb-6">
        <div>
          <h2 className="text-2xl font-bold text-text-dark flex items-center gap-2">
            <span>Phase 1: Vocabulary Building</span>
            <span className="text-xs bg-bg-cream border border-border-beige text-brand-brown px-2.5 py-1 rounded-full font-extrabold">15 Minutes</span>
          </h2>
          <p className="text-sm text-text-warm-gray mt-1 font-semibold">
            Study your core words first, then practice spelling them letter by letter with oral feedback!
          </p>
          <p className="text-xs text-brand-sage font-bold mt-1 dir-rtl">
            ادرس الكلمات الأساسية أولاً، ثم تدرّب على كتابتها وتهجئة حروفها المفككة مع الاستماع لنطقها الصوتي!
          </p>
        </div>

        {/* Global toggles and progress indicator */}
        <div className="flex items-center gap-3 shrink-0">
          {activeTab === 'cards' && (
            <button
              id="toggle-all-arabic"
              onClick={() => setShowAllArabic(!showAllArabic)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-bg-cream border border-border-beige hover:border-border-beige rounded-xl text-xs font-bold text-text-charcoal hover:bg-white transition-all shadow-sm"
            >
              {showAllArabic ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  Hide Translations • إخفاء التراجم
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  Show Translations • إظهار التراجم
                </>
              )}
            </button>
          )}

          <div className="bg-bg-cream text-text-charcoal px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border border-border-beige">
            Progress: <span className="text-brand-sage-dark font-black">{learnedWords.length}</span> / {vocabulary.length}
          </div>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="flex overflow-x-auto whitespace-nowrap scrollbar-none border-b border-border-soft pb-2 gap-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:gap-4">
        <button
          onClick={() => setActiveTab('cards')}
          className={`shrink-0 flex items-center gap-2 pb-3 px-4 text-sm font-black transition-all border-b-2 relative ${
            activeTab === 'cards'
              ? 'border-brand-sage text-brand-sage-dark'
              : 'border-transparent text-text-warm-gray hover:text-text-dark'
          }`}
        >
          <span>Study Cards • بطاقات الدراسة</span>
        </button>
        <button
          onClick={() => setActiveTab('spelling')}
          className={`shrink-0 flex items-center gap-2 pb-3 px-4 text-sm font-black transition-all border-b-2 relative ${
            activeTab === 'spelling'
              ? 'border-brand-sage text-brand-sage-dark'
              : 'border-transparent text-text-warm-gray hover:text-text-dark'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse animate-duration-1000 shrink-0" />
          <span>Spelling Practice • تمرين التهجئة</span>
          {spelledWords.length > 0 && (
            <span className="bg-brand-sage text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1 shrink-0">
              {spelledWords.length}/{vocabulary.length}
            </span>
          )}
        </button>
        <button
          onClick={() => {
            setActiveTab('matching');
            if (matchingLeftWords.length === 0) {
              initMatchingRound(1);
            }
          }}
          className={`shrink-0 flex items-center gap-2 pb-3 px-4 text-sm font-black transition-all border-b-2 relative ${
            activeTab === 'matching'
              ? 'border-brand-sage text-brand-sage-dark'
              : 'border-transparent text-text-warm-gray hover:text-text-dark'
          }`}
        >
          <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse animate-duration-1000 shrink-0" />
          <span>Word Matching • تمرين التوصيل</span>
          {matchingCompleted && (
            <span className="bg-emerald-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1 shrink-0">
              ✓
            </span>
          )}
        </button>
        <button
          onClick={() => {
            setActiveTab('scramble');
            if (scrambleItems.length === 0) {
              initScrambleChallenge();
            }
          }}
          className={`shrink-0 flex items-center gap-2 pb-3 px-4 text-sm font-black transition-all border-b-2 relative ${
            activeTab === 'scramble'
              ? 'border-brand-sage text-brand-sage-dark'
              : 'border-transparent text-text-warm-gray hover:text-text-dark'
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-500 animate-pulse animate-duration-1000 shrink-0" />
          <span>Sentence Challenge • تحدي ترتيب الجمل</span>
          {scrambleCompleted && (
            <span className="bg-purple-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1 shrink-0">
              ✓
            </span>
          )}
        </button>
      </div>

      {/* TAB CONTENT: STUDY CARDS */}
      {activeTab === 'cards' && (
        <div className="space-y-6 animate-fade-in">
          {/* Global Card Speed Selector */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-bg-cream/50 border border-border-beige px-4 py-3 rounded-2xl max-w-md mx-auto shadow-xs">
            <span className="text-xs font-black text-text-charcoal flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-brand-sage-dark animate-pulse" />
              Pronunciation Speed • سرعة نطق البطاقات:
            </span>
            <div className="flex items-center bg-white border border-border-soft rounded-xl p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setCardSpeed(1.0)}
                className={`px-3 py-1.5 rounded-lg font-black transition-all ${
                  cardSpeed === 1.0
                    ? "bg-brand-sage text-white shadow-xs"
                    : "text-text-warm-gray hover:text-text-dark"
                }`}
              >
                1.0x
              </button>
              <button
                type="button"
                onClick={() => setCardSpeed(0.5)}
                className={`px-3 py-1.5 rounded-lg font-black transition-all flex items-center gap-0.5 ${
                  cardSpeed === 0.5
                    ? "bg-amber-500 text-white shadow-xs"
                    : "text-text-warm-gray hover:text-text-dark"
                }`}
              >
                0.5x 🐢
              </button>
            </div>
          </div>

          {/* Vocabulary Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {vocabulary.map((item, index) => {
              const isFlipped = flippedCards[index] || false;
              const isLearned = learnedWords.includes(item.word);

              return (
                <div
                  id={`vocab-card-${index}`}
                  key={index}
                  onClick={() => toggleFlip(index, item.word)}
                  className="group cursor-pointer perspective h-[310px] w-full"
                >
                  {/* Flip Card Inner Wrapper */}
                  <div
                    className={`relative w-full h-full duration-500 transform-style transition-transform ${
                      isFlipped ? "rotate-y-180" : ""
                    }`}
                  >
                    {/* CARD FRONT (English Main) */}
                    <div className="absolute inset-0 backface-hidden bg-bg-cream border border-border-beige rounded-3xl p-6 shadow-sm hover:shadow-md hover:border-brand-sage/60 transition-all flex flex-col justify-between">
                      <div className="flex items-start justify-between">
                        <span className="text-[10px] text-text-warm-gray font-bold uppercase tracking-wider">
                          Word {index + 1}
                        </span>
                        {isLearned ? (
                          <span className="flex items-center gap-1 text-[11px] font-bold text-brand-sage-dark bg-brand-sage-light border border-brand-sage/20 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Studied
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-[11px] font-bold text-text-warm-gray bg-white border border-border-soft px-2 py-0.5 rounded-full">
                            <HelpCircle className="w-3.5 h-3.5" />
                            Tap to Reveal
                          </span>
                        )}
                      </div>

                      {/* Main Word Area */}
                      <div className="space-y-3 my-auto text-center">
                        <h3 className="text-3xl font-extrabold text-text-dark tracking-tight leading-none">
                          {item.word}
                        </h3>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-brand-sage-dark bg-brand-sage-light/40 border border-brand-sage/10 px-2.5 py-0.5 rounded-full inline-block">
                            🗣️ نطق: {getArabicPronunciation(item.word, item.pronunciation)}
                          </p>
                        </div>
                        
                        <button
                          id={`speak-btn-${index}`}
                          onClick={(e) => handleSpeak(e, item.word)}
                          className="inline-flex items-center gap-2 bg-white hover:bg-bg-natural border border-border-soft text-brand-sage-dark px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95"
                        >
                          <Volume2 className="w-4 h-4" />
                          Listen • استمع
                        </button>
                      </div>

                      {/* Immediate Arabic Translation on Front if Show All */}
                      <div className="border-t border-border-soft pt-3 flex items-center justify-between">
                        <p className="text-xs font-bold text-text-warm-gray font-semibold">
                          Meaning / المعنى
                        </p>
                        <p className="text-sm font-bold text-brand-brown">
                          {showAllArabic ? item.arabic : "???"}
                        </p>
                      </div>
                    </div>

                    {/* CARD BACK (Arabic Meaning, Usage Explanation & Sentence) */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 bg-white border border-brand-sage/20 rounded-3xl p-4 sm:p-5 shadow-sm flex flex-col justify-between overflow-y-auto">
                      {/* Back Header */}
                      <div className="flex items-start justify-between">
                        <span className="text-[10px] text-brand-sage-dark font-bold uppercase tracking-wider">
                          Translation & Usage • المعنى ووقت الاستخدام
                        </span>
                        <button
                          id={`speak-back-btn-${index}`}
                          onClick={(e) => handleSpeak(e, item.word)}
                          className="p-1.5 bg-brand-sage text-white rounded-lg hover:bg-brand-sage-dark transition-colors shadow-sm"
                          title="Listen"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Arabic Word Details & Usage Explanation */}
                      <div className="space-y-3 my-auto">
                        <div className="text-center">
                          <h4 className="text-2xl font-bold text-brand-brown leading-none mb-1">
                            {item.arabic}
                          </h4>
                          <p className="text-xs font-semibold text-text-warm-gray flex flex-wrap items-center justify-center gap-1.5">
                            <span className="font-mono">{item.word}</span>
                            <span>•</span>
                            <span className="text-brand-sage-dark font-bold">النطق: {getArabicPronunciation(item.word, item.pronunciation)}</span>
                          </p>
                        </div>

                        {/* Usage Explanation - شرح وقت وكيفية الاستخدام (في دروس القواعد فقط) */}
                        {item.usageAr && (
                          <div className="bg-amber-50/90 border border-amber-200/90 rounded-2xl p-3 space-y-1 text-right dir-rtl">
                            <p className="text-[11px] font-black text-amber-900 flex items-center gap-1.5">
                              <span>⏰</span>
                              <span>شرح وقت الاستخدام للقاعدة:</span>
                            </p>
                            <p className="text-xs font-extrabold text-amber-950 leading-relaxed">
                              {item.usageAr}
                            </p>
                          </div>
                        )}

                        {/* Example sentence structure */}
                        <div className="bg-bg-cream border border-border-soft rounded-2xl p-3 space-y-1 text-left">
                          <p className="text-[10px] font-bold text-text-warm-gray uppercase tracking-wider">
                            Example Sentence / جملة توضيحية
                          </p>
                          <p className="text-xs font-bold text-text-charcoal leading-relaxed">
                            {item.example}
                          </p>
                          <p className="text-xs text-text-warm-gray leading-relaxed text-right dir-rtl font-semibold">
                            {item.exampleArabic}
                          </p>
                        </div>
                      </div>

                      {/* Back Footer */}
                      <div className="text-center text-[10px] text-brand-sage font-bold uppercase tracking-wide pt-1">
                        Tap card to flip back • انقر للقلب
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cards success banner inviting to spelling practice */}
          {allWordsLearned ? (
            <div id="cards-success-banner" className="bg-gradient-to-br from-brand-sage-light/30 to-amber-500/10 border-2 border-brand-sage/20 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-brand-sage text-white rounded-2xl shadow-sm shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-extrabold text-text-dark text-lg">
                    Step 1 Complete! Card Study Done
                  </h4>
                  <p className="text-sm text-text-warm-gray mt-0.5 leading-normal font-semibold">
                    You've explored all <strong>{vocabulary.length}</strong> words. Now, unlock Phase 1 completely by proving your spelling in the Spelling Practice!
                  </p>
                  <p className="text-xs text-brand-sage-dark font-bold mt-1 leading-normal dir-rtl">
                    لقد درست جميع الكلمات الـ {vocabulary.length}! الآن، افتح المرحلة الأولى بالكامل بإثبات قدرتك على التهجئة في تمرين الحروف المفككة!
                  </p>
                </div>
              </div>

              <button
                id="go-to-spelling-btn"
                onClick={() => setActiveTab('spelling')}
                className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-3.5 rounded-2xl text-sm font-extrabold shadow-sm transition-all shrink-0 active:scale-95 animate-pulse"
              >
                <Sparkles className="w-4 h-4" />
                Go to Spelling Practice
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="text-center py-4 bg-bg-cream/40 border border-border-beige/50 rounded-2xl">
              <p className="text-xs text-text-warm-gray font-bold">
                💡 Listen to and flip all {vocabulary.length} study cards to unlock the interactive Spelling Practice!
              </p>
              <p className="text-[10px] text-brand-sage font-extrabold mt-1 dir-rtl">
                استمع إلى جميع الكلمات الـ {vocabulary.length} واقلب بطاقاتها لفتح تمرين التهجئة التفاعلي!
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: SPELLING PRACTICE */}
      {activeTab === 'spelling' && (
        <div className="space-y-8 animate-fade-in">
          {spellingCompleted ? (
            /* SPELLING COMPLETED VICTORY SCREEN */
            <div className="max-w-2xl mx-auto bg-gradient-to-b from-white to-brand-sage-light/10 border border-brand-sage/20 rounded-3xl p-8 shadow-sm text-center space-y-6 animate-scale-up">
              <div className="text-5xl animate-bounce">🎯</div>
              
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-text-dark tracking-tight leading-tight">
                  Spelling Practice Completed!
                </h3>
                <h4 className="text-lg font-black text-brand-sage-dark dir-rtl">
                  اكتمل تمرين التهجئة بنجاح! 🎉
                </h4>
                <p className="text-xs text-text-warm-gray font-semibold leading-relaxed max-w-md mx-auto">
                  Superb work! You studied every target word card and then successfully spelled each word letter-by-letter with perfect phonics recognition.
                </p>
                <p className="text-[11px] text-brand-sage-dark font-extrabold dir-rtl leading-relaxed max-w-md mx-auto">
                  عمل متقن ومثالي! لقد قمت بدراسة بطاقات الكلمات وتهجئة حروفها المفككة بنجاح، مما يرسخ الكلمات الإنجليزية والترجمة الفورية في ذاكرتك التعليمية.
                </p>
              </div>

              <div className="bg-white border border-brand-sage/20 p-4 rounded-2xl inline-flex items-center gap-6 shadow-inner">
                <div className="text-center">
                  <span className="text-[9px] font-black text-text-warm-gray uppercase tracking-wider block">Words Spelled</span>
                  <span className="text-lg font-black text-brand-sage-dark">{vocabulary.length} / {vocabulary.length}</span>
                </div>
                <div className="h-8 w-px bg-brand-sage/20" />
                <div className="text-center">
                  <span className="text-[9px] font-black text-text-warm-gray uppercase tracking-wider block">Status</span>
                  <span className="text-xs font-black text-brand-sage-dark bg-brand-sage-light border border-brand-sage/20 px-2.5 py-0.5 rounded-full mt-1 inline-block">100% Correct</span>
                </div>
              </div>

              <button
                id="proceed-to-matching-challenge-btn"
                onClick={() => {
                  setActiveTab('matching');
                  if (matchingLeftWords.length === 0) {
                    initMatchingRound(1);
                  }
                }}
                className="w-full bg-amber-500 hover:bg-amber-600 text-white py-4 rounded-2xl text-sm font-black shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 animate-pulse"
              >
                <span>Challenge 3: Word Matching • الانتقال لتحدي التوصيل الثالث</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* ACTIVE SPELLING WORD DRILL */
            <div className="max-w-2xl mx-auto bg-white border border-border-beige rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
              {/* Step Info */}
              <div className="flex items-center justify-between gap-4">
                <span className="text-[10px] text-text-warm-gray font-black uppercase tracking-wider">
                  Word {spellingIndex + 1} of {vocabulary.length} • الكلمة {spellingIndex + 1} من {vocabulary.length}
                </span>
                
                <div className="flex items-center gap-2">
                  {/* Spelling Speed selector */}
                  <div className="flex items-center bg-gray-100 border border-border-soft rounded-lg p-0.5 text-[10px]">
                    <button
                      type="button"
                      onClick={() => {
                        setSpellingSpeed(1.0);
                        if (vocabulary[spellingIndex]) speakText(vocabulary[spellingIndex].word, 1.0);
                      }}
                      className={`px-2 py-0.5 rounded font-black transition-all cursor-pointer ${
                        spellingSpeed === 1.0
                          ? "bg-brand-sage text-white"
                          : "text-text-warm-gray hover:text-text-dark"
                      }`}
                    >
                      1.0x
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSpellingSpeed(0.5);
                        if (vocabulary[spellingIndex]) speakText(vocabulary[spellingIndex].word, 0.5);
                      }}
                      className={`px-2 py-0.5 rounded font-black transition-all flex items-center gap-0.5 cursor-pointer ${
                        spellingSpeed === 0.5
                          ? "bg-amber-500 text-white"
                          : "text-text-warm-gray hover:text-text-dark"
                      }`}
                    >
                      0.5x 🐢
                    </button>
                  </div>

                  <button
                    onClick={handleReplaySpellingAudio}
                    className="inline-flex items-center gap-1.5 bg-brand-sage-light hover:bg-brand-sage/20 text-brand-sage-dark border border-brand-sage/10 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Listen • استمع
                  </button>
                </div>
              </div>

              {/* Look at Word Reference Card */}
              <div className="bg-bg-cream/60 border border-border-soft rounded-2xl p-5 text-center space-y-2 relative overflow-hidden">
                <div className="absolute top-2 left-3 text-[9px] font-bold text-text-warm-gray uppercase tracking-wider select-none">
                  Look & Write • انظر واكتب الكلمة
                </div>

                <button
                  onClick={() => setHideEnglishWord(!hideEnglishWord)}
                  className="absolute top-2 right-3 flex items-center gap-1 px-2 py-0.5 bg-white hover:bg-bg-natural border border-border-soft text-text-charcoal rounded-lg text-[10px] font-bold transition-all shadow-sm active:scale-95 z-10"
                  title={hideEnglishWord ? "Show Word • إظهار الكلمة" : "Hide Word • إخفاء الكلمة"}
                >
                  {hideEnglishWord ? (
                    <>
                      <Eye className="w-3 h-3 text-brand-sage-dark" />
                      <span>Show • إظهار</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3 h-3 text-text-warm-gray" />
                      <span>Hide • إخفاء</span>
                    </>
                  )}
                </button>
                
                {hideEnglishWord ? (
                  <h3 className="text-3xl md:text-4xl font-mono font-black text-text-warm-gray/40 tracking-widest leading-none pt-2 select-none">
                    {"•".repeat(vocabulary[spellingIndex]?.word?.length || 0)}
                  </h3>
                ) : (
                  <h3 className="text-3xl md:text-4xl font-black text-text-dark tracking-tight leading-none pt-2 select-none">
                    {vocabulary[spellingIndex]?.word || ""}
                  </h3>
                )}
                
                <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-3 text-xs font-bold text-text-warm-gray">
                  <span className="text-brand-sage-dark bg-brand-sage-light/40 border border-brand-sage/10 px-2.5 py-0.5 rounded-md">
                    نطق: {getArabicPronunciation(vocabulary[spellingIndex]?.word || "", vocabulary[spellingIndex]?.pronunciation || "")}
                  </span>
                  <span className="hidden sm:inline text-gray-300">•</span>
                  <span className="text-brand-brown font-extrabold text-sm">
                    {vocabulary[spellingIndex]?.arabic || ""}
                  </span>
                </div>
              </div>

              {/* Scrambled Letters ("حروف مفككة") */}
              <div className="space-y-3">
                <label className="block text-xs font-black text-text-warm-gray uppercase tracking-wider text-center">
                  Scrambled Letters • الحروف المفككة
                </label>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {renderedScrambledLetters.map((letterObj) => {
                    const classification = getItemTypeClassification(letterObj.char);
                    return (
                      <button
                        key={letterObj.id}
                        disabled={letterObj.isUsed || spellingSuccess}
                        onClick={() => handleScrambledLetterClick(letterObj.char)}
                        className={`min-w-[52px] min-h-[52px] px-2 py-1.5 rounded-2xl flex flex-col items-center justify-center font-black border transition-all duration-100 ${
                          letterObj.isUsed
                            ? "bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed scale-95 opacity-60"
                            : "bg-white border-border-beige text-text-dark hover:border-brand-sage hover:bg-brand-sage-light/30 active:scale-95 shadow-sm"
                        }`}
                      >
                        <span className="text-lg font-mono font-black leading-none">{letterObj.char.toUpperCase()}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Letter Slots / Visual Typing representation */}
              <div className="space-y-3">
                <label className="block text-xs font-black text-text-warm-gray uppercase tracking-wider text-center">
                  Your Spelling • تهجئتك للكلمة
                </label>
                
                <div className="flex items-center justify-center gap-2">
                  {(vocabulary[spellingIndex]?.word || "").toLowerCase().replace(/[^a-z]/g, "").split("").map((char, charIdx) => {
                    const isTyped = charIdx < spellingInput.length;
                    const typedChar = spellingInput[charIdx] || "";
                    const isCurrent = charIdx === spellingInput.length;
                    
                    return (
                      <div
                        key={charIdx}
                        className={`w-10 h-12 rounded-xl border flex items-center justify-center font-black text-lg uppercase transition-all ${
                          spellingSuccess
                            ? "bg-emerald-500 border-emerald-600 text-white shadow-sm"
                            : isCurrent
                            ? "bg-amber-50 border-amber-400 text-amber-700 ring-2 ring-amber-100 animate-pulse"
                            : isTyped
                            ? "bg-bg-cream border-border-soft text-text-dark"
                            : "bg-white border-dashed border-gray-200 text-gray-300"
                        }`}
                      >
                        {typedChar}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Hidden Input or keyboard listener helper to let user type directly on page */}
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Type the word here... اكتب الكلمة هنا..."
                  value={spellingInput}
                  disabled={spellingSuccess}
                  onChange={(e) => handleInputChange(e.target.value)}
                  className="w-full text-center px-4 py-3 bg-bg-cream border border-border-beige focus:outline-none focus:border-brand-sage focus:ring-4 focus:ring-brand-sage-light rounded-2xl text-sm font-bold placeholder-text-warm-gray/60"
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </div>

              {/* Action states & Buttons */}
              <div className="pt-2">
                {spellingSuccess ? (
                  <div className="space-y-4 animate-scale-up">
                    <div className="flex items-center justify-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      <div className="text-left">
                        <p className="text-xs font-black">Excellent! Spot On • مذهل، إجابة صحيحة تماماً!</p>
                        <p className="text-[10px] font-bold text-emerald-700/80">You have spelled the word "{vocabulary[spellingIndex]?.word || ""}" correctly.</p>
                      </div>
                    </div>

                    <button
                      onClick={handleNextSpellingWord}
                      className="w-full bg-brand-sage hover:bg-brand-sage-dark text-white py-4 rounded-2xl text-sm font-extrabold shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 animate-pulse"
                    >
                      <span>
                        {spellingIndex < vocabulary.length - 1 ? "Next Word • الكلمة التالية" : "Complete Spelling Practice • إنهاء تمرين التهجئة"}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <button
                      onClick={handleClearSpelling}
                      disabled={spellingInput.length === 0}
                      className="flex-1 bg-white hover:bg-bg-natural border border-border-soft text-text-charcoal disabled:opacity-50 disabled:cursor-not-allowed py-3.5 rounded-2xl text-xs font-extrabold transition-all active:scale-95 flex items-center justify-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Clear • مسح
                    </button>
                    <button
                      onClick={handleReplaySpellingAudio}
                      className="flex-1 bg-bg-cream hover:bg-bg-cream/80 border border-border-beige text-brand-sage-dark py-3.5 rounded-2xl text-xs font-extrabold transition-all active:scale-95 flex items-center justify-center gap-1.5"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Hear Pronunciation • استمع للنطق
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: WORD MATCHING */}
      {activeTab === 'matching' && (
        <div className="space-y-8 animate-fade-in">
          {matchingCompleted ? (
            /* MATCHING COMPLETED VICTORY SCREEN */
            <div className="max-w-2xl mx-auto bg-gradient-to-b from-white to-brand-sage-light/10 border border-brand-sage/20 rounded-3xl p-8 shadow-sm text-center space-y-6 animate-scale-up">
              <div className="text-5xl animate-bounce">🏆</div>
              
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-text-dark tracking-tight leading-tight">
                  Vocabulary Matching Mastery!
                </h3>
                <h4 className="text-lg font-black text-brand-sage-dark dir-rtl">
                  أتقنت توصيل الكلمات بالكامل! 🎉
                </h4>
                <p className="text-xs text-text-warm-gray font-semibold leading-relaxed max-w-md mx-auto">
                  Outstanding! You have completed all 3 matching rounds, proving your deep association between Arabic and English vocabulary.
                </p>
                <p className="text-[11px] text-brand-sage-dark font-extrabold dir-rtl leading-relaxed max-w-md mx-auto">
                  رائع جداً! لقد أكملت جولات التوصيل الثلاث بنجاح تام، مما يؤكد ترسيخ المعاني والمفردات في ذهنك بشكل تفاعلي وممتاز.
                </p>
              </div>

              <div className="bg-white border border-brand-sage/20 p-4 rounded-2xl inline-flex items-center gap-6 shadow-inner mx-auto">
                <div className="text-center">
                  <span className="text-[9px] font-black text-text-warm-gray uppercase tracking-wider block">Rounds Completed</span>
                  <span className="text-lg font-black text-brand-sage-dark">3 / 3</span>
                </div>
                <div className="h-8 w-px bg-brand-sage/20" />
                <div className="text-center">
                  <span className="text-[9px] font-black text-text-warm-gray uppercase tracking-wider block">Words Matched</span>
                  <span className="text-sm font-black text-brand-sage-dark">All Target Words</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-3 max-w-md mx-auto">
                <button
                  onClick={handleRestartMatching}
                  className="flex-1 bg-white hover:bg-bg-natural border border-border-soft text-text-charcoal px-5 py-3.5 rounded-2xl text-xs font-black transition-all active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Play Again • إعادة اللعب
                </button>
                <button
                  onClick={() => {
                    setActiveTab('scramble');
                    initScrambleChallenge();
                  }}
                  className="flex-1 bg-brand-sage hover:bg-brand-sage-dark text-white px-8 py-3.5 rounded-2xl text-xs font-black shadow-lg transition-all active:scale-95 flex items-center justify-center gap-1.5 animate-pulse"
                >
                  <span>Sentence Challenge • تحدي ترتيب الجمل</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : isRoundTransition ? (
            /* ROUND TRANSITION SCREEN */
            <div className="max-w-md mx-auto bg-[#FBF9F5] border border-emerald-100 rounded-3xl p-8 text-center space-y-6 shadow-sm animate-scale-up">
              <div className="text-5xl animate-pulse">🌟</div>
              <div className="space-y-1">
                <h4 className="text-xl font-black text-text-dark">Round {matchingRound} Completed!</h4>
                <h5 className="text-base font-black text-brand-sage-dark dir-rtl">اكتملت الجولة {matchingRound} بنجاح!</h5>
                <p className="text-xs text-text-warm-gray font-semibold leading-relaxed pt-2">
                  Excellent job! You correctly matched all the words in this round. Get ready for the next set!
                </p>
                <p className="text-[11px] text-brand-sage-dark font-extrabold dir-rtl leading-relaxed">
                  عمل رائع! لقد قمت بتوصيل جميع الكلمات بشكل صحيح في هذه الجولة. استعد للمجموعة التالية!
                </p>
              </div>
              <button
                onClick={handleNextRound}
                className="w-full bg-brand-sage hover:bg-brand-sage-dark text-white py-4 rounded-2xl text-xs font-black shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 animate-pulse"
              >
                <span>Go to Round {matchingRound + 1} • جولة {matchingRound + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* ACTIVE WORD MATCHING GAMEBOARD */
            <div className="max-w-2xl mx-auto bg-white border border-border-beige rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
              {/* Header stats */}
              <div className="flex items-center justify-between border-b border-border-soft pb-4">
                <div>
                  <span className="text-[10px] text-text-warm-gray font-black uppercase tracking-wider block">
                    Challenge 3 of 3 • التحدي الثالث من 3
                  </span>
                  <h3 className="text-lg font-black text-text-dark mt-0.5">
                    Word Matching Game • لعبة توصيل الكلمات
                  </h3>
                </div>
                
                {/* Round indicator dots */}
                <div className="flex items-center gap-2 bg-bg-cream border border-border-soft px-3 py-1.5 rounded-xl">
                  <span className="text-[10px] font-black text-text-charcoal uppercase mr-1">
                    Round:
                  </span>
                  {[1, 2, 3].map((r) => (
                    <div
                      key={r}
                      className={`w-2.5 h-2.5 rounded-full border transition-all ${
                        r < matchingRound
                          ? "bg-brand-sage border-brand-sage-dark"
                          : r === matchingRound
                          ? "bg-amber-400 border-amber-500 scale-125 animate-pulse"
                          : "bg-white border-gray-200"
                      }`}
                    />
                  ))}
                  <span className="text-xs font-black text-brand-sage-dark ml-1 font-mono">
                    {matchingRound}/3
                  </span>
                </div>
              </div>

              {/* Instructions */}
              <div className="bg-[#FAF9F5] rounded-2xl p-4 border border-border-soft text-center space-y-0.5">
                <p className="text-xs text-text-charcoal font-semibold">
                  Select an <strong>English</strong> word on the left, then connect it to its <strong>Arabic</strong> meaning on the right!
                </p>
                <p className="text-[11px] text-brand-sage-dark font-bold dir-rtl">
                  اختر الكلمة باللغة <strong>الإنجليزية</strong> على اليسار، ثم صِلْها بالمعنى <strong>العربي</strong> المقابل لها على اليمين!
                </p>
              </div>

              {/* Matching Grid */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                {/* Left English words */}
                <div className="space-y-3">
                  <span className="block text-center font-black text-[10px] uppercase tracking-wider text-text-warm-gray">
                    English Word • الإنجليزية
                  </span>
                  
                  {matchingLeftWords.map((word) => {
                    const isMatched = !!matchedPairs[word];
                    const isSelected = selectedLeft === word;
                    const isWrong = wrongPair?.left === word;
                    
                    let btnClass = "bg-white border-border-beige text-text-dark hover:border-brand-sage/60 hover:bg-bg-cream";
                    if (isMatched) {
                      btnClass = "bg-emerald-500 border-emerald-600 text-white shadow-sm opacity-80 cursor-default scale-95";
                    } else if (isWrong) {
                      btnClass = "bg-rose-500 border-rose-600 text-white animate-shake";
                    } else if (isSelected) {
                      btnClass = "bg-brand-sage text-white border-brand-sage shadow-md ring-4 ring-brand-sage-light/50";
                    }
                    
                    return (
                      <button
                        key={word}
                        disabled={isMatched}
                        onClick={() => handleLeftClick(word)}
                        className={`w-full py-4 px-4 rounded-2xl font-black text-xs md:text-sm border transition-all duration-150 flex items-center justify-center gap-2 shadow-sm ${btnClass}`}
                      >
                        {isMatched && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                        <span className="truncate">{word}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Arabic meanings */}
                <div className="space-y-3">
                  <span className="block text-center font-black text-[10px] uppercase tracking-wider text-text-warm-gray">
                    Arabic Translation • العربية
                  </span>

                  {matchingRightWords.map((arabic) => {
                    const isMatched = Object.values(matchedPairs).includes(arabic);
                    const isSelected = selectedRight === arabic;
                    const isWrong = wrongPair?.right === arabic;
                    
                    let btnClass = "bg-white border-border-beige text-text-dark hover:border-brand-sage/60 hover:bg-bg-cream";
                    if (isMatched) {
                      btnClass = "bg-emerald-500 border-emerald-600 text-white shadow-sm opacity-80 cursor-default scale-95";
                    } else if (isWrong) {
                      btnClass = "bg-rose-500 border-rose-600 text-white animate-shake";
                    } else if (isSelected) {
                      btnClass = "bg-brand-sage text-white border-brand-sage shadow-md ring-4 ring-brand-sage-light/50";
                    }

                    return (
                      <button
                        key={arabic}
                        disabled={isMatched}
                        onClick={() => handleRightClick(arabic)}
                        className={`w-full py-4 px-4 rounded-2xl font-black text-xs md:text-sm border transition-all duration-150 flex items-center justify-center gap-2 shadow-sm ${btnClass}`}
                      >
                        <span className="truncate">{arabic}</span>
                        {isMatched && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Matching progress in current round */}
              <div className="pt-4 border-t border-border-soft flex items-center justify-between text-xs font-bold text-text-warm-gray">
                <span>
                  Pairs matched: {Object.keys(matchedPairs).length} / {matchingLeftWords.length}
                </span>
                <span className="text-brand-sage-dark">
                  {Math.round((Object.keys(matchedPairs).length / matchingLeftWords.length) * 100)}% Complete
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'scramble' && (
        <div className="space-y-8 animate-fade-in">
          {scrambleCompleted ? (
            /* SCRAMBLE COMPLETED VICTORY SCREEN */
            <div className="max-w-2xl mx-auto bg-gradient-to-b from-white to-brand-sage-light/10 border border-brand-sage/20 rounded-3xl p-8 shadow-sm text-center space-y-6 animate-scale-up">
              <div className="text-5xl animate-bounce">🎖️</div>
              
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-text-dark tracking-tight leading-tight">
                  Sentence Mastery Completed!
                </h3>
                <h4 className="text-lg font-black text-brand-sage-dark dir-rtl">
                  اكتمل تحدي ترتيب الجمل بنجاح! 🌟
                </h4>
                <p className="text-xs text-text-warm-gray font-semibold leading-relaxed max-w-md mx-auto">
                  Fantastic! You have rebuilt all level-appropriate context sentences, reinforcing syntax and correct vocabulary usage.
                </p>
                <p className="text-[11px] text-brand-sage-dark font-extrabold dir-rtl leading-relaxed max-w-md mx-auto">
                  عمل رائع ومثالي! لقد قمت بإعادة ترتيب الجمل وحفظ معاني الكلمات المستهدفة تزامناً مع مستوى الأكاديمية بنجاح.
                </p>
              </div>

              <div className="bg-white border border-brand-sage/20 p-4 rounded-2xl inline-flex items-center gap-6 shadow-inner mx-auto">
                <div className="text-center">
                  <span className="text-[9px] font-black text-text-warm-gray uppercase tracking-wider block">Sentences Arranged</span>
                  <span className="text-lg font-black text-brand-sage-dark">{scrambleItems.length} / {scrambleItems.length}</span>
                </div>
                <div className="h-8 w-px bg-brand-sage/20" />
                <div className="text-center">
                  <span className="text-[9px] font-black text-text-warm-gray uppercase tracking-wider block">Accuracy</span>
                  <span className="text-xs font-black text-brand-sage-dark bg-brand-sage-light border border-brand-sage/20 px-2.5 py-0.5 rounded-full mt-1 inline-block">100% Correct</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-3 max-w-md mx-auto">
                <button
                  onClick={initScrambleChallenge}
                  className="flex-1 bg-white hover:bg-bg-natural border border-border-soft text-text-charcoal px-5 py-3.5 rounded-2xl text-xs font-black transition-all active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Play Again • إعادة اللعب
                </button>
                <button
                  onClick={onCompletePhase}
                  className="flex-1 bg-brand-sage hover:bg-brand-sage-dark text-white px-8 py-3.5 rounded-2xl text-xs font-black shadow-lg transition-all active:scale-95 flex items-center justify-center gap-1.5 animate-pulse"
                >
                  <span>Proceed to Story • الانتقال للقصة</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* ACTIVE SENTENCE SCRAMBLE DRILL */
            <div className="max-w-2xl mx-auto bg-white border border-border-beige rounded-3xl p-6 md:p-8 shadow-sm space-y-6 text-left">
              {/* Header stats */}
              <div className="flex items-center justify-between border-b border-border-soft pb-4">
                <div>
                  <span className="text-[10px] text-text-warm-gray font-black uppercase tracking-wider block">
                    Challenge 4 of 4 • التحدي الرابع من 4
                  </span>
                  <h3 className="text-lg font-black text-text-dark mt-0.5">
                    Sentence Builder • تركيب الجمل وترتيبها
                  </h3>
                </div>
                
                <div className="bg-bg-cream border border-border-soft px-3 py-1.5 rounded-xl text-xs font-black text-text-charcoal">
                  Round • الجولة: <span className="text-brand-sage-dark font-black font-mono">{scrambleIndex + 1}/{scrambleItems.length}</span>
                </div>
              </div>

              {/* Instructions / Core Arabic Meaning */}
              <div className="space-y-4">
                {/* Word display & audio */}
                {scrambleItems[scrambleIndex] && (
                  <div className="bg-[#FAF9F5] rounded-2xl p-5 border border-border-soft space-y-4 relative overflow-hidden">
                    <div className="absolute top-2 left-3 text-[9px] font-black text-text-warm-gray uppercase tracking-wider">
                      Target Word • الكلمة المستهدفة
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-2xl font-black text-text-dark tracking-tight">
                            {scrambleItems[scrambleIndex].word}
                          </h4>
                          <span className="text-xs font-bold text-brand-sage-dark bg-brand-sage-light/60 border border-brand-sage/10 px-2 py-0.5 rounded-md">
                            🗣️ {getArabicPronunciation(scrambleItems[scrambleIndex].word, scrambleItems[scrambleIndex].pronunciation)}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-brand-brown">
                          المعنى بالعربية: <span className="font-extrabold">{scrambleItems[scrambleIndex].arabic}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {/* Pronunciation Speed Selector */}
                        <div className="flex items-center bg-gray-100/85 border border-border-soft rounded-xl p-0.5 text-[10px]">
                          <button
                            type="button"
                            onClick={() => setScrambleSpeed(1.0)}
                            className={`px-2 py-1 rounded-lg font-black transition-all ${
                              scrambleSpeed === 1.0
                                ? "bg-brand-sage text-white shadow-xs"
                                : "text-text-warm-gray hover:text-text-dark"
                            }`}
                            title="Normal Speed • سرعة عادية"
                          >
                            1.0x
                          </button>
                          <button
                            type="button"
                            onClick={() => setScrambleSpeed(0.5)}
                            className={`px-2 py-1 rounded-lg font-black transition-all flex items-center gap-0.5 ${
                              scrambleSpeed === 0.5
                                ? "bg-amber-500 text-white shadow-xs"
                                : "text-text-warm-gray hover:text-text-dark"
                            }`}
                            title="Slow Speed • سرعة بطيئة (0.5x)"
                          >
                            0.5x 🐢
                          </button>
                        </div>

                        <button
                          onClick={() => speakText(scrambleItems[scrambleIndex].example, scrambleSpeed)}
                          className="inline-flex items-center justify-center gap-2 bg-white hover:bg-bg-natural border border-border-soft text-brand-sage-dark px-4 py-2.5 rounded-xl text-xs font-black transition-all shadow-sm active:scale-95 shrink-0"
                        >
                          <Volume2 className="w-4 h-4" />
                          Listen to Sentence • استمع للجملة
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-border-soft/60 pt-4 space-y-1">
                      <span className="block text-[10px] font-black text-text-warm-gray uppercase tracking-wider">
                        Translate this Sentence • ترجم وجَمِّع هذه الجملة
                      </span>
                      <p className="text-base font-extrabold text-emerald-950 text-right dir-rtl leading-relaxed">
                        {scrambleItems[scrambleIndex].exampleArabic}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Selected Slots Area */}
              <div className="space-y-3">
                <label className="block text-xs font-black text-text-warm-gray uppercase tracking-wider">
                  Your Sentence • جملتك الإنجليزية المرتبة
                </label>
                
                <div className="min-h-[72px] bg-bg-cream/40 border-2 border-dashed border-border-beige rounded-2xl p-3 flex flex-wrap items-center gap-2.5">
                  {scrambleSelectedWords.length === 0 ? (
                    <span className="text-xs font-bold text-text-warm-gray/60 italic w-full text-center py-2">
                      Tap the scrambled words below to arrange them here...
                    </span>
                  ) : (
                    scrambleSelectedWords.map((word, idx) => {
                      return (
                        <button
                          key={idx}
                          onClick={() => handleRemoveSelectedWord(word, idx)}
                          className="px-3 py-1.5 bg-brand-sage text-white font-extrabold text-xs rounded-xl shadow-xs border border-brand-sage-dark hover:bg-rose-500 hover:border-rose-600 active:scale-95 transition-all flex items-center gap-1.5 group"
                          title="Remove token"
                        >
                          <span className="font-extrabold">{word}</span>
                          <span className="text-[10px] opacity-70 group-hover:opacity-100 font-bold">×</span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Scrambled Pool Area */}
              <div className="space-y-3">
                <label className="block text-xs font-black text-text-warm-gray uppercase tracking-wider">
                  Scrambled Words • الحروف والكلمات المفككة
                </label>
                
                <div className="flex flex-wrap items-center justify-center gap-2.5 p-4 bg-gray-50/50 border border-border-soft rounded-2xl min-h-[72px]">
                  {scrambleAvailableWords.map((wordObj) => {
                    return (
                      <button
                        key={wordObj.id}
                        disabled={wordObj.isUsed || scrambleSuccess}
                        onClick={() => handleScrambleWordClick(wordObj)}
                        className={`px-3.5 py-2 rounded-2xl font-bold text-xs border transition-all duration-100 flex flex-col items-center gap-1 ${
                          wordObj.isUsed
                            ? "bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed scale-95 opacity-50"
                            : "bg-white border-border-beige text-text-dark hover:border-brand-sage hover:bg-brand-sage-light/20 active:scale-95 shadow-xs"
                        }`}
                      >
                        <span className="text-sm font-extrabold">{wordObj.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action State / Success feedback / Reset Button */}
              <div className="pt-2">
                {scrambleSuccess ? (
                  <div className="space-y-4 animate-scale-up">
                    <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <div className="text-left space-y-1">
                        <p className="text-sm font-black">Perfect Order! • ترتيب مثالي وصحيح ممتاز!</p>
                        <p className="text-xs text-emerald-700 font-extrabold">
                          "{scrambleItems[scrambleIndex].example}"
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => speakText(scrambleItems[scrambleIndex].example, scrambleSpeed)}
                        className="flex-1 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 text-emerald-800 py-3.5 rounded-2xl text-xs font-black transition-all active:scale-95 flex items-center justify-center gap-1.5"
                      >
                        <Volume2 className="w-4 h-4" />
                        Listen to Sentence • استمع للجملة كاملة
                      </button>

                      <button
                        onClick={handleNextScrambleWord}
                        className="flex-1 bg-brand-sage hover:bg-brand-sage-dark text-white py-3.5 rounded-2xl text-xs font-black shadow-md flex items-center justify-center gap-2 transition-all active:scale-95 animate-pulse"
                      >
                        <span>
                          {scrambleIndex < scrambleItems.length - 1 ? "Next Sentence • الجملة التالية" : "Complete Challenge • إنهاء التحدي"}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <button
                      onClick={handleResetScramble}
                      disabled={scrambleSelectedWords.length === 0}
                      className="flex-1 bg-white hover:bg-bg-natural border border-border-soft text-text-charcoal disabled:opacity-50 disabled:cursor-not-allowed py-3.5 rounded-2xl text-xs font-extrabold transition-all active:scale-95 flex items-center justify-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset • إعادة المحاولة
                    </button>
                    <button
                      onClick={() => speakText(scrambleItems[scrambleIndex].example, scrambleSpeed)}
                      className="flex-1 bg-bg-cream hover:bg-bg-cream/80 border border-border-beige text-brand-sage-dark py-3.5 rounded-2xl text-xs font-extrabold transition-all active:scale-95 flex items-center justify-center gap-1.5"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Repeat Sentence • تكرار الجملة
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

