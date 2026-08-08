/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User } from "firebase/auth";
import { KeyRound, ShieldCheck, LogOut, RefreshCw, Sparkles, CheckCircle2, Lock, ExternalLink, ShoppingBag, Clock, Crown, Gift, HelpCircle } from "lucide-react";
import { redeemLicense, syncUserSessionAndProfile, grantUserTrialAccessInFirestore } from "../firebase";

interface ActivationGateProps {
  currentUser: User;
  onActivated: () => void;
  onSignOut: () => void;
}

export default function ActivationGate({ currentUser, onActivated, onSignOut }: ActivationGateProps) {
  const [activeTab, setActiveTab] = useState<"permanent" | "trial">("permanent");
  const [code, setCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isActivatingTrial, setIsActivatingTrial] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleActivateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setErrorMessage("يرجى كتابة كود التفعيل أولاً.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await redeemLicense(currentUser, code);
      if (result.success) {
        setSuccessMessage(result.message);
        setTimeout(() => {
          onActivated();
        }, 1200);
      } else {
        setErrorMessage(result.message);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "حدث خطأ غير متوقع أثناء تفعيل الكود. حاول مرة أخرى.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleActivateTrialPeriod = async () => {
    setIsActivatingTrial(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await grantUserTrialAccessInFirestore(currentUser.uid, 7);
      setSuccessMessage("تم تفعيل الفترة التجريبية (7 أيام) بنجاح! جاري التوجيه للأكاديمية...");
      setTimeout(() => {
        onActivated();
      }, 1000);
    } catch (err: any) {
      console.error("Trial activation failed:", err);
      setErrorMessage("عذراً، تعذر تفعيل الفترة التجريبية تلقائياً. يمكنك التواصل مع الأدمن لإكمال التفعيل.");
    } finally {
      setIsActivatingTrial(false);
    }
  };

  const handleRecheckStatus = async () => {
    setIsCheckingStatus(true);
    setErrorMessage(null);
    try {
      const progress = await syncUserSessionAndProfile(currentUser);
      const hasAccess = 
        currentUser.email === "ahmedkangooni18@gmail.com" || 
        Boolean(progress?.hasLicense) || 
        Boolean(progress?.isTrial) || 
        (progress?.trialDaysLeft !== null && progress?.trialDaysLeft !== undefined && progress.trialDaysLeft > 0);

      if (hasAccess) {
        setSuccessMessage("تم التحقق! أصبحت تتمتع بالصلاحية لدخول الأكاديمية.");
        setTimeout(() => {
          onActivated();
        }, 1000);
      } else {
        setErrorMessage("لم يتم تفعيل الحساب بعد من قِبل الإدارة أو لا توجد فترة تجريبية مفعّلة حالياً.");
      }
    } catch (err) {
      setErrorMessage("فشل الاتصال بقاعدة البيانات لطلب التحديث.");
    } finally {
      setIsCheckingStatus(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-4 font-sans text-gray-900 antialiased dir-rtl">
      <div className="max-w-3xl w-full bg-white border-2 border-emerald-100 rounded-3xl shadow-xl p-6 sm:p-8 space-y-5 text-center relative overflow-hidden animate-fade-in">
        
        {/* Top Header Badge */}
        <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-teal-800 text-white rounded-2xl flex items-center justify-center mx-auto shadow-md">
          <KeyRound className="w-8 h-8 text-emerald-200" />
        </div>

        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-900 border border-amber-300 rounded-full text-[11px] font-black">
            <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            <span>صفحة التفعيل والتسجيل الرسمية</span>
          </span>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            مرحباً بك في أكاديمية AMK!
          </h1>
          <p className="text-xs text-gray-600 font-bold leading-relaxed">
            أهلاً بك <span className="text-emerald-700 font-extrabold">{currentUser.displayName || currentUser.email}</span>! يمكنك تفعيل اشتراكك الدائم أو البدء بالتسجيل التجريبي أدناه.
          </p>
        </div>

        {/* Two Distinct Cards for Permanent vs Trial */}
        <div className="grid md:grid-cols-2 gap-5 text-right">
          
          {/* Card 1: Permanent User (المستخدم الدائم) */}
          <div className="bg-gradient-to-b from-amber-50/90 via-amber-50/40 to-amber-100/30 border-2 border-amber-300/80 rounded-3xl p-5 shadow-sm space-y-4 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 left-0 bg-amber-400 text-amber-950 font-black text-[10px] px-3 py-1 rounded-br-2xl shadow-xs flex items-center gap-1">
              <Crown className="w-3 h-3" />
              <span>الخيار الموصى به</span>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-amber-500 text-white rounded-2xl flex items-center justify-center shadow-sm shrink-0">
                  <Crown className="w-5 h-5 text-amber-100" />
                </div>
                <div>
                  <h3 className="text-base font-black text-amber-950">قسم المستخدم الدائم</h3>
                  <p className="text-[11px] font-bold text-amber-800">اشتراك مدى الحياة وترخيص كامل</p>
                </div>
              </div>

              <div className="bg-white/80 border border-amber-200 rounded-2xl p-3 text-xs font-bold text-amber-950 space-y-1.5 shadow-2xs">
                <div className="font-black text-amber-900 border-b border-amber-200/60 pb-1 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>المميزات الكاملة:</span>
                </div>
                <ul className="text-[11px] space-y-1 list-disc list-inside text-gray-700 leading-relaxed font-semibold">
                  <li>وصول غير محدود لجميع المستويات والدروس.</li>
                  <li>تفعيل دائم مدى الحياة بدون تجديد.</li>
                  <li>استخراج الشهادات والمتابعة المباشرة.</li>
                </ul>
              </div>

              {/* Gumroad Purchase link */}
              <a
                href="https://kangooni.gumroad.com/l/hourlmm"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-black text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer border border-amber-400 active:scale-95"
              >
                <ShoppingBag className="w-4 h-4 text-amber-200" />
                <span>شراء كود الترخيص من Gumroad 🛒</span>
                <ExternalLink className="w-3.5 h-3.5 text-amber-200 mr-auto" />
              </a>
            </div>

            {/* Permanent Code Input Form */}
            <form onSubmit={handleActivateCode} className="space-y-2 pt-2 border-t border-amber-200/80">
              <label className="text-[11px] font-black text-amber-950 block pr-1">
                لديك كود ترخيص دائم؟ أدخله هنا:
              </label>
              <input
                type="text"
                placeholder="IMM-XXXX-XXXX"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border-2 border-amber-200 focus:border-amber-500 rounded-xl text-center text-xs font-mono font-black tracking-wider text-gray-900 uppercase focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-amber-900 hover:bg-black text-amber-200 font-black text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
              >
                {isSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                ) : (
                  <Sparkles className="w-4 h-4 text-amber-300" />
                )}
                <span>{isSubmitting ? "جاري التفعيل..." : "تفعيل الاشتراك الدائم"}</span>
              </button>
            </form>
          </div>

          {/* Card 2: Trial User (المستخدم التجريبي) */}
          <div className="bg-gradient-to-b from-teal-50/90 via-teal-50/40 to-emerald-100/30 border-2 border-teal-300/80 rounded-3xl p-5 shadow-sm space-y-4 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 left-0 bg-teal-600 text-white font-black text-[10px] px-3 py-1 rounded-br-2xl shadow-xs flex items-center gap-1">
              <Gift className="w-3 h-3" />
              <span>تجربة مجانية</span>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-teal-600 text-white rounded-2xl flex items-center justify-center shadow-sm shrink-0">
                  <Gift className="w-5 h-5 text-teal-100" />
                </div>
                <div>
                  <h3 className="text-base font-black text-teal-950">قسم المستخدم التجريبي</h3>
                  <p className="text-[11px] font-bold text-teal-800">تجربة مجانية لمدة 7 أيام</p>
                </div>
              </div>

              <div className="bg-white/80 border border-teal-200 rounded-2xl p-3 text-xs font-bold text-teal-950 space-y-1.5 shadow-2xs">
                <div className="font-black text-teal-900 border-b border-teal-200/60 pb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                  <span>مميزات الفترة التجريبية:</span>
                </div>
                <ul className="text-[11px] space-y-1 list-disc list-inside text-gray-700 leading-relaxed font-semibold">
                  <li>تجربة المنصة والتعرف على طرق التدريب.</li>
                  <li>صلاحية كاملة لمدة 7 أيام مجاناً.</li>
                  <li>إمكانية الترقية للاشتراك الدائم لاحقاً.</li>
                </ul>
              </div>

              <button
                type="button"
                onClick={handleActivateTrialPeriod}
                disabled={isActivatingTrial}
                className="w-full py-3 bg-gradient-to-r from-teal-600 to-emerald-700 hover:from-teal-700 hover:to-emerald-800 text-white font-black text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 border border-teal-500"
              >
                {isActivatingTrial ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <Clock className="w-4 h-4 text-teal-200" />
                )}
                <span>{isActivatingTrial ? "جاري التفعيل..." : "بدء الفترة التجريبية (7 أيام مجاناً) 🚀"}</span>
              </button>
            </div>

            {/* Trial Code Input Form */}
            <div className="space-y-2 pt-2 border-t border-teal-200/80">
              <label className="text-[11px] font-black text-teal-950 block pr-1">
                لديك كود تجريبي خاص من الأدمن؟
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="كود التجربة"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="flex-1 px-3 py-2 bg-white border border-teal-200 focus:border-teal-500 rounded-xl text-center text-xs font-mono font-black uppercase"
                />
                <button
                  type="button"
                  onClick={handleActivateCode}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-teal-900 hover:bg-black text-teal-100 text-xs font-black rounded-xl cursor-pointer"
                >
                  تفعيل
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Common Alerts */}
        {errorMessage && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-2xl text-xs font-bold text-right flex items-start gap-2 animate-fade-in">
            <Lock className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-2xl text-xs font-bold text-right flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* User Details Box */}
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-3 text-right space-y-1 text-xs font-semibold">
          <div className="flex items-center justify-between text-gray-700">
            <span>الحساب الحالي:</span>
            <span className="font-extrabold text-emerald-900">{currentUser.displayName || currentUser.email}</span>
          </div>
          <div className="flex items-center justify-between text-gray-700">
            <span>البريد الإلكتروني:</span>
            <span className="font-mono text-[11px] font-bold text-gray-800 dir-ltr">{currentUser.email || "بدون بريد"}</span>
          </div>
        </div>

        {/* Secondary Actions */}
        <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
          <button
            onClick={handleRecheckStatus}
            disabled={isCheckingStatus}
            className="w-full py-2.5 px-3 bg-gray-50 hover:bg-emerald-50 border border-gray-200 text-gray-800 hover:text-emerald-900 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-700 ${isCheckingStatus ? "animate-spin" : ""}`} />
            <span>تم تفعيل حسابك مباشرة من الأدمن؟ اضغط للتحديث</span>
          </button>

          <button
            onClick={onSignOut}
            className="w-full py-2 px-3 text-gray-500 hover:text-rose-600 font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>تسجيل الخروج أو تبديل الحساب</span>
          </button>
        </div>

        {/* Footer info */}
        <p className="text-[10px] text-gray-400 font-bold">
          لأي استفسار أو صعوبة في التفعيل، تواصل مع الأدمن مباشرة: ahmedkangooni18@gmail.com
        </p>
      </div>
    </div>
  );
}

