import { GoogleGenAI } from "@google/genai";
import fs from "fs";

async function test() {
  const firebaseConfig = JSON.parse(fs.readFileSync("./firebase-applet-config.json", "utf-8"));
  const apiKey = firebaseConfig.apiKey;
  console.log("Firebase API Key length:", apiKey ? apiKey.length : 0);
  console.log("Firebase API Key prefix:", apiKey ? apiKey.substring(0, 7) : "none");
  if (!apiKey) {
    console.error("No API key found in Firebase config!");
    return;
  }
  const ai = new GoogleGenAI({ apiKey });
  console.log("Calling Gemini API...");
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Hello! Say hi in one word.",
    });
    console.log("Response:", response.text);
  } catch (error: any) {
    console.error("Error from Gemini API:", error);
  }
}

test();
