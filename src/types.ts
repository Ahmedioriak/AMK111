/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VocabularyItem {
  word: string;
  arabic: string;
  pronunciation: string;
  example: string;
  exampleArabic: string;
  usageAr?: string;
  usageEn?: string;
}

export interface WordToken {
  en: string;
  ar: string;
}

export interface StorySentence {
  english: string;
  arabic: string;
  words: WordToken[];
}

export interface StoryData {
  title: string;
  arabicTitle: string;
  text: string;
  sentences: StorySentence[];
}

export interface LessonData {
  theme: string;
  title: string;
  arabicTitle: string;
  vocabulary: VocabularyItem[];
  story: StoryData;
  conversationPrompt: string;
  conversationPromptArabic: string;
  writingPrompt: string;
  writingPromptArabic: string;
}

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  arabicTranslation?: string;
  grammarCorrection?: {
    original: string;
    corrected: string;
    explanationAr: string;
    explanationEn: string;
  };
}

export interface WritingFeedback {
  score: number; // 1 to 5 stars
  detectedWords: string[];
  feedbackEn: string;
  feedbackAr: string;
  polishedVersion: string;
}
