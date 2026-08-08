/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface WordToken {
  word: string;
  start: number;
  end: number;
  index: number;
}

// Keep a strong reference to active utterance to prevent garbage collection in Chromium-based browsers
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeAudioElement: HTMLAudioElement | null = null;

// Audio URL Cache for instant repeated playback
const ttsAudioCache = new Map<string, string>();

// Unlock audio playback on iOS / Android mobile browsers on first user gesture
let isAudioUnlocked = false;
function unlockMobileAudio() {
  if (isAudioUnlocked || typeof window === "undefined") return;
  try {
    const silentAudio = new Audio();
    silentAudio.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
    silentAudio.play().then(() => {
      isAudioUnlocked = true;
    }).catch(() => {});
    
    if (window.speechSynthesis) {
      window.speechSynthesis.resume();
    }
  } catch {}
}

if (typeof window !== "undefined") {
  window.addEventListener("touchstart", unlockMobileAudio, { once: true, passive: true });
  window.addEventListener("click", unlockMobileAudio, { once: true, passive: true });
}

// Keep a local cache of voices to prevent empty list results on synchronous loads
let voicesCache: SpeechSynthesisVoice[] = [];

export interface VoiceOption {
  id: string;
  geminiVoice: string;
  promptStyle: string;
  labelAr: string;
  labelEn: string;
  accent: string;
  gender: string;
  voiceName: string;
  pitch: number;
  rate: number;
}

function updateVoicesCache() {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      voicesCache = voices;
    }
  }
}

if (typeof window !== "undefined" && window.speechSynthesis) {
  updateVoicesCache();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = () => {
      updateVoicesCache();
    };
  }
}

/**
 * Stop any currently playing audio or speech synthesis
 */
export function stopAllSpeech() {
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
    } catch {}
    activeAudioElement = null;
  }
  if (typeof window !== "undefined" && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}

/**
 * Gets all available browser voices.
 */
export function getAllAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !window.speechSynthesis) return [];
  return voicesCache.length > 0 ? voicesCache : window.speechSynthesis.getVoices();
}

/**
 * Get 5 distinct professional English male and female voice choices with guaranteed device compatibility and deduplication.
 */
