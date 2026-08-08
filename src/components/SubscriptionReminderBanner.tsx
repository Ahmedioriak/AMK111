/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Clock, ExternalLink, ShoppingBag, X, Sparkles } from "lucide-react";

interface SubscriptionReminderBannerProps {
  trialDaysLeft: number | null;
  userHasLicense: boolean;
  currentUserEmail?: string | null;
}

export const GUMROAD_LICENSE_URL = "https://kangooni.gumroad.com/l/hourlmm";

export function SubscriptionReminderBanner({
  trialDaysLeft,
  userHasLicense,
  currentUserEmail,
}: SubscriptionReminderBannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);

  // Admin and active licensed users don't need expiration warning banners
  if (userHasLicense || currentUserEmail === "ahmedkangooni18@gmail.com") {
    return null;
  }

  // Only trigger when 3, 2, 1, or 0 days remain
  if (trialDaysLeft === null || trialDaysLeft === undefined || trialDaysLeft > 3 || isDismissed) {
    return null;
  }

  let alertTitle = "تذكير بانتهاء الفترة المجانية";
  let alertMessage = `متبقي ${trialDaysLeft} أيام على انتهاء الفترة المجانية. اشترِ ترخيصك الآن لتجنب انقطاع وصولك للدروس!`;
  let badgeColor = "bg-amber-500 text-amber-950";
  let gradientBg = "from-amber-600 via-orange-600 to-amber-700";

  if (trialDaysLeft === 3) {
    alertTitle = "⚠️ باقي 3 أيام على انتهاء الفترة المجانية!";
    alertMessage = "اشترِ الترخيص الآن لضمان الاستمرار دون أي انقطاع في سير دروسك واختباراتك.";
    badgeColor = "bg-amber-400 text-amber-950";
    gradientBg = "from-amber-700 via-orange-700 to-amber-800";
  } else if (trialDaysLeft === 2) {
    alertTitle = "🚨 باقي يومين فقط على انتهاء الفترة المجانية!";
    alertMessage = "سارع بشراء الترخيص الآن للحفاظ على جميع نقاطك وإنجازاتك نَشِطة.";
    badgeColor = "bg-orange-400 text-orange-950";
    gradientBg = "from-orange-800 via-amber-800 to-red-800";
  } else if (trialDaysLeft === 1) {
    alertTitle = "🔴 باقي يوم واحد فقط على انتهاء الفترة المجانية!";
    alertMessage = "تذكير هام جداً: غداً تنتهي فترتك المجانية. احصل على كود التفعيل فوراً من الموقع.";
    badgeColor = "bg-rose-500 text-white animate-pulse";
    gradientBg = "from-red-800 via-rose-900 to-red-950";
  } else if (trialDaysLeft <= 0) {
    alertTitle = "⛔ انتهت الفترة المجانية!";
    alertMessage = "يرجى شراء الترخيص من الموقع وإدخاله في النظام لإعادة تفعيل وصولك الكامل.";
    badgeColor = "bg-red-600 text-white";
    gradientBg = "from-red-950 via-gray-900 to-black";
  }

  return (
    <div className={`w-full bg-gradient-to-r ${gradientBg} text-white px-3 sm:px-6 py-2.5 shadow-lg border-b border-amber-300/40 z-40 dir-rtl animate-slide-in-top sticky top-0`}>
      <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
        
        {/* Message Info */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <div className="p-1.5 bg-white/20 rounded-xl shrink-0">
            <Clock className="w-5 h-5 text-amber-200 animate-pulse" />
          </div>
          <div className="min-w-0 text-right">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[10px] sm:text-xs font-black px-2 py-0.5 rounded-full ${badgeColor}`}>
                {alertTitle}
              </span>
            </div>
            <p className="text-[11px] sm:text-xs font-bold text-amber-50 truncate sm:whitespace-normal mt-0.5">
              {alertMessage}
            </p>
          </div>
        </div>

        {/* Action Button & Dismiss */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={GUMROAD_LICENSE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-amber-950" />
            <span>اشترِ الترخيص الآن 🛒</span>
            <ExternalLink className="w-3 h-3 text-amber-900" />
          </a>

          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            className="p-1 rounded-lg text-amber-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="إخفاء التذكير مؤقتاً"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}

export function FooterPurchaseBanner() {
  return (
    <footer className="w-full bg-gradient-to-r from-emerald-950 via-teal-950 to-emerald-900 border-t border-emerald-800/60 text-white py-4 px-4 sm:px-8 mt-12 dir-rtl">
      <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-right">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300 shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-black text-xs sm:text-sm text-amber-200">
              إذا حاب تأخذ ترخيص اشتراك ادخل الموقع:
            </h4>
            <p className="text-[11px] text-emerald-100 font-bold mt-0.5 dir-ltr text-right">
              kangooni.gumroad.com/l/hourlmm
            </p>
          </div>
        </div>

        <a
          href={GUMROAD_LICENSE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black text-xs rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer active:scale-95 shrink-0 border border-amber-200/80"
        >
          <Sparkles className="w-4 h-4 text-emerald-950" />
          <span>احصل على الترخيص الآن 🚀</span>
          <ExternalLink className="w-3.5 h-3.5 text-emerald-950" />
        </a>
      </div>
    </footer>
  );
}
