/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Smartphone,
  Share,
  PlusSquare,
  MoreVertical,
  Download,
  Apple,
  Globe,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  X,
  Eye
} from "lucide-react";
import InstallAppGuideModal from "./InstallAppGuideModal";

interface InstallAppGuideWidgetProps {
  className?: string;
  allowDismiss?: boolean;
}

export default function InstallAppGuideWidget({
  className = "",
  allowDismiss = true
}: InstallAppGuideWidgetProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"ios" | "android">("ios");
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    if (!allowDismiss) return false;
    try {
      return localStorage.getItem("amk_install_guide_dismissed") === "true";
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
      localStorage.setItem("amk_install_guide_dismissed", "true");
    } catch (e) {
      console.error(e);
    }
  };

  const handleRestore = () => {
    setIsDismissed(false);
    try {
      localStorage.removeItem("amk_install_guide_dismissed");
    } catch (e) {
      console.error(e);
    }
  };

  // If dismissed, hide completely from page
  if (isDismissed && allowDismiss) {
    return null;
  }

  return (
    <>
      <div
        className={`bg-gradient-to-br from-emerald-950/5 via-emerald-800/5 to-teal-900/10 border-2 border-emerald-600/30 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-xs relative overflow-hidden dir-rtl flex flex-col justify-between ${className}`}
      >
        {/* Background Decorative Element */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Close/Dismiss Button */}
        {allowDismiss && (
          <button
            onClick={() => setShowConfirmModal(true)}
            title="إخفاء قسم تثبيت التطبيق"
            className="absolute top-3 left-3 z-20 w-8 h-8 rounded-full bg-black/10 hover:bg-red-600 hover:text-white text-gray-700 flex items-center justify-center transition-all cursor-pointer border border-gray-300/50 shadow-2xs group"
          >
            <X className="w-4 h-4 transition-transform group-hover:scale-110" />
          </button>
        )}

        {/* Header Info */}
        <div className="relative z-10 pl-8 mb-3">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="bg-emerald-700 text-white text-xs font-black px-2.5 py-0.5 rounded-full shadow-xs inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
              تثبيت التطبيق 📲
            </span>
            <span className="bg-emerald-100 text-emerald-950 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-300">
              آيفون وأندرويد
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center font-black shadow-xs shrink-0">
                <Smartphone className="w-5 h-5 text-emerald-100" />
              </div>
              <div>
                <h3 className="text-sm sm:text-lg font-black text-gray-900 tracking-tight leading-snug">
                  إضافة الموقع كـ تطبيق على شاشة الهاتف
                </h3>
              </div>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 text-xs font-black text-white bg-emerald-700 hover:bg-emerald-800 px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-xs whitespace-nowrap active:scale-98 self-start sm:self-auto"
            >
              <span>الدليل التفصيلي 📖</span>
            </button>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-gray-700 font-bold mb-3 leading-relaxed relative z-10">
          ثبّت التطبيق على شاشة هاتفك لفتحه بضغطة زر واحدة كأي تطبيق رسمي!
        </p>

        {/* Tab Switcher & Quick Steps */}
        <div className="bg-white/90 border border-emerald-600/20 rounded-2xl p-3 shadow-2xs relative z-10 space-y-2.5 mt-auto">
          <div className="flex items-center gap-1.5 bg-emerald-50 p-1 rounded-xl border border-emerald-200/60">
            <button
              onClick={() => setActiveTab("ios")}
              className={`flex-1 py-1.5 px-3 rounded-lg font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "ios"
                  ? "bg-emerald-700 text-white shadow-2xs"
                  : "text-emerald-900 hover:bg-emerald-100/60"
              }`}
            >
              <Apple className="w-3.5 h-3.5 shrink-0" />
              <span>آيفون (iOS)</span>
            </button>
            <button
              onClick={() => setActiveTab("android")}
              className={`flex-1 py-1.5 px-3 rounded-lg font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "android"
                  ? "bg-emerald-700 text-white shadow-2xs"
                  : "text-emerald-900 hover:bg-emerald-100/60"
              }`}
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>أندرويد (Chrome)</span>
            </button>
          </div>

          {activeTab === "ios" ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div className="bg-emerald-50/50 border border-emerald-100 p-2 rounded-xl flex items-center gap-2">
                <span className="w-5 h-5 rounded-lg bg-emerald-700 text-white font-black text-xs flex items-center justify-center shrink-0">1</span>
                <span className="font-bold text-gray-800 text-[11px] leading-tight">افتح الموقع في متصفح Safari</span>
              </div>
              <div className="bg-emerald-50/50 border border-emerald-100 p-2 rounded-xl flex items-center gap-2">
                <span className="w-5 h-5 rounded-lg bg-emerald-700 text-white font-black text-xs flex items-center justify-center shrink-0">2</span>
                <span className="font-bold text-gray-800 text-[11px] leading-tight">اضغط زر المشاركة <Share className="w-3 h-3 inline text-emerald-700" /></span>
              </div>
              <div className="bg-emerald-50/50 border border-emerald-100 p-2 rounded-xl flex items-center gap-2">
                <span className="w-5 h-5 rounded-lg bg-emerald-700 text-white font-black text-xs flex items-center justify-center shrink-0">3</span>
                <span className="font-bold text-gray-800 text-[11px] leading-tight">اختر "إضافة إلى الشاشة الرئيسية"</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div className="bg-emerald-50/50 border border-emerald-100 p-2 rounded-xl flex items-center gap-2">
                <span className="w-5 h-5 rounded-lg bg-emerald-700 text-white font-black text-xs flex items-center justify-center shrink-0">1</span>
                <span className="font-bold text-gray-800 text-[11px] leading-tight">افتح الموقع في Google Chrome</span>
              </div>
              <div className="bg-emerald-50/50 border border-emerald-100 p-2 rounded-xl flex items-center gap-2">
                <span className="w-5 h-5 rounded-lg bg-emerald-700 text-white font-black text-xs flex items-center justify-center shrink-0">2</span>
                <span className="font-bold text-gray-800 text-[11px] leading-tight">اضغط النقاط الثلاث <MoreVertical className="w-3 h-3 inline text-emerald-700" /></span>
              </div>
              <div className="bg-emerald-50/50 border border-emerald-100 p-2 rounded-xl flex items-center gap-2">
                <span className="w-5 h-5 rounded-lg bg-emerald-700 text-white font-black text-xs flex items-center justify-center shrink-0">3</span>
                <span className="font-bold text-gray-800 text-[11px] leading-tight">اختر "تثبيت التطبيق" (Install)</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FULL DETAILED MODAL */}
      <InstallAppGuideModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      {/* Confirmation Modal before dismissal via createPortal */}
      {showConfirmModal && createPortal(
        <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in dir-rtl">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl border border-emerald-100 text-right space-y-4 relative z-10 animate-scale-up">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto shadow-xs">
              <Smartphone className="w-6 h-6 text-emerald-700" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-base sm:text-lg font-black text-gray-900">
                تأكيد إخفاء دليل التثبيت 📲
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 font-bold leading-relaxed">
                هل أنت تأكد من رغبتك في إخفاء قسم تثبيت التطبيق من الصفحة الرئيسية؟ يمكنك إعادته في أي وقت من قسم الإعدادات.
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
    </>
  );
}
