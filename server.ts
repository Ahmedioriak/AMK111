/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { OXFORD_3000_BY_LEVEL } from "./src/utils/oxfordWords";
import { generateFallbackLesson } from "./src/utils/fallbackGenerator";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

function getApiKey(): string {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  try {
    const firebaseConfig = JSON.parse(fs.readFileSync("./firebase-applet-config.json", "utf-8"));
    return firebaseConfig.apiKey || "";
  } catch {
    return "";
  }
}

async function generateWithGemini(level: string, theme: string, targetWords: string[], lessonNum: number) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("No API key available for Gemini");

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `
You are an expert English language teacher creating a 5-phase immersive English lesson for level ${level.toUpperCase()} CEFR.
Theme: "${theme}".
Target Vocabulary (10 words): ${JSON.stringify(targetWords)}.
Lesson Number: ${lessonNum}.

Return ONLY a single valid JSON object with the following schema:
{
  "theme": "${theme}",
  "title": "${lessonNum}",
  "arabicTitle": "الدرس ${lessonNum}",
  "vocabulary": [
    {
      "word": "english word",
      "arabic": "arabic translation",
      "pronunciation": "/IPA pronunciation/",
      "example": "An English example sentence containing the target word",
      "exampleArabic": "Arabic translation of example sentence"
    }
  ],
  "story": {
    "title": "Short Story Title",
    "arabicTitle": "عنوان القصة بالعربية",
    "text": "Full story text in English incorporating all target words.",
    "sentences": [
      {
        "english": "English sentence",
        "arabic": "Arabic sentence translation",
        "words": [
          { "en": "word", "ar": "arabic_token" }
        ]
      }
    ]
  },
  "conversationPrompt": "A speaking prompt question in English",
  "conversationPromptArabic": "سؤال محادثة بالعربية",
  "writingPrompt": "A writing exercise prompt in English",
  "writingPromptArabic": "تمرين كتابة بالعربية"
}

Requirements:
- Exactly 10 vocabulary items matching targetWords.
- Story must have 8-10 clear sentences incorporating the vocabulary words naturally.
- Each sentence's "words" array must tokenize every English word in that sentence with its corresponding Arabic meaning or token.
- Tone should match CEFR level ${level.toUpperCase()}.
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json"
    }
  });

  if (!response.text) throw new Error("Empty response from Gemini");
  return JSON.parse(response.text);
}

// Helper to extract relevant candidates from Oxford 3000 list based on level and theme
function getOxfordCandidates(level: string, theme: string, count: number = 60): string[] {
  const words = OXFORD_3000_BY_LEVEL[level.toLowerCase()];
  if (!words || words.length === 0) return [];
  
  const themeLower = theme.toLowerCase();
  
  // Score each word based on theme relevance or relatedness
  const scoredWords = words.map(word => {
    let score = 0;
    const wordLower = word.toLowerCase();
    
    // Exact or partial match with theme words
    if (themeLower.includes(wordLower) || wordLower.includes(themeLower)) {
      score += 10;
    }
    
    // Check simple associative terms for common themes
    if (themeLower.includes("coffee") || themeLower.includes("cafe") || themeLower.includes("drink")) {
      const coffeeTerms = ["coffee", "cup", "drink", "milk", "sugar", "cake", "cafe", "table", "afternoon", "morning", "friend", "talk", "water", "juice", "tea", "biscuit", "cookie", "chocolate", "cost", "pay", "money", "cheap", "expensive", "hot", "cold", "delicious", "taste"];
      if (coffeeTerms.includes(wordLower)) score += 5;
    }
    if (themeLower.includes("routine") || themeLower.includes("morning") || themeLower.includes("day")) {
      const routineTerms = ["clock", "wake", "wash", "shower", "dress", "breakfast", "bread", "butter", "egg", "milk", "coffee", "tea", "bus", "train", "work", "school", "start", "early", "time", "day", "night", "evening", "home", "sleep", "bed", "bathroom", "kitchen"];
      if (routineTerms.includes(wordLower)) score += 5;
    }
    if (themeLower.includes("friend") || themeLower.includes("meet") || themeLower.includes("party")) {
      const socialTerms = ["friend", "meet", "talk", "conversation", "happy", "smile", "laugh", "introduce", "name", "hello", "goodbye", "welcome", "house", "garden", "room", "game", "music", "dance", "sing", "photo", "picture", "evening", "weekend", "holiday"];
      if (socialTerms.includes(wordLower)) score += 5;
    }
    if (themeLower.includes("grocery") || themeLower.includes("shop") || themeLower.includes("market") || themeLower.includes("buy")) {
      const shopTerms = ["shop", "shopping", "market", "supermarket", "buy", "sell", "cost", "price", "pay", "money", "dollar", "cheap", "expensive", "bag", "food", "fruit", "vegetable", "apple", "banana", "tomato", "potato", "carrot", "cheese", "bread", "butter", "milk", "egg", "chicken", "meat", "fish"];
      if (shopTerms.includes(wordLower)) score += 5;
    }
    if (themeLower.includes("airport") || themeLower.includes("travel") || themeLower.includes("flight") || themeLower.includes("plane")) {
      const travelTerms = ["airport", "plane", "flight", "travel", "trip", "ticket", "passport", "bag", "luggage", "arrive", "leave", "time", "seat", "country", "city", "hotel", "tourist", "map", "station", "bus", "train", "car", "driver"];
      if (travelTerms.includes(wordLower)) score += 5;
    }
    if (themeLower.includes("direction") || themeLower.includes("map") || themeLower.includes("find") || themeLower.includes("where")) {
      const mapTerms = ["map", "direction", "street", "road", "city", "town", "station", "bus", "train", "car", "stop", "near", "far", "left", "right", "straight", "walk", "find", "where", "ask", "answer", "help", "thank", "tourist", "hotel", "restaurant", "shop", "park"];
      if (mapTerms.includes(wordLower)) score += 5;
    }
    if (themeLower.includes("job") || themeLower.includes("work") || themeLower.includes("interview") || themeLower.includes("business")) {
      const workTerms = ["work", "worker", "job", "business", "company", "office", "interview", "boss", "manager", "meeting", "career", "salary", "money", "pay", "time", "hour", "day", "week", "skills", "important", "learn", "study", "university", "college", "computer", "email", "phone"];
      if (workTerms.includes(wordLower)) score += 5;
    }
    if (themeLower.includes("hotel") || themeLower.includes("room") || themeLower.includes("stay")) {
      const hotelTerms = ["hotel", "room", "stay", "bed", "bedroom", "bathroom", "shower", "towel", "key", "door", "night", "sleep", "wake", "morning", "breakfast", "arrive", "leave", "booking", "reserve", "price", "cost", "pay", "service", "help", "clean", "desk"];
      if (hotelTerms.includes(wordLower)) score += 5;
    }
    if (themeLower.includes("restaurant") || themeLower.includes("dinner") || themeLower.includes("food") || themeLower.includes("eat")) {
      const foodTerms = ["restaurant", "dinner", "lunch", "breakfast", "food", "eat", "drink", "table", "chair", "menu", "order", "dish", "plate", "bowl", "cup", "glass", "fork", "knife", "spoon", "water", "wine", "beer", "juice", "delicious", "taste", "hot", "cold", "sweet", "salad", "soup", "fish", "chicken", "meat", "vegetable", "fruit", "bill", "pay", "cost", "tip", "waiter", "chef"];
      if (foodTerms.includes(wordLower)) score += 5;
    }
    if (themeLower.includes("climate") || themeLower.includes("weather") || themeLower.includes("nature") || themeLower.includes("environment")) {
      const weatherTerms = ["weather", "climate", "nature", "environment", "hot", "cold", "warm", "cool", "rain", "snow", "sun", "sky", "wind", "storm", "earth", "world", "country", "forest", "mountain", "river", "sea", "lake", "tree", "plant", "flower", "animal", "bird", "fish", "dog", "cat", "cow", "horse", "lion", "snake"];
      if (weatherTerms.includes(wordLower)) score += 5;
    }
    if (themeLower.includes("school") || themeLower.includes("education") || themeLower.includes("learn") || themeLower.includes("teach")) {
      const studyTerms = ["school", "classroom", "education", "study", "learn", "teach", "teacher", "student", "class", "lesson", "course", "subject", "book", "pen", "pencil", "paper", "computer", "desk", "chair", "board", "test", "exam", "grade", "results", "university", "college", "library", "dictionary", "language", "english", "words", "question", "answer", "mistake", "correct"];
      if (studyTerms.includes(wordLower)) score += 5;
    }
    
    return { word, score };
  });
  
  // Sort by score descending, then randomly for ties
  const sorted = scoredWords.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return 0.5 - Math.random();
  });
  
  return sorted.slice(0, count).map(x => x.word);
}

/// 1. Generate Lesson Endpoint (Deterministic offline local fallback)
app.post("/api/lesson/generate", async (req, res) => {
  const { theme, level, words, lessonNum } = req.body;
  const resolvedLevel = (level || "A2").toLowerCase();
  
  // Determine words to use
  let targetWords: string[] = [];
  if (words && Array.isArray(words) && words.length > 0) {
    targetWords = words.slice(0, 10);
  } else {
    // If no words specified, pick 10 candidates based on the theme
    const candidates = getOxfordCandidates(resolvedLevel, theme || "General English", 10);
    targetWords = candidates;
    if (targetWords.length < 10) {
      // Fallback to random 10 words from the level
      const levelWordsList = OXFORD_3000_BY_LEVEL[resolvedLevel] || [];
      const shuffled = [...levelWordsList].sort(() => 0.5 - Math.random());
      targetWords = shuffled.slice(0, 10);
    }
  }

  try {
    console.log(`[Lesson API] Attempting Gemini generation for Level ${resolvedLevel}, Lesson ${lessonNum || 1}...`);
    const geminiData = await generateWithGemini(
      resolvedLevel,
      theme || `Lesson ${lessonNum || 1}`,
      targetWords,
      lessonNum || 1
    );
    return res.json(geminiData);
  } catch (geminiErr: any) {
    console.warn("[Lesson API] Gemini generation skipped/failed, using local fallback engine:", geminiErr?.message || geminiErr);
    try {
      const fallbackData = await generateFallbackLesson(
        resolvedLevel,
        theme || `Oxford 3000 Level ${resolvedLevel.toUpperCase()} - Lesson ${lessonNum || 1}`,
        targetWords,
        lessonNum || 1
      );
      return res.json(fallbackData);
    } catch (error: any) {
      console.error("[Lesson API] Critical fallback failure:", error);
      return res.status(500).json({ error: error.message || "Failed to generate lesson" });
    }
  }
});

// Helper to wrap PCM raw audio buffer with WAV header
function pcmToWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1, bitDepth = 16): Buffer {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * numChannels * (bitDepth / 8), 28);
  header.writeUInt16LE(numChannels * (bitDepth / 8), 32);
  header.writeUInt16LE(bitDepth, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

// In-memory Server Audio Cache for instant playback across all devices
const serverTtsCache = new Map<string, { audioUrl: string; modelUsed: string }>();
const MAX_SERVER_CACHE_SIZE = 2000;

async function synthesizeAudioWithGemini(cleanText: string, voiceName: string = "Puck", promptStyle: string = ""): Promise<{ audioUrl: string; modelUsed: string } | null> {
  const cacheKey = `${voiceName}_${promptStyle}_${cleanText.toLowerCase()}`;
  if (serverTtsCache.has(cacheKey)) {
    return serverTtsCache.get(cacheKey)!;
  }

  const apiKey = getApiKey();
  if (!apiKey) return null;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const formattedPrompt = promptStyle 
      ? `${promptStyle}: "${cleanText}"`
      : `Pronounce in crystal-clear, natural, studio-quality English: "${cleanText}"`;

    const candidateModels = ["gemini-3.6-flash", "gemini-flash-latest", "gemini-3.1-flash-tts-preview"];

    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [{ parts: [{ text: formattedPrompt }] }],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: voiceName || "Puck"
                }
              }
            }
          }
        });

        const candidates = response.candidates;
        if (candidates && candidates[0] && candidates[0].content && candidates[0].content.parts) {
          for (const part of candidates[0].content.parts) {
            if (part.inlineData && part.inlineData.data) {
              const mimeType = part.inlineData.mimeType || "audio/mp3";
              const rawBuffer = Buffer.from(part.inlineData.data, "base64");
              let audioUrl = "";

              if (mimeType.includes("pcm") || mimeType.includes("raw")) {
                const wavBuffer = pcmToWav(rawBuffer, 24000, 1, 16);
                audioUrl = `data:audio/wav;base64,${wavBuffer.toString("base64")}`;
              } else {
                audioUrl = `data:${mimeType};base64,${part.inlineData.data}`;
              }

              const result = { audioUrl, modelUsed: modelName };

              // Keep cache size bounded
              if (serverTtsCache.size >= MAX_SERVER_CACHE_SIZE) {
                const firstKey = serverTtsCache.keys().next().value;
                if (firstKey) serverTtsCache.delete(firstKey);
              }
              serverTtsCache.set(cacheKey, result);
              return result;
            }
          }
        }
      } catch (err: any) {
        // Silently skip unavailable preview models
      }
    }
  } catch (err: any) {
    console.error("[TTS API] Gemini TTS Error:", err?.message || err);
  }
  return null;
}

// 2. High-Quality Professional Studio Text-To-Speech Endpoint (Gemini Server Audio)
app.post("/api/tts", async (req, res) => {
  const { text, voiceName = "Puck", promptStyle = "" } = req.body;
  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "Text is required" });
  }

  // Clean text by stripping markdown symbols (*, _, #, ~) so they aren't spoken aloud
  const cleanText = text
    .replace(/[\*\_\#\~\`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanText) {
    return res.status(400).json({ error: "Empty text after cleaning" });
  }

  const result = await synthesizeAudioWithGemini(cleanText, voiceName, promptStyle);
  if (result) {
    return res.json(result);
  }

  return res.json({ fallback: true, message: "Using browser speech synthesis" });
});

// 3. Chat Conversation Endpoint
app.post("/api/chat/respond", async (req, res) => {
  res.status(403).json({ error: "AI Chat has been disabled. Oral Repetition has replaced the Chat Phase." });
});

// 3. Evaluate Writing Challenge Endpoint (Offline)
app.post("/api/writing/evaluate", async (req, res) => {
  res.status(403).json({ error: "AI Writing evaluation has been disabled. Evaluation is now handled offline in the browser." });
});

// 4. Arabic to English Translator Helper Endpoint (Offline)
app.post("/api/translate/arabic-to-english", async (req, res) => {
  res.status(403).json({ error: "AI Translation helper has been disabled." });
});

// Configure Vite integration or Static delivery
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
