/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { subscribeSiteLogo, getSiteLogoUrl, DEFAULT_SITE_LOGO } from "../utils/logo";
import {
  Menu,
  GraduationCap,
  Star,
  Bell,
  ChevronDown,
  User as UserIcon,
  LogOut,
  Settings,
  ShieldCheck,
  Check,
  X,
  Clock,
  Gift,
  Sparkles
} from "lucide-react";
import { User } from "firebase/auth";

interface HeaderBarProps {
  currentUser: User | null;
  userXP: number;
  userLevel: number;
  userStreak: number;
  selectedLevelId: 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | null;
  trialDaysLeft?: number | null;
  userHasLicense?: boolean;
  onOpenReferral?: () => void;
  onOpenAuth?: () => void;
  onSelectLevel: (lvl: 'a1' | 'a2' | 'b1' | 'b2' | 'c1') => void;
  onOpenMobileSidebar: () => void;
  onOpenSettings: () => void;
  onOpenAdmin?: () => void;
  onSignOut: () => void;
  isNewUserPreview?: boolean;
  onToggleNewUserPreview?: () => void;
}

const LEVEL_OPTIONS = [
  { id: 'a1', label: 'A1 Elementary', ar: 'مبتدئ A1' },
  { id: 'a2', label: 'A2 Elementary', ar: 'فوق المبتدئ A2' },
  { id: 'b1', label: 'B1 Intermediate', ar: 'متوسط B1' },
  { id: 'b2', label: 'B2 Upper Int.', ar: 'فوق المتوسط B2' },
  { id: 'c1', label: 'C1 Advanced', ar: 'متقدم C1' },
] as const;

