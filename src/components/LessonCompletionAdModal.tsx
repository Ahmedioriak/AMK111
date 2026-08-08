import React from "react";
import { Crown, Sparkles, ShoppingBag, ExternalLink, CheckCircle2, ArrowRight } from "lucide-react";

interface LessonCompletionAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  lessonTitle?: string | null;
  xpAwarded?: number;
}

export const LessonCompletionAdModal: React.FC<LessonCompletionAdModalProps> = ({
  isOpen,
  onClose,
  lessonTitle,
  xpAwarded = 500,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in dir-rtl text-right">
      <div className="bg-white border-2 border-amber-300 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden animate-scale-up">
        
        {/* Background glow accents */}
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-amber-200/50 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-emerald-200/50 rounded-full blur-2xl pointer-events-none" />

        {/* Top Header Badge */}
        <div className="text-center space-y-3 relative z-10">
          <div className="w-16 h-16 bg-gradient-to-tr from-amber-400 via-amber-500 to-amber-600 text-amber-950 rounded-2xl flex items-center justify-center mx-auto shadow-lg animate-bounce border-2 border-amber-200">
            <Crown className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1 rounded-full text-xs font-black shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>إنجاز ممتاز! +{xpAwarded} XP</span>
            </span>
            <h2 className="text-2xl font-black text-gray-900 mt-1">
              مبارك إكمال الدرس بنجاح! 🎉
            </h2>
            {lessonTitle && (
              <p className="text-xs font-bold text-gray-600 dir-ltr text-center font-mono">
                "{lessonTitle}"
              </p>
            )}
          </div>
        </div>

        {/* Game License Purchase Ad Banner Card */}
        <div className="bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100/60 border-2 border-amber-300/90 rounded-2xl p-5 space-y-4 shadow-sm relative z-10">
          <div className="flex items-center justify-between gap-2 border-b border-amber-200/80 pb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-amber-500 text-white rounded-xl flex items-center justify-center shadow-xs shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-amber-950">اشترِ ترخيص اللعبة والمنصة الدائم 👑</h3>
                <p className="text-[11px] font-bold text-amber-800">تفعيل مدى الحياة لجميع المستويات والدروس</p>
              </div>
            </div>
            <span className="bg-amber-400 text-amber-950 font-black text-[10px] px-2.5 py-0.5 rounded-full shadow-2xs shrink-0">
              عرض خاص
            </span>
          </div>

          <ul className="text-xs font-bold text-amber-950 space-y-1.5 list-disc list-inside leading-relaxed">
            <li>فتح كامل ووصول بلا حدود لجميع المستويات (A1 - C1).</li>
            <li>تفعيل دائم مدى الحياة بأسلوب الألعاب والتكرار المتباعد.</li>
            <li>تحديثات مجانية مستمرة واستخراج شهادات إتقان اللغة.</li>
          </ul>

          {/* Prominent Gumroad Link Button */}
          <a
            href="https://kangooni.gumroad.com/l/hourlmm"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-700 hover:to-orange-700 text-white font-black text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer border border-amber-400 active:scale-95 group"
          >
            <ShoppingBag className="w-4 h-4 text-amber-200 group-hover:scale-110 transition-transform" />
            <span>شراء ترخيص اللعبة الآن عبر Gumroad 🛒</span>
            <ExternalLink className="w-4 h-4 text-amber-200 mr-auto" />
          </a>
        </div>

        {/* Action Button: Continue Learning */}
        <div className="pt-1 relative z-10">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 px-4 bg-emerald-800 hover:bg-emerald-900 text-white font-black text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>متابعة التعلم والدخول للدرس التالي 🚀</span>
          </button>
        </div>

      </div>
    </div>
  );
};
