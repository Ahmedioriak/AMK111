import { LessonData } from "../types";

/**
 * Ensures "bath" and "bathroom" have distinct, accurate translations and non-placeholder example sentences
 * to resolve the duplicate "حمام" translation and meaning conflict.
 */
export function sanitizeLessonData(lesson: LessonData | null): LessonData | null {
  if (!lesson) return null;
  
  try {
    // Deep clone to avoid direct mutation
    const cloned: LessonData = JSON.parse(JSON.stringify(lesson));
    
    if (Array.isArray(cloned.vocabulary)) {
      cloned.vocabulary = cloned.vocabulary.map(item => {
        const cleanWord = item.word.trim().toLowerCase();
        
        if (cleanWord === "bath") {
          const hasPlaceholderExample = !item.example || item.example.includes("carefully analyze") || item.example.includes("strategy");
          return {
            ...item,
            arabic: "استحمام",
            example: hasPlaceholderExample
              ? "I like to take a warm bath after a long day of work."
              : item.example,
            exampleArabic: hasPlaceholderExample
              ? "أحب أن آخذ استحماماً دافئاً بعد يوم عمل طويل."
              : item.exampleArabic
          };
        }
        
        if (cleanWord === "bathroom") {
          const hasPlaceholderExample = !item.example || item.example.includes("carefully analyze") || item.example.includes("strategy");
          return {
            ...item,
            arabic: "حمام",
            example: hasPlaceholderExample
              ? "Our new house has a very large bathroom."
              : item.example,
            exampleArabic: hasPlaceholderExample
              ? "منزلنا الجديد يحتوي على حمام كبير جداً."
              : item.exampleArabic
          };
        }
        
        return item;
      });
    }
    
    // Sanitize any mentions in story sentences mapping
    if (cloned.story && Array.isArray(cloned.story.sentences)) {
      cloned.story.sentences = cloned.story.sentences.map(sentence => {
        if (Array.isArray(sentence.words)) {
          const sanitizedWords = sentence.words.map(token => {
            const cleanToken = token.en.trim().toLowerCase();
            if (cleanToken === "bath") {
              return { ...token, ar: "استحمام" };
            }
            if (cleanToken === "bathroom") {
              return { ...token, ar: "حمام" };
            }
            return token;
          });
          return {
            ...sentence,
            words: sanitizedWords
          };
        }
        return sentence;
      });
    }
    
    return cloned;
  } catch (error) {
    console.error("Error sanitizing lesson data:", error);
    return lesson;
  }
}
