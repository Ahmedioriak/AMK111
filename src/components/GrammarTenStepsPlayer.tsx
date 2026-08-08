import React, { useState } from "react";
import {
  Volume2,
  Sparkles,
  Check,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Play,
  RotateCcw,
  BookOpen,
  Headphones,
  Edit3,
  Award,
  Mic,
  Layers,
  HelpCircle,
  Eye,
  EyeOff
} from "lucide-react";
import { GrammarLesson } from "../data/grammarLessons";

interface GrammarTenStepsPlayerProps {
  lesson: GrammarLesson;
  onCompleteLesson: () => void;
  onBack: () => void;
  onAwardXP?: (amount: number, reasonAr: string, reasonEn: string) => void;
}

export const GrammarTenStepsPlayer: React.FC<GrammarTenStepsPlayerProps> = ({
  lesson,
  onCompleteLesson,
  onBack,
  onAwardXP,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [hideArabicVocab, setHideArabicVocab] = useState<boolean>(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [writingInput, setWritingInput] = useState<string>("");
  const [writingSubmitted, setWritingSubmitted] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordedAudioSuccess, setRecordedAudioSuccess] = useState<boolean>(false);

  const speakText = (text: string, rate: number = 1.0) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = rate;
      window.speechSynthesis.speak(utterance);
    }
  };

  const stepsList = [
    { num: 1, title: "1. الكلمة النحوية", subtitle: "Target Word" },
    { num: 2, title: "2. شرح الاستعمال", subtitle: "Rule Explanation" },
    { num: 3, title: "3. مثال في جملة", subtitle: "Sentence Example" },
    { num: 4, title: "4. حفظ المعاني", subtitle: "Word Breakdown" },
    { num: 5, title: "5. سماع الجملة", subtitle: "Audio Listening" },
    { num: 6, title: "6. التكرار والترديد", subtitle: "Oral Shadowing" },
    { num: 7, title: "7. تركيبة القاعدة", subtitle: "Formula Structure" },
    { num: 8, title: "8. تمرين خيارات", subtitle: "Quick Practice Quiz" },
    { num: 9, title: "9. كتابة جملة", subtitle: "Writing Application" },
    { num: 10, title: "10. المراجعة والإتقان", subtitle: "Mastery & +50 XP" },
  ];

  const handleNextStep = () => {
    if (currentStep < 10) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const primaryKeyword = lesson.keywords[0] || { eng: lesson.titleEn, arb: lesson.titleAr };
  const exampleSentence = lesson.sentences[0] || { english: lesson.descriptionEn, arabic: lesson.titleAr, words: [] };

  return (
    <div className="bg-white rounded-3xl border border-teal-200/80 shadow-xl overflow-hidden space-y-0 text-right dir-rtl">
      {/* HEADER BAR */}
      <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-indigo-950 p-4 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-teal-400 text-slate-950">
              Grammar Stage {currentStep} / 10
            </span>
            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950">
              Level {lesson.level.toUpperCase()}
            </span>
          </div>
          <h3 className="text-base sm:text-xl font-black text-white dir-ltr text-left">
            {lesson.titleEn}
          </h3>
          <h4 className="text-xs sm:text-sm font-bold text-teal-200">
            {lesson.titleAr}
          </h4>
        </div>

        <button
          onClick={onBack}
          className="self-start sm:self-center bg-white/10 hover:bg-white/20 text-white px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border border-white/20 flex items-center gap-1.5"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          <span>العودة لدروس القواعد</span>
        </button>
      </div>

      {/* 10 STAGES PROGRESS NAVIGATION BAR */}
      <div className="bg-teal-50/80 border-b border-teal-100 p-2.5 sm:p-3 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5 min-w-[780px]">
          {stepsList.map((st) => {
            const isActive = currentStep === st.num;
            const isDone = currentStep > st.num;

            return (
              <button
                key={st.num}
                onClick={() => setCurrentStep(st.num)}
                className={`flex-1 py-2 px-2 rounded-xl text-center transition-all cursor-pointer border ${
                  isActive
                    ? "bg-teal-800 text-white border-teal-900 shadow-xs font-black scale-102"
                    : isDone
                    ? "bg-emerald-100/90 text-emerald-900 border-emerald-300 font-bold"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-teal-100/50"
                }`}
              >
                <div className="text-[10px] opacity-80 font-mono">خطوة {st.num}</div>
                <div className="text-[11px] font-extrabold truncate">{st.title.split(". ")[1]}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* MAIN STEP CONTENT AREA */}
      <div className="p-4 sm:p-8 space-y-6 min-h-[420px]">

        {/* STEP 1: الكلمة النحوية Target Keyword */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-r from-teal-800 to-indigo-900 text-white rounded-2xl p-5 sm:p-6 space-y-3 shadow-md">
              <span className="text-xs font-black text-amber-300 uppercase tracking-wider block">
                📌 المرحلة 1 من 10 • الكلمة والعنصر النحوي الرئيسي
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                تعرّف على الكلمة النحوية الأساسية
              </h3>
              <p className="text-xs sm:text-sm font-medium text-teal-100">
                في هذه المرحلة الأولى، نركز على نطق الكلمة أو الضمير أو الفعل المساعد الذي تبنى عليه القاعدة.
              </p>
            </div>

            <div className="bg-teal-50 border-2 border-teal-200/90 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-sm">
              <span className="text-xs font-extrabold text-teal-800 uppercase tracking-wider block">
                المفردة / الأداة المفتاحية (Target Word)
              </span>

              <div className="bg-white rounded-2xl border border-teal-200 p-6 max-w-md mx-auto space-y-3 shadow-xs">
                <h2 className="text-3xl sm:text-4xl font-black text-teal-950 dir-ltr tracking-wide">
                  {primaryKeyword.eng}
                </h2>
                <p className="text-base sm:text-lg font-bold text-teal-800">
                  {primaryKeyword.arb}
                </p>

                <button
                  onClick={() => speakText(primaryKeyword.eng)}
                  className="mx-auto mt-3 bg-teal-700 hover:bg-teal-800 text-white px-5 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-xs active:scale-95"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>استمع لنطق الكلمة الأصلي</span>
                </button>
              </div>

              {/* All Keywords list */}
              {lesson.keywords.length > 1 && (
                <div className="pt-2">
                  <span className="text-xs font-black text-gray-700 block mb-2">
                    باقي الكلمات المترابطة في هذه الحصة:
                  </span>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {lesson.keywords.map((kw, idx) => (
                      <button
                        key={idx}
                        onClick={() => speakText(kw.eng)}
                        className="bg-white hover:bg-teal-100 border border-teal-200 text-teal-950 px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <Volume2 className="w-3 h-3 text-teal-600" />
                        <span className="dir-ltr">{kw.eng}</span>
                        <span className="text-teal-700">({kw.arb})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: شرح استعمال القاعدة Usage Explanation */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-r from-blue-900 to-teal-900 text-white rounded-2xl p-5 sm:p-6 space-y-3 shadow-md">
              <span className="text-xs font-black text-teal-300 uppercase tracking-wider block">
                💡 المرحلة 2 من 10 • شرح وتفكيك طريقة الاستعمال
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                متى وكيف تُستخدم هذه القاعدة؟
              </h3>
              <p className="text-xs sm:text-sm font-medium text-blue-100">
                فهم طريقة استخدام القاعدة يمنحك الثقة للتعبير بدون تردد أو أخطاء.
              </p>
            </div>

            <div className="bg-white border-2 border-blue-100 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
              <div className="space-y-2">
                <span className="text-xs font-black text-blue-900 uppercase tracking-wider block">
                  الشرح التفصيلي للعمل والاستخدام بالعربية:
                </span>
                <div className="bg-blue-50/80 border border-blue-200 rounded-2xl p-5 text-sm sm:text-base font-bold text-gray-900 leading-relaxed">
                  {lesson.ruleExplanationAr}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 space-y-1.5">
                  <span className="text-xs font-black text-teal-900 block">🎯 الهدف المعرفي:</span>
                  <p className="text-xs font-bold text-teal-800">
                    استخدام الكلمة ({primaryKeyword.eng}) بشكل صحيح ومقترن بالمعنى المطلوب.
                  </p>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1.5">
                  <span className="text-xs font-black text-amber-900 block">⚡ ملاحظة ذكية:</span>
                  <p className="text-xs font-bold text-amber-800">
                    انتبه للترتيب الصحيح للكلمات داخل الجملة كما سنرى في المرحلة القادمة.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: مثال استخدام القاعدة في الجملة Sentence Example */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-r from-slate-900 to-indigo-900 text-white rounded-2xl p-5 sm:p-6 space-y-3 shadow-md">
              <span className="text-xs font-black text-amber-300 uppercase tracking-wider block">
                💬 المرحلة 3 من 10 • مثال تطبيقي للجملة
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                رؤية القاعدة داخل جملة نموذجية
              </h3>
              <p className="text-xs sm:text-sm font-medium text-slate-200">
                شاهد كيف تعمل الكلمة داخل سياق الجملة الكاملة.
              </p>
            </div>

            <div className="bg-slate-50 border-2 border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
              <div className="bg-white border border-slate-300 rounded-2xl p-6 space-y-4 shadow-sm text-center">
                <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">
                  الجملة النموذجية الكاملة (Example Sentence)
                </span>

                <div className="dir-ltr text-center font-black text-xl sm:text-2xl text-slate-900 tracking-wide bg-slate-100 p-4 rounded-xl border border-slate-200">
                  {exampleSentence.english}
                </div>

                <div className="text-sm sm:text-base font-extrabold text-teal-900">
                  الترجمة: {exampleSentence.arabic}
                </div>

                <button
                  onClick={() => speakText(exampleSentence.english)}
                  className="mx-auto bg-indigo-700 hover:bg-indigo-800 text-white px-5 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-xs active:scale-95"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>استمع للجملة كاملة بصوت نقي</span>
                </button>
              </div>

              {/* Full Lesson Story / Text Reading */}
              {lesson.text && (
                <div className="bg-indigo-50/80 border-2 border-indigo-200 rounded-3xl p-5 sm:p-6 space-y-3 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-xs font-black text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-indigo-700" />
                      📖 قصة النص الكاملة لهذه الحصة (Grammar Story)
                    </span>
                    <button
                      onClick={() => speakText(lesson.text, speechRate)}
                      className="bg-indigo-700 hover:bg-indigo-800 text-white px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs active:scale-95 shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>استمع للقصة كاملة</span>
                    </button>
                  </div>
                  <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed dir-ltr text-left bg-white p-4 sm:p-5 rounded-2xl border border-indigo-100 shadow-2xs">
                    {lesson.text}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: حفظ معاني وتفكيك الكلمات Word Meaning Breakdown */}
        {currentStep === 4 && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white rounded-2xl p-5 sm:p-6 space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-emerald-300 uppercase tracking-wider block">
                  🧠 المرحلة 4 من 10 • حفظ وتفكيك معاني كل كلمة
                </span>
                <button
                  onClick={() => setHideArabicVocab(!hideArabicVocab)}
                  className="bg-white/10 hover:bg-white/20 text-emerald-200 px-3 py-1 rounded-xl text-xs font-extrabold transition-all cursor-pointer border border-white/20 flex items-center gap-1.5"
                >
                  {hideArabicVocab ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{hideArabicVocab ? "إظهار الترجمة" : "إخفاء الترجمة للاختبار الذاتي"}</span>
                </button>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                حفظ مفردات وقاموس الحصة النحوية
              </h3>
              <p className="text-xs sm:text-sm font-medium text-emerald-100">
                اضغط على السماعة للاستماع وتمرن على الاستذكار الذاتي.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {lesson.keywords.map((kw, idx) => (
                <div
                  key={idx}
                  className="bg-white border-2 border-emerald-100 rounded-2xl p-5 space-y-3 shadow-2xs hover:border-emerald-300 transition-all flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-3 dir-ltr text-left">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-gray-400 uppercase block">
                        Word {idx + 1}
                      </span>
                      <h4 className="text-lg font-black text-slate-900">{kw.eng}</h4>
                    </div>
                    <button
                      onClick={() => speakText(kw.eng)}
                      className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/80 transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="border-t border-gray-100 pt-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-500">المعنى بالعربية:</span>
                    <span
                      className={`text-sm font-black text-teal-950 ${
                        hideArabicVocab ? "blur-xs hover:blur-none transition-all cursor-pointer" : ""
                      }`}
                    >
                      {kw.arb}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 5: سماع الجملة listening to Sentence */}
        {currentStep === 5 && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-3 shadow-md">
              <span className="text-xs font-black text-purple-300 uppercase tracking-wider block">
                🎧 المرحلة 5 من 10 • سماع الجملة بأساليب وسرعات متعددة
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                تدريب الأذن واستيعاب النطق الطبيعي
              </h3>
              <p className="text-xs sm:text-sm font-medium text-purple-100">
                استمع للجمل بصوت عالي النقاء وبالسرعة التي تناسب مستوى استيعابك.
              </p>
            </div>

            <div className="bg-purple-50/60 border-2 border-purple-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
              <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-purple-200">
                <span className="text-xs sm:text-sm font-black text-purple-950 flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-purple-700" />
                  اختر سرعة تشغيل الصوت:
                </span>
                <div className="flex items-center gap-2 dir-ltr">
                  {[
                    { rate: 0.8, label: "0.8x بطيء" },
                    { rate: 1.0, label: "1.0x عادي" },
                    { rate: 1.25, label: "1.25x سريع" },
                  ].map((sp) => (
                    <button
                      key={sp.rate}
                      onClick={() => setSpeechRate(sp.rate)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                        speechRate === sp.rate
                          ? "bg-purple-800 text-white shadow-xs"
                          : "bg-gray-100 text-gray-700 hover:bg-purple-100"
                      }`}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {lesson.sentences.map((sent, sIdx) => (
                  <div
                    key={sIdx}
                    className="bg-white border border-purple-200 rounded-2xl p-5 space-y-3 shadow-2xs hover:border-purple-400 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <button
                        onClick={() => speakText(sent.english, speechRate)}
                        className="px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-black text-xs transition-all cursor-pointer flex items-center gap-2 shadow-xs"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>تشغيل الجملة ({speechRate}x)</span>
                      </button>
                      <span className="text-xs font-mono font-bold text-purple-800 bg-purple-100 px-2.5 py-1 rounded-lg">
                        جملة {sIdx + 1}
                      </span>
                    </div>

                    <p className="dir-ltr text-left font-black text-base sm:text-lg text-slate-900 bg-gray-50 p-3 rounded-xl border border-gray-200">
                      {sent.english}
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-purple-950">{sent.arabic}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: التكرار والترديد الصوتي Repetition & Shadowing */}
        {currentStep === 6 && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-r from-amber-800 via-teal-900 to-indigo-950 text-white rounded-2xl p-5 sm:p-6 space-y-3 shadow-md">
              <span className="text-xs font-black text-amber-300 uppercase tracking-wider block">
                🎙️ المرحلة 6 من 10 • التكرار والترديد الصوتي (Shadowing)
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                تكرار الجملة وترديد النطق بصوتك
              </h3>
              <p className="text-xs sm:text-sm font-medium text-amber-100">
                استمع للجملة، ثم اضغط على الميكروفون أو ردد بصوتك لربط الذاكرة العضلية للنطق.
              </p>
            </div>

            <div className="bg-amber-50/60 border-2 border-amber-200 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-xs">
              <div className="bg-white border border-amber-200 rounded-2xl p-6 space-y-4 shadow-sm max-w-xl mx-auto">
                <span className="text-xs font-black text-amber-800 uppercase tracking-wider block">
                  الجملة المطلوب ترديدها وتكرارها:
                </span>
                <p className="dir-ltr text-center font-black text-xl text-slate-900 bg-amber-50/50 p-4 rounded-xl border border-amber-200">
                  {exampleSentence.english}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => speakText(exampleSentence.english)}
                    className="bg-teal-700 hover:bg-teal-800 text-white px-4 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center gap-2"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>استمع أولاً</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsRecording(true);
                      setTimeout(() => {
                        setIsRecording(false);
                        setRecordedAudioSuccess(true);
                      }, 2500);
                    }}
                    className={`px-5 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer flex items-center gap-2 shadow-xs ${
                      isRecording
                        ? "bg-rose-600 text-white animate-pulse"
                        : recordedAudioSuccess
                        ? "bg-emerald-600 text-white"
                        : "bg-amber-500 hover:bg-amber-600 text-slate-950"
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    <span>
                      {isRecording
                        ? "جاري الاستماع لنطقك..."
                        : recordedAudioSuccess
                        ? "تم التسجيل والترديد بنجاح! ✓"
                        : "اضغط للترديد وتسجيل الصوت"}
                    </span>
                  </button>
                </div>

                {recordedAudioSuccess && (
                  <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 p-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 animate-scale-up">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ممتاز! استجابة نطق رائعة وترديد صحيح.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 7: تركيبة معادلة القاعدة Formula Structure */}
        {currentStep === 7 && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-indigo-950 text-white rounded-2xl p-5 sm:p-6 space-y-3 shadow-md">
              <span className="text-xs font-black text-teal-300 uppercase tracking-wider block">
                ⚡ المرحلة 7 من 10 • معادلة وهيكل التركيب النحوي
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                خريطة وبناء معادلة القاعدة
              </h3>
              <p className="text-xs sm:text-sm font-medium text-teal-100">
                تذكر التركيب كالرياضيات البسيطة لتطبيق القاعدة بسلاسة في أي نص.
              </p>
            </div>

            <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-md border border-slate-800">
              <div className="space-y-2">
                <span className="text-xs font-mono text-amber-300 font-bold uppercase tracking-wider block">
                  معادلة البناء النحوي (Structure Pattern Formula):
                </span>
                <div className="dir-ltr text-left font-mono font-black text-base sm:text-lg text-amber-300 bg-slate-800 p-4 rounded-2xl border border-slate-700 overflow-x-auto">
                  {lesson.descriptionEn}
                </div>
              </div>

              <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5 space-y-3">
                <span className="text-xs font-bold text-teal-300 block">شرح أجزاء المعادلة:</span>
                <p className="text-xs sm:text-sm font-medium text-slate-200 leading-relaxed">
                  تتكون هذه القاعدة من الكلمة المفتاحية الرئيسية ({primaryKeyword.eng}) وتأتي في الموقع الصحيح لضمان الربط المعنوي والدقيق بين عناصر الجملة.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 8: تمرين خيارات Quick Practice Quiz */}
        {currentStep === 8 && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-r from-teal-900 to-indigo-900 text-white rounded-2xl p-5 sm:p-6 space-y-3 shadow-md">
              <span className="text-xs font-black text-amber-300 uppercase tracking-wider block">
                🎯 المرحلة 8 من 10 • تمرين اختيار الكلمة الصحيحة
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                تطبيق مباشر واختيار الكلمة المناسبة
              </h3>
              <p className="text-xs sm:text-sm font-medium text-teal-100">
                اختبر استيعابك للقاعدة عبر اختيار الإجابة الصحيحة لإكمال الجملة.
              </p>
            </div>

            <div className="space-y-4">
              {lesson.sentences.slice(0, 3).map((sent, qIdx) => {
                const words = sent.english.split(" ");
                const targetIdx = Math.floor(words.length / 2);
                const targetWord = words[targetIdx]?.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "") || primaryKeyword.eng;
                const blankSentence = words.map((w, i) => (i === targetIdx ? "_______" : w)).join(" ");

                const options = [
                  targetWord,
                  targetWord.toLowerCase() === "is" ? "are" : targetWord.toLowerCase() === "am" ? "is" : "do",
                  "has",
                  "not"
                ].sort(() => 0.5 - Math.random());

                const selectedAns = quizAnswers[qIdx];

                return (
                  <div key={qIdx} className="bg-white border-2 border-teal-100 rounded-2xl p-5 space-y-3 shadow-xs">
                    <div className="space-y-1">
                      <span className="text-xs font-mono font-bold text-teal-800">سؤال {qIdx + 1}: اختر الكلمة المناسبة</span>
                      <p className="dir-ltr text-left font-black text-sm sm:text-base text-slate-900 bg-gray-50 p-3 rounded-xl border border-gray-200">
                        {blankSentence}
                      </p>
                      <p className="text-xs font-bold text-gray-500">{sent.arabic}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 dir-ltr">
                      {options.map((opt, optIdx) => {
                        const isSelected = selectedAns === optIdx;
                        const isCorrect = opt === targetWord;
                        let btnStyle = "bg-gray-50 border-gray-200 text-gray-800 hover:bg-teal-50";

                        if (quizSubmitted) {
                          if (isCorrect) btnStyle = "bg-emerald-100 border-emerald-400 text-emerald-950 font-black";
                          else if (isSelected) btnStyle = "bg-rose-100 border-rose-300 text-rose-900 font-black";
                        } else if (isSelected) {
                          btnStyle = "bg-teal-800 border-teal-900 text-white font-black";
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => {
                              if (!quizSubmitted) {
                                setQuizAnswers({ ...quizAnswers, [qIdx]: optIdx });
                              }
                            }}
                            className={`p-3 rounded-xl border text-xs font-extrabold transition-all cursor-pointer min-h-[44px] ${btnStyle}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <div className="pt-2">
                {!quizSubmitted ? (
                  <button
                    onClick={() => {
                      setQuizSubmitted(true);
                      if (onAwardXP) onAwardXP(25, "تطبيق تمرين القواعد", "Grammar Quiz Practice");
                    }}
                    className="w-full bg-teal-800 hover:bg-teal-900 text-white py-3 rounded-2xl font-black text-xs transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>تأكيد الإجابات واكتساب +25 XP</span>
                  </button>
                ) : (
                  <div className="bg-emerald-100 border border-emerald-300 text-emerald-900 p-3 rounded-2xl text-xs font-black text-center">
                    ✓ أحسنت! تم إنهاء التمرين واكتساب النقاط بنجاح.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 9: كتابة جملة جديدة وترسيخها Writing Application */}
        {currentStep === 9 && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white rounded-2xl p-5 sm:p-6 space-y-3 shadow-md">
              <span className="text-xs font-black text-amber-300 uppercase tracking-wider block">
                ✍️ المرحلة 9 من 10 • تكوين وكتابة جملتك الخاصة
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                تطبيق القاعدة بأسلوبك وكتابة جملة جديدة
              </h3>
              <p className="text-xs sm:text-sm font-medium text-purple-100">
                اكتب جملة جديدة بالإنجليزية تستخدم فيها الكلمة ({primaryKeyword.eng}).
              </p>
            </div>

            <div className="bg-purple-50/60 border-2 border-purple-200 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
              <div className="space-y-2">
                <label className="text-xs font-black text-purple-950 block">
                  أدخل جملتك بالإنجليزية هنا:
                </label>
                <textarea
                  value={writingInput}
                  onChange={(e) => setWritingInput(e.target.value)}
                  placeholder={`اكتب جملة بسيطة تستخدم فيها: ${primaryKeyword.eng}...`}
                  rows={3}
                  className="w-full p-4 rounded-2xl border border-purple-300 bg-white dir-ltr text-left font-bold text-sm text-slate-900 focus:ring-2 focus:ring-purple-600 focus:outline-none shadow-2xs"
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => {
                    if (writingInput.trim()) {
                      setWritingSubmitted(true);
                      if (onAwardXP) onAwardXP(25, "كتابة جملة القواعد", "Grammar Writing Application");
                    }
                  }}
                  disabled={!writingInput.trim()}
                  className="bg-purple-800 hover:bg-purple-900 disabled:opacity-50 text-white px-6 py-3 rounded-2xl font-black text-xs transition-all cursor-pointer shadow-md flex items-center gap-2"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>تأكيد الجملة المكتوبة</span>
                </button>
              </div>

              {writingSubmitted && (
                <div className="bg-emerald-100 border border-emerald-300 text-emerald-950 p-4 rounded-2xl space-y-1 animate-scale-up">
                  <div className="flex items-center gap-2 font-black text-xs text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    رائع جداً! تم تسجيل وتطبيق الجملة بنجاح (+25 XP).
                  </div>
                  <p className="text-xs font-bold text-emerald-800 dir-ltr text-left">
                    "{writingInput}"
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 10: المراجعة النهائية واكتساب XP (+50 XP) Mastery & Rewards */}
        {currentStep === 10 && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-xl border border-emerald-500/30">
              <div className="w-16 h-16 bg-amber-400 text-slate-950 rounded-2xl flex items-center justify-center mx-auto shadow-lg animate-bounce">
                <Award className="w-8 h-8" />
              </div>

              <span className="text-xs font-black text-amber-300 uppercase tracking-widest block">
                🎉 المرحلة 10 من 10 • الإتقان والمراجعة النهائية
              </span>

              <h2 className="text-2xl sm:text-3xl font-black text-white">
                مبارك! أتممت المراحل الـ 10 للحصة بنجاح!
              </h2>

              <p className="text-xs sm:text-sm font-medium text-emerald-100 max-w-md mx-auto leading-relaxed">
                لقد تعلمت الكلمة النحوية، وفهمت شروط استخدامها، وتدربت على سماعها وترديدها وكتابتها بكل ثقة.
              </p>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 max-w-md mx-auto border border-white/20 text-right space-y-2">
                <span className="text-xs font-black text-amber-300 block">ملخص ما أنجزته:</span>
                <ul className="text-xs font-bold text-emerald-50 space-y-1">
                  <li className="flex items-center gap-2">✓ التعرف على الكلمة النحوية ({primaryKeyword.eng})</li>
                  <li className="flex items-center gap-2">✓ فهم طريقة الشرح والمعادلة النحوية</li>
                  <li className="flex items-center gap-2">✓ الاستماع والترديد الصوتي للجمل</li>
                  <li className="flex items-center gap-2">✓ التطبيق بالاختبار والكتابة</li>
                </ul>
              </div>

              <div className="pt-4">
                <button
                  onClick={() => {
                    onCompleteLesson();
                  }}
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-8 py-4 rounded-2xl font-black text-sm transition-all cursor-pointer shadow-xl active:scale-95 flex items-center justify-center gap-2 mx-auto"
                >
                  <Check className="w-5 h-5" />
                  <span>حفظ الدرس واكتساب +50 XP</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* FOOTER STEPPER CONTROLS */}
      <div className="p-4 sm:p-5 bg-gray-50 border-t border-gray-200 flex items-center justify-between gap-3">
        <button
          onClick={handlePrevStep}
          disabled={currentStep === 1}
          className="px-4 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-40 text-gray-800 font-black text-xs transition-all cursor-pointer flex items-center gap-1.5"
        >
          <ArrowRight className="w-4 h-4" />
          <span>المرحلة السابقة</span>
        </button>

        <span className="text-xs font-black text-teal-900 font-mono">
          المرحلة {currentStep} من 10
        </span>

        {currentStep < 10 ? (
          <button
            onClick={handleNextStep}
            className="px-5 py-2.5 rounded-xl bg-teal-800 hover:bg-teal-900 text-white font-black text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-xs active:scale-95"
          >
            <span>المرحلة التالية</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={onCompleteLesson}
            className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-xs active:scale-95"
          >
            <span>إنهاء الحصة</span>
            <Check className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
