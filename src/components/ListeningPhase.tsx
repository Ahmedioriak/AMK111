/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { StoryData, VocabularyItem, StorySentence } from "../types";
import { speakText, speakWord, preloadAudioTexts } from "../utils/speech";
import { 
  Volume2, Play, Pause, Square, CheckCircle2, 
  XCircle, RefreshCw, ArrowRight, Award, HelpCircle, 
  VolumeX, Headphones, BookOpen, Sparkles, AlertCircle 
} from "lucide-react";

interface ListeningPhaseProps {
  story: StoryData;
  vocabulary: VocabularyItem[];
  onCompletePhase: () => void;
}

// Helper mappings for generating highly similar distractor sentences
const pronounMap: Record<string, { en: string; ar: string }> = {
  "he": { en: "she", ar: "هي" },
  "she": { en: "he", ar: "هو" },
  "i": { en: "we", ar: "نحن" },
  "we": { en: "i", ar: "أنا" },
  "they": { en: "we", ar: "نحن" },
  "you": { en: "they", ar: "هم" },
  "his": { en: "her", ar: "لها" },
  "her": { en: "his", ar: "له" },
  "my": { en: "your", ar: "لك" },
  "your": { en: "my", ar: "لي" },
  "him": { en: "her", ar: "ها" },
  "me": { en: "us", ar: "نا" },
  "us": { en: "them", ar: "هم" },
};

const verbMap: Record<string, { en: string; ar: string }> = {
  "is": { en: "was", ar: "كان" },
  "was": { en: "is", ar: "يكون" },
  "are": { en: "were", ar: "كانوا" },
  "were": { en: "are", ar: "يكونون" },
  "has": { en: "had", ar: "كان لديه" },
  "have": { en: "had", ar: "كان لديه" },
  "had": { en: "has", ar: "لديه" },
  "do": { en: "did", ar: "فعل" },
  "does": { en: "did", ar: "فعل" },
  "did": { en: "does", ar: "يفعل" },
  "go": { en: "went", ar: "ذهب" },
  "goes": { en: "went", ar: "ذهب" },
  "went": { en: "goes", ar: "يذهب" },
  "want": { en: "wanted", ar: "أراد" },
  "wants": { en: "wanted", ar: "أراد" },
  "wanted": { en: "wants", ar: "يريد" },
  "can": { en: "could", ar: "استطاع" },
  "could": { en: "can", ar: "يستطيع" },
  "will": { en: "would", ar: "سوف" },
  "would": { en: "will", ar: "سوف" },
};

const prepMap: Record<string, { en: string; ar: string }> = {
  "to": { en: "for", ar: "لـ / لأجل" },
  "for": { en: "to", ar: "إلى" },
  "in": { en: "on", ar: "على" },
  "on": { en: "in", ar: "في" },
  "at": { en: "in", ar: "في" },
  "with": { en: "without", ar: "بدون" },
  "without": { en: "with", ar: "مع" },
  "from": { en: "to", ar: "إلى" },
  "the": { en: "a", ar: "" },
  "a": { en: "the", ar: "الـ" },
  "an": { en: "the", ar: "الـ" },
  "this": { en: "that", ar: "ذلك" },
  "that": { en: "this", ar: "هذا" },
};

const replaceWordInString = (str: string, targetWord: string, replacementWord: string): string => {
  const escaped = targetWord.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
  const regex = new RegExp(`(^|[^a-zA-Z0-9'])` + escaped + `([^a-zA-Z0-9']|$)`, "i");
  return str.replace(regex, (match, p1, p2) => p1 + replacementWord + p2);
};

const replaceArWordInString = (str: string, targetArWord: string, replacementArWord: string): string => {
  if (!targetArWord || !targetArWord.trim()) return str;
  const target = targetArWord.trim();
  return str.split(/\s+/).map(w => {
    const cleanW = w.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()؟?]/g, "");
    if (cleanW === target) {
      return w.replace(cleanW, replacementArWord);
    }
    // Check common prefixes: و, ف, ب, ك, ل
    const prefixes = ["و", "ف", "ب", "ك", "ل", "لل"];
    for (const prefix of prefixes) {
      if (cleanW.startsWith(prefix) && cleanW.slice(prefix.length) === target) {
        return w.replace(target, replacementArWord);
      }
    }
    return w;
  }).join(" ");
};