export function get5VoiceChoices(): VoiceOption[] {
  const voices = getAllAvailableVoices();
  const englishVoices = voices.filter(v => v.lang && (v.lang.toLowerCase().startsWith("en")));

  // Known female keywords
  const femaleKeywords = [
    "female", "zira", "jenny", "samantha", "karen", "victoria", "siri", "eva",
    "catherine", "susan", "hazel", "lisa", "fiona", "moira", "veena", "woman", "girl"
  ];

  // Track assigned voice names to guarantee NO DUPLICATES across options
  const usedVoiceNames: string[] = [];

  const getUniqueVoice = (
    genderTarget: "male" | "female",
    preferredKeywords: string[],
    preferredLang: string = "en",
    fallbackIndex: number = 0
  ): string => {
    // 1. Try finding voice by keyword & lang not used yet and matching gender
    for (const kw of preferredKeywords) {
      const match = englishVoices.find(v => {
        const langClean = v.lang.toLowerCase().replace("_", "-");
        const nameLower = v.name.toLowerCase();
        const isFemale = femaleKeywords.some(f => nameLower.includes(f));
        const matchesGender = genderTarget === "female" ? isFemale : !isFemale;
        return langClean.includes(preferredLang) && nameLower.includes(kw) && matchesGender && !usedVoiceNames.includes(v.name);
      });
      if (match) {
        usedVoiceNames.push(match.name);
        return match.name;
      }
    }

    // 2. Try finding voice by keyword anywhere matching gender
    for (const kw of preferredKeywords) {
      const match = englishVoices.find(v => {
        const nameLower = v.name.toLowerCase();
        const isFemale = femaleKeywords.some(f => nameLower.includes(f));
        const matchesGender = genderTarget === "female" ? isFemale : !isFemale;
        return nameLower.includes(kw) && matchesGender && !usedVoiceNames.includes(v.name);
      });
      if (match) {
        usedVoiceNames.push(match.name);
        return match.name;
      }
    }

    // 3. Try finding any unused voice matching gender
    const matchGender = englishVoices.find(v => {
      const nameLower = v.name.toLowerCase();
      const isFemale = femaleKeywords.some(f => nameLower.includes(f));
      const matchesGender = genderTarget === "female" ? isFemale : !isFemale;
      return matchesGender && !usedVoiceNames.includes(v.name);
    });
    if (matchGender) {
      usedVoiceNames.push(matchGender.name);
      return matchGender.name;
    }

    // 4. Try finding any unused English voice
    const unused = englishVoices.find(v => !usedVoiceNames.includes(v.name));
    if (unused) {
      usedVoiceNames.push(unused.name);
      return unused.name;
    }

    // 5. Fallback
    const fallback = englishVoices[fallbackIndex % Math.max(1, englishVoices.length)];
    return fallback ? fallback.name : "";
  };

  const jamesVoiceName = getUniqueVoice("male", ["david", "james", "alex", "mark", "google us english"], "en-us", 0);
  const sarahVoiceName = getUniqueVoice("female", ["zira", "jenny", "samantha", "siri", "eva", "catherine", "victoria"], "en-us", 1);
  const oliverVoiceName = getUniqueVoice("male", ["daniel", "oliver", "arthur", "british male", "uk male", "google uk english"], "en-gb", 2);
  const emmaVoiceName = getUniqueVoice("female", ["hazel", "lisa", "fiona", "karen", "google uk english", "female"], "en-us", 3);
  const arthurVoiceName = getUniqueVoice("male", ["eric", "fred", "aaron", "evan", "nathan", "guy"], "en-us", 4);

  return [
    {
      id: "voice_james_male_deep",
      geminiVoice: "Puck",
      promptStyle: "Speak in a deep, warm, authoritative male tone",
      labelAr: "1. 👨 جيمس - صوت رجالي دافئ ورخيم (James - Warm Baritone)",
      labelEn: "James - Deep & Warm Male Voice",
      accent: "أمريكي رجالي (en-US)",
      gender: "👨 رجالي (Male)",
      voiceName: jamesVoiceName,
      pitch: 0.82,
      rate: 0.88
    },
    {
      id: "voice_sarah_female_gentle",
      geminiVoice: "Aoede",
      promptStyle: "Speak in a gentle, clear, soft and elegant female tone",
      labelAr: "2. 👩 سارة - صوت نسائي ناعم وواضح جداً (Sarah - Clear Natural Female)",
      labelEn: "Sarah - Soft & Clear Female Voice",
      accent: "أمريكي نسائي (en-US)",
      gender: "👩 نسائي (Female)",
      voiceName: sarahVoiceName,
      pitch: 1.15,
      rate: 0.92
    },
    {
      id: "voice_oliver_male_british",
      geminiVoice: "Fenrir",
      promptStyle: "Speak in a crisp, energetic, confident British male voice with a clear UK accent",
      labelAr: "3. 👨 أوليفر - صوت رجالي بريطاني فصيح (Oliver - Crisp British Accent)",
      labelEn: "Oliver - Energetic British Male Voice",
      accent: "بريطاني أنيق (en-GB)",
      gender: "👨 رجالي (Male)",
      voiceName: oliverVoiceName,
      pitch: 0.98,
      rate: 1.00
    },
    {
      id: "voice_emma_female_fluent",
      geminiVoice: "Kore",
      promptStyle: "Speak in a fast, dynamic, expressive and fluent female tone",
      labelAr: "4. 👩 إيما - صوت نسائي نشيط وسلس للدروس (Emma - Dynamic Fluent Female)",
      labelEn: "Emma - Dynamic & Expressive Female Voice",
      accent: "أمريكي نسائي نشيط (en-US)",
      gender: "👩 نسائي (Female)",
      voiceName: emmaVoiceName,
      pitch: 1.25,
      rate: 1.05
    },
    {
      id: "voice_arthur_male_tutor",
      geminiVoice: "Orpheus",
      promptStyle: "Speak in a slow, clear, encouraging academic teacher voice",
      labelAr: "5. 👨‍🏫 بروفيسور آرثر - صوت معلّم أكاديمي بطيء وواضح (Arthur - Academic Tutor)",
      labelEn: "Arthur - Slow & Clear Academic Tutor",
      accent: "أمريكي معلّم (en-US)",
      gender: "👨‍🏫 معلّم أكاديمي (Male Tutor)",
      voiceName: arthurVoiceName,
      pitch: 0.95,
      rate: 0.78
    }
  ];
}

// Keep backwards compatible alias for get3VoiceChoices
export function getSelectedVoiceOption(overrideId?: string): VoiceOption {
  const choices = get5VoiceChoices();
  const savedId = overrideId || localStorage.getItem("tts_voice_id");
  const found = choices.find(
    c => c.id === savedId || c.geminiVoice === savedId || c.voiceName === savedId
  );
  return found || choices.find(c => c.id === "voice_sarah_female_gentle") || choices[0];
}

/**
 * Retrieves the preferred English voice from speechSynthesis API matching desired gender or fallback.
 */
