/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User } from "firebase/auth";
import { 
  Headphones, 
  Send, 
  Clock, 
  CheckCircle2, 
  MessageSquare, 
  AlertCircle, 
  RefreshCw, 
  Inbox,
  User as UserIcon,
  Sparkles,
  ShieldCheck,
  HelpCircle,
  FileText,
  CornerDownLeft
} from "lucide-react";
import { 
  SupportMessage, 
  sendSupportMessageToFirestore, 
  sendUserFollowUpInFirestore,
  getTodaySupportMessageCount, 
  getUserSupportMessages 
} from "../firebase";

interface SupportPageProps {
  currentUser: User | null;
  userLevel?: number;
}

const CATEGORIES = [
  { id: "general", nameAr: "استفسار عام", nameEn: "General Inquiry" },
  { id: "level_lesson", nameAr: "استفسار عن مستوى أو درس", nameEn: "Level or Lesson Question" },
  { id: "technical", nameAr: "مشكلة تقنية أو خلل بالحساب", nameEn: "Technical Issue" },
  { id: "license", nameAr: "طلب ترخيص أو كود تفعيل", nameEn: "License or Activation Code Request" },
  { id: "suggestion", nameAr: "اقتراح وتطوير للأكاديمية", nameEn: "Suggestion & Feedback" },
];

