/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, addDoc, query, where } from "firebase/firestore";
import dotenv from "dotenv";
import fs from "fs";

// Import Oxford 3000 word list and fallback generator
import { OXFORD_3000_BY_LEVEL } from "./src/utils/oxfordWords.js";
import { generateFallbackLesson } from "./src/utils/fallbackGenerator.js";

dotenv.config();

const firebaseConfig = JSON.parse(fs.readFileSync("./firebase-applet-config.json", "utf-8"));

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || "(default)");

async function seedB2Lessons() {
  console.log("--------------------------------------------------");
  console.log("B2 Lesson Seeding Engine - Starting...");
  console.log("--------------------------------------------------");

  try {
    const lessonsCollection = collection(db, "lessons");
    const q = query(lessonsCollection, where("level", "==", "b2"));
    const snapshot = await getDocs(q);
    
    const existingLessons = snapshot.docs.map(doc => {
      const data = doc.data();
      return { id: doc.id, title: data.title };
    });
    
    console.log(`Found ${existingLessons.length} existing B2 lessons in Firestore.`);

    const levelWordsList = OXFORD_3000_BY_LEVEL["b2"] || [];
    const totalWords = levelWordsList.length;

    console.log(`Total B2 Words in Oxford 3000 list: ${totalWords}`);

    // Since B2 has 725 words, we have 73 lessons total (each has 10 words)
    const targetLessonsCount = Math.ceil(totalWords / 10);
    console.log(`Target B2 lessons to seed: ${targetLessonsCount}`);

    for (let lessonNum = 1; lessonNum <= targetLessonsCount; lessonNum++) {
      // Check if this lesson already exists
      const alreadyExists = existingLessons.some(l => l.title === `${lessonNum}`);
      if (alreadyExists) {
        console.log(`[Skipping] B2 Lesson #${lessonNum} already exists in Firestore.`);
        continue;
      }

      console.log(`\n[Preparing] Generating B2 Lesson #${lessonNum} out of ${targetLessonsCount}...`);

      const startIndex = (lessonNum - 1) * 10;
      let next10Words = levelWordsList.slice(startIndex, startIndex + 10);
      if (next10Words.length < 10) {
        const needed = 10 - next10Words.length;
        next10Words = [...next10Words, ...levelWordsList.slice(0, needed)];
      }

      console.log(`Words chosen for B2 Lesson #${lessonNum}: ${next10Words.join(", ")}`);

      const themeTitle = `Oxford 3000 Level B2 - Lesson ${lessonNum}`;
      
      // Generate the lesson data using our robust local fallback generator
      const lessonData = await generateFallbackLesson("b2", themeTitle, next10Words, lessonNum);

      // Save directly to Firestore
      const newLessonData = {
        ...lessonData,
        level: "b2",
        userId: "anonymous_guest",
        isPublic: true,
        createdAt: new Date().toISOString()
      };

      await addDoc(lessonsCollection, newLessonData);
      console.log(`[Success] Saved B2 Lesson #${lessonNum} successfully!`);

      // Sleep a tiny bit to be gentle on CPU and APIs
      await new Promise(resolve => setTimeout(resolve, 50));
    }

    console.log("\n--------------------------------------------------");
    console.log("B2 Lesson Seeding Engine - Completed Successfully!");
    console.log("--------------------------------------------------");
    process.exit(0);

  } catch (error) {
    console.error("B2 Seeding failed with error:", error);
    process.exit(1);
  }
}

seedB2Lessons();
