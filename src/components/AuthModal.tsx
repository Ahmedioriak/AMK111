/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { X, Mail, Lock, User as UserIcon, LogIn, UserPlus, Sparkles, AlertCircle, CheckCircle2, ShieldCheck, GraduationCap, ExternalLink, Globe } from "lucide-react";
import { registerWithEmailAndPassword, loginWithEmailAndPassword, signInWithGoogle, signInWithDirectEmail, signInAsGuest } from "../firebase";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (user?: any) => void;
  isMandatory?: boolean;
}

export default function AuthModal({ isOpen, onClose, onSuccess, isMandatory = false }: AuthModalProps) {
  const [tab, setTab] = useState<"register" | "login">("register");
  
  // Registration Form States
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  
  // Login Form States
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Common UI states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) {
      setError("يرجى ملء جميع الحقول المطلوبة (الاسم الكامل، البريد الإلكتروني، كلمة المرور).");
      return;
    }
    if (regPassword.length < 6) {
      setError("كلمة المرور يجب أن تتكون من 6 خانات على الأقل.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const u = await registerWithEmailAndPassword(regName.trim(), regEmail.trim(), regPassword);
      if (onSuccess) onSuccess(u);
      onClose();
    } catch (err: any) {
      console.warn("Register notice:", err);
      if (err.code === "auth/email-already-in-use") {
        setError("هذا البريد الإلكتروني مُسجّل بالفعل! تم نقلك لتسجيل الدخول.");
        setTab("login");
        setLoginEmail(regEmail);
      } else if (err.code === "auth/invalid-email") {
        setError("صيغة البريد الإلكتروني غير صحيحة.");
      } else if (err.code === "auth/operation-not-allowed") {
        setError("تسجيل الحساب بالبريد الإلكتروني غير مفعل حالياً. يرجى مراجعة المسؤول.");
      } else {
        setError(err.message || "فشل تسجيل الحساب، يرجى المحاولة مرة أخرى.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setError("يرجى إدخال البريد الإلكتروني وكلمة المرور.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const u = await loginWithEmailAndPassword(loginEmail.trim(), loginPassword);
      if (onSuccess) onSuccess(u);
      onClose();
    } catch (err: any) {
      console.warn("Login notice:", err);
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        setError("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
      } else if (err.code === "auth/operation-not-allowed") {
        setError("تسجيل الدخول بهذه الطريقة غير مفعّل حالياً.");
      } else {
        setError(err.message || "حدث خطأ أثناء تسجيل الدخول.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fillAdminCredentials = () => {
    setTab("login");
    setLoginEmail("");
    setLoginPassword("");
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs dir-rtl animate-fade-in">
      <div className="bg-white border-2 border-emerald-100 rounded-3xl shadow-2xl max-w-md w-full overflow-hidden relative">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 text-white p-6 relative text-center">
          {!isMandatory && (
            <button
              onClick={onClose}
              className="absolute top-4 left-4 p-2 text-emerald-200 hover:text-white hover:bg-white/10 rounded-full transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          <div className="flex flex-col items-center justify-center gap-3">
            <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center border border-white/20 shadow-inner shrink-0">
              <GraduationCap className="w-8 h-8 text-emerald-200" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-white">AMK English Academy</h2>
              <p className="text-xs text-emerald-200 font-bold mt-1">تسجيل الدخول السريع والآمن للطلاب</p>
            </div>
          </div>
        </div>

        {/* Body Content - Google Sign-In Exclusive */}
        <div className="p-6 space-y-5">

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-2xl text-xs font-bold flex items-start gap-2.5 animate-fade-in text-right">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in text-right">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* Primary Google Sign-In Button */}
          <div className="space-y-3 text-center">
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                try {
                  setLoading(true);
                  setError(null);
                  const u = await signInWithGoogle();
                  if (onSuccess) onSuccess(u);
                  onClose();
                } catch (e: any) {
                  console.error("Google login failed:", e);
                  setError(e.message || "فشل تسجيل الدخول بـ Google. يرجى المحاولة مرة أخرى.");
                } finally {
                  setLoading(false);
                }
              }}
              className="w-full py-3.5 px-5 bg-white hover:bg-gray-50 border-2 border-gray-300 hover:border-emerald-600 rounded-2xl text-sm font-black text-gray-900 shadow-md hover:shadow-lg transition-all transform active:scale-98 flex items-center justify-center gap-3 cursor-pointer group"
            >
              <svg className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span>{loading ? "جاري الاتصال بحساب Google..." : "تسجيل الدخول التلقائي عبر Google"}</span>
            </button>

            {/* Direct Email Entry Form (Fallback option when popup is blocked or domain not authorized) */}
            <div className="pt-2 border-t border-gray-100 text-right space-y-2">
              <label className="text-[11px] font-extrabold text-gray-700 block">
                أو أدخل بريدك الإلكتروني (الجيميل) مباشرة للتعرف على حسابك:
              </label>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!loginEmail.trim()) {
                    setError("يرجى إدخال البريد الإلكتروني الخاص بك.");
                    return;
                  }
                  setLoading(true);
                  setError(null);
                  try {
                    const u = await signInWithDirectEmail(loginEmail);
                    if (onSuccess) onSuccess(u);
                    onClose();
                  } catch (err: any) {
                    setError(err.message || "فشل الدخول بـ البريد الإلكتروني.");
                  } finally {
                    setLoading(false);
                  }
                }}
                className="flex items-center gap-2"
              >
                <div className="relative flex-1">
                  <Mail className="w-4 h-4 text-gray-400 absolute right-3 top-2.5 pointer-events-none" />
                  <input
                    type="email"
                    required
                    placeholder="example@gmail.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full pl-3 pr-9 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-none focus:border-emerald-600 dir-ltr text-right"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
                >
                  دخول بالحساب
                </button>
              </form>
            </div>
          </div>

          {/* Secondary / Admin Password Option (Collapsible or subtle link) */}
          <div className="pt-2 border-t border-gray-100 text-center">
            {tab !== "login" ? (
              <button
                type="button"
                onClick={() => setTab("login")}
                className="text-[11px] font-bold text-gray-500 hover:text-emerald-800 transition-colors cursor-pointer underline flex items-center justify-center gap-1 mx-auto"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-gray-400" />
                <span>تسجيل الدخول بكلمة المرور (للمسؤولين فقط)</span>
              </button>
            ) : (
              <form onSubmit={handleLogin} className="space-y-3 pt-2 text-right bg-gray-50 p-3.5 rounded-2xl border border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-gray-900">دخول المسؤول بكلمة المرور</span>
                  <button
                    type="button"
                    onClick={() => setTab("register")}
                    className="text-[10px] font-bold text-rose-600 hover:underline"
                  >
                    إغلاق النموذج
                  </button>
                </div>
                <div className="space-y-1">
                  <input
                    type="email"
                    required
                    placeholder="البريد الإلكتروني للمسؤول"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-none dir-ltr text-right"
                  />
                </div>
                <div className="space-y-1">
                  <input
                    type="password"
                    required
                    placeholder="كلمة المرور"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-none dir-ltr text-right"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 bg-slate-900 hover:bg-black text-white font-black text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {loading ? "جاري التحقق..." : "دخول المسؤول"}
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
