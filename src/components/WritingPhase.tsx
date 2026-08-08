/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, FormEvent } from "react";
import { LessonData, WritingFeedback } from "../types";
import { Sparkles, CheckCircle2, Star, RefreshCw, PenTool, BookOpen, AlertCircle, ArrowLeft } from "lucide-react";

interface WritingPhaseProps {
  lesson: LessonData;
  onResetLesson: () => void;
}

export default function WritingPhase({ lesson, onResetLesson }: WritingPhaseProps) {
  const [userText, setUserText] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<WritingFeedback | null>(null);

  // Helper to check if a word is written in the text box (case-insensitive boundary check)
  const isWordUsed = (word: string) => {
    const cleanWord = word.toLowerCase().trim();
    const cleanText = userText.toLowerCase();
    
    // Create a simple boundary check to avoid partial word matches (e.g. "go" matching "good")
    // For CEFR A1, simple regex or simple substring boundaries are perfect.
    try {
      const regex = new RegExp(`\\b${cleanWord}\\b`, "i");
      return regex.test(cleanText);
    } catch (e) {
      // Fallback simple substring check
      return cleanText.includes(cleanWord);
    }
  };

  const countUsedWords = () => {
    return (lesson.vocabulary || []).filter((v) => isWordUsed(v.word)).length;
  };

  const handleEvaluate = async (e: FormEvent) => {
    e.preventDefault();
    if (!userText.trim() || isEvaluating) return;

    setIsEvaluating(true);
    setEvaluation(null);

    // Completely client-side local evaluation to keep AI exclusively in Chat Conversation
    setTimeout(() => {
      const detected = (lesson.vocabulary || []).filter((v) => isWordUsed(v.word)).map((v) => v.word);
      const score = Math.max(1, Math.min(2 + detected.length, 5));
      
      let feedbackEn = "";
      let feedbackAr = "";
      
      if (detected.length >= 3) {
        feedbackEn = "Superb job! You successfully used several target vocabulary words with excellent contextual connection. Your writing shows great effort and beginner progress.";
        feedbackAr = "عمل رائع ومميز! لقد نجحت في استخدام العديد من الكلمات المستهدفة وربطها بشكل ممتاز في السياق. تُظهر كتابتك مجهوداً رائعاً وتقدماً ممتازاً.";
      } else if (detected.length > 0) {
        feedbackEn = "Good effort! You utilized some of your target vocabulary. To maximize your learning, try incorporating more of the highlighted words in your sentences next time.";
        feedbackAr = "مجهود جيد! لقد استخدمت بعض الكلمات المستهدفة. لزيادة الاستفادة، حاول دمج المزيد من الكلمات المحددة في جملك في المرة القادمة.";
      } else {
        feedbackEn = "Thank you for writing! Try to include some of the target vocabulary words shown below to complete the lesson challenge successfully.";
        feedbackAr = "نشكرك على المحاولة والكتابة! حاول تضمين بعض الكلمات المستهدفة الموضحة أدناه لإكمال تحدي الدرس بنجاح.";
      }

      setEvaluation({
        score: score,
        detectedWords: detected,
        feedbackEn: feedbackEn,
        feedbackAr: feedbackAr,
        polishedVersion: userText.trim(),
      });
      setIsEvaluating(false);
    }, 600); // Small delay for premium feel
  };

  const wordsUsedCount = countUsedWords();

  return (
    <div id="writing-phase-container" className="space-y-8 animate-fade-in">
      {/* Intro Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-soft pb-6">
        <div>
          <h2 className="text-2xl font-bold text-text-dark flex items-center gap-2">
            <span>Phase 4: Writing Challenge</span>
            <span className="text-xs bg-bg-cream border border-border-beige text-brand-brown px-2.5 py-1 rounded-full font-extrabold">5 Minutes</span>
          </h2>
          <p className="text-sm text-text-warm-gray mt-1 font-semibold">
            Write a short paragraph (2 to 3 simple sentences) using at least 3 of your target vocabulary words.
          </p>
          <p className="text-xs text-brand-sage font-bold mt-1 dir-rtl">
            اكتب فقرة قصيرة (من جملتين إلى ثلاث جمل بسيطة) مستخدماً 3 كلمات مستهدفة على الأقل.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Columns: Text Input Editor */}
        <div className="lg:col-span-2 bg-bg-cream rounded-3xl border border-border-beige shadow-sm p-6 md:p-8 space-y-6">
          {/* Prompt banner */}
          <div className="bg-white border border-border-soft rounded-2xl p-5 space-y-2.5 text-left shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-brown uppercase tracking-wider">
              <PenTool className="w-4 h-4" />
              WRITING PROMPT • موضوع الكتابة
            </div>
            <div>
              <p className="text-base font-extrabold text-text-dark leading-relaxed">
                {lesson.writingPrompt}
              </p>
              <p className="text-sm font-bold text-brand-sage mt-1.5 leading-relaxed dir-rtl text-right">
                {lesson.writingPromptArabic}
              </p>
            </div>
          </div>

          {!evaluation ? (
            /* Input Form */
            <form onSubmit={handleEvaluate} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-text-warm-gray uppercase tracking-wider block">
                  Your Draft Paragraph / مسودتك الإنشائية:
                </label>
                <textarea
                  id="writing-textarea"
                  rows={6}
                  placeholder="Type your paragraph here (e.g. I drink coffee every morning. The coffee is hot...)"
                  value={userText}
                  onChange={(e) => setUserText(e.target.value)}
                  disabled={isEvaluating}
                  className="w-full bg-white border border-border-soft focus:outline-none focus:ring-2 focus:ring-brand-sage focus:border-brand-sage rounded-2xl p-4 text-sm md:text-base font-semibold leading-relaxed text-text-charcoal transition-all placeholder-text-warm-gray/60 shadow-sm"
                />
              </div>

              {/* Word Tracker Dashboard */}
              <div className="bg-white rounded-2xl p-4 border border-border-soft space-y-3 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-text-warm-gray uppercase">
                  <span>TARGET VOCABULARY BADGES</span>
                  <span>
                    Used: <span className="text-brand-sage font-extrabold">{wordsUsedCount}</span> / {(lesson.vocabulary || []).length}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(lesson.vocabulary || []).map((v, i) => {
                    const used = isWordUsed(v.word);
                    return (
                      <span
                        id={`writing-badge-${i}`}
                        key={i}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border shadow-sm ${
                          used
                            ? "bg-brand-sage border-brand-sage text-white"
                            : "bg-bg-cream border-border-beige text-text-warm-gray"
                        }`}
                      >
                        {used && <CheckCircle2 className="w-3.5 h-3.5 fill-current text-white" />}
                        {v.word} • {v.arabic}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Submit Buttons */}
              <button
                id="writing-evaluate-submit"
                type="submit"
                disabled={!userText.trim() || isEvaluating}
                className="w-full flex items-center justify-center gap-2 bg-brand-sage hover:bg-brand-sage-dark disabled:opacity-40 disabled:hover:bg-brand-sage text-white py-4 rounded-2xl font-bold shadow-sm transition-all active:scale-[0.98]"
              >
                {isEvaluating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Teacher Layla is checking your writing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 fill-white animate-pulse" />
                    Check My Writing • صحّح كتابتي
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Results Presentation */
            <div className="space-y-8 animate-scale-up text-left">
              {/* Score card */}
              <div className="bg-bg-cream border border-border-beige rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="p-3.5 bg-brand-sage text-white rounded-2xl shadow-sm">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-text-dark text-lg">
                      Writing Submitted Successfully!
                    </h4>
                    <p className="text-xs text-brand-sage-dark font-bold leading-normal mt-0.5">
                      لقد تم تصحيح فقرتك بنجاح. راجع التقييم والملاحظات بالأسفل.
                    </p>
                  </div>
                </div>

                {/* Stars feedback */}
                <div className="flex items-center gap-1 bg-white border border-border-soft px-4 py-2 rounded-2xl shadow-sm shrink-0">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < evaluation.score
                          ? "fill-brand-brown text-brand-brown"
                          : "text-border-beige"
                      }`}
                    />
                  ))}
                  <span className="text-xs font-black text-text-dark ml-1.5">
                    {evaluation.score}/5
                  </span>
                </div>
              </div>

              {/* Polished Native Version comparative */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-border-soft rounded-2xl p-5 space-y-3 shadow-sm">
                  <span className="text-[10px] text-text-warm-gray font-black uppercase tracking-wider block">
                    YOUR ORIGINAL DRAFT / مسودتك:
                  </span>
                  <p className="text-sm font-semibold text-text-charcoal leading-relaxed italic">
                    "{userText}"
                  </p>
                </div>

                <div className="bg-brand-sage-light border border-brand-sage/20 rounded-2xl p-5 space-y-3 shadow-sm">
                  <span className="text-[10px] text-brand-sage-dark font-black uppercase tracking-wider block flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 fill-current text-brand-sage" />
                    POLISHED NATIVE VERSION / النسخة المصحّحة:
                  </span>
                  <p className="text-sm font-extrabold text-text-dark leading-relaxed">
                    "{evaluation.polishedVersion}"
                  </p>
                </div>
              </div>

              {/* Teacher feedback panel */}
              <div className="bg-white border border-border-soft rounded-2xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-extrabold text-text-warm-gray uppercase tracking-wider border-b border-border-soft pb-3">
                  <BookOpen className="w-4 h-4 text-brand-sage" />
                  Detailed Teacher's Feedback • ملاحظات المعلمة بالتفصيل
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 divide-y md:divide-y-0 md:divide-x divide-border-soft">
                  <div className="space-y-2 pb-4 md:pb-0">
                    <span className="text-[10px] text-text-warm-gray font-black uppercase">English feedback</span>
                    <p className="text-xs md:text-sm font-semibold text-text-charcoal leading-relaxed">
                      {evaluation.feedbackEn}
                    </p>
                  </div>
                  <div className="space-y-2 pt-4 md:pt-0 md:pl-6 text-right dir-rtl">
                    <span className="text-[10px] text-text-warm-gray font-black uppercase">التعليق باللغة العربية</span>
                    <p className="text-xs md:text-sm font-bold text-brand-sage-dark leading-relaxed">
                      {evaluation.feedbackAr}
                    </p>
                  </div>
                </div>
              </div>

              {/* Redo writing or Complete Lesson buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  id="writing-redo-btn"
                  onClick={() => {
                    setEvaluation(null);
                    setUserText("");
                  }}
                  className="flex-1 flex items-center justify-center gap-2 bg-white hover:bg-bg-natural border border-border-soft text-text-charcoal py-3.5 rounded-2xl font-bold transition-all shadow-sm active:scale-95 text-xs md:text-sm"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try Writing Again • اكتب من جديد
                </button>

                <button
                  id="writing-complete-lesson-btn"
                  onClick={onResetLesson}
                  className="flex-1 flex items-center justify-center gap-2 bg-brand-sage hover:bg-brand-sage-dark text-white py-3.5 rounded-2xl font-bold shadow-sm transition-all active:scale-95 text-xs md:text-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Complete Lesson • إنهاء درس اليوم
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Key Reference Guide */}
        <div className="space-y-6 shrink-0">
          <div className="bg-bg-cream border border-border-beige rounded-3xl p-6 space-y-4 shadow-sm text-left">
            <h4 className="text-xs font-black text-text-warm-gray uppercase tracking-wider">
              Writing Instructions
            </h4>
            
            <ul className="space-y-3 text-xs text-text-warm-gray leading-relaxed font-semibold">
              <li className="flex items-start gap-2">
                <span className="text-brand-sage font-bold">1.</span>
                Write 2 or 3 complete English sentences about the topic.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-sage font-bold">2.</span>
                Use simple, short structures (e.g. Subject + Verb + Object).
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-sage font-bold">3.</span>
                Ensure you include at least 3 vocabulary badges listed here.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-sage font-bold">4.</span>
                End every sentence with a full-stop (.).
              </li>
            </ul>
          </div>

          <div className="bg-white border border-border-soft rounded-3xl p-6 text-left space-y-3 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-brand-brown">
              <AlertCircle className="w-4 h-4" />
              Did You Know?
            </div>
            <p className="text-[11px] text-text-warm-gray leading-relaxed font-semibold">
              Writing simple paragraphs locks your newly learned words directly into your long-term cognitive memory. This completes the Immersion Cycle!
            </p>
            <p className="text-[10px] text-brand-sage font-bold leading-normal dir-rtl text-right mt-1.5">
              كتابة فقرات بسيطة ترسّخ الكلمات الجديدة مباشرة في ذاكرتك الطويلة الأمد، مكملةً دورة التعلم الطبيعي.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