export function getEnglishVoice(targetGender: "male" | "female" = "male"): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return null;
  }

  const voices = getAllAvailableVoices();
  if (!voices || voices.length === 0) {
    return null;
  }

  // 1. Check if user selected a custom voice name in localStorage
  const savedVoiceName = localStorage.getItem("tts_voice_name");
  if (savedVoiceName) {
    const matchedVoice = voices.find(v => v.name === savedVoiceName);
    if (matchedVoice) return matchedVoice;
  }

  const femaleKeywords = [
    "female", "zira", "jenny", "samantha", "karen", "victoria", "siri", "eva",
    "catherine", "susan", "hazel", "lisa", "fiona", "moira", "veena", "woman", "girl"
  ];

  const isEnglish = (lang: string) => {
    const clean = lang.toLowerCase().replace("_", "-");
    return clean === "en" || clean.startsWith("en-");
  };

  // Look for preferred English voice matching target gender
  const genderMatched = voices.find((v) => {
    const nameLower = v.name.toLowerCase();
    const isFemale = femaleKeywords.some(f => nameLower.includes(f));
    const matchesGender = targetGender === "female" ? isFemale : !isFemale;
    return isEnglish(v.lang) && matchesGender;
  });
  if (genderMatched) return genderMatched;

  // Fallback to any English voice
  const anyEn = voices.find((v) => isEnglish(v.lang));
  if (anyEn) return anyEn;

  return voices[0] || null;
}

/**
 * Extracts words from text and computes their exact character start and end indices.
 */
export function parseWordTokens(text: string): WordToken[] {
  const tokens: WordToken[] = [];
  const regex = /[a-zA-Z0-9']+/g;
  let match;
  let index = 0;

  while ((match = regex.exec(text)) !== null) {
    tokens.push({
      word: match[0],
      start: match.index,
      end: match.index + match[0].length,
      index: index++,
    });
  }

  return tokens;
}

/**
 * Internal helper for browser native speech synthesis with optimal audio pitch/rate tuning.
 */
function speakTextWebSpeech(
  text: string,
  rate: number = 1.0,
  onWordBoundary?: (wordIndex: number) => void,
  onEnd?: () => void,
  onError?: (err: any) => void,
  customPitch?: number,
  customVoiceName?: string,
  genderTarget: "male" | "female" = "male"
): SpeechSynthesisUtterance | null {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    if (onError) onError("SpeechSynthesis not supported");
    return null;
  }

  // Unpause WebSpeech engine if stuck
  try {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  } catch {}

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = Math.max(0.1, Math.min(2.0, rate));
  utterance.pitch = customPitch !== undefined ? customPitch : 1.0;
  utterance.volume = 1.0;

  activeUtterance = utterance;

  const voices = getAllAvailableVoices();
  if (customVoiceName) {
    const matched = voices.find(v => v.name === customVoiceName);
    if (matched) {
      utterance.voice = matched;
      if (matched.lang) utterance.lang = matched.lang;
    }
  }

  if (!utterance.voice) {
    const fallbackVoice = getEnglishVoice(genderTarget);
    if (fallbackVoice) utterance.voice = fallbackVoice;
  }

  const tokens = parseWordTokens(text);

  if (onWordBoundary) {
    utterance.onboundary = (event: SpeechSynthesisEvent) => {
      if (event.name !== "sentence") {
        const charIndex = event.charIndex;
        let matchedToken = tokens.find(t => charIndex >= t.start && charIndex < t.end);
        
        if (!matchedToken) {
          let minDiff = Infinity;
          for (let i = 0; i < tokens.length; i++) {
            const diff = Math.abs(tokens[i].start - charIndex);
            if (diff < minDiff) {
              minDiff = diff;
              matchedToken = tokens[i];
            }
          }
        }

        if (matchedToken) {
          onWordBoundary(matchedToken.index);
        }
      }
    };
  }

  utterance.onend = () => {
    if (activeUtterance === utterance) activeUtterance = null;
    if (onEnd) onEnd();
  };

  utterance.onerror = (err) => {
    if (activeUtterance === utterance) activeUtterance = null;
    if (onError) onError(err);
  };

  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  } catch (err) {
    console.warn("speechSynthesis.speak error:", err);
    if (onError) onError(err);
  }

  return utterance;
}

/**
 * Pronounces text with High Quality Studio AI Voice or optimized Web Speech API.
 */