export default function SupportPage({ currentUser, userLevel = 1 }: SupportPageProps) {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [todayCount, setTodayCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Form states for new ticket
  const [category, setCategory] = useState<string>("general");
  const [subject, setSubject] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Follow-up inputs per conversation ID
  const [followUpText, setFollowUpText] = useState<{ [msgId: string]: string }>({});
  const [sendingFollowUpId, setSendingFollowUpId] = useState<string | null>(null);

  const userId = currentUser?.uid || "guest_user";
  const userEmail = currentUser?.email || "guest@amk.com";
  const userName = currentUser?.displayName || (currentUser?.email ? currentUser.email.split("@")[0] : "Learner");

  const loadData = async () => {
    setLoading(true);
    try {
      const [count, list] = await Promise.all([
        getTodaySupportMessageCount(userId),
        getUserSupportMessages(userId)
      ]);
      setTodayCount(count);
      setMessages(list);
    } catch (err) {
      console.error("Error loading support messages:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !content.trim()) {
      setStatusMsg({ type: "error", text: "يرجى كتابة عنوان الرسالة ونص الاستفسار بوضوح." });
      return;
    }

    if (todayCount >= 5) {
      setStatusMsg({
        type: "error",
        text: "عذراً! لقد استهلكت الحد الأقصى المسموح به اليوم (٥ رسائل يومياً). يمكنك المتابعة غداً."
      });
      return;
    }

    setSubmitting(true);
    setStatusMsg(null);

    const result = await sendSupportMessageToFirestore({
      userId,
      userEmail,
      userName,
      userLevel,
      category,
      subject,
      content
    });

    if (result.success) {
      setStatusMsg({ type: "success", text: result.message });
      setSubject("");
      setContent("");
      await loadData();
    } else {
      setStatusMsg({ type: "error", text: result.message });
    }
    setSubmitting(false);
  };

  const handleSendFollowUp = async (msgId: string) => {
    const text = followUpText[msgId];
    if (!text || !text.trim()) return;

    if (todayCount >= 5) {
      alert("عذراً! لقد استهلكت الحد الأقصى المسموح به اليوم (٥ رسائل يومياً).");
      return;
    }

    setSendingFollowUpId(msgId);
    try {
      const res = await sendUserFollowUpInFirestore(msgId, userId, userName, text.trim());
      if (res.success) {
        setFollowUpText({ ...followUpText, [msgId]: "" });
        await loadData();
      } else {
        alert(res.message);
      }
    } catch (err: any) {
      alert("خطأ أثناء إرسال المتابعة: " + (err.message || String(err)));
    } finally {
      setSendingFollowUpId(null);
    }
  };

  const remainingToday = Math.max(0, 5 - todayCount);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-12 dir-rtl text-right">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-lg relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-black uppercase px-3 py-1 rounded-full flex items-center gap-1.5">
                <Headphones className="w-3.5 h-3.5" />
                <span>مركز خدمة العملاء والدعم الفني</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              خدمة العملاء والتواصل المباشر مع إدارة الأكاديمية
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 font-medium leading-relaxed max-w-2xl">
              يسعدنا استلام استفساراتك واقتراحاتك. يمكنك إرسال حتى <strong className="text-amber-300 font-black">٥ رسائل يومياً</strong> لمدير الأكاديمية وستصلك الردود مباشرة هنا!
            </p>
          </div>

          {/* Daily limit badge */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl shrink-0 flex flex-col items-center justify-center text-center space-y-1">
            <span className="text-[11px] font-bold text-emerald-200">رصيد الرسائل اليومي</span>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-amber-300">{remainingToday}</span>
              <span className="text-xs font-bold text-white">/ ٥ متبقية</span>
            </div>
            <span className="text-[9px] text-emerald-200 font-medium">يتجدد الرصيد يومياً</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Send Message Form (Left / Main) */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-800 rounded-2xl flex items-center justify-center font-bold shrink-0">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-gray-900">إرسال استفسار جديد (New Support Ticket)</h2>
                <p className="text-xs text-gray-500 font-medium">اختر القسم واكتب رسالتك لمدير الأكاديمية</p>
              </div>
            </div>

            <span className={`text-xs font-black px-3 py-1 rounded-xl border ${remainingToday > 0 ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-rose-50 text-rose-800 border-rose-200"}`}>
              {remainingToday > 0 ? `متبقي ${remainingToday} رسائل` : "استُهلك الحد اليومي"}
            </span>
          </div>

          {statusMsg && (
            <div className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in ${
              statusMsg.type === "success" 
                ? "bg-emerald-50 text-emerald-900 border border-emerald-200" 
                : "bg-rose-50 text-rose-900 border border-rose-200"
            }`}>
              {statusMsg.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Sender Info Badge */}
            <div className="bg-[#FAF9F5] border border-border-beige p-3 rounded-2xl flex items-center justify-between text-xs font-bold text-gray-700">
              <div className="flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-emerald-700" />
                <span>المرسل: {userName} ({userEmail})</span>
              </div>
              <span className="bg-emerald-100 text-emerald-900 text-[10px] px-2.5 py-0.5 rounded-lg font-black">
                المستوى {userLevel}
              </span>
            </div>

            {/* Category selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-gray-800 block">قسم الاستفسار (Category):</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.nameAr}>
                    {cat.nameAr} • {cat.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject input */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-gray-800 block">عنوان الرسالة (Subject):</label>
              <input
                type="text"
                placeholder="مثلاً: استفسار عن قواعد المستوى B1، أو مشكلة في التفعيل..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={100}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-xs font-semibold text-gray-800 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                required
              />
            </div>

            {/* Content Textarea */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-gray-800 block">تفاصيل الاستفسار أو الملاحظة (Message):</label>
              <textarea
                rows={5}
                placeholder="اكتب رسالتك بكل وضوح وتفصيل ليتسنى لمدير الأكاديمية مساعدتك بشكل دقيق..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={1000}
                className="w-full bg-white border border-gray-300 rounded-2xl p-4 text-xs font-medium text-gray-800 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 resize-none"
                required
              />
              <div className="text-[10px] text-gray-400 font-mono text-left">{content.length} / 1000 حرف</div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting || remainingToday <= 0}
              className={`w-full py-3.5 px-6 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2 shadow-sm ${
                remainingToday > 0 && !submitting
                  ? "bg-emerald-700 hover:bg-emerald-800 text-white active:scale-98 cursor-pointer"
                  : "bg-gray-200 text-gray-500 cursor-not-allowed"
              }`}
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? "جاري الإرسال للمدير..." : "إرسال الرسالة إلى مدير الأكاديمية"}</span>
            </button>
          </form>
        </div>

        {/* Message History & Replies (Right Column) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-gray-200 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-emerald-700" />
                <h3 className="text-sm font-black text-gray-900">أرشيف رسائلك ورود الإدارة</h3>
              </div>
              <button
                onClick={loadData}
                disabled={loading}
                className="p-1.5 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-all"
                title="تحديث الرسائل"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-emerald-700" : ""}`} />
              </button>
            </div>

            {loading ? (
              <div className="py-8 text-center text-xs text-gray-400 font-bold space-y-2">
                <div className="w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
                <p>جاري تحميل سجل الرسائل...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="py-10 text-center space-y-2 text-gray-400">
                <Inbox className="w-10 h-10 mx-auto text-gray-300" />
                <p className="text-xs font-bold text-gray-600">لم تقم بإرسال أي رسائل حتى الآن.</p>
                <p className="text-[10px]">استخدم النموذج الجانبي للتواصل مع مدير الأكاديمية.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[620px] overflow-y-auto pr-1 scrollbar-thin">
                {messages.map((msg) => {
                  const threadItems = msg.thread && msg.thread.length > 0 ? msg.thread : [
                    { id: "m1", sender: "user" as const, senderName: msg.userName, text: msg.content, createdAt: msg.createdAt },
                    ...(msg.reply ? [{ id: "m2", sender: "admin" as const, senderName: "مدير الأكاديمية", text: msg.reply, createdAt: msg.repliedAt || msg.createdAt }] : [])
                  ];

                  return (
                    <div
                      key={msg.id}
                      className="border border-gray-200 rounded-2xl p-4 bg-[#FAF9F5] space-y-3 text-xs transition-all hover:border-emerald-300"
                    >
                      {/* Top title & badge */}
                      <div className="flex items-start justify-between gap-2 border-b border-gray-200/60 pb-2">
                        <div className="space-y-0.5 min-w-0">
                          <span className="bg-emerald-100 text-emerald-900 text-[9px] font-black px-2 py-0.5 rounded-md inline-block">
                            {msg.category}
                          </span>
                          <h4 className="font-extrabold text-gray-900 text-xs truncate">{msg.subject}</h4>
                        </div>

                        {msg.status === "replied" ? (
                          <span className="bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>تم الرد</span>
                          </span>
                        ) : (
                          <span className="bg-amber-100 text-amber-900 text-[9px] font-black px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span>بانتظار الرد</span>
                          </span>
                        )}
                      </div>

                      {/* Thread Messages Timeline */}
                      <div className="space-y-2.5 pt-1">
                        {threadItems.map((item) => (
                          <div
                            key={item.id}
                            className={`p-3 rounded-2xl space-y-1 ${
                              item.sender === "admin"
                                ? "bg-emerald-50 border border-emerald-200/80 mr-3 text-emerald-950"
                                : "bg-white border border-gray-200/80 ml-3 text-gray-900"
                            }`}
                          >
                            <div className="flex items-center justify-between text-[10px] font-bold pb-0.5 border-b border-black/5">
                              <span className={`flex items-center gap-1 ${item.sender === "admin" ? "text-emerald-900 font-black" : "text-gray-700"}`}>
                                {item.sender === "admin" && <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />}
                                {item.senderName}
                              </span>
                              <span className="text-[9px] text-gray-400 font-mono">
                                {new Date(item.createdAt).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-xs font-medium whitespace-pre-wrap leading-relaxed">
                              {item.text}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Follow-up reply box */}
                      <div className="pt-2 border-t border-gray-200/60 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="متابعة أو استفسار إضافي في نفس المحادثة..."
                            value={followUpText[msg.id] || ""}
                            onChange={(e) => setFollowUpText({ ...followUpText, [msg.id]: e.target.value })}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSendFollowUp(msg.id);
                              }
                            }}
                            className="flex-1 bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-emerald-600"
                          />
                          <button
                            onClick={() => handleSendFollowUp(msg.id)}
                            disabled={sendingFollowUpId === msg.id || !followUpText[msg.id]?.trim() || remainingToday <= 0}
                            className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-gray-200 disabled:text-gray-400 text-white font-black text-xs rounded-xl shadow-2xs transition-all cursor-pointer flex items-center gap-1 shrink-0"
                          >
                            <CornerDownLeft className="w-3.5 h-3.5" />
                            <span>{sendingFollowUpId === msg.id ? "جاري الإرسال..." : "إرسال"}</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