export default function HeaderBar({
  currentUser,
  userXP,
  userLevel,
  userStreak = 0,
  selectedLevelId,
  trialDaysLeft = 7,
  userHasLicense = false,
  onOpenReferral,
  onOpenAuth,
  onSelectLevel,
  onOpenMobileSidebar,
  onOpenSettings,
  onOpenAdmin,
  onSignOut,
  isNewUserPreview = false,
  onToggleNewUserPreview,
}: HeaderBarProps) {
  const [logoUrl, setLogoUrl] = useState<string>(getSiteLogoUrl());

  useEffect(() => {
    const unsubscribe = subscribeSiteLogo((url) => setLogoUrl(url));
    return () => unsubscribe();
  }, []);

  const [isLevelDropdownOpen, setIsLevelDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const activeLevelObj = LEVEL_OPTIONS.find((l) => l.id === (selectedLevelId || 'a1')) || LEVEL_OPTIONS[0];

  const userName = currentUser?.displayName || currentUser?.email?.split('@')[0] || "Ahmed K.";
  const userInitials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .substring(0, 2) || "AK";

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-emerald-950/10 sticky top-0 z-30 px-3 sm:px-6 pt-[calc(1.25rem+env(safe-area-inset-top,0px))] pb-3.5 flex items-center justify-between gap-1.5 sm:gap-4 select-none shadow-3xs transition-all">
      {/* Left: Mobile Menu Trigger & Brand Logo */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 text-gray-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors"
          title="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 lg:hidden">
          <div className="w-8 h-8 rounded-xl overflow-hidden border border-emerald-600/30 shadow-xs bg-white shrink-0 p-0.5">
            <img
              src={logoUrl}
              alt="AMK Logo"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src = DEFAULT_SITE_LOGO;
              }}
            />
          </div>
          <span className="font-black text-xs text-gray-900 tracking-tight">AMK English</span>
        </div>
      </div>

      {/* Right: Remaining Trial Days, Streak, XP, Notifications, User Avatar */}
      <div className="flex items-center gap-1.5 sm:gap-3">
        {/* Remaining Trial / Subscription Days Badge (VISIBLE ON MOBILE & DESKTOP) */}
        {userHasLicense ? (
          <button
            onClick={onOpenReferral}
            className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300/80 px-2 sm:px-3 py-1.5 rounded-2xl text-emerald-900 shadow-2xs transition-all cursor-pointer group"
            title="حالة الاشتراك - انقر لمشاركة رابط الدعوة وتمديد فترة الاشتراك"
          >
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
            <div className="flex items-center gap-1 dir-rtl">
              <span className="text-[10px] sm:text-xs font-black text-emerald-950 whitespace-nowrap">
                {currentUser?.email === "ahmedkangooni18@gmail.com"
                  ? "اشتراك دائم 👑"
                  : `اشتراك نَشِط (باقي ${trialDaysLeft ?? 30} ${trialDaysLeft === 1 ? 'يوم' : 'أيام'}) 👑`}
              </span>
            </div>
          </button>
        ) : (
          <button
            onClick={onOpenReferral}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-900 text-white border border-amber-300/40 px-2 sm:px-3 py-1.5 rounded-2xl shadow-2xs hover:scale-102 transition-all cursor-pointer group"
            title="انقر للحصول على +14 يوماً مجاناً عند دعوة الأصدقاء"
          >
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 animate-pulse shrink-0" />
            <div className="flex items-center gap-1 dir-rtl">
              <span className="text-[10px] sm:text-xs font-black text-white whitespace-nowrap">
                متبقي {trialDaysLeft ?? 7} {trialDaysLeft === 1 ? 'يوم' : 'أيام'}
              </span>
              <span className="hidden lg:inline-flex items-center gap-0.5 text-[10px] bg-amber-400 text-emerald-950 font-black px-1.5 py-0.5 rounded-md group-hover:bg-amber-300 transition-colors">
                <Gift className="w-3 h-3 text-emerald-950" />
                <span>+14 يوم 🎁</span>
              </span>
            </div>
          </button>
        )}
        {/* Level & XP Pill */}
        <div className="flex items-center gap-1 sm:gap-1.5 bg-amber-50/80 border border-amber-200/80 px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl text-amber-600 shadow-2xs">
          <Star className="w-3 h-3 sm:w-4 sm:h-4 fill-amber-400 text-amber-500 shrink-0" />
          <div className="flex items-center gap-0.5 sm:gap-1">
            <span className="font-extrabold text-[10px] sm:text-sm text-amber-950">
              {userXP.toLocaleString()} XP
            </span>
            <span className="text-[10px] sm:text-xs font-bold text-amber-700 hidden sm:inline">
              Level {userLevel}
            </span>
          </div>
        </div>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setIsNotifOpen(!isNotifOpen);
              setIsLevelDropdownOpen(false);
              setIsUserDropdownOpen(false);
            }}
            className="p-2 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-2xl relative transition-colors"
            title="Notifications"
          >
            <Bell className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full" />
          </button>

          {isNotifOpen && (
            <div className="absolute top-full right-0 mt-2 w-72 bg-white rounded-2xl border border-gray-200 shadow-xl p-3 z-50 animate-scale-up text-left">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100 mb-2">
                <span className="font-extrabold text-xs text-gray-800">Notifications</span>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                  2 New
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-2 bg-emerald-50/60 rounded-xl border border-emerald-100">
                  <p className="font-bold text-emerald-950">🎉 Daily Goal Ready!</p>
                  <p className="text-[11px] text-gray-600 mt-0.5 dir-rtl text-right">
                    أكمل درس اليوم للحفاظ على سلسلة الإنجاز 7 أيام!
                  </p>
                </div>
                <div className="p-2 bg-amber-50/60 rounded-xl border border-amber-100">
                  <p className="font-bold text-amber-950">⭐ +150 XP Bonus</p>
                  <p className="text-[11px] text-gray-600 mt-0.5 dir-rtl text-right">
                    وصلت إلى المرتبة الثانية في لوحة المتصدرين الأسبوعية!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar Pill */}
        <div className="relative">
          <button
            onClick={() => {
              setIsUserDropdownOpen(!isUserDropdownOpen);
              setIsLevelDropdownOpen(false);
              setIsNotifOpen(false);
            }}
            className="flex items-center gap-2 p-1 pl-1.5 sm:pr-2.5 bg-gray-50 hover:bg-emerald-50/80 border border-gray-200/80 hover:border-emerald-300 rounded-2xl transition-all active:scale-98"
          >
            {currentUser?.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt={userName}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl object-cover border border-emerald-600"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-700 text-white font-black text-xs sm:text-sm flex items-center justify-center shadow-xs">
                {userInitials}
              </div>
            )}
            <span className="font-black text-xs text-gray-800 hidden md:inline truncate max-w-[100px]">
              {userName}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400 shrink-0 hidden md:inline" />
          </button>

          {isUserDropdownOpen && (
            <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-2xl border border-gray-200 shadow-xl py-1.5 z-50 animate-scale-up text-left">
              <div className="px-3.5 py-2 border-b border-gray-100">
                <p className="font-black text-xs text-gray-900 truncate">{userName}</p>
                <p className="text-[10px] text-gray-400 truncate">{currentUser?.email || "Student Account"}</p>
              </div>

              {/* Detailed Subscription Card for Mobile & Desktop */}
              <div className="mx-2.5 my-2 p-2.5 bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-900 text-white rounded-xl shadow-xs text-xs space-y-1.5 dir-rtl">
                <div className="flex items-center justify-between font-extrabold text-[11px]">
                  <span className="flex items-center gap-1 text-amber-300">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    حالة الاشتراك:
                  </span>
                  <span className="font-black text-amber-200">
                    {userHasLicense ? "اشتراك نَشِط 👑" : "فترة تجريبية ⏳"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-emerald-100 font-bold pt-1 border-t border-emerald-800/80">
                  <span className="flex items-center gap-1 text-emerald-200">
                    <Clock className="w-3.5 h-3.5 text-amber-300 animate-pulse shrink-0" />
                    انتهاء الاشتراك:
                  </span>
                  <span className="font-black text-white bg-amber-400/20 text-amber-200 px-2 py-0.5 rounded-md border border-amber-300/30">
                    {currentUser?.email === "ahmedkangooni18@gmail.com"
                      ? "دائم (أدمن)"
                      : `باقي ${trialDaysLeft ?? 7} ${trialDaysLeft === 1 ? 'يوم' : 'أيام'}`}
                  </span>
                </div>
                {onOpenReferral && (
                  <button
                    onClick={() => {
                      onOpenReferral();
                      setIsUserDropdownOpen(false);
                    }}
                    className="w-full mt-1 py-1 px-2 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-[10px] rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Gift className="w-3 h-3" />
                    <span>دعوة صديق لتمديد الاشتراك (+14 يوم 🎁)</span>
                  </button>
                )}
              </div>

              {onOpenAuth && (
                <button
                  onClick={() => {
                    onOpenAuth();
                    setIsUserDropdownOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-black text-emerald-800 hover:bg-emerald-50 transition-colors"
                >
                  <UserIcon className="w-4 h-4 text-emerald-600" />
                  <span>تسجيل الدخول / إنشاء حساب طالب</span>
                </button>
              )}

              <button
                onClick={() => {
                  onOpenSettings();
                  setIsUserDropdownOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-bold text-gray-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
              >
                <Settings className="w-4 h-4 text-emerald-600" />
                <span>Settings • الإعدادات</span>
              </button>

              {currentUser?.email === "ahmedkangooni18@gmail.com" && onOpenAdmin && (
                <button
                  onClick={() => {
                    onOpenAdmin();
                    setIsUserDropdownOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100/60 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Admin Panel • لوحة الأدمن</span>
                </button>
              )}



              <div className="border-t border-gray-100 my-1" />

              <button
                onClick={() => {
                  onSignOut();
                  setIsUserDropdownOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-4 h-4 text-rose-500" />
                <span>Sign Out • تسجيل الخروج</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