const reconstructSentence = (
  sentence: StorySentence,
  modifyIndex: number,
  newEn: string,
  newAr: string
): { text: string; ar: string } => {
  const originalWords = sentence.words || [];
  const origEn = originalWords[modifyIndex]?.en || "";
  const origAr = originalWords[modifyIndex]?.ar || "";

  let finalEn = newEn;
  if (origEn && origEn[0] === origEn[0].toUpperCase()) {
    finalEn = newEn.charAt(0).toUpperCase() + newEn.slice(1);
  }

  const text = replaceWordInString(sentence.english, origEn, finalEn);
  const ar = replaceArWordInString(sentence.arabic, origAr, newAr);

  return { text, ar };
};

function generateSimilarSentences(
  sentence: StorySentence,
  vocabulary: VocabularyItem[]
): Array<{ text: string; ar: string }> {
  const distractors: Array<{ text: string; ar: string }> = [];
  const wordsInSentence = sentence.words || [];
  if (wordsInSentence.length === 0) return [];

  const normalize = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9']/g, "");
  const seenTexts = new Set<string>([normalize(sentence.english)]);
  
  const mutations: Array<{ text: string; ar: string; priority: number }> = [];

  // 1. Vocabulary words swap (highly relevant to the lesson)
  wordsInSentence.forEach((token, idx) => {
    const tokenNorm = normalize(token.en);
    const matchingVocab = vocabulary.find(v => normalize(v.word) === tokenNorm);
    if (matchingVocab) {
      const otherVocabs = vocabulary.filter(v => normalize(v.word) !== tokenNorm);
      otherVocabs.forEach(otherV => {
        const mutated = reconstructSentence(sentence, idx, otherV.word, otherV.arabic);
        mutations.push({ ...mutated, priority: 10 });
      });
    }
  });

  // 2. Grammatical swaps
  wordsInSentence.forEach((token, idx) => {
    const tokenLower = token.en.toLowerCase();
    
    if (pronounMap[tokenLower]) {
      const map = pronounMap[tokenLower];
      mutations.push({
        ...reconstructSentence(sentence, idx, map.en, map.ar),
        priority: 8
      });
    }

    if (verbMap[tokenLower]) {
      const map = verbMap[tokenLower];
      mutations.push({
        ...reconstructSentence(sentence, idx, map.en, map.ar),
        priority: 7
      });
    }

    if (prepMap[tokenLower]) {
      const map = prepMap[tokenLower];
      mutations.push({
        ...reconstructSentence(sentence, idx, map.en, map.ar),
        priority: 6
      });
    }
  });

  // 3. Morphological variations (plurality, tense, gerunds)
  wordsInSentence.forEach((token, idx) => {
    const tokenLower = token.en.toLowerCase();
    if (tokenLower.length > 3) {
      if (tokenLower.endsWith("s")) {
        const singular = token.en.slice(0, -1);
        mutations.push({
          ...reconstructSentence(sentence, idx, singular, token.ar),
          priority: 5
        });
      } else {
        const plural = token.en + "s";
        mutations.push({
          ...reconstructSentence(sentence, idx, plural, token.ar),
          priority: 5
        });
      }

      if (tokenLower.endsWith("ed")) {
        const base = token.en.slice(0, -2);
        mutations.push({
          ...reconstructSentence(sentence, idx, base, token.ar),
          priority: 4
        });
        mutations.push({
          ...reconstructSentence(sentence, idx, base + "ing", token.ar),
          priority: 4
        });
      }

      if (tokenLower.endsWith("ing")) {
        const base = token.en.slice(0, -3);
        mutations.push({
          ...reconstructSentence(sentence, idx, base, token.ar),
          priority: 4
        });
        mutations.push({
          ...reconstructSentence(sentence, idx, base + "ed", token.ar),
          priority: 4
        });
      }
    }
  });

  mutations.sort((a, b) => {
    if (b.priority !== a.priority) {
      return b.priority - a.priority;
    }
    return 0.5 - Math.random();
  });

  for (const m of mutations) {
    const textNorm = normalize(m.text);
    if (!seenTexts.has(textNorm) && m.text.trim() !== "" && m.ar.trim() !== "") {
      seenTexts.add(textNorm);
      distractors.push(m);
      if (distractors.length >= 2) break;
    }
  }

  // 4. Fallback on-the-fly letter typos if we couldn't produce enough mutations
  if (distractors.length < 2) {
    wordsInSentence.forEach((token, idx) => {
      if (distractors.length < 2 && token.en.length > 4) {
        const word = token.en;
        let typo = word;
        if (word.includes("e")) typo = word.replace("e", "a");
        else if (word.includes("a")) typo = word.replace("a", "o");
        else if (word.includes("o")) typo = word.replace("o", "i");
        else if (word.includes("i")) typo = word.replace("i", "e");
        else typo = word + "s";

        const mutated = reconstructSentence(sentence, idx, typo, token.ar);
        const textNorm = normalize(mutated.text);
        if (!seenTexts.has(textNorm)) {
          seenTexts.add(textNorm);
          distractors.push(mutated);
        }
      }
    });
  }

  return distractors;
}

