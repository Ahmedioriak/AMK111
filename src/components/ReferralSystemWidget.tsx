import React, { useState, useEffect } from "react";
import { 
  Gift, 
  Copy, 
  Check, 
  Share2, 
  Users, 
  Calendar, 
  Sparkles, 
  ExternalLink, 
  MessageCircle, 
  Send,
  Award,
  Clock,
  CheckCircle2
} from "lucide-react";
import { User as FirebaseUser } from "firebase/auth";
import { getUserReferralStats, UserReferralStats } from "../utils/referral";

interface ReferralSystemWidgetProps {
  currentUser: FirebaseUser | null;
}

export default function ReferralSystemWidget({ currentUser }: ReferralSystemWidgetProps) {
  const [stats, setStats] = useState<UserReferralStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadStats() {
      if (currentUser?.uid) {
        setLoading(true);
        const data = await getUserReferralStats(currentUser.uid);
        setStats(data);
        setLoading(false);
      } else {
        setLoading(false);
      }
    }
    loadStats();
  }, [currentUser]);

  const handleCopyLink = () => {
    if (!stats?.referralLink) return;
    navigator.clipboard.writeText(stats.referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getShareText = () => {
    if (!stats?.referralLink) return "";
    return `انضم معي لأكاديمية AMK لتعلّم وتطبيق اللغة الإنجليزية التفاعلية! 🚀\nسجل من هذا الرابط واحصل على وصول مجاني كامل كهدية:\n${stats.referralLink}`;
  };

  const handleShareWhatsApp = () => {
    const text = getShareText();
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const handleShareTelegram = () => {
    const text = getShareText();
    const url = `https://t.me/share/url?url=${encodeURIComponent(stats?.referralLink || "")}&text=${encodeURIComponent("انضم معي لأكاديمية AMK لتعلّم الإنجليزي وتطبيق المحادثات مجاناً!")}`;
    window.open(url, "_blank");
  };

  if (!currentUser) {
    return (
      <div className="bg-white border border-border-soft rounded-3xl p-6 shadow-2xs text-center space-y-3 dir-rtl">
        <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center mx-auto text-xl">
          🎁
        </div>
        <h3 className="text-base font-black text-text-charcoal">نظام مكافآت الإحالة (Referral Rewards)</h3>
        <p className="text-xs text-text-warm-gray max-w-md mx-auto">
          يرجى تسجيل الدخول إلى حسابك أولاً للحصول على رابط الإحالة الخاص بك وكسب شهر مجاني إضافي عن كل صديق ينضم عبر رابطك!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border-2 border-emerald-100/90 rounded-3xl p-5 sm:p-6 shadow-2xs space-y-6 dir-rtl">
      
      {/* Header & Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-900 text-white rounded-2xl p-5 sm:p-6 shadow-md space-y-3 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-300/30 flex items-center justify-center text-2xl shrink-0">
              🎁
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400/20 text-amber-200 px-2.5 py-0.5 rounded-full border border-amber-300/30">
                برنامج الإحالة والمكافآت 🚀
              </span>
              <h2 className="text-lg sm:text-xl font-black text-white mt-1">
                دعوة الأصدقاء = +14 يوماً مجاناً + 1000 XP!
              </h2>
            </div>
          </div>
        </div>

        <p className="text-xs text-emerald-100/90 leading-relaxed font-medium max-w-xl">
          شارِك رابطك الفريد مع أصدقائك. عند تسجيل أي مستخدم جديد من رابطك، ستحصل تلقائياً على <strong className="text-amber-300 font-extrabold">14 يوماً زيادة</strong> على أيامك المتبقية + <strong className="text-amber-300 font-extrabold">1,000 XP إضافية</strong> تنضاف في السستم مباشرة!
        </p>
      </div>

      {/* Referral Link & Share Controls */}
      <div className="space-y-3 bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 sm:p-5">
        <label className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
          <Share2 className="w-4 h-4 text-emerald-700" />
          <span>رابط الدعوة الخاص بك (انقر للنسخ والمشاركة):</span>
        </label>

        <div className="flex items-center gap-2 flex-col sm:flex-row">
          <div className="w-full bg-white border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 overflow-hidden shadow-2xs">
            <span className="text-xs font-mono font-bold text-emerald-900 truncate select-all dir-ltr">
              {loading ? "جاري التوليد..." : stats?.referralLink}
            </span>
            <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md border border-emerald-200 shrink-0">
              {stats?.referralCode}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyLink}
            disabled={loading}
            className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-2xs ${
              copied
                ? "bg-emerald-700 text-white"
                : "bg-emerald-900 hover:bg-emerald-950 text-white"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-200" />
                <span>تم نسخ الرابط!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-amber-300" />
                <span>نسخ الرابط</span>
              </>
            )}
          </button>
        </div>

        {/* Quick Social Share Action Buttons */}
        <div className="pt-1 flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-extrabold text-emerald-900">مشاركة سريعة عبر:</span>
          
          <button
            type="button"
            onClick={handleShareWhatsApp}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>واتساب</span>
          </button>

          <button
            type="button"
            onClick={handleShareTelegram}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>تلغرام</span>
          </button>
        </div>
      </div>

      {/* Direct Gumroad Purchase Option Banner */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white rounded-2xl p-3.5 shadow-sm border border-amber-300 flex flex-col sm:flex-row items-center justify-between gap-3 dir-rtl">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-950/30 border border-white/20 flex items-center justify-center text-lg shrink-0">
            🛒
          </div>
          <div className="text-right">
            <h4 className="font-black text-xs text-white">أو ترغب بشراء ترخيص مباشر؟</h4>
            <p className="text-[11px] text-amber-100 font-bold">
              إذا حاب تأخذ ترخيص اشتراك ادخل الموقع: <span className="underline font-mono text-white">kangooni.gumroad.com/l/hourlmm</span>
            </p>
          </div>
        </div>
        <a
          href="https://kangooni.gumroad.com/l/hourlmm"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto px-4 py-2 bg-amber-950 hover:bg-black text-amber-200 font-black text-xs rounded-xl transition-all shadow-xs border border-amber-400 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer active:scale-95 whitespace-nowrap"
        >
          <span>شراء الترخيص 🚀</span>
          <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
        </a>
      </div>

      {/* Stats Counters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        
        {/* Stat 1: Invited Friends */}
        <div className="p-3.5 bg-white border border-gray-200 rounded-2xl flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 flex items-center justify-center text-lg font-black shrink-0">
            👥
          </div>
          <div>
            <div className="text-lg font-black text-gray-900">
              {loading ? "..." : stats?.referralCount || 0}
            </div>
            <div className="text-[11px] font-bold text-gray-600">أصدقاء انضموا</div>
          </div>
        </div>

        {/* Stat 2: Earned Free Days */}
        <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-2xl flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white flex items-center justify-center text-lg font-black shrink-0">
            ⏳
          </div>
          <div>
            <div className="text-lg font-black text-emerald-950">
              {loading ? "..." : `+${stats?.bonusDays || 0} يوم`}
            </div>
            <div className="text-[11px] font-bold text-emerald-800">أيام مجانية مكتسبة</div>
          </div>
        </div>

        {/* Stat 3: Earned XP */}
        <div className="p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-2xl flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center text-lg font-black shrink-0">
            ⭐
          </div>
          <div>
            <div className="text-lg font-black text-amber-950">
              {loading ? "..." : `+${(stats?.bonusXP || 0).toLocaleString()} XP`}
            </div>
            <div className="text-[11px] font-bold text-amber-800">نقاط XP إضافية</div>
          </div>
        </div>

      </div>

      {/* Invited Friends History List */}
      <div className="space-y-3 pt-2 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-gray-800 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-emerald-800" />
            <span>قائمة الأصدقاء الذين انضموا عن طريقك ({stats?.referredFriends.length || 0}):</span>
          </h3>
        </div>

        {loading ? (
          <div className="p-4 text-center text-xs text-gray-500 font-bold">جاري تحميل السجل...</div>
        ) : stats?.referredFriends && stats.referredFriends.length > 0 ? (
          <div className="divide-y divide-gray-100 border border-gray-200 rounded-2xl overflow-hidden bg-white">
            {stats.referredFriends.map((friend) => (
              <div key={friend.id} className="p-3.5 flex items-center justify-between text-xs gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-900 font-black flex items-center justify-center text-xs border border-emerald-200">
                    {friend.referredName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-extrabold text-gray-900">{friend.referredName}</div>
                    <div className="text-[10px] text-gray-500 font-mono">{friend.referredEmail}</div>
                  </div>
                </div>

                <div className="text-left shrink-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-900 text-[10px] font-black rounded-full border border-emerald-300">
                    <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                    <span>+14 يوم و 1000 XP ✓</span>
                  </span>
                  <div className="text-[9px] text-gray-400 mt-0.5 text-center">
                    {new Date(friend.createdAt).toLocaleDateString("ar-EG")}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 text-center bg-gray-50 border border-gray-200 rounded-2xl text-xs text-gray-500 font-bold space-y-1">
            <p>لم يقم أي صديق بالتسجيل عبر رابطك حتى الآن.</p>
            <p className="text-[10px] text-emerald-700 font-semibold">قم بنسخ ومشاركة رابطك أعلاه ليبدأ الأصدقاء بالانضمام وتحصل على +14 يوم و 1000 XP عن كل شخص!</p>
          </div>
        )}
      </div>

    </div>
  );
}
