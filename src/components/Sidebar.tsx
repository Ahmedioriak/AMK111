/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { subscribeSiteLogo, getSiteLogoUrl, DEFAULT_SITE_LOGO } from "../utils/logo";
import {
  LayoutDashboard,
  BookOpen,
  BookOpenCheck,
  Gamepad2,
  RotateCcw,
  Headphones,
  Compass,
  Trophy,
  Award,
  Settings,
  GraduationCap,
  X,
  Sparkles,
  LifeBuoy,
  ShieldCheck,
  Clock,
  Gift
} from "lucide-react";

export type NavItem =
  | "home"
  | "learn"
  | "games"
  | "review"
  | "vocabulary"
  | "grammar"
  | "listening"
  | "reading"
  | "speaking"
  | "pronunciation"
  | "practice"
  | "tests"
  | "progress"
  | "leaderboard"
  | "achievements"
  | "support"
  | "settings";

interface SidebarProps {
  activeNav: NavItem;
  onNavigate: (item: NavItem) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  userHasLicense?: boolean;
  trialDaysLeft?: number | null;
  currentUserEmail?: string | null;
  onOpenReferral?: () => void;
}

export const NAV_ITEMS: { id: NavItem; labelEn: string; labelAr: string; icon: React.ElementType }[] = [
  { id: "home", labelEn: "Home", labelAr: "الرئيسية", icon: LayoutDashboard },
  { id: "learn", labelEn: "Learn", labelAr: "المستويات والدروس", icon: BookOpen },
  { id: "grammar", labelEn: "Grammar Rules", labelAr: "قسم القواعد والمستويات", icon: GraduationCap },
  { id: "games", labelEn: "Games", labelAr: "الألعاب التعليمية", icon: Gamepad2 },
  { id: "review", labelEn: "Review", labelAr: "المراجعة والتكرار", icon: RotateCcw },
  { id: "listening", labelEn: "Listening", labelAr: "الاستماع والبودكاست", icon: Headphones },
  { id: "reading", labelEn: "Reading Practice", labelAr: "ممارسة القراءة والقصص", icon: BookOpenCheck },
  { id: "practice", labelEn: "Practice", labelAr: "المواقف والتطبيقات", icon: Compass },
  { id: "leaderboard", labelEn: "Stats & Community", labelAr: "الإحصائيات والمجتمع والمتصدرين", icon: Trophy },
  { id: "support", labelEn: "Customer Support", labelAr: "خدمة العملاء والرسائل", icon: LifeBuoy },
  { id: "settings", labelEn: "Settings", labelAr: "الإعدادات", icon: Settings },
];

export default function Sidebar({
  activeNav,
  onNavigate,
  isOpenMobile,
  onCloseMobile,
  userHasLicense = false,
  trialDaysLeft = 7,
  currentUserEmail,
  onOpenReferral
}: SidebarProps) {
  const [logoUrl, setLogoUrl] = useState<string>(getSiteLogoUrl());

  useEffect(() => {
    const unsubscribe = subscribeSiteLogo((url) => setLogoUrl(url));
    return () => unsubscribe();
  }, []);

  const handleItemClick = (item: NavItem) => {
    onNavigate(item);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-30 h-screen w-64 bg-[#f8faf8] border-r border-emerald-950/10 flex flex-col justify-between transition-transform duration-300 ease-in-out shrink-0 select-none ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Top Header Logo */}
        <div className="p-4 sm:p-5 pt-[calc(1.25rem+env(safe-area-inset-top,0px))] flex items-center justify-between border-b border-emerald-950/10 bg-white/60 backdrop-blur-xs">
          <div
            onClick={() => handleItemClick("home")}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl overflow-hidden border border-emerald-600/30 shadow-md shadow-emerald-700/20 group-hover:scale-105 transition-transform bg-white shrink-0 p-0.5">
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
            <div>
              <h1 className="font-extrabold text-base text-gray-900 tracking-tight leading-none group-hover:text-emerald-700 transition-colors">
                AMK English
              </h1>
              <p className="text-[10px] text-emerald-800 font-bold mt-1 leading-none opacity-80">
                Learn English. Live English.
              </p>
            </div>
          </div>

          {/* Close button on mobile */}
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items List */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1 scrollbar-thin scrollbar-thumb-emerald-200">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;

            return (
              <button
                key={item.id}
                id={`sidebar-item-${item.id}`}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left font-bold text-xs transition-all duration-150 group relative ${
                  isActive
                    ? "bg-emerald-100/80 text-emerald-800 shadow-xs border border-emerald-200/80"
                    : "text-gray-600 hover:text-emerald-800 hover:bg-emerald-50/60"
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <Icon
                    className={`w-4.5 h-4.5 shrink-0 transition-colors ${
                      isActive ? "text-emerald-700" : "text-gray-500 group-hover:text-emerald-700"
                    }`}
                  />
                  <span className="truncate">{item.labelEn}</span>
                </div>

                <span className="text-[10px] text-gray-400 font-normal dir-rtl text-left hidden sm:inline group-hover:text-emerald-700/70 transition-colors">
                  {item.labelAr}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer Subscription & CEFR info */}
        <div className="p-3 border-t border-emerald-950/10 bg-emerald-50/40 dir-rtl space-y-2">
          {/* Mobile & Desktop Sidebar Subscription Card */}
          <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-900 text-white rounded-2xl p-3 shadow-xs space-y-1.5 text-right">
            <div className="flex items-center justify-between font-black text-xs">
              <span className="flex items-center gap-1 text-amber-300">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>حالة الاشتراك</span>
              </span>
              <span className="text-[10px] bg-amber-400/20 text-amber-200 border border-amber-300/30 px-2 py-0.5 rounded-full font-extrabold">
                {userHasLicense ? "اشتراك نَشِط 👑" : "فترة تجريبية ⏳"}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px] font-extrabold pt-1 border-t border-emerald-800/80 text-emerald-100">
              <span className="flex items-center gap-1 text-emerald-200">
                <Clock className="w-3.5 h-3.5 text-amber-300 animate-pulse shrink-0" />
                <span>المدة المتبقية:</span>
              </span>
              <span className="font-black text-amber-200 bg-black/20 px-2 py-0.5 rounded-lg border border-white/10">
                {currentUserEmail === "ahmedkangooni18@gmail.com"
                  ? "دائم (أدمن)"
                  : `باقي ${trialDaysLeft ?? 7} ${trialDaysLeft === 1 ? 'يوم' : 'أيام'}`}
              </span>
            </div>

            {onOpenReferral && (
              <button
                onClick={() => {
                  onOpenReferral();
                  if (onCloseMobile) onCloseMobile();
                }}
                className="w-full mt-1 py-1.5 px-2 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-[10.5px] rounded-xl transition-all shadow-2xs flex items-center justify-center gap-1 cursor-pointer active:scale-95"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>تمديد الاشتراك (+14 يوم 🎁)</span>
              </button>
            )}
          </div>

          <div className="bg-white/80 border border-emerald-200/60 rounded-xl p-2 flex items-center gap-2 shadow-2xs dir-ltr">
            <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div className="text-left leading-tight truncate">
              <p className="text-[10px] font-extrabold text-gray-800 truncate">CEFR Standard Platform</p>
              <p className="text-[9px] text-emerald-700 font-bold dir-rtl truncate">منهجية الانغماس اللغوي</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
