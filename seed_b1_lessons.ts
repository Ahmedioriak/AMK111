/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, addDoc, query, where } from "firebase/firestore";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";

// Import Oxford 3000 word list
import { OXFORD_3000_BY_LEVEL } from "./src/utils/oxfordWords";

dotenv.config();

const firebaseConfig = JSON.parse(fs.readFileSync("./firebase-applet-config.json", "utf-8"));

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || "(default)");

// Initialize Gemini
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("Error: GEMINI_API_KEY is not defined in environment variables.");
  process.exit(1);
}
const ai = new GoogleGenAI({ apiKey });

async function seedB1Lessons() {
  console.log("--------------------------------------------------");
  console.log("B1 Lesson Seeding Engine - Starting...");
  console.log("--------------------------------------------------");

  try {
    // 1. Fetch current B1 lessons to support resuming
    const lessonsCollection = collection(db, "lessons");
    const q = query(lessonsCollection, where("level", "==", "b1"));
    const snapshot = await getDocs(q);
    
    const existingLessons = snapshot.docs.map(doc => {
      const data = doc.data();
      return { id: doc.id, title: data.title };
    });
    
    console.log(`Found ${existingLessons.length} existing B1 lessons in Firestore.`);

    const levelWordsList = OXFORD_3000_BY_LEVEL["b1"] || [];
    const totalWords = levelWordsList.length;

    console.log(`Total B1 Words in Oxford 3000 list: ${totalWords}`);

    // We want to generate the first 10 lessons (each with 10 words sequential)
    const targetLessonsCount = 10;

    for (let lessonNum = 1; lessonNum <= targetLessonsCount; lessonNum++) {
      // Check if this lesson already exists
      const alreadyExists = existingLessons.some(l => l.title === `${lessonNum}`);
      if (alreadyExists) {
        console.log(`[Skipping] B1 Lesson #${lessonNum} already exists in Firestore.`);
        continue;
      }

      console.log(`\n[Preparing] Generating B1 Lesson #${lessonNum} out of ${targetLessonsCount}...`);

      const startIndex = (lessonNum - 1) * 10;
      let next10Words = levelWordsList.slice(startIndex, startIndex + 10);
      if (next10Words.length < 10) {
        const needed = 10 - next10Words.length;
        next10Words = [...next10Words, ...levelWordsList.slice(0, needed)];
      }

      console.log(`Words chosen for B1 Lesson #${lessonNum}: ${next10Words.join(", ")}`);

      const themeTitle = `Oxford 3000 Level B1 - Lesson ${lessonNum}`;
      const wordsStr = next10Words.map(w => `"${w}"`).join(", ");

      const prompt = `You are an expert English language teacher specializing in the Immersion and Synchronized Word-Tracking methodology for Arabic-speaking learners at CEFR B1 level.
Generate a comprehensive, highly structured 1-hour lesson with the theme: "${themeTitle}".

You MUST center this lesson and story EXACTLY around these 10 vocabulary words/phrases:
[ ${wordsStr} ]

Guidelines:
- Vocabulary Phase: Generate the vocabulary items for EXACTLY those 10 words/phrases. Provide phonetic pronunciation guide (e.g. /ˈwɔːtər/), clean Arabic translation, a simple CEFR B1 English example sentence, and its Arabic translation.
- Reading Phase: Write an engaging, coherent short story (130-220 words) integrating ALL of those 10 vocabulary words/phrases naturally. The story's context should weave them together beautifully. The grammar, syntax and complexity must be suited for CEFR B1 level (intermediate, complex sentences, past/present/perfect continuous, structured expressing).
- Synchronized tracking words: Break the story down sentence-by-sentence. For each sentence, provide the full English text, its Arabic translation, and a list of word tokens with direct Arabic translations. Punctuation should be omitted from individual tokens to keep mapping clean.
- Conversation phase: Provide an initial, warm CEFR B1 welcome question from the AI teacher layout and its Arabic translation.
- Writing phase: Provide a simple, encouraging CEFR B1 writing prompt (1 sentence) and its Arabic translation.

Produce a highly structured JSON response conforming exactly to the response schema. Keep vocabulary and complexity strictly at CEFR B1 level.`;

      // Generate via Gemini
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          temperature: 0.7,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            required: ["theme", "title", "arabicTitle", "vocabulary", "story", "conversationPrompt", "conversationPromptArabic", "writingPrompt", "writingPromptArabic"],
            properties: {
              theme: { type: Type.STRING },
              title: { type: Type.STRING, description: "Elegant title of the lesson in English" },
              arabicTitle: { type: Type.STRING, description: "Title of the lesson in Arabic" },
              vocabulary: {
                type: Type.ARRAY,
                description: "List of EXACTLY 10 key vocabulary items",
                items: {
                  type: Type.OBJECT,
                  required: ["word", "arabic", "pronunciation", "example", "exampleArabic"],
                  properties: {
                    word: { type: Type.STRING },
                    arabic: { type: Type.STRING },
                    pronunciation: { type: Type.STRING, description: "Phonetic guide, e.g. /ˈkɒfi/" },
                    example: { type: Type.STRING, description: "Simple level-appropriate English example sentence" },
                    exampleArabic: { type: Type.STRING, description: "Arabic translation of the example" }
                  }
                }
              },
              story: {
                type: Type.OBJECT,
                required: ["title", "arabicTitle", "text", "sentences"],
                properties: {
                  title: { type: Type.STRING },
                  arabicTitle: { type: Type.STRING },
                  text: { type: Type.STRING, description: "The full English story (130-220 words) integrating the vocabulary" },
                  sentences: {
                    type: Type.ARRAY,
                    description: "Story divided into individual sentences for synchronized dual-language layout",
                    items: {
                      type: Type.OBJECT,
                      required: ["english", "arabic", "words"],
                      properties: {
                        english: { type: Type.STRING },
                        arabic: { type: Type.STRING },
                        words: {
                          type: Type.ARRAY,
                          description: "Mapping of individual English words/short phrases to Arabic",
                          items: {
                            type: Type.OBJECT,
                            required: ["en", "ar"],
                            properties: {
                              en: { type: Type.STRING, description: "English word (no punctuation)" },
                              ar: { type: Type.STRING, description: "Arabic translation of that word" }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              },
              conversationPrompt: { type: Type.STRING, description: "First welcome prompt from AI teacher to start conversation" },
              conversationPromptArabic: { type: Type.STRING, description: "Arabic translation of the first welcome prompt" },
              writingPrompt: { type: Type.STRING, description: "Simple writing challenge prompt (1 sentence)" },
              writingPromptArabic: { type: Type.STRING, description: "Arabic translation of the writing prompt" }
            }
          }
        }
      });

      const lessonData = JSON.parse(response.text || "{}");
      
      // Override title and arabicTitle to match the numeric sequential format
      lessonData.title = `${lessonNum}`;
      lessonData.arabicTitle = `الدرس ${lessonNum}`;

      // Save directly to Firestore
      const newLessonData = {
        ...lessonData,
        level: "b1",
        userId: "anonymous_guest",
        isPublic: true,
        createdAt: new Date().toISOString()
      };

      await addDoc(lessonsCollection, newLessonData);
      console.log(`[Success] Saved B1 Lesson #${lessonNum} successfully!`);

      // Sleep 1 second to avoid rate-limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log("\n--------------------------------------------------");
    console.log("B1 Lesson Seeding Engine - Completed Successfully!");
    console.log("--------------------------------------------------");
    process.exit(0);

  } catch (error) {
    console.error("B1 Seeding failed with error:", error);
    process.exit(1);
  }
}

seedB1Lessons();
