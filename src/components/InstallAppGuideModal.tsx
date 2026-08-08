import React, { useState, useEffect } from "react";
import { subscribeSiteLogo, getSiteLogoUrl } from "../utils/logo";
import {
  Smartphone,
  Share,
  PlusSquare,
  MoreVertical,
  Download,
  X,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  Apple,
  Globe
} from "lucide-react";

interface InstallAppGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InstallAppGuideModal({
  isOpen,
  onClose,
}: InstallAppGuideModalProps) {
  const [activeTab, setActiveTab] = useState<"ios" | "android">("ios");
  const [logoUrl, setLogoUrl] = useState<string>(getSiteLogoUrl());

  useEffect(() => {
    const unsubscribe = subscribeSiteLogo((url) => setLogoUrl(url));
    return () => unsubscribe();
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-sm animate-fade-in dir-rtl">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden border border-emerald-900/10 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 p-5 text-white relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 left-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors cursor-pointer text-white"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3.5 pr-1">
            <div className="w-12 h-12 rounded-2xl bg-white p-0.5 shadow-md border border-emerald-400/40 shrink-0">
              <img
                src={logoUrl}
                alt="AMK Academy Logo"
                className="w-full h-full object-cover rounded-xl"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-300 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                <Sparkles className="w-3 h-3" /> دليل تثبيت التطبيق
              </span>
              <h2 className="text-lg font-black text-white mt-1 leading-tight">
                إضافة التطبيق إلى الشاشة الرئيسية
              </h2>
            </div>
          </div>

          {/* OS Switcher Tabs */}
          <div className="flex items-center gap-2 mt-4 bg-emerald-950/50 p-1 rounded-2xl border border-emerald-700/40">
            <button
              onClick={() => setActiveTab("ios")}
              className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === "ios"
                  ? "bg-white text-emerald-950 shadow-sm font-black"
                  : "text-emerald-200 hover:text-white"
              }`}
            >
              <Apple className="w-4 h-4" />
              <span>آيفون وآيباد (iOS)</span>
            </button>
            <button
              onClick={() => setActiveTab("android")}
              className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === "android"
                  ? "bg-white text-emerald-950 shadow-sm font-black"
                  : "text-emerald-200 hover:text-white"
              }`}
            >
              <Globe className="w-4 h-4 text-emerald-600" />
              <span>أندرويد (Android)</span>
            </button>
          </div>
        </div>

        {/* Modal Body with Instructions */}
        <div className="p-5 overflow-y-auto space-y-4 text-right flex-1 bg-gradient-to-b from-gray-50 to-white">
          <p className="text-xs font-bold text-gray-600 leading-relaxed text-center bg-emerald-50/80 border border-emerald-200/60 p-3 rounded-2xl text-emerald-900">
            💡 ثبّت التطبيق على شاشة هاتفك لتصل إلى دروسك بضغطة زر واحدة بدون الحاجة لفتح المتصفح في كل مرة!
          </p>

          {activeTab === "ios" ? (
            /* iOS Safari Instructions */
            <div className="space-y-3">
              {/* Step 1 */}
              <div className="bg-white border border-gray-200/80 rounded-2xl p-3.5 shadow-2xs flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 font-black text-sm flex items-center justify-center shrink-0">
                  1
                </div>
                <div className="flex-1 space-y-1">
                  <h4 className="text-xs font-extrabold text-gray-900 flex items-center gap-1.5">
                    افتح متصفح Safari
                  </h4>
                  <p className="text-[11px] text-gray-600 font-medium leading-relaxed">
                    تأكد من فتح موقع الأكاديمية باستخدام متصفح <b>سفاري (Safari)</b> على جهاز الآيفون أو الآيباد.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="bg-white border border-emerald-200 rounded-2xl p-3.5 shadow-2xs flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
                  2
                </div>
                <div className="flex-1 space-y-1.5">
                  <h4 className="text-xs font-extrabold text-emerald-950 flex items-center gap-1.5">
                    اضغط زر المشاركة (Share)
                    <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-lg border border-emerald-300/60 font-black text-[10px]">
                      <Share className="w-3 h-3 text-emerald-700" /> زر المشاركة
                    </span>
                  </h4>
                  <p className="text-[11px] text-gray-600 font-medium leading-relaxed">
                    ابحث عن أيقونة المشاركة في أسفل الشاشة (أو أعلى الشاشة في الآيباد).
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="bg-white border border-gray-200/80 rounded-2xl p-3.5 shadow-2xs flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 font-black text-sm flex items-center justify-center shrink-0">
                  3
                </div>
                <div className="flex-1 space-y-1.5">
                  <h4 className="text-xs font-extrabold text-gray-900 flex items-center gap-1.5">
                    اختر "إضافة إلى الشاشة الرئيسية"
                    <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-800 px-2 py-0.5 rounded-lg border border-gray-300/80 font-bold text-[10px]">
                      <PlusSquare className="w-3 h-3 text-emerald-700" /> Add to Home Screen
                    </span>
                  </h4>
                  <p className="text-[11px] text-gray-600 font-medium leading-relaxed">
                    مرر القائمة لأسفل ثم اضغط على خيار <b>إضافة إلى الشاشة الرئيسية</b>.
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="bg-white border border-gray-200/80 rounded-2xl p-3.5 shadow-2xs flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 font-black text-sm flex items-center justify-center shrink-0">
                  4
                </div>
                <div className="flex-1 space-y-1">
                  <h4 className="text-xs font-extrabold text-gray-900">
                    اضغط "إضافة" (Add) في الأعلى
                  </h4>
                  <p className="text-[11px] text-gray-600 font-medium leading-relaxed">
                    سيظهر لك الشعار والاسم، اضغط على <b>إضافة</b> في الزاوية العليا ليتم حفظ أيقونة التطبيق على هاتفك فوراً!
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Android Chrome Instructions */
            <div className="space-y-3">
              {/* Step 1 */}
              <div className="bg-white border border-gray-200/80 rounded-2xl p-3.5 shadow-2xs flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 font-black text-sm flex items-center justify-center shrink-0">
                  1
                </div>
                <div className="flex-1 space-y-1">
                  <h4 className="text-xs font-extrabold text-gray-900">
                    افتح متصفح Google Chrome
                  </h4>
                  <p className="text-[11px] text-gray-600 font-medium leading-relaxed">
                    استخدم متصفح <b>كروم (Chrome)</b> على جهاز الأندرويد الخاص بك.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="bg-white border border-emerald-200 rounded-2xl p-3.5 shadow-2xs flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
                  2
                </div>
                <div className="flex-1 space-y-1.5">
                  <h4 className="text-xs font-extrabold text-emerald-950 flex items-center gap-1.5">
                    اضغط الخيارات الثلاث نقاط (⋮)
                    <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-lg border border-emerald-300/60 font-black text-[10px]">
                      <MoreVertical className="w-3 h-3 text-emerald-700" /> القائمة
                    </span>
                  </h4>
                  <p className="text-[11px] text-gray-600 font-medium leading-relaxed">
                    اضغط على خيارات القائمة أعلى يسار أو يمين المتصفح.
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="bg-white border border-gray-200/80 rounded-2xl p-3.5 shadow-2xs flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 font-black text-sm flex items-center justify-center shrink-0">
                  3
                </div>
                <div className="flex-1 space-y-1.5">
                  <h4 className="text-xs font-extrabold text-gray-900 flex items-center gap-1.5">
                    اختر "تثبيت التطبيق" أو "إضافة للرئيسية"
                    <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-800 px-2 py-0.5 rounded-lg border border-gray-300/80 font-bold text-[10px]">
                      <Download className="w-3 h-3 text-emerald-700" /> Install App
                    </span>
                  </h4>
                  <p className="text-[11px] text-gray-600 font-medium leading-relaxed">
                    اضغط على <b>تثبيت التطبيق (Install app)</b> أو <b>الإضافة إلى الشاشة الرئيسية</b>.
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="bg-white border border-gray-200/80 rounded-2xl p-3.5 shadow-2xs flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 font-black text-sm flex items-center justify-center shrink-0">
                  4
                </div>
                <div className="flex-1 space-y-1">
                  <h4 className="text-xs font-extrabold text-gray-900">
                    تاكيد التثبيت
                  </h4>
                  <p className="text-[11px] text-gray-600 font-medium leading-relaxed">
                    انقر على زر <b>تثبيت (Install)</b> وسيظهر الشعار على شاشة هاتفك الرئيسية فوراً كأنه تطبيق رسمي من المتجر!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-200/80 flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={onClose}
            className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-black text-xs rounded-2xl shadow-md transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4.5 h-4.5 text-emerald-200" />
            <span>فهمت ذلك، تم الحفظ</span>
          </button>
        </div>
      </div>
    </div>
  );
}
