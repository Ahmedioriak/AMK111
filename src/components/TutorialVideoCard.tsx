/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Play, Clock, AlertTriangle, ExternalLink, X, Settings, Eye } from "lucide-react";

interface TutorialVideoCardProps {
  badgeText?: string;
  className?: string;
  isPinned?: boolean;
  allowDismiss?: boolean;
  onNavigateToSettings?: () => void;
}

export default function TutorialVideoCard({
  badgeText = "مهم جداً 🔴",
  className = "",
  isPinned = false,
  allowDismiss = true,
  onNavigateToSettings,
}: TutorialVideoCardProps) {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    if (!allowDismiss) return false;
    try {
      return localStorage.getItem("amk_tutorial_dismissed") === "true";
    } catch {
      return false;
    }
  });

  // Prevent background body scroll when modal is active
  useEffect(() => {
    if (showConfirmModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [showConfirmModal]);

  const handleConfirmDismiss = () => {
    setIsDismissed(true);
    setShowConfirmModal(false);
    try {
      localStorage.setItem("amk_tutorial_dismissed", "true");
    } catch (e) {
      console.error(e);
    }
  };

  const handleRestore = () => {
    setIsDismissed(false);
    try {
      localStorage.removeItem("amk_tutorial_dismissed");
    } catch (e) {
      console.error(e);
    }
  };

  // If dismissed, hide completely from page
  if (isDismissed && allowDismiss) {
    return null;
  }

  return (
    <div
      className={`bg-gradient-to-br from-emerald-800/10 via-emerald-600/10 to-teal-900/10 border-2 border-emerald-600/35 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-sm relative overflow-hidden dir-rtl flex flex-col justify-between ${className}`}
    >
      {/* Background Decorative Element */}
      <div className="absolute -top-10 -right-10 w-28 h-28 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-teal-500/15 rounded-full blur-2xl pointer-events-none" />

      {/* Close/Dismiss Button */}
      {allowDismiss && (
        <button
          onClick={() => setShowConfirmModal(true)}
          title="إخفاء الفيديو المصغر"
          className="absolute top-3 left-3 z-20 w-8 h-8 rounded-full bg-black/10 hover:bg-red-600 hover:text-white text-gray-700 flex items-center justify-center transition-all cursor-pointer border border-gray-300/50 shadow-2xs group"
        >
          <X className="w-4 h-4 transition-transform group-hover:scale-110" />
        </button>
      )}

      {/* Header Info */}
      <div className="relative z-10 pl-8 mb-3">
        <div className="flex items-center gap-2 flex-wrap mb-2">
          <span className="bg-red-600 text-white text-xs font-black px-2.5 py-0.5 rounded-full shadow-xs inline-flex items-center gap-1 animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5" />
            {badgeText}
          </span>
          <span className="bg-emerald-900 text-white text-xs font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 border border-emerald-700">
            <Clock className="w-3.5 h-3.5 text-emerald-300" />
            <span>6 دقائق</span>
          </span>
          {isPinned && (
            <span className="bg-emerald-100 text-emerald-900 border border-emerald-300/80 text-xs font-black px-2 py-0.5 rounded-full">
              📌 مثبت
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-black shadow-xs shrink-0">
              <Play className="w-5 h-5 fill-white translate-x-[-1px]" />
            </div>
            <div>
              <h3 className="text-sm sm:text-lg font-black text-gray-900 tracking-tight leading-snug">
                شرح استخدام الموقع وطريقة التعلم الصحيحة
              </h3>
            </div>
          </div>

          <a
            href="https://youtu.be/fOqeEd7EePE"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 text-xs font-black text-white bg-emerald-700 hover:bg-emerald-800 px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-xs whitespace-nowrap active:scale-98 self-start sm:self-auto"
          >
            <span>فتح في يوتيوب</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-gray-700 font-bold mb-3 leading-relaxed relative z-10">
        شاهد هذا المقطع (6 دقائق) ضروري جداً قبل البدء للحصول على أفضل وأسرع نتيجة.
      </p>

      {/* Responsive YouTube Embedded Player */}
      <div className="relative w-full aspect-video rounded-xl sm:rounded-2xl overflow-hidden shadow-md border border-gray-300/80 bg-slate-950 relative z-10 mt-auto">
        <iframe
          src="https://www.youtube.com/embed/fOqeEd7EePE"
          title="شرح استخدام موقع AMK English وطريقة التعلم الصحيحة"
          className="absolute top-0 left-0 w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>

      {/* Confirmation Modal via createPortal to guarantee centered fixed overlay over full viewport */}
      {showConfirmModal && createPortal(
        <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in dir-rtl">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl border border-emerald-100 text-right space-y-4 relative z-10 animate-scale-up">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto shadow-xs">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-base sm:text-lg font-black text-gray-900">
                تأكيد إخفاء فيديو الشرح 🔴
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 font-bold leading-relaxed">
                هل أنت تأكد من رغبتك في إخفاء هذا القسم من الصفحة الرئيسية؟ يمكنك إعادتها في أي وقت لاحقاً من قسم الإعدادات.
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-2">
              <button
                onClick={handleConfirmDismiss}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs sm:text-sm rounded-xl transition-all cursor-pointer shadow-xs active:scale-98"
              >
                نعم، إخفاء القسم
              </button>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-extrabold text-xs sm:text-sm rounded-xl transition-all cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