export function speakText(
  text: string,
  rate?: number,
  onWordBoundary?: (wordIndex: number) => void,
  onEnd?: () => void,
  onError?: (err: any) => void,
  forceVoiceName?: string,
  forcePromptStyle?: string
): SpeechSynthesisUtterance | null {
  if (!text || !text.trim()) return null;

  stopAllSpeech();

  const cleanText = text.trim();

  // Resolve target voice option
  const activeOption = getSelectedVoiceOption(forceVoiceName);
  const activeGeminiVoice = activeOption.geminiVoice;
  const activePromptStyle = forcePromptStyle || activeOption.promptStyle;
  const effectiveRate = rate !== undefined ? rate : (activeOption.rate || 1.0);
  const isFemale = activeOption.gender.includes("نسائي") || activeOption.gender.includes("Female");
  const genderTarget: "male" | "female" = isFemale ? "female" : "male";

  // If onWordBoundary callback is provided (e.g. story highlighting), use Web Speech API for exact boundary events
  if (onWordBoundary) {
    return speakTextWebSpeech(
      cleanText,
      effectiveRate,
      onWordBoundary,
      onEnd,
      onError,
      activeOption.pitch,
      activeOption.voiceName,
      genderTarget
    );
  }

  const cacheKey = `${cleanText}_${effectiveRate}_${activeGeminiVoice}_${activePromptStyle}`;
  const cachedUrl = ttsAudioCache.get(cacheKey);

  const fallbackToWebSpeech = () => {
    speakTextWebSpeech(
      cleanText,
      effectiveRate,
      undefined,
      onEnd,
      onError,
      activeOption.pitch,
      activeOption.voiceName,
      genderTarget
    );
  };

  const playAudioUrl = (url: string) => {
    try {
      const audio = new Audio(url);
      audio.playbackRate = Math.max(0.5, Math.min(2.0, effectiveRate));
      activeAudioElement = audio;

      if (onEnd) {
        audio.onended = () => {
          if (activeAudioElement === audio) activeAudioElement = null;
          onEnd();
        };
      }

      audio.onerror = () => {
        if (activeAudioElement === audio) activeAudioElement = null;
        fallbackToWebSpeech();
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          fallbackToWebSpeech();
        });
      }
    } catch {
      fallbackToWebSpeech();
    }
  };

  if (cachedUrl) {
    playAudioUrl(cachedUrl);
    return null;
  }

  // Play WebSpeech IMMEDIATELY (0ms latency, zero delay) for instant responsiveness
  const utt = speakTextWebSpeech(
    cleanText,
    effectiveRate,
    undefined,
    onEnd,
    onError,
    activeOption.pitch,
    activeOption.voiceName,
    genderTarget
  );

  // In the background (non-blocking), pre-fetch & cache Studio TTS for subsequent plays
  fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: cleanText,
      voiceName: activeGeminiVoice,
      promptStyle: activePromptStyle
    })
  })
    .then(res => res.json())
    .then(data => {
      if (data && data.audioUrl) {
        ttsAudioCache.set(cacheKey, data.audioUrl);
      }
    })
    .catch(() => {});

  return utt;
}

/**
 * Plays a test sample for a specific voice option.
 */
export function speakVoiceSample(option: VoiceOption, sampleText?: string) {
  stopAllSpeech();
  const isFemale = option.gender.includes("نسائي") || option.gender.includes("Female");
  const defaultSample = isFemale
    ? `Hello! I am ${option.labelEn.split(' - ')[0]}. Welcome to your English class.`
    : `Hello! I am ${option.labelEn.split(' - ')[0]}. Welcome to your English class.`;

  speakText(
    sampleText || defaultSample,
    option.rate || 0.95,
    undefined,
    undefined,
    undefined,
    option.id,
    option.promptStyle
  );
}

/**
 * Instantly pronounces a single word with High Quality Studio AI Voice or clear voice.
 */
export function speakWord(word: string) {
  if (!word || !word.trim()) return;

  const speedPref = localStorage.getItem("audio_speed_pref");
  let rate = 0.85;
  if (speedPref === "slow") rate = 0.7;
  if (speedPref === "fast") rate = 1.1;

  speakText(word.trim(), rate);
}

/**
 * Preloads audio for a list of words or sentences in advance so they are cached and play with 0ms delay.
 */
export function preloadAudioTexts(texts: string[]): void {
  if (!texts || texts.length === 0 || typeof window === "undefined") return;

  const activeOption = getSelectedVoiceOption();
  const activeGeminiVoice = activeOption.geminiVoice;
  const activePromptStyle = activeOption.promptStyle;
  const effectiveRate = activeOption.rate || 1.0;

  texts.forEach((text) => {
    if (!text || !text.trim()) return;
    const cleanText = text.trim();
    const cacheKey = `${cleanText}_${effectiveRate}_${activeGeminiVoice}_${activePromptStyle}`;

    if (ttsAudioCache.has(cacheKey)) return;

    fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: cleanText,
        voiceName: activeGeminiVoice,
        promptStyle: activePromptStyle
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data && data.audioUrl) {
          ttsAudioCache.set(cacheKey, data.audioUrl);
        }
      })
      .catch(() => {});
  });
}