export default function ListeningPhase({ story, vocabulary = [], onCompletePhase }: ListeningPhaseProps) {
  // Activity Selection
  const [activeTab, setActiveTab] = useState<"player" | "quiz" | "dictation">("player");

  // Story Audio Player State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(0.7);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Quiz State
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState<number | null>(null);
  const [isQuizCorrect, setIsQuizCorrect] = useState<boolean | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizOptions, setQuizOptions] = useState<Array<{ text: string; ar: string }>>([]);
  const [quizSpeed, setQuizSpeed] = useState<number>(1.0);

  // Dictation State
  const [dictationIndex, setDictationIndex] = useState(0);
  const [dictationInput, setDictationInput] = useState("");
  const [isDictationChecked, setIsDictationChecked] = useState(false);
  const [isDictationCorrect, setIsDictationCorrect] = useState<boolean | null>(null);
  const [dictationScore, setDictationScore] = useState(0);
  const [dictationSpeed, setDictationSpeed] = useState<number>(1.0);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Levenshtein distance helper to calculate exact letter typos
  const getEditDistance = (a: string = "", b: string = ""): number => {
    const strA = a || "";
    const strB = b || "";
    const dp = Array.from({ length: strA.length + 1 }, () => Array(strB.length + 1).fill(0));
    for (let i = 0; i <= strA.length; i++) dp[i][0] = i;
    for (let j = 0; j <= strB.length; j++) dp[0][j] = j;

    for (let i = 1; i <= strA.length; i++) {
      for (let j = 1; j <= strB.length; j++) {
        if (strA[i - 1] === strB[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = Math.min(
            dp[i - 1][j] + 1,    // deletion
            dp[i][j - 1] + 1,    // insertion
            dp[i - 1][j - 1] + 1 // substitution
          );
        }
      }
    }
    return dp[strA.length][strB.length];
  };

  const [dictationResult, setDictationResult] = useState<"correct" | "almost" | "incorrect" | null>(null);
  const [dictationErrorCount, setDictationErrorCount] = useState<number>(0);

  // Generate quiz options whenever quizIndex changes
  useEffect(() => {
    const sentences = story?.sentences || [];
    if (sentences.length === 0) return;
    const currentSentence = sentences[quizIndex % sentences.length];
    if (!currentSentence) return;
    
    // Create choices with the correct answer first
    const choices = [{ text: currentSentence.english, ar: currentSentence.arabic }];
    
    // Generate highly similar distractor sentences
    const smartDistractors = generateSimilarSentences(currentSentence, vocabulary || []);
    
    // Push the smart distractors we successfully generated
    smartDistractors.forEach(dist => {
      choices.push({ text: dist.text, ar: dist.ar });
    });
    
    // Robust fallback: if we couldn't generate 2 distractors (total 3 options),
    // fill up the options list using other sentences from the story
    if (choices.length < 3) {
      const otherSentences = sentences.filter((_, idx) => idx !== (quizIndex % sentences.length));
      const shuffledOthers = [...otherSentences].sort(() => 0.5 - Math.random());
      
      for (let i = 0; i < shuffledOthers.length && choices.length < 3; i++) {
        const otherText = shuffledOthers[i].english;
        // Make sure it's not a duplicate text
        if (!choices.some(c => c.text.toLowerCase() === otherText.toLowerCase())) {
          choices.push({
            text: shuffledOthers[i].english,
            ar: shuffledOthers[i].arabic
          });
        }
      }
    }

    // Shuffle choices
    setQuizOptions(choices.sort(() => 0.5 - Math.random()));
    setSelectedQuizAnswer(null);
    setIsQuizCorrect(null);
  }, [quizIndex, story?.sentences, vocabulary]);

  // Preload audio texts for zero-delay instant response in listening phase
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

  // Audio Player Handlers
  const handlePlayStory = () => {
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      setIsPaused(false);
      return;
    }

    setIsPlaying(true);
    setIsPaused(false);

    const utterance = speakText(
      story?.text || "",
      speed,
      undefined,
      () => {
        setIsPlaying(false);
        setIsPaused(false);
      },
      () => {
        setIsPlaying(false);
        setIsPaused(false);
      }
    );

    utteranceRef.current = utterance;
  };

  const handlePauseStory = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
      setIsPaused(true);
    }
  };

  const handleStopStory = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setIsPaused(false);
    }
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    handleStopStory();
    setTimeout(() => {
      setIsPlaying(true);
      setIsPaused(false);
      const utterance = speakText(
        story?.text || "",
        newSpeed,
        undefined,
        () => {
          setIsPlaying(false);
          setIsPaused(false);
        },
        () => {
          setIsPlaying(false);
          setIsPaused(false);
        }
      );
      utteranceRef.current = utterance;
    }, 100);
  };

  // Quiz Handlers
  const handleQuizSpeedChange = (newSpeed: number) => {
    setQuizSpeed(newSpeed);
    const sentences = story?.sentences || [];
    if (sentences.length > 0) {
      const currentSentence = sentences[quizIndex % sentences.length];
      if (currentSentence) speakText(currentSentence.english, newSpeed);
    }
  };

  const playQuizSentence = () => {
    const sentences = story?.sentences || [];
    if (sentences.length === 0) return;
    const currentSentence = sentences[quizIndex % sentences.length];
    if (currentSentence) speakText(currentSentence.english, quizSpeed);
  };

  const handleQuizAnswer = (index: number) => {
    if (selectedQuizAnswer !== null) return; // Answered already
    
    setSelectedQuizAnswer(index);
    const sentences = story?.sentences || [];
    const correctSentence = sentences[quizIndex % sentences.length];
    if (!correctSentence || !quizOptions[index]) return;
    const isCorrect = quizOptions[index].text === correctSentence.english;
    setIsQuizCorrect(isCorrect);
    
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }
  };

  const nextQuizQuestion = () => {
    const sentences = story?.sentences || [];
    if (quizIndex + 1 < sentences.length) {
      setQuizIndex(prev => prev + 1);
    } else {
      // Finished all sentences, go to dictation tab
      setActiveTab("dictation");
    }
  };

  // Dictation Handlers
  const handleDictationSpeedChange = (newSpeed: number) => {
    setDictationSpeed(newSpeed);
    if (vocabulary && vocabulary.length > 0) {
      const currentVocab = vocabulary[dictationIndex % vocabulary.length];
      if (currentVocab) speakText(currentVocab.word, newSpeed);
    }
  };

  const playDictationWord = () => {
    if (!vocabulary || vocabulary.length === 0) return;
    const currentVocab = vocabulary[dictationIndex % vocabulary.length];
    if (currentVocab) speakText(currentVocab.word, dictationSpeed);
  };

  const checkDictation = () => {
    if (isDictationChecked) return;
    if (!vocabulary || vocabulary.length === 0) return;
    
    const currentVocab = vocabulary[dictationIndex % vocabulary.length];
    if (!currentVocab) return;
    const cleanInput = dictationInput.trim().toLowerCase().replace(/[^a-z0-9']/g, "");
    const cleanWord = currentVocab.word.toLowerCase().replace(/[^a-z0-9']/g, "");
    
    const errors = getEditDistance(cleanInput, cleanWord);
    setDictationErrorCount(errors);

    let result: "correct" | "almost" | "incorrect" = "incorrect";

    if (cleanWord.length <= 4) {
      // Short words: any error is incorrect (red)
      if (errors === 0) {
        result = "correct";
      } else {
        result = "incorrect";
      }
    } else {
      // Longer words: tolerance rules
      if (errors === 0 || errors === 1) {
        result = "correct"; // 1 error is accepted (green)
      } else if (errors === 2) {
        result = "almost"; // 2 errors is almost (yellow)
      } else {
        result = "incorrect"; // more than 2 is incorrect (red)
      }
    }

    setDictationResult(result);
    setIsDictationCorrect(result === "correct");
    setIsDictationChecked(true);
    
    if (result === "correct") {
      setDictationScore(prev => prev + 1);
    }
  };

  const nextDictationQuestion = () => {
    setDictationInput("");
    setIsDictationChecked(false);
    setIsDictationCorrect(null);
    setDictationResult(null);
    setDictationErrorCount(0);
    
    if (vocabulary && dictationIndex + 1 < vocabulary.length) {
      setDictationIndex(prev => prev + 1);
    } else {
      // Completed dictation, proceed to next phase!
      onCompletePhase();
    }
  };

  return (
    <div id="listening-phase-container" className="space-y-8 animate-fade-in">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-soft pb-6">
        <div>
          <h2 className="text-2xl font-bold text-text-dark flex items-center gap-2">
            <span>Phase 1: Immersive Listening • الاستماع والانغماس</span>
            <span className="text-xs bg-bg-cream border border-border-beige text-brand-brown px-2.5 py-1 rounded-full font-extrabold">
              10 Minutes
            </span>
          </h2>
          <p className="text-sm text-text-warm-gray mt-1 font-semibold">
            Train your ears to understand native English pronunciation through story listening, audio quizzes, and dictation.
          </p>
          <p className="text-xs text-brand-sage font-bold mt-1 dir-rtl text-right">
            درّب مهارات الاستماع لديك من خلال الاستماع للقصة، حل اختبارات الفهم السمعي، وتحديات الإملاء وتطابق الحروف.
          </p>
        </div>

        {/* Tab Selectors */}
        <div className="w-full sm:w-auto flex overflow-x-auto whitespace-nowrap scrollbar-none bg-bg-cream p-1 rounded-2xl shrink-0 self-start md:self-center border border-border-beige -mx-4 px-4 sm:mx-0 sm:px-1">
          {[
            { id: "player", label: "Story Player", ar: "مشغل القصة" },
            { id: "quiz", label: "Audio Quiz", ar: "اختبار فهم" },
            { id: "dictation", label: "Dictation", ar: "تحدي الإملاء" }
          ].map((tab) => (
            <button
              id={`listening-tab-${tab.id}`}
              key={tab.id}
              onClick={() => {
                handleStopStory();
                setActiveTab(tab.id as any);
              }}
              className={`flex-1 sm:flex-initial shrink-0 min-w-[105px] flex flex-col items-center px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? "bg-white text-text-dark border border-border-soft shadow-sm"
                  : "text-text-warm-gray hover:text-text-dark"
              }`}
            >
              <span>{tab.label}</span>
              <span className="text-[9px] font-semibold opacity-80 mt-0.5">{tab.ar}</span>
            </button>
          ))}
        </div>
      </div>

      {/* VIEWPORT AREA */}
      <div className="bg-white border border-border-soft rounded-3xl p-6 md:p-8 shadow-sm">
        
        {/* TAB 1: STORY PLAYER */}
        {activeTab === "player" && (
          <div className="space-y-6 text-center max-w-2xl mx-auto py-4">
            <div className="w-20 h-20 bg-brand-sage-light text-brand-sage rounded-full flex items-center justify-center mx-auto animate-pulse">
              <Headphones className="w-10 h-10" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-text-dark">
                {story.title}
              </h3>
              <p className="text-sm text-text-warm-gray font-semibold leading-relaxed">
                {story.arabicTitle}
              </p>
            </div>

            <div className="bg-bg-cream/40 border border-border-soft rounded-2xl p-6 leading-relaxed text-text-charcoal font-medium text-base text-left select-none relative overflow-hidden">
              <p className="filter blur-[3px] select-none opacity-40">
                {story.text}
              </p>
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/10 backdrop-blur-[1px] p-4 text-center">
                <span className="bg-brand-sage text-white text-xs font-black px-3 py-1.5 rounded-full shadow-sm">
                  Focus on Listening • تركيز سماعي كامل
                </span>
                <p className="text-xs text-text-charcoal font-bold mt-3 max-w-md">
                  Keep your eyes closed or look away. Listen to the entire scenario and try to picture the scene.
                </p>
                <p className="text-[11px] text-brand-brown font-bold mt-1 dir-rtl">
                  أغلق عينيك وركّز سمعك. استمع إلى القصة كاملة وتخيّل السياق والموقف.
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col items-center gap-4 pt-4 border-t border-border-soft">
              <div className="flex items-center gap-4 justify-center">
                <button
                  onClick={handleStopStory}
                  className="p-3.5 bg-bg-cream hover:bg-white text-text-charcoal border border-border-soft rounded-full transition-all active:scale-95 shadow-sm"
                  title="Stop"
                >
                  <Square className="w-4 h-4 fill-text-charcoal" />
                </button>

                {isPlaying ? (
                  <button
                    onClick={handlePauseStory}
                    className="p-5 bg-brand-sage hover:bg-brand-sage-dark text-white rounded-full transition-all active:scale-95 shadow-md hover:shadow-lg scale-110"
                    title="Pause"
                  >
                    <Pause className="w-6 h-6 fill-white" />
                  </button>
                ) : (
                  <button
                    onClick={handlePlayStory}
                    className="p-5 bg-brand-sage hover:bg-brand-sage-dark text-white rounded-full transition-all active:scale-95 shadow-md hover:shadow-lg scale-110"
                    title="Play"
                  >
                    <Play className="w-6 h-6 fill-white ml-0.5" />
                  </button>
                )}

                <div className="flex flex-wrap items-center justify-center gap-1.5 bg-bg-cream border border-border-beige p-1.5 rounded-2xl">
                  <span className="text-[11px] font-black text-brand-sage-dark px-2">Speed • السرعة:</span>
                  {[
                    { value: 0.5, label: "0.5x 🐢" },
                    { value: 0.7, label: "0.7x" },
                    { value: 0.85, label: "0.85x" },
                    { value: 1.0, label: "1.0x" },
                    { value: 1.2, label: "1.2x 🐇" },
                  ].map((sObj) => (
                    <button
                      key={sObj.value}
                      type="button"
                      onClick={() => handleSpeedChange(sObj.value)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        speed === sObj.value
                          ? "bg-brand-sage text-white shadow-xs"
                          : "bg-white/80 text-text-warm-gray hover:text-text-dark hover:bg-white border border-border-soft"
                      }`}
                    >
                      {sObj.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end w-full pt-4">
                <button
                  onClick={() => setActiveTab("quiz")}
                  className="flex items-center gap-2 bg-brand-sage hover:bg-brand-sage-dark text-white py-3 px-6 rounded-xl text-xs font-black shadow-sm"
                >
                  Go to Quiz • اذهب للاختبار السمعي
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COMPREHENSION QUIZ */}
        {activeTab === "quiz" && (
          <div className="space-y-6 max-w-2xl mx-auto py-2">
            <div className="flex items-center justify-between border-b border-border-soft pb-4">
              <span className="text-xs font-black text-text-warm-gray uppercase tracking-wider">
                Question {quizIndex + 1} of {story.sentences.length}
              </span>
              <span className="text-xs font-extrabold bg-brand-sage-light text-brand-sage-dark px-3 py-1 rounded-full">
                Quiz Score: {quizScore} / {story.sentences.length}
              </span>
            </div>

            <div className="text-center space-y-4 py-4 flex flex-col items-center">
              {/* Pronunciation Speed Selector */}
              <div className="inline-flex flex-wrap items-center justify-center bg-bg-cream/70 border border-border-beige rounded-2xl p-1 text-xs mx-auto mb-2 shadow-xs gap-1">
                <span className="text-[11px] font-black text-brand-sage-dark px-2.5">Speed • السرعة:</span>
                {[
                  { value: 0.5, label: "0.5x 🐢" },
                  { value: 0.75, label: "0.75x" },
                  { value: 1.0, label: "1.0x" },
                  { value: 1.25, label: "1.25x 🐇" },
                ].map((sObj) => (
                  <button
                    key={sObj.value}
                    type="button"
                    onClick={() => handleQuizSpeedChange(sObj.value)}
                    className={`px-3 py-1.5 rounded-xl font-black transition-all cursor-pointer ${
                      quizSpeed === sObj.value
                        ? "bg-brand-sage text-white shadow-xs"
                        : "text-text-warm-gray hover:text-text-dark bg-white/70 hover:bg-white"
                    }`}
                  >
                    {sObj.label}
                  </button>
                ))}
              </div>

              <button
                onClick={playQuizSentence}
                className="mx-auto flex items-center gap-2 px-6 py-4 bg-brand-sage hover:bg-brand-sage-dark text-white rounded-2xl shadow transition-all md:hover:scale-105 active:scale-95 group font-bold text-sm"
              >
                <Volume2 className="w-5 h-5 md:group-hover:scale-110 transition-transform" />
                Click to Hear Sentence • اضغط للاستماع للجملة
              </button>
              <p className="text-[11px] text-text-warm-gray font-bold">
                Listen carefully, then identify the correct sentence or translation below.
              </p>
            </div>

            {/* Answer Options */}
            <div className="space-y-3.5">
              {quizOptions.map((opt, index) => {
                const isSelected = selectedQuizAnswer === index;
                const correctSentence = story.sentences[quizIndex % story.sentences.length];
                const isThisCorrect = opt.text === correctSentence.english;
                
                let btnStyle = "border-border-soft bg-white hover:bg-bg-cream hover:border-brand-sage/40";
                
                if (selectedQuizAnswer !== null) {
                  if (isThisCorrect) {
                    btnStyle = "border-emerald-200 bg-emerald-50/50 text-emerald-900";
                  } else if (isSelected) {
                    btnStyle = "border-rose-200 bg-rose-50/50 text-rose-900";
                  } else {
                    btnStyle = "border-border-soft bg-white opacity-60";
                  }
                }

                return (
                  <button
                    key={index}
                    disabled={selectedQuizAnswer !== null}
                    onClick={() => handleQuizAnswer(index)}
                    className={`w-full p-4 border rounded-2xl flex items-start justify-between gap-4 text-left transition-all ${btnStyle}`}
                  >
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-extrabold leading-relaxed">
                        {opt.text}
                      </p>
                      <p className="text-xs font-bold text-brand-brown/80 dir-rtl text-right">
                        {opt.ar}
                      </p>
                    </div>

                    {selectedQuizAnswer !== null && (
                      <div className="shrink-0 mt-1">
                        {isThisCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        ) : isSelected ? (
                          <XCircle className="w-5 h-5 text-rose-600" />
                        ) : null}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedQuizAnswer !== null && (
              <div className="pt-6 flex justify-end">
                <button
                  onClick={nextQuizQuestion}
                  className="flex items-center gap-1.5 bg-brand-sage hover:bg-brand-sage-dark text-white py-3 px-6 rounded-xl text-xs font-black shadow-sm"
                >
                  {quizIndex + 1 < story.sentences.length ? "Next Question • السؤال التالي" : "Proceed to Dictation • تحدي الإملاء"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: DICTATION CHALENGE */}
        {activeTab === "dictation" && (
          <div className="space-y-6 max-w-2xl mx-auto py-2 text-center">
            <div className="flex items-center justify-between border-b border-border-soft pb-4 text-left">
              <span className="text-xs font-black text-text-warm-gray uppercase tracking-wider">
                Word {dictationIndex + 1} of {vocabulary.length}
              </span>
              <span className="text-xs font-extrabold bg-brand-sage-light text-brand-sage-dark px-3 py-1 rounded-full">
                Spelling Score: {dictationScore} / {vocabulary.length}
              </span>
            </div>

            <div className="py-6 space-y-4 flex flex-col items-center">
              {/* Pronunciation Speed Selector */}
              <div className="inline-flex flex-wrap items-center justify-center bg-[#FAF9F5] border border-border-beige rounded-2xl p-1 text-xs mx-auto mb-2 shadow-xs gap-1">
                <span className="text-[11px] font-black text-brand-brown px-2.5">Speed • السرعة:</span>
                {[
                  { value: 0.5, label: "0.5x 🐢" },
                  { value: 0.75, label: "0.75x" },
                  { value: 1.0, label: "1.0x" },
                  { value: 1.25, label: "1.25x 🐇" },
                ].map((sObj) => (
                  <button
                    key={sObj.value}
                    type="button"
                    onClick={() => handleDictationSpeedChange(sObj.value)}
                    className={`px-3 py-1.5 rounded-xl font-black transition-all cursor-pointer ${
                      dictationSpeed === sObj.value
                        ? "bg-brand-brown text-white shadow-xs"
                        : "text-text-warm-gray hover:text-text-dark bg-white/70 hover:bg-white"
                    }`}
                  >
                    {sObj.label}
                  </button>
                ))}
              </div>

              <button
                onClick={playDictationWord}
                className="mx-auto flex items-center gap-2 px-6 py-4 bg-brand-brown hover:bg-brand-brown/90 text-white rounded-2xl shadow transition-all md:hover:scale-105 active:scale-95 group font-bold text-sm"
              >
                <Volume2 className="w-5 h-5 md:group-hover:scale-110 transition-transform" />
                Listen to the Target Word • استمع للكلمة المستهدفة
              </button>
              <p className="text-xs text-text-warm-gray font-semibold">
                Type the word you hear. Pay attention to phonetic sounds and spelling!
              </p>
              <p className="text-xs text-brand-sage font-bold dir-rtl">
                اكتب الكلمة التي سمعتها بشكل صحيح. ركز جيداً في مخارج الحروف.
              </p>
            </div>

            {/* Dictation Input Form */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                checkDictation();
              }}
              className="space-y-4 max-w-md mx-auto"
            >
              <input
                type="text"
                value={dictationInput}
                disabled={isDictationChecked}
                onChange={(e) => setDictationInput(e.target.value)}
                placeholder="Type what you hear..."
                className="w-full text-center px-4 py-3.5 border-2 border-border-beige focus:border-brand-sage rounded-2xl font-mono text-lg font-bold shadow-sm focus:outline-none focus:ring-0 uppercase transition-all"
                autoFocus
              />

              {!isDictationChecked ? (
                <button
                  type="submit"
                  disabled={!dictationInput.trim()}
                  className="w-full bg-brand-sage hover:bg-brand-sage-dark disabled:opacity-40 text-white py-3 px-6 rounded-xl text-xs font-black shadow-sm transition-all"
                >
                  Check Spelling • التحقق من الإملاء
                </button>
              ) : (
                <div className="space-y-4 animate-scale-up">
                  {dictationResult === "correct" && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2 text-emerald-900 text-sm font-extrabold text-left">
                      <div className="flex items-center gap-2 text-emerald-800 font-black">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        {dictationErrorCount === 0 ? "Perfect Spelling! ممتاز، الإملاء صحيح!" : "Correct Spelling with minor typo! مقبول، خطأ بسيط جداً في حرف واحد!"}
                      </div>
                      <p className="text-xs text-emerald-700 font-semibold pl-7">
                        You typed: <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-emerald-100 font-bold uppercase">{dictationInput}</span>
                      </p>
                      {dictationErrorCount > 0 && (
                        <p className="text-xs text-emerald-800 font-extrabold pl-7">
                          Correct Word: <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-emerald-200 font-bold uppercase">{(vocabulary && vocabulary.length > 0 ? vocabulary[dictationIndex % vocabulary.length]?.word : "")}</span>
                        </p>
                      )}
                      <p className="text-xs text-brand-brown font-bold pl-7 dir-rtl text-right">
                        ترجمة الكلمة: {(vocabulary && vocabulary.length > 0 ? vocabulary[dictationIndex % vocabulary.length]?.arabic : "")}
                      </p>
                    </div>
                  )}

                  {dictationResult === "almost" && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-2 text-amber-900 text-sm font-extrabold text-left animate-pulse">
                      <div className="flex items-center gap-2 text-amber-800 font-black">
                        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                        Almost Correct (2 typos)! قريب جداً من الإجابة الصحيحة (خطأين)!
                      </div>
                      <p className="text-xs text-amber-700 font-semibold pl-7">
                        You typed: <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-amber-100 font-bold uppercase">{dictationInput}</span>
                      </p>
                      <p className="text-xs text-amber-800 font-extrabold pl-7">
                        Correct Word: <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-amber-200 font-bold uppercase">{(vocabulary && vocabulary.length > 0 ? vocabulary[dictationIndex % vocabulary.length]?.word : "")}</span>
                      </p>
                      <p className="text-xs text-brand-brown font-bold pl-7 dir-rtl text-right">
                        ترجمة الكلمة: {(vocabulary && vocabulary.length > 0 ? vocabulary[dictationIndex % vocabulary.length]?.arabic : "")}
                      </p>
                    </div>
                  )}

                  {dictationResult === "incorrect" && (
                    <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl space-y-2 text-rose-900 text-sm font-extrabold text-left">
                      <div className="flex items-center gap-2 text-rose-800 font-black">
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                        Incorrect spelling • خطأ إملائي
                      </div>
                      <p className="text-xs text-rose-700 font-semibold pl-7">
                        You typed: <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-rose-100 font-bold uppercase">{dictationInput}</span>
                      </p>
                      <p className="text-xs text-emerald-800 font-extrabold pl-7">
                        Correct Word: <span className="font-mono bg-white px-1.5 py-0.5 rounded border border-emerald-200 font-bold uppercase">{(vocabulary && vocabulary.length > 0 ? vocabulary[dictationIndex % vocabulary.length]?.word : "")}</span>
                      </p>
                      <p className="text-xs text-brand-brown font-bold pl-7 dir-rtl text-right">
                        ترجمة الكلمة: {(vocabulary && vocabulary.length > 0 ? vocabulary[dictationIndex % vocabulary.length]?.arabic : "")}
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={nextDictationQuestion}
                    className="w-full flex items-center justify-center gap-2 bg-brand-sage hover:bg-brand-sage-dark text-white py-3 px-6 rounded-xl text-xs font-black shadow-sm transition-all"
                  >
                    {dictationIndex + 1 < vocabulary.length ? (
                      <>
                        Next Word • الكلمة التالية
                        <ArrowRight className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        Finish Phase 1 & Proceed • إنهاء المرحلة والاستمرار
                        <CheckCircle2 className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
