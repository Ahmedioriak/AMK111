/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  X, Users, TrendingUp, Award, Search, 
  RefreshCw, Calendar, ShieldCheck, Mail, Zap, Clock, Crown,
  Key, Plus, Copy, Check, Trash2, KeyRound, Lock, CheckCircle2,
  Headphones, Send, MessageSquare, Inbox, AlertCircle, Power, Sparkles, CheckCheck,
  Phone, Video, MoreVertical, Smile, Paperclip, Filter, Bell, Star, Image, Upload
} from "lucide-react";
import { fetchAllSiteReviews, deleteSiteReview, SiteReview } from "../utils/reviews";
import { 
  subscribeSiteLogo, 
  getSiteLogoUrl, 
  saveSiteLogoToFirestore, 
  resetSiteLogoToDefault, 
  DEFAULT_SITE_LOGO 
} from "../utils/logo";
import { 
  fetchAdminDashboardStats, 
  AdminStats, 
  UserProgressData, 
  db,
  createLicenseInFirestore,
  create100BulkLicensesInFirestore,
  getAllLicensesFromFirestore,
  deleteLicenseInFirestore,
  LicenseData,
  toggleUserAccessInFirestore,
  grantAllExistingUsersPermanentAccess,
  importUsersBatchToFirestore,
  exportUsersToJSONFile,
  exportUsersToCSVFile,
  updateAppSettingsInFirestore,
  grantUserTrialAccessInFirestore,
  approveUserWithDaysInFirestore,
  deleteUserFromFirestore,
  SupportMessage,
  getAllSupportMessagesForAdmin,
  replyToSupportMessageInFirestore,
  deleteSupportMessageInFirestore
} from "../firebase";
import { doc, updateDoc, setDoc } from "firebase/firestore";
import { calculateLevelFromXP } from "../utils/levelProgress";

interface AdminPanelProps {
  onClose: () => void;
  onAwardXP?: (amount: number, reasonAr: string, reasonEn: string) => void;
}

export default function AdminPanel({ onClose, onAwardXP }: AdminPanelProps) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [licenses, setLicenses] = useState<LicenseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Authorization requirement setting & states
  const [requireAuth, setRequireAuth] = useState<boolean>(true);
  const [isUpdatingAuthMode, setIsUpdatingAuthMode] = useState<boolean>(false);

  // License management states
  const [customLicenseInput, setCustomLicenseInput] = useState("");
  const [licenseCreating, setLicenseCreating] = useState(false);
  const [isGenerating100, setIsGenerating100] = useState(false);
  const [licenseSearchText, setLicenseSearchText] = useState("");
  const [bulkCopied, setBulkCopied] = useState(false);
  const [createdMsg, setCreatedMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [licenseFilter, setLicenseFilter] = useState<"all" | "available" | "used">("all");
  const [licenseToDelete, setLicenseToDelete] = useState<LicenseData | null>(null);
  const [isDeletingLicense, setIsDeletingLicense] = useState(false);

  // Support Inbox States
  const [supportMessages, setSupportMessages] = useState<SupportMessage[]>([]);
  const [supportFilter, setSupportFilter] = useState<"all" | "pending" | "replied">("all");
  const [supportSearch, setSupportSearch] = useState("");
  const [replyInputText, setReplyInputText] = useState<{ [msgId: string]: string }>({});
  const [replySubmittingId, setReplySubmittingId] = useState<string | null>(null);
  const [selectedSupportId, setSelectedSupportId] = useState<string | null>(null);
  const [supportViewMode, setSupportViewMode] = useState<"whatsapp" | "cards">("whatsapp");
  const [adminPageTab, setAdminPageTab] = useState<"whatsapp" | "overview" | "users" | "segments" | "email" | "notifications" | "reviews" | "logo">("overview");

  // Permanent & Trial Student Segments States
  const [studentSegmentTab, setStudentSegmentTab] = useState<"permanent" | "trial" | "unactivated">("permanent");
  const [segmentSearchQuery, setSegmentSearchQuery] = useState<string>("");

  // Email Dispatcher States
  const [emailTargetType, setEmailTargetType] = useState<"all" | "selected" | "custom">("all");
  const [selectedEmailUids, setSelectedEmailUids] = useState<string[]>([]);
  const [customEmailInput, setCustomEmailInput] = useState<string>("");
  const [emailSubject, setEmailSubject] = useState<string>("اشترك في الدورة الكاملة - أكاديمية A1 للغة الإنجليزية 🎓");
  const [emailBody, setEmailBody] = useState<string>(
    "مرحباً بك عزيزي الطالب،\n\nندعوك للاشتراك ومتابعة دروسك في الدورة الشاملة لتعلم اللغة الإنجليزية في أكاديمية A1.\nستحصل على تدريب تفاعلي شامل ونظام مراجعة وتكرار متباعد يضمن لك إتقان اللغة بمهارة عالية.\n\nرابط المنصة للدخول الفوري:\nhttps://ais-pre-kymi7ancjnbfwgomq7bis5-170894706069.europe-west2.run.app\n\nنتمنى لك التوفيق والنجاح!"
  );
  const [emailTemplate, setEmailTemplate] = useState<"subscribe" | "reminder" | "discount" | "custom">("subscribe");
  const [emailCopiedMsg, setEmailCopiedMsg] = useState<string | null>(null);

  // User JSON Import & Export States
  const [isImportingUsers, setIsImportingUsers] = useState(false);
  const [importStatusMsg, setImportStatusMsg] = useState<string | null>(null);

  const applyEmailTemplate = (templateKey: "subscribe" | "reminder" | "discount" | "custom") => {
    setEmailTemplate(templateKey);
    if (templateKey === "subscribe") {
      setEmailSubject("اشترك في الدورة الكاملة - أكاديمية A1 للغة الإنجليزية 🎓");
      setEmailBody(
        "مرحباً بك عزيزي الطالب،\n\nندعوك للاشتراك ومتابعة دروسك في الدورة الشاملة لتعلم اللغة الإنجليزية في أكاديمية A1.\nستحصل على تدريب تفاعلي شامل ونظام مراجعة وتكرار متباعد يضمن لك إتقان اللغة بمهارة عالية.\n\nرابط المنصة للدخول الفوري:\nhttps://ais-pre-kymi7ancjnbfwgomq7bis5-170894706069.europe-west2.run.app\n\nنتمنى لك التوفيق والنجاح!"
      );
    } else if (templateKey === "reminder") {
      setEmailSubject("تذكير: دروس اللغة الإنجليزية بانتظارك اليوم 🚀");
      setEmailBody(
        "أهلاً بك عزيزي الطالب،\n\nلا تنسَ تخصيص 10 دقائق اليوم لاستكمال تمريناتك والحفاظ على سلسلة إنجازك (Streak) في أكاديمية A1.\n\nرابط الدخول المباشر:\nhttps://ais-pre-kymi7ancjnbfwgomq7bis5-170894706069.europe-west2.run.app\n\nمع تحيات إدارة الأكاديمية."
      );
    } else if (templateKey === "discount") {
      setEmailSubject("هدية خاصة: كود تفعيل وااشتراك في أكاديمية A1 🎁");
      setEmailBody(
        "مرحباً بك!\n\nيسعدنا تقديم كود تفعيل خاص بك للوصول الكامل إلى جميع دروس ومستويات أكاديمية A1 لتعلم اللغة الإنجليزية.\n\nكود التفعيل الخاص بك: IMM-2026-VIP\n\nيمكنك استخدام الكود فوراً من خلال الرابط:\nhttps://ais-pre-kymi7ancjnbfwgomq7bis5-170894706069.europe-west2.run.app"
      );
    } else if (templateKey === "custom") {
      setEmailSubject("");
      setEmailBody("");
    }
  };

  const getRecipientEmails = (): string[] => {
    if (!stats?.users) return [];
    if (emailTargetType === "all") {
      return stats.users.map((u) => u.email).filter((e): e is string => Boolean(e && e.trim()));
    }
    if (emailTargetType === "selected") {
      return stats.users
        .filter((u) => selectedEmailUids.includes(u.uid))
        .map((u) => u.email)
        .filter((e): e is string => Boolean(e && e.trim()));
    }
    if (emailTargetType === "custom") {
      return customEmailInput.trim() ? [customEmailInput.trim()] : [];
    }
    return [];
  };

  const handleOpenGmailCompose = (overrideEmails?: string[], overrideSubject?: string, overrideBody?: string) => {
    const recipients = overrideEmails || getRecipientEmails();
    const subject = overrideSubject !== undefined ? overrideSubject : emailSubject;
    const body = overrideBody !== undefined ? overrideBody : emailBody;

    if (recipients.length === 0) {
      alert("يرجى اختيار مستلم واحد على الأقل أو إدخال بريد إلكتروني صحيح!");
      return;
    }

    let gmailUrl = "";
    if (recipients.length === 1) {
      gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipients[0])}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    } else {
      gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&bcc=${encodeURIComponent(recipients.join(","))}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }

    window.open(gmailUrl, "_blank");
  };

  const handleOpenMailtoCompose = (overrideEmails?: string[]) => {
    const recipients = overrideEmails || getRecipientEmails();
    if (recipients.length === 0) {
      alert("يرجى اختيار مستلم واحد على الأقل!");
      return;
    }

    let mailtoUrl = "";
    if (recipients.length === 1) {
      mailtoUrl = `mailto:${recipients[0]}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    } else {
      mailtoUrl = `mailto:?bcc=${encodeURIComponent(recipients.join(","))}&subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    }

    window.open(mailtoUrl, "_self");
  };

  // Logo Management States
  const [currentLogoUrl, setCurrentLogoUrl] = useState<string>(getSiteLogoUrl());
  const [logoInputUrl, setLogoInputUrl] = useState<string>("");
  const [isSavingLogo, setIsSavingLogo] = useState(false);
  const [logoSaveSuccess, setLogoSaveSuccess] = useState(false);

  useEffect(() => {
    const unsub = subscribeSiteLogo((url) => {
      setCurrentLogoUrl(url);
    });
    return () => unsub();
  }, []);

  // Site Reviews States
  const [siteReviews, setSiteReviews] = useState<SiteReview[]>([]);
  const [isDeletingReviewId, setIsDeletingReviewId] = useState<string | null>(null);

  // Notification Test States
  const [testNotificationType, setTestNotificationType] = useState<"morning" | "evening">("morning");
  const [isSendingTestNotif, setIsSendingTestNotif] = useState(false);
  const [testNotifResult, setTestNotifResult] = useState<string | null>(null);

  const handleSetUserXP = async (userId: string, targetXP: number) => {
    try {
      setActionLoadingId(userId);
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, {
        userXP: targetXP,
        updatedAt: new Date().toISOString()
      });
      await loadStats(false);
    } catch (err) {
      console.error("Failed to update user XP:", err);
      alert("Error: " + (err instanceof Error ? err.message : String(err)));
    } finally {
      setActionLoadingId(null);
    }
  };

  const loadStats = async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminDashboardStats();
      setStats(data);
      setRequireAuth(data.requireAuthorization);
      const licList = await getAllLicensesFromFirestore();
      setLicenses(licList);
      const msgs = await getAllSupportMessagesForAdmin();
      setSupportMessages(msgs);
      const revs = await fetchAllSiteReviews();
      setSiteReviews(revs);
    } catch (err) {
      console.error("Error loading admin stats:", err);
      setError("Failed to fetch admin stats. Ensure you are connected online.");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleDeleteSiteReview = async (reviewId: string) => {
    if (!confirm("هل أنت تأكد من إزالة هذا التقييم والملاحظة؟")) return;
    try {
      setIsDeletingReviewId(reviewId);
      const ok = await deleteSiteReview(reviewId);
      if (ok) {
        setSiteReviews((prev) => prev.filter((r) => r.id !== reviewId));
      } else {
        alert("فشل حذف التقييم.");
      }
    } catch (err: any) {
      alert("حدث خطأ أثناء الحذف: " + (err?.message || String(err)));
    } finally {
      setIsDeletingReviewId(null);
    }
  };

  const handleFileUploadLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("حجم الصورة كبير جداً! يرجى اختيار صورة أقل من 2 ميجابايت لضمان الحفظ المباشر.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Str = event.target?.result as string;
      if (base64Str) {
        try {
          setIsSavingLogo(true);
          await saveSiteLogoToFirestore(base64Str);
          setLogoSaveSuccess(true);
          setTimeout(() => setLogoSaveSuccess(false), 4000);
        } catch (err: any) {
          alert("فشل حفظ اللوجو: " + (err?.message || String(err)));
        } finally {
          setIsSavingLogo(false);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveLogoUrl = async () => {
    if (!logoInputUrl.trim()) return;
    try {
      setIsSavingLogo(true);
      await saveSiteLogoToFirestore(logoInputUrl.trim());
      setLogoSaveSuccess(true);
      setLogoInputUrl("");
      setTimeout(() => setLogoSaveSuccess(false), 4000);
    } catch (err: any) {
      alert("حدث خطأ أثناء حفظ رابط اللوجو: " + (err?.message || String(err)));
    } finally {
      setIsSavingLogo(false);
    }
  };

  const handleResetLogo = async () => {
    if (!confirm("هل تريد إعادة اللوجو الافتراضي للموقع؟")) return;
    try {
      setIsSavingLogo(true);
      await resetSiteLogoToDefault();
      setLogoSaveSuccess(true);
      setTimeout(() => setLogoSaveSuccess(false), 4000);
    } catch (err: any) {
      alert("حدث خطأ: " + (err?.message || String(err)));
    } finally {
      setIsSavingLogo(false);
    }
  };

  const [authStatusMessage, setAuthStatusMessage] = useState<string | null>(null);

  const handleToggleRequireAuth = async (newValue: boolean) => {
    // Immediate optimistic state update
    setRequireAuth(newValue);
    setIsUpdatingAuthMode(true);
    const msg = newValue 
      ? "🔒 تم تشغيل نظام التصريح! يطلب كود تفعيل من المستخدمين الجدد." 
      : "🟢 تم إغلاق نظام التصريح! تفعيل النسخة التجريبية 30 يوماً لجميع الجدد.";
    setAuthStatusMessage(msg);

    try {
      await updateAppSettingsInFirestore({ requireAuthorization: newValue });
      if (stats) {
        setStats({ ...stats, requireAuthorization: newValue });
      }
    } catch (err: any) {
      console.error("Error updating app settings:", err);
      // Rollback state if failed
      setRequireAuth(!newValue);
      setAuthStatusMessage("❌ حدث خطأ أثناء التحديث في قاعدة البيانات.");
    } finally {
      setIsUpdatingAuthMode(false);
      setTimeout(() => setAuthStatusMessage(null), 4000);
    }
  };

  const handleGrantTrial = async (user: UserProgressData, days: number = 30) => {
    if (!confirm(`هل تريد قبول حساب الطالب وتفعيله لمدة ${days} يوماً (${user.displayName || user.email})؟`)) return;
    try {
      setActionLoadingId(user.uid);
      await approveUserWithDaysInFirestore(user.uid, days);
      await loadStats(false);
      alert(`تم قبول وتفعيل حساب الطالب بنجاح لمدة ${days} يوماً!`);
    } catch (err: any) {
      alert("حدث خطأ أثناء التفعيل: " + (err.message || String(err)));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleApproveUserWithCustomDays = async (user: UserProgressData) => {
    const input = prompt(`أدخل عدد أيام الاستخدام الممنوحة للطالب (${user.displayName || user.email}):`, "30");
    if (!input) return;
    const days = parseInt(input.trim(), 10);
    if (isNaN(days) || days <= 0) {
      alert("يرجى إدخال عدد أيام صحيح كـ (7، 30، 90، 365، 1000)!");
      return;
    }
    try {
      setActionLoadingId(user.uid);
      await approveUserWithDaysInFirestore(user.uid, days);
      await loadStats(false);
      alert(`تم قبول الطالب (${user.displayName || user.email}) وتحديد فترة الاستخدام بـ ${days} يوماً بنجاح!`);
    } catch (err: any) {
      alert("حدث خطأ أثناء قبول الحساب: " + (err.message || String(err)));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteUserAccount = async (user: UserProgressData) => {
    if (!confirm(`⚠️ هل أنت تأكد من حذف حساب الطالب (${user.displayName || user.email}) نهائياً من قاعدة البيانات؟`)) return;
    try {
      setActionLoadingId(user.uid);
      await deleteUserFromFirestore(user.uid);
      await loadStats(false);
      alert(`تم حذف الحساب بنجاح.`);
    } catch (err: any) {
      alert("حدث خطأ أثناء حذف الحساب: " + (err.message || String(err)));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleSendReply = async (msgId: string) => {
    const text = replyInputText[msgId];
    if (!text || !text.trim()) return;

    setReplySubmittingId(msgId);
    try {
      await replyToSupportMessageInFirestore(msgId, text.trim());
      const msgs = await getAllSupportMessagesForAdmin();
      setSupportMessages(msgs);
    } catch (err: any) {
      alert("خطأ أثناء إرسال الرد: " + (err.message || String(err)));
    } finally {
      setReplySubmittingId(null);
    }
  };

  const handleDeleteSupportMessage = async (msgId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه الرسالة؟")) return;
    try {
      await deleteSupportMessageInFirestore(msgId);
      setSupportMessages((prev) => prev.filter((m) => m.id !== msgId));
    } catch (err: any) {
      alert("خطأ أثناء حذف الرسالة: " + (err.message || String(err)));
    }
  };

  const handleCreateLicense = async (customKey?: string) => {
    setLicenseCreating(true);
    setCreatedMsg(null);
    try {
      const newLic = await createLicenseInFirestore(customKey);
      setCustomLicenseInput("");
      setCreatedMsg(`تم إنشاء الترخيص (${newLic.key}) بنجاح! يمكنك ألان نسخه وإرساله للمستخدم.`);
      const updatedList = await getAllLicensesFromFirestore();
      setLicenses(updatedList);
    } catch (err: any) {
      alert("خطأ أثناء إنشاء الترخيص: " + (err.message || String(err)));
    } finally {
      setLicenseCreating(false);
    }
  };

  const handleGenerate100Licenses = async () => {
    if (!confirm("هل تريد توليد 100 كود تفعيل جديد للأدمن (ahmedkangooni18@gmail.com) دفعة واحدة؟")) return;
    setIsGenerating100(true);
    setCreatedMsg(null);
    try {
      const result = await create100BulkLicensesInFirestore();
      setCreatedMsg(`🎉 تم بنجاح إنشاء (${result.createdCount}) كود تفعيل جديد للأكاديمية! يمكنك نسخ كافة الأكواد بالأسفل واستخدامها فوراً.`);
      const updatedList = await getAllLicensesFromFirestore();
      setLicenses(updatedList);
    } catch (err: any) {
      alert("حدث خطأ أثناء إنشاء الـ 100 كود: " + (err.message || String(err)));
    } finally {
      setIsGenerating100(false);
    }
  };

  const handleCopyAllLicenses = () => {
    const availableCodes = licenses.filter(l => !l.isUsed).map(l => l.key).join("\n");
    if (!availableCodes) {
      alert("لا توجد أكواد تفعيل متاحَة حالياً لنسخها!");
      return;
    }
    navigator.clipboard.writeText(availableCodes);
    setBulkCopied(true);
    setTimeout(() => setBulkCopied(false), 3000);
  };

  const confirmDeleteLicenseAction = async () => {
    if (!licenseToDelete) return;
    setIsDeletingLicense(true);
    try {
      await deleteLicenseInFirestore(licenseToDelete.key);
      setLicenses((prev) => prev.filter((l) => l.key !== licenseToDelete.key));
      setCreatedMsg(`تم حذف الترخيص (${licenseToDelete.key}) بنجاح.`);
      setLicenseToDelete(null);
    } catch (err: any) {
      alert("خطأ أثناء حذف الترخيص: " + (err.message || String(err)));
    } finally {
      setIsDeletingLicense(false);
    }
  };

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleGrantLicenseToUser = async (user: UserProgressData) => {
    if (!confirm(`هل تريد إنشاء ترخيص وتفعيله فوراً للمستخدم (${user.displayName || user.email})؟`)) return;
    try {
      setActionLoadingId(user.uid);
      // Create new license
      const newLic = await createLicenseInFirestore();
      const nowStr = new Date().toISOString();

      // Mark license as used
      const licenseRef = doc(db, "licenses", newLic.key);
      await setDoc(licenseRef, {
        isUsed: true,
        usedByUid: user.uid,
        usedByEmail: user.email || "",
        usedByName: user.displayName || "Learner",
        usedAt: nowStr
      }, { merge: true });

      // Mark user as licensed
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, {
        hasLicense: true,
        licenseKey: newLic.key,
        licensedAt: nowStr,
        updatedAt: nowStr
      }, { merge: true });

      await loadStats(false);
      alert(`تم تفعيل الترخيص (${newLic.key}) للمستخدم بنجاح!`);
    } catch (err: any) {
      alert("خطأ أثناء تفعيل الترخيص للمستخدم: " + (err.message || String(err)));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleToggleDirectAccess = async (user: UserProgressData, newStatus: boolean) => {
    const actionName = newStatus ? "تفعيل دخول" : "إلغاء تفعيل";
    if (!confirm(`هل أنت متأكد من ${actionName} المستخدم (${user.displayName || user.email}) مباشرة؟`)) return;
    try {
      setActionLoadingId(user.uid);
      await toggleUserAccessInFirestore(user.uid, newStatus);
      await loadStats(false);
      alert(`تم ${actionName} المستخدم بنجاح!`);
    } catch (err: any) {
      alert(`خطأ أثناء ${actionName} المستخدم: ` + (err.message || String(err)));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleBulkGrantPermanentAccess = async () => {
    if (!confirm("هل تريد منح تصريح دخول دائم لجميع المستخدمين المسجلين حالياً والقدامى في الأكاديمية؟")) return;
    try {
      setIsRefreshing(true);
      const updatedCount = await grantAllExistingUsersPermanentAccess();
      await loadStats(false);
      alert(`تم منح التصريح الدائم بنجاح لـ (${updatedCount}) مستخدمين! جميع المستخدمين القدامى لديهم الآن دخول دائم.`);
    } catch (err: any) {
      alert("حدث خطأ أثناء منح التصريح الجماعي: " + (err.message || String(err)));
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleImportUsersFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsImportingUsers(true);
    setImportStatusMsg("جاري قراءة واستيراد ملف المستخدمين إلى قاعدة البيانات...");
    try {
      const text = await file.text();
      const usersArray = JSON.parse(text);
      if (!Array.isArray(usersArray)) {
        throw new Error("الملف يجب أن يحتوي على قائمة مستخدمين بصيغة JSON Array.");
      }
      const res = await importUsersBatchToFirestore(usersArray);
      setImportStatusMsg(`تم استيراد ${res.importedCount} حساب جديد وتحديث ${res.updatedCount} حساب سابق بنجاح! 🎉`);
      await loadStats(false);
    } catch (err: any) {
      console.error(err);
      setImportStatusMsg(`خطأ أثناء الاستيراد: ${err.message || "تأكد من صحة ملف JSON"}`);
    } finally {
      setIsImportingUsers(false);
      e.target.value = "";
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-cream flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-border-beige p-8 text-center space-y-4 shadow-xl max-w-sm w-full animate-pulse">
          <div className="w-12 h-12 border-4 border-brand-sage border-t-transparent rounded-full animate-spin mx-auto" />
          <div>
            <h3 className="font-extrabold text-text-dark text-base">Loading Admin Metrics</h3>
            <p className="text-xs text-text-warm-gray font-bold">جاري تحميل إحصائيات لوحة الإدارة...</p>
          </div>
        </div>
      </div>
    );
  }

  // Filter users based on search query & level
  const filteredUsers = stats?.users.filter((u) => {
    const nameMatch = (u.displayName || "").toLowerCase().includes(searchQuery.toLowerCase());
    const emailMatch = (u.email || "").toLowerCase().includes(searchQuery.toLowerCase());
    const { level } = calculateLevelFromXP(u.userXP);

    if (levelFilter !== "all") {
      const filterNum = parseInt(levelFilter, 10);
      if (level !== filterNum) return false;
    }

    return nameMatch || emailMatch;
  }) || [];

  // Segmented Student Lists (الطلاب الدائمين والطلاب التجريبين)
  const permanentStudentsList = (stats?.users || []).filter((u) => {
    return u.hasLicense || u.email === "ahmedkangooni18@gmail.com" || Boolean(u.licenseKey);
  });

  const trialStudentsList = (stats?.users || []).filter((u) => {
    const isPermanent = u.hasLicense || u.email === "ahmedkangooni18@gmail.com" || Boolean(u.licenseKey);
    if (isPermanent) return false;
    return Boolean(u.isTrial || (u.trialDaysLeft !== null && u.trialDaysLeft !== undefined && u.trialDaysLeft > 0));
  });

  const unactivatedStudentsList = (stats?.users || []).filter((u) => {
    const isPermanent = u.hasLicense || u.email === "ahmedkangooni18@gmail.com" || Boolean(u.licenseKey);
    const isTrial = Boolean(u.isTrial || (u.trialDaysLeft !== null && u.trialDaysLeft !== undefined && u.trialDaysLeft > 0));
    return !isPermanent && !isTrial;
  });

  // Derived metrics
  const totalXP = stats?.users.reduce((sum, u) => sum + u.userXP, 0) || 0;
  const avgXP = stats?.users.length ? Math.round(totalXP / stats.users.length) : 0;
  const activeLearners = stats?.users.filter((u) => u.userXP > 0).length || 0;

  return (
    <div className="min-h-screen bg-bg-cream flex flex-col animate-fade-in pb-12">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Dedicated Admin Page Header */}
        <div className="bg-white border border-border-beige rounded-3xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-emerald-800 to-teal-900 text-white p-4 rounded-2xl shadow-md shrink-0">
              <ShieldCheck className="w-8 h-8 text-emerald-200" />
            </div>
            <div className="text-left space-y-0.5">
              <span className="text-[10px] text-emerald-800 font-extrabold tracking-widest uppercase bg-emerald-50 px-2.5 py-0.5 rounded-full">
                SYSTEM ADMINISTRATOR SPACE
              </span>
              <h1 className="text-2xl md:text-3xl font-black text-text-dark tracking-tight">
                Bilingual Academy Admin Control
              </h1>
              <p className="text-xs md:text-sm font-bold text-text-warm-gray">
                لوحة تحكم الإدارة الكاملة للأكاديمية • إحصائيات المسجلين والنشاط والتقدم
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end md:self-center">
            <button
              onClick={() => loadStats(true)}
              className="px-4 py-2.5 bg-[#FAF9F5] hover:bg-white border border-border-beige text-text-charcoal hover:text-text-dark rounded-xl transition-all active:scale-95 text-xs font-bold flex items-center gap-2"
              disabled={isRefreshing}
            >
              <RefreshCw className={`w-4 h-4 text-emerald-600 ${isRefreshing ? "animate-spin" : ""}`} />
              <span>Refresh Stats • تحديث البيانات</span>
            </button>
            <button 
              onClick={onClose}
              className="px-5 py-2.5 bg-text-charcoal hover:bg-text-dark text-white rounded-xl transition-all active:scale-95 text-xs font-black shadow-sm"
            >
              Back to Academy • العودة للأكاديمية
            </button>
          </div>
        </div>

        {/* Dedicated Admin Page Navigation Tabs Bar */}
        {(() => {
          const pendingCount = supportMessages.filter((m) => m.status === "pending").length;
          return (
            <div className="bg-white border-2 border-emerald-300 rounded-3xl p-2.5 shadow-sm flex flex-wrap items-center gap-2 dir-rtl">
              <button
                type="button"
                onClick={() => setAdminPageTab("whatsapp")}
                className={`flex-1 sm:flex-initial px-5 py-3 rounded-2xl font-black text-xs md:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer relative ${
                  adminPageTab === "whatsapp"
                    ? "bg-gradient-to-r from-emerald-700 via-teal-800 to-emerald-900 text-white shadow-md ring-2 ring-emerald-300 scale-[1.01]"
                    : "bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-900 border border-gray-200"
                }`}
              >
                <MessageSquare className="w-4 h-4 text-emerald-300" />
                <span>💬 صفحة محادثات الواتساب وخدمة العملاء</span>
                {pendingCount > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full animate-pulse shadow-xs">
                    {pendingCount} جديدة
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setAdminPageTab("overview")}
                className={`flex-1 sm:flex-initial px-5 py-3 rounded-2xl font-black text-xs md:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  adminPageTab === "overview"
                    ? "bg-gradient-to-r from-emerald-700 via-teal-800 to-emerald-900 text-white shadow-md ring-2 ring-emerald-300 scale-[1.01]"
                    : "bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-900 border border-gray-200"
                }`}
              >
                <TrendingUp className="w-4 h-4 text-emerald-300" />
                <span>📊 الإحصائيات ونظام التراخيص</span>
              </button>

              <button
                type="button"
                onClick={() => setAdminPageTab("users")}
                className={`flex-1 sm:flex-initial px-5 py-3 rounded-2xl font-black text-xs md:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  adminPageTab === "users"
                    ? "bg-gradient-to-r from-emerald-700 via-teal-800 to-emerald-900 text-white shadow-md ring-2 ring-emerald-300 scale-[1.01]"
                    : "bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-900 border border-gray-200"
                }`}
              >
                <Users className="w-4 h-4 text-emerald-300" />
                <span>👥 دليل ومتابعة الطلاب ({stats?.users.length || 0})</span>
              </button>

              <button
                type="button"
                onClick={() => setAdminPageTab("segments")}
                className={`flex-1 sm:flex-initial px-5 py-3 rounded-2xl font-black text-xs md:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  adminPageTab === "segments"
                    ? "bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white shadow-md ring-2 ring-amber-300 scale-[1.01]"
                    : "bg-gray-50 hover:bg-amber-50 text-gray-700 hover:text-amber-900 border border-gray-200"
                }`}
              >
                <Crown className="w-4 h-4 text-amber-300 fill-amber-300" />
                <span>👑 الطلاب الدائمين والتجريبين ({permanentStudentsList.length + trialStudentsList.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setAdminPageTab("email")}
                className={`flex-1 sm:flex-initial px-5 py-3 rounded-2xl font-black text-xs md:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  adminPageTab === "email"
                    ? "bg-gradient-to-r from-blue-700 via-indigo-800 to-blue-900 text-white shadow-md ring-2 ring-blue-300 scale-[1.01]"
                    : "bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-blue-900 border border-gray-200"
                }`}
              >
                <Mail className="w-4 h-4 text-blue-300" />
                <span>📧 إرسال رسائل Gmail للطلاب</span>
              </button>

              <button
                type="button"
                onClick={() => setAdminPageTab("reviews")}
                className={`flex-1 sm:flex-initial px-5 py-3 rounded-2xl font-black text-xs md:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  adminPageTab === "reviews"
                    ? "bg-gradient-to-r from-emerald-700 via-teal-800 to-emerald-900 text-white shadow-md ring-2 ring-emerald-300 scale-[1.01]"
                    : "bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-900 border border-gray-200"
                }`}
              >
                <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
                <span>⭐ التقييمات وآراء العملاء ({siteReviews.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setAdminPageTab("logo")}
                className={`flex-1 sm:flex-initial px-5 py-3 rounded-2xl font-black text-xs md:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  adminPageTab === "logo"
                    ? "bg-gradient-to-r from-emerald-700 via-teal-800 to-emerald-900 text-white shadow-md ring-2 ring-emerald-300 scale-[1.01]"
                    : "bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-900 border border-gray-200"
                }`}
              >
                <Image className="w-4 h-4 text-emerald-300" />
                <span>🖼️ إدارة شعار الموقع (اللوجو)</span>
              </button>

              <button
                type="button"
                onClick={() => setAdminPageTab("notifications")}
                className={`flex-1 sm:flex-initial px-5 py-3 rounded-2xl font-black text-xs md:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  adminPageTab === "notifications"
                    ? "bg-gradient-to-r from-emerald-700 via-teal-800 to-emerald-900 text-white shadow-md ring-2 ring-emerald-300 scale-[1.01]"
                    : "bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-900 border border-gray-200"
                }`}
              >
                <Bell className="w-4 h-4 text-emerald-300" />
                <span>🔔 الإشعارات المجدولة (FCM)</span>
              </button>
            </div>
          );
        })()}

        {/* Content Body */}
        <div className="space-y-6">
          {error && (
            <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 text-xs font-bold text-rose-800 flex items-center gap-2">
              <span>⚠️ {error}</span>
            </div>
          )}

          {/* PAGE TAB 1: OVERVIEW & LICENSES */}
          {adminPageTab === "overview" && (
            <>
              {/* Global Access Authorization & Trial Mode Control Banner */}
          <div className={`border-2 rounded-3xl p-6 shadow-md transition-all space-y-4 ${
            requireAuth ? "bg-rose-50/80 border-rose-200" : "bg-emerald-50/90 border-emerald-300"
          }`}>
            {authStatusMessage && (
              <div className="bg-white border border-gray-200/80 p-3 rounded-2xl text-xs font-black text-gray-900 shadow-sm animate-fade-in flex items-center justify-between dir-rtl">
                <span>{authStatusMessage}</span>
                <span className="text-[10px] text-gray-500 font-bold">تحديث فوري</span>
              </div>
            )}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 dir-rtl text-right">
              <div className="flex items-start md:items-center gap-4">
                <div className={`p-4 rounded-2xl text-white font-black shadow-md shrink-0 transition-all ${
                  requireAuth ? "bg-rose-600 shadow-rose-200" : "bg-emerald-700 shadow-emerald-200"
                }`}>
                  {requireAuth ? <Lock className="w-7 h-7" /> : <Sparkles className="w-7 h-7 animate-pulse" />}
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg md:text-xl font-black text-gray-900">
                      نظام الدخول والتجربة المجانية (30 يوماً)
                    </h2>
                    <span className={`text-[11px] font-extrabold px-3 py-1 rounded-full border shadow-2xs ${
                      !requireAuth
                        ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                        : "bg-rose-100 text-rose-900 border-rose-300"
                    }`}>
                      {!requireAuth ? "🟢 مفتوح مجاناً (تجربة 30 يوماً بدون كود)" : "🔒 مقفل (يلزم ترخيص / كود تفعيل)"}
                    </span>
                  </div>
                  <p className="text-xs md:text-sm text-gray-700 font-semibold leading-relaxed">
                    {!requireAuth
                      ? "الحالة الحالية [مفتوح مجاناً]: لا يحتاج أي شخص لإدخال كود، ولا تظهر صفحة الترخيص إطلاقاً. يدخل جميع الزوار مباشرة وتتبدأ فترتهم التجريبية (30 يوماً) من أول يوم يدخلون فيه."
                      : "الحالة الحالية [مقفل بترخيص]: يجب على كل شخص جديد إحضار كود تفعيل وتظهر له صفحة الترخيص لدخول الأكاديمية."}
                  </p>
                </div>
              </div>

              {/* Direct ON / OFF Dual Mode Selector Buttons & Switch */}
              <div className="flex items-center bg-white p-2 rounded-2xl border border-gray-200/90 shadow-md gap-2 shrink-0 self-start md:self-center">
                {/* Big Visual Toggle Pill */}
                <button
                  type="button"
                  disabled={isUpdatingAuthMode}
                  onClick={() => handleToggleRequireAuth(!requireAuth)}
                  className={`relative w-14 h-8 rounded-full transition-colors cursor-pointer focus:outline-hidden ${
                    !requireAuth ? "bg-emerald-600" : "bg-rose-600"
                  }`}
                  title={!requireAuth ? "الانتقال لوضع طلب الترخيص" : "الانتقال لوضع التجربة المجانية بدون كود"}
                >
                  <span
                    className={`absolute top-1 right-1 bg-white w-6 h-6 rounded-full shadow-md transition-transform flex items-center justify-center font-black text-[10px] ${
                      !requireAuth ? "-translate-x-6 text-emerald-600" : "translate-x-0 text-rose-600"
                    }`}
                  >
                    {!requireAuth ? "ON" : "OFF"}
                  </span>
                </button>

                {/* Individual buttons */}
                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
                  <button
                    type="button"
                    disabled={isUpdatingAuthMode}
                    onClick={() => handleToggleRequireAuth(false)}
                    className={`px-3.5 py-2 rounded-lg font-black text-xs md:text-sm transition-all flex items-center gap-1.5 cursor-pointer ${
                      !requireAuth
                        ? "bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-300"
                        : "text-gray-600 hover:text-emerald-700 hover:bg-emerald-50"
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>تشغيل التجربة 30 يوم (بدون كود)</span>
                  </button>

                  <button
                    type="button"
                    disabled={isUpdatingAuthMode}
                    onClick={() => handleToggleRequireAuth(true)}
                    className={`px-3.5 py-2 rounded-lg font-black text-xs md:text-sm transition-all flex items-center gap-1.5 cursor-pointer ${
                      requireAuth
                        ? "bg-rose-600 text-white shadow-sm ring-2 ring-rose-300"
                        : "text-gray-600 hover:text-rose-600 hover:bg-rose-50"
                    }`}
                  >
                    <Lock className="w-4 h-4" />
                    <span>إغلاق وتفعيل التراخيص (طلب كود)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* Total Registered */}
            <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 border border-amber-200/60 p-4 rounded-2xl flex items-center gap-3.5 shadow-sm">
              <div className="bg-amber-500 text-white p-3 rounded-xl shadow-xs shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-black text-amber-800 uppercase tracking-wider block">Registered Accounts</span>
                <span className="text-xl md:text-2xl font-black text-amber-950">{stats?.totalRegistered || 0}</span>
                <span className="text-[9px] text-amber-700 font-bold block">حساباً مسجلاً</span>
              </div>
            </div>

            {/* Total Page Visits */}
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200/60 p-4 rounded-2xl flex items-center gap-3.5 shadow-sm">
              <div className="bg-emerald-600 text-white p-3 rounded-xl shadow-xs shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-black text-emerald-800 uppercase tracking-wider block">Total Entries / Visits</span>
                <span className="text-xl md:text-2xl font-black text-emerald-950">{stats?.totalVisits || 0}</span>
                <span className="text-[9px] text-emerald-700 font-bold block">إجمالي الزيارات</span>
              </div>
            </div>

            {/* Active Learners */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200/60 p-4 rounded-2xl flex items-center gap-3.5 shadow-sm">
              <div className="bg-blue-600 text-white p-3 rounded-xl shadow-xs shrink-0">
                <Zap className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-black text-blue-800 uppercase tracking-wider block">Active Learners</span>
                <span className="text-xl md:text-2xl font-black text-blue-950">{activeLearners}</span>
                <span className="text-[9px] text-blue-700 font-bold block">متعلمين نشطين (XP &gt; 0)</span>
              </div>
            </div>

            {/* Average XP */}
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 border border-indigo-200/60 p-4 rounded-2xl flex items-center gap-3.5 shadow-sm">
              <div className="bg-indigo-600 text-white p-3 rounded-xl shadow-xs shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-black text-indigo-800 uppercase tracking-wider block">Average Experience</span>
                <span className="text-xl md:text-2xl font-black text-indigo-950">{avgXP} XP</span>
                <span className="text-[9px] text-indigo-700 font-bold block">متوسط نقاط الخبرة لكل مستخدم</span>
              </div>
            </div>

          </div>

          {/* License Generation & Management Section */}
          <div className="bg-white border-2 border-amber-200/80 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-500 text-white rounded-2xl flex items-center justify-center shadow-xs shrink-0">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-text-dark tracking-tight">
                    قسم إنشاء وإدارة التراخيص (License Management)
                  </h2>
                  <p className="text-xs font-bold text-text-warm-gray">
                    توليد تراخيص الاستخدام الفردية وإدارتها • كل ترخيص يُستخدم مرة واحدة فقط لكل مستخدم
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap text-xs font-black">
                <span className="bg-amber-100 text-amber-900 px-3 py-1 rounded-xl">
                  إجمالي التراخيص: {licenses.length}
                </span>
                <span className="bg-emerald-100 text-emerald-900 px-3 py-1 rounded-xl">
                  المتاحة: {licenses.filter(l => !l.isUsed).length}
                </span>
                <span className="bg-rose-100 text-rose-900 px-3 py-1 rounded-xl">
                  المستخدمة: {licenses.filter(l => l.isUsed).length}
                </span>
              </div>
            </div>

            {/* Special Bulk 100 License Generator Banner */}
            <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white p-5 rounded-2xl shadow-md border border-amber-300 space-y-4 dir-rtl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-amber-950/40 text-amber-200 rounded-2xl flex items-center justify-center font-black text-xl shrink-0 border border-amber-300/40">
                    🎁
                  </div>
                  <div className="space-y-0.5">
                    <span className="bg-amber-950/60 text-amber-200 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-amber-300/30 uppercase">
                      خاص بحساب الأدمن (ahmedkangooni18@gmail.com)
                    </span>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      توليد 100 كود تفعيل دفعة واحدة (100 Access Codes)
                    </h3>
                    <p className="text-xs text-amber-50 font-medium leading-relaxed">
                      اضغط الزر أدناه لتوليد 100 كود تفعيل جديد فوراً في قاعدة البيانات. أي شخص يكتب الكود في خانة التفعيل يستطيع دخول الأكاديمية والموقع مباشرة!
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <button
                    disabled={isGenerating100}
                    onClick={handleGenerate100Licenses}
                    className="px-5 py-3 bg-amber-950 hover:bg-black text-amber-200 rounded-xl font-black text-xs sm:text-sm transition-all active:scale-95 shadow-md flex items-center gap-2 border border-amber-400 cursor-pointer"
                  >
                    {isGenerating100 ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                        <span>جاري توليد الـ 100 كود...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300" />
                        <span>توليد 100 كود تفعيل الآن 🚀</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleCopyAllLicenses}
                    className="px-4 py-3 bg-white text-amber-950 hover:bg-amber-50 rounded-xl font-black text-xs sm:text-sm transition-all active:scale-95 shadow-md flex items-center gap-2 border border-white cursor-pointer"
                  >
                    {bulkCopied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>تم نسخ كافة الأكواد المتاحة! ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-amber-900" />
                        <span>نسخ كافة الأكواد المتاحة ({licenses.filter(l => !l.isUsed).length}) 📋</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Individual Creation Form */}
            <div className="bg-[#FAF9F5] border border-border-beige p-4 rounded-2xl space-y-3">
              <h3 className="text-xs font-black text-text-dark uppercase tracking-wider flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-amber-600" />
                <span>إنشاء ترخيص مخصص واحد (Custom Single License)</span>
              </h3>
              <div className="flex flex-col sm:flex-row gap-3 items-center">
                <input 
                  type="text"
                  placeholder="أدخل رمز مخصص (مثلاً IMM-2026-X) أو اتركه فارغاً للتوليد التلقائي..."
                  value={customLicenseInput}
                  onChange={(e) => setCustomLicenseInput(e.target.value)}
                  className="w-full sm:flex-1 px-4 py-2.5 bg-white border border-border-soft rounded-xl text-xs font-mono font-bold uppercase focus:outline-none focus:border-amber-500"
                />
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    disabled={licenseCreating}
                    onClick={() => handleCreateLicense(customLicenseInput)}
                    className="flex-1 sm:flex-initial px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-black text-xs transition-all active:scale-95 shadow-sm flex items-center justify-center gap-2"
                  >
                    {licenseCreating ? "جاري الإنشاء..." : "إنشاء الترخيص"}
                  </button>
                  <button
                    disabled={licenseCreating}
                    onClick={() => handleCreateLicense()}
                    className="flex-1 sm:flex-initial px-4 py-2.5 bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 rounded-xl font-bold text-xs transition-all active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <Key className="w-3.5 h-3.5 text-amber-600" />
                    <span>توليد تلقائي</span>
                  </button>
                </div>
              </div>

              {createdMsg && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-3 rounded-xl text-xs font-bold flex items-center justify-between animate-fade-in dir-rtl">
                  <span>✅ {createdMsg}</span>
                  <button 
                    onClick={() => setCreatedMsg(null)}
                    className="text-emerald-700 hover:text-emerald-950 text-xs font-black px-2 cursor-pointer"
                  >
                    إغلاق
                  </button>
                </div>
              )}
            </div>

            {/* Filter Tabs & Search Bar for Licenses */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-soft pb-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setLicenseFilter("all")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${licenseFilter === "all" ? "bg-amber-500 text-white shadow-xs" : "bg-gray-100 text-text-charcoal hover:bg-gray-200"}`}
                  >
                    الكل ({licenses.length})
                  </button>
                  <button
                    onClick={() => setLicenseFilter("available")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${licenseFilter === "available" ? "bg-emerald-600 text-white shadow-xs" : "bg-gray-100 text-text-charcoal hover:bg-gray-200"}`}
                  >
                    المتاحة ({licenses.filter(l => !l.isUsed).length})
                  </button>
                  <button
                    onClick={() => setLicenseFilter("used")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${licenseFilter === "used" ? "bg-rose-600 text-white shadow-xs" : "bg-gray-100 text-text-charcoal hover:bg-gray-200"}`}
                  >
                    المستخدمة ({licenses.filter(l => l.isUsed).length})
                  </button>
                </div>

                {/* Search Input for codes */}
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="بحث في أكواد التفعيل..."
                    value={licenseSearchText}
                    onChange={(e) => setLicenseSearchText(e.target.value)}
                    className="w-full pl-3 pr-8 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-amber-500 dir-rtl"
                  />
                </div>
              </div>

              {/* Licenses List Grid */}
              {licenses.length === 0 ? (
                <p className="text-xs text-text-warm-gray italic py-4 text-center">لا يوجد أي تراخيص منشأة حالياً في قاعدة البيانات. اضغط زر "توليد 100 كود تفعيل الآن" بالأعلى للبدء!</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-1 scrollbar-thin">
                  {licenses
                    .filter((l) => {
                      if (licenseFilter === "available") return !l.isUsed;
                      if (licenseFilter === "used") return l.isUsed;
                      return true;
                    })
                    .filter((l) => {
                      if (!licenseSearchText.trim()) return true;
                      const term = licenseSearchText.trim().toLowerCase();
                      return (
                        l.key.toLowerCase().includes(term) ||
                        (l.usedByName && l.usedByName.toLowerCase().includes(term)) ||
                        (l.usedByEmail && l.usedByEmail.toLowerCase().includes(term))
                      );
                    })
                    .map((lic) => (
                      <div 
                        key={lic.key}
                        className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2 text-xs transition-all ${lic.isUsed ? "bg-rose-50/40 border-rose-200" : "bg-emerald-50/40 border-emerald-200"}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-black text-xs sm:text-sm text-text-dark tracking-wider bg-white px-2.5 py-1 rounded-lg border border-border-soft select-all">
                            {lic.key}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleCopyKey(lic.key)}
                              className="p-1.5 bg-white hover:bg-amber-100 text-text-dark rounded-lg border border-border-soft transition-all active:scale-95 flex items-center gap-1"
                              title="نسخ الرمز"
                            >
                              {copiedKey === lic.key ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span className="text-[9px] text-emerald-700 font-bold">تم النسخ</span>
                                </>
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-text-warm-gray" />
                              )}
                            </button>
                            <button
                              onClick={() => setLicenseToDelete(lic)}
                              className="p-1.5 bg-white hover:bg-rose-100 text-rose-600 hover:text-rose-700 rounded-lg border border-rose-200 transition-all active:scale-95 flex items-center justify-center"
                              title="حذف الترخيص"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1">
                          {lic.isUsed ? (
                            <div className="space-y-0.5 text-[10px]">
                              <span className="font-extrabold text-rose-700 bg-rose-100/80 px-2 py-0.5 rounded-md inline-block">
                                🔴 مُستخدم (Used)
                              </span>
                              <p className="text-text-charcoal font-bold truncate">
                                بواسطة: {lic.usedByName || "مستخدم"} ({lic.usedByEmail || "بدون بريد"})
                              </p>
                              {lic.usedAt && (
                                <p className="text-text-warm-gray font-mono text-[9px]">
                                  تاريخ الاستخدام: {new Date(lic.usedAt).toLocaleString()}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="space-y-0.5 text-[10px]">
                              <span className="font-extrabold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md inline-block">
                                🟢 متاح للاستخدام (Available)
                              </span>
                              <p className="text-text-warm-gray font-mono text-[9px]">
                                تاريخ الإنشاء: {new Date(lic.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
          </>
          )}

          {/* PAGE TAB 2: DEDICATED WHATSAPP CUSTOMER SUPPORT HUB */}
          {adminPageTab === "whatsapp" && (
            <div className="space-y-4">
              {/* Customer Support Messages Inbox Section - WhatsApp Style */}
          {(() => {
            const pendingCount = supportMessages.filter((m) => m.status === "pending").length;
            const filteredMsgs = supportMessages.filter((msg) => {
              if (supportFilter === "pending" && msg.status !== "pending") return false;
              if (supportFilter === "replied" && msg.status !== "replied") return false;
              if (supportSearch.trim()) {
                const q = supportSearch.toLowerCase();
                const nameMatch = msg.userName?.toLowerCase().includes(q);
                const emailMatch = msg.userEmail?.toLowerCase().includes(q);
                const subjMatch = msg.subject?.toLowerCase().includes(q);
                const contentMatch = msg.content?.toLowerCase().includes(q);
                return nameMatch || emailMatch || subjMatch || contentMatch;
              }
              return true;
            });

            // Active message resolution
            const activeMsg = filteredMsgs.find(m => m.id === selectedSupportId) || filteredMsgs[0] || null;

            return (
              <div className="bg-[#f0f2f5] border-2 border-emerald-600/40 rounded-3xl shadow-xl overflow-hidden dir-rtl text-right space-y-0">
                {/* Authentic WhatsApp Top Brand Bar */}
                <div className="bg-[#008069] text-white px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-emerald-800 shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 text-white rounded-full flex items-center justify-center font-bold shrink-0 border border-white/20 shadow-inner">
                      <MessageSquare className="w-5 h-5 text-emerald-100" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-black text-white tracking-wide">واتساب الأكاديمية (WhatsApp Web)</h2>
                        <span className="w-2.5 h-2.5 bg-emerald-300 rounded-full animate-pulse" title="متصل بالخادم" />
                        {pendingCount > 0 && (
                          <span className="bg-[#25d366] text-emerald-950 text-[11px] font-black px-2.5 py-0.5 rounded-full shadow-xs">
                            {pendingCount} جديد
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-emerald-100/90 font-medium">
                        منصة خدمة العملاء والتواصل المباشر مع الطلاب بنمط WhatsApp الاصلي
                      </p>
                    </div>
                  </div>

                  {/* Mode Selector */}
                  <div className="flex items-center gap-1.5 bg-black/20 p-1 rounded-2xl border border-white/10">
                    <button
                      type="button"
                      onClick={() => setSupportViewMode("whatsapp")}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                        supportViewMode === "whatsapp" ? "bg-white text-emerald-900 shadow-md scale-[1.02]" : "text-white/80 hover:text-white"
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                      <span>واجهة الواتساب</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSupportViewMode("cards")}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                        supportViewMode === "cards" ? "bg-white text-emerald-900 shadow-md scale-[1.02]" : "text-white/80 hover:text-white"
                      }`}
                    >
                      <Inbox className="w-3.5 h-3.5 text-emerald-600" />
                      <span>عرض البطاقات</span>
                    </button>
                  </div>
                </div>

                {/* MAIN WHATSAPP CONTAINER */}
                {supportViewMode === "whatsapp" ? (
                  <div className="grid grid-cols-1 md:grid-cols-12 h-[660px] max-h-[80vh] bg-[#efeae2]">
                    
                    {/* RIGHT SIDEBAR: Contact Conversations List (4 Columns in RTL) */}
                    <div className="md:col-span-4 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden">
                      {/* Sidebar Header & Profile Bar */}
                      <div className="p-3 bg-[#f0f2f5] border-b border-gray-200 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-full bg-emerald-700 text-white font-black text-xs flex items-center justify-center shadow-xs ring-2 ring-emerald-300">
                            أد
                          </div>
                          <div>
                            <span className="font-extrabold text-xs text-gray-900 block leading-none">مدير الأكاديمية</span>
                            <span className="text-[10px] text-emerald-600 font-bold block mt-0.5">متصل الآن • أونلاين</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 text-gray-600">
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-black px-2 py-0.5 rounded-full">
                            {filteredMsgs.length} محادثات
                          </span>
                        </div>
                      </div>

                      {/* Search & Status Filters */}
                      <div className="p-3 bg-[#f0f2f5]/60 border-b border-gray-200 space-y-2">
                        <div className="relative">
                          <Search className="w-4 h-4 text-gray-400 absolute right-3 top-2.5" />
                          <input
                            type="text"
                            placeholder="بحث في محادثات الواتساب..."
                            value={supportSearch}
                            onChange={(e) => setSupportSearch(e.g.target ? e.target.value : (e as any).target.value)}
                            className="w-full bg-white border border-gray-200 rounded-xl pr-9 pl-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-[#00a884] focus:ring-1 focus:ring-[#00a884] shadow-2xs"
                          />
                        </div>

                        <div className="flex items-center gap-1 bg-gray-200/80 p-1 rounded-xl text-center">
                          <button
                            type="button"
                            onClick={() => setSupportFilter("all")}
                            className={`flex-1 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                              supportFilter === "all" ? "bg-[#00a884] text-white shadow-xs" : "text-gray-700 hover:text-gray-900"
                            }`}
                          >
                            الكل ({supportMessages.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setSupportFilter("pending")}
                            className={`flex-1 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                              supportFilter === "pending" ? "bg-amber-600 text-white shadow-xs" : "text-gray-700 hover:text-gray-900"
                            }`}
                          >
                            غير مقروء ({pendingCount})
                          </button>
                          <button
                            type="button"
                            onClick={() => setSupportFilter("replied")}
                            className={`flex-1 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                              supportFilter === "replied" ? "bg-emerald-700 text-white shadow-xs" : "text-gray-700 hover:text-gray-900"
                            }`}
                          >
                            تم الرد ({supportMessages.filter((m) => m.status === "replied").length})
                          </button>
                        </div>
                      </div>

                      {/* Contacts Scrollable List */}
                      <div className="flex-1 overflow-y-auto divide-y divide-gray-100 scrollbar-thin bg-white">
                        {filteredMsgs.length === 0 ? (
                          <div className="p-8 text-center text-gray-400 space-y-2">
                            <Inbox className="w-10 h-10 mx-auto text-gray-300" />
                            <p className="text-xs font-bold text-gray-600">لا توجد محادثات مطابقة</p>
                          </div>
                        ) : (
                          filteredMsgs.map((msg) => {
                            const isSelected = activeMsg?.id === msg.id;
                            const lastThreadItem = msg.thread && msg.thread.length > 0
                              ? msg.thread[msg.thread.length - 1]
                              : { text: msg.content, createdAt: msg.createdAt, sender: "user" };
                            const isPending = msg.status === "pending";

                            return (
                              <button
                                key={msg.id}
                                type="button"
                                onClick={() => setSelectedSupportId(msg.id)}
                                className={`w-full p-3.5 flex items-start gap-3 transition-all text-right cursor-pointer relative border-b border-gray-100 ${
                                  isSelected
                                    ? "bg-[#f0f2f5] border-r-4 border-r-[#00a884]"
                                    : "hover:bg-[#f5f6f6]"
                                }`}
                              >
                                {/* Contact Avatar */}
                                <div className="relative shrink-0 mt-0.5">
                                  <div className={`w-12 h-12 rounded-full text-white font-black text-xs flex items-center justify-center shadow-xs ${
                                    isPending 
                                      ? "bg-gradient-to-br from-amber-500 to-amber-600 ring-2 ring-amber-400"
                                      : "bg-gradient-to-br from-teal-700 to-emerald-900"
                                  }`}>
                                    {msg.userName ? msg.userName.slice(0, 2).toUpperCase() : "US"}
                                  </div>
                                  <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full" title="متصل" />
                                </div>

                                {/* Contact Details */}
                                <div className="flex-1 min-w-0 space-y-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <h4 className="font-extrabold text-xs text-gray-900 truncate">
                                      {msg.userName}
                                    </h4>
                                    <span className="text-[10px] font-mono text-gray-400 shrink-0">
                                      {new Date(msg.updatedAt || msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[9px] font-extrabold bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded shrink-0">
                                      مستوى {msg.userLevel || 1}
                                    </span>
                                    <p className="text-[10px] font-bold text-gray-700 truncate">
                                      {msg.subject}
                                    </p>
                                  </div>

                                  <div className="flex items-center justify-between gap-1">
                                    <p className="text-[11px] text-gray-500 truncate leading-tight dir-rtl flex-1">
                                      {lastThreadItem.sender === "admin" && (
                                        <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb] inline ml-1" />
                                      )}
                                      {lastThreadItem.text}
                                    </p>
                                    {isPending && (
                                      <span className="w-5 h-5 bg-[#25d366] text-white font-black text-[10px] rounded-full flex items-center justify-center shrink-0 shadow-xs">
                                        1
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* LEFT CHAT WINDOW: Authentic WhatsApp Active Thread (8 Columns in RTL) */}
                    <div className="md:col-span-8 flex flex-col h-full bg-[#efeae2] relative border-r border-gray-200">
                      {activeMsg ? (
                        <>
                          {/* Chat Header (WhatsApp Bar) */}
                          <div className="p-3 bg-[#f0f2f5] border-b border-gray-200 flex items-center justify-between shadow-2xs z-10">
                            <div className="flex items-center gap-3">
                              <div className="relative">
                                <div className="w-10 h-10 rounded-full bg-teal-800 text-white font-black text-xs flex items-center justify-center shadow-xs ring-2 ring-emerald-300">
                                  {activeMsg.userName ? activeMsg.userName.slice(0, 2).toUpperCase() : "US"}
                                </div>
                                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="font-black text-sm text-gray-900">{activeMsg.userName}</h3>
                                  <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                                    مستوى {activeMsg.userLevel || 1}
                                  </span>
                                  <span className="text-[10px] font-bold bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full">
                                    {activeMsg.category}
                                  </span>
                                </div>
                                <p className="text-[10px] text-emerald-700 font-extrabold text-right">
                                  متصل الآن • {activeMsg.userEmail}
                                </p>
                              </div>
                            </div>

                            {/* WhatsApp Header Tools */}
                            <div className="flex items-center gap-2 text-gray-600">
                              <button
                                type="button"
                                className="p-2 hover:bg-gray-200 rounded-full transition-all cursor-pointer text-gray-600"
                                title="مكالمة صوتية (WhatsApp Call)"
                              >
                                <Phone className="w-4 h-4 text-emerald-700" />
                              </button>
                              <button
                                type="button"
                                className="p-2 hover:bg-gray-200 rounded-full transition-all cursor-pointer text-gray-600"
                                title="مكالمة فيديو"
                              >
                                <Video className="w-4 h-4 text-emerald-700" />
                              </button>
                              <div className="h-4 w-px bg-gray-300 mx-1" />
                              <button
                                type="button"
                                onClick={() => handleDeleteSupportMessage(activeMsg.id)}
                                className="p-2 text-rose-600 hover:bg-rose-100 rounded-full transition-all cursor-pointer flex items-center gap-1 text-xs font-bold"
                                title="حذف المحادثة"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Conversation Subject & Meta Banner */}
                          <div className="bg-[#fff8e5] border-b border-[#ffeeba] px-4 py-1.5 text-xs flex items-center justify-between text-[#856404]">
                            <span className="font-black truncate">📌 الموضوع: {activeMsg.subject}</span>
                            <span className="text-[10px] font-mono shrink-0">
                              تاريخ البدء: {new Date(activeMsg.createdAt).toLocaleDateString()}
                            </span>
                          </div>

                          {/* WhatsApp Chat Wall & Bubbles */}
                          <div 
                            className="flex-1 p-4 overflow-y-auto space-y-3.5 scrollbar-thin relative"
                            style={{
                              backgroundColor: "#efeae2",
                              backgroundImage: `radial-gradient(#00a884 0.4px, transparent 0.4px)`,
                              backgroundSize: "24px 24px",
                              opacity: 0.98
                            }}
                          >
                            {/* Centered Date Badge */}
                            <div className="text-center my-2">
                              <span className="bg-white/90 text-gray-600 text-[10px] font-bold px-3 py-1 rounded-md shadow-2xs border border-gray-200/80">
                                {new Date(activeMsg.createdAt).toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                              </span>
                            </div>

                            {(activeMsg.thread && activeMsg.thread.length > 0 ? activeMsg.thread : [
                              { id: "m1", sender: "user" as const, senderName: activeMsg.userName, text: activeMsg.content, createdAt: activeMsg.createdAt },
                              ...(activeMsg.reply ? [{ id: "m2", sender: "admin" as const, senderName: "مدير الأكاديمية", text: activeMsg.reply, createdAt: activeMsg.repliedAt || activeMsg.createdAt }] : [])
                            ]).map((item) => {
                              const isAdmin = item.sender === "admin";
                              return (
                                <div
                                  key={item.id}
                                  className={`flex flex-col ${isAdmin ? "items-start" : "items-end"}`}
                                >
                                  <div
                                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-3 shadow-xs space-y-1 relative ${
                                      isAdmin
                                        ? "bg-[#dcf8c6] border border-[#b2e59e] text-[#0b141a] rounded-tr-none shadow-xs"
                                        : "bg-white border border-gray-200 text-[#0b141a] rounded-tl-none shadow-xs"
                                    }`}
                                  >
                                    {/* Bubble Header */}
                                    <div className="flex items-center justify-between gap-4 border-b border-black/5 pb-1">
                                      <span className={`text-[10px] font-black ${isAdmin ? "text-emerald-900" : "text-gray-700"}`}>
                                        {item.senderName}
                                      </span>
                                      <span className="text-[9px] text-gray-400 font-mono">
                                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                      </span>
                                    </div>

                                    {/* Message Text */}
                                    <p className="text-xs font-semibold whitespace-pre-wrap leading-relaxed text-right dir-rtl">
                                      {item.text}
                                    </p>

                                    {/* Status Icon for Admin */}
                                    {isAdmin && (
                                      <div className="flex items-center justify-end gap-1 pt-0.5 text-[9px] font-mono text-emerald-800">
                                        <span>تم التسليم</span>
                                        <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb]" />
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Quick Reply Presets Bar */}
                          <div className="bg-[#f0f2f5] border-t border-gray-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                            <span className="text-[10px] font-black text-gray-500 shrink-0 pr-1">رد سريع:</span>
                            {[
                              "أهلاً بك! تم التفعيل بنجاح 👍",
                              "تم استلام استفسارك، نتمنى لك التوفيق 🌟",
                              "يرجى تحديث الصفحة لتطبيقه مباشرة 🔄",
                              "شكراً لتواصلك معنا في الأكاديمية 🌹"
                            ].map((chipText, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => setReplyInputText({ ...replyInputText, [activeMsg.id]: chipText })}
                                className="px-3 py-1 bg-white hover:bg-emerald-500 hover:text-white text-gray-700 text-[10px] font-extrabold rounded-full whitespace-nowrap transition-all border border-gray-300 shadow-2xs cursor-pointer"
                              >
                                {chipText}
                              </button>
                            ))}
                          </div>

                          {/* WhatsApp Reply Bottom Bar */}
                          <div className="p-3 bg-[#f0f2f5] border-t border-gray-200 flex items-center gap-2">
                            <button
                              type="button"
                              className="p-2 text-gray-500 hover:text-emerald-700 hover:bg-gray-200 rounded-full transition-all cursor-pointer shrink-0"
                              title="إضافة ملصق / إيموجي"
                            >
                              <Smile className="w-5 h-5" />
                            </button>

                            <button
                              type="button"
                              className="p-2 text-gray-500 hover:text-emerald-700 hover:bg-gray-200 rounded-full transition-all cursor-pointer shrink-0"
                              title="إرفاق ملف أو صورة"
                            >
                              <Paperclip className="w-5 h-5" />
                            </button>

                            <textarea
                              rows={1}
                              placeholder="اكتب رسالتك على الواتساب (اضغط Enter للإرسال)..."
                              value={replyInputText[activeMsg.id] ?? ""}
                              onChange={(e) => setReplyInputText({ ...replyInputText, [activeMsg.id]: e.target.value })}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                  e.preventDefault();
                                  if (replyInputText[activeMsg.id]?.trim()) {
                                    handleSendReply(activeMsg.id);
                                    setReplyInputText((prev) => ({ ...prev, [activeMsg.id]: "" }));
                                  }
                                }
                              }}
                              className="flex-1 bg-white border border-gray-300 rounded-2xl px-4 py-2 text-xs font-semibold focus:outline-none focus:border-[#00a884] focus:ring-1 focus:ring-[#00a884] resize-none max-h-24 shadow-2xs"
                            />

                            <button
                              type="button"
                              onClick={async () => {
                                await handleSendReply(activeMsg.id);
                                setReplyInputText((prev) => ({ ...prev, [activeMsg.id]: "" }));
                              }}
                              disabled={replySubmittingId === activeMsg.id || !replyInputText[activeMsg.id]?.trim()}
                              className="w-10 h-10 bg-[#00a884] hover:bg-[#008f70] disabled:bg-gray-300 text-white rounded-full flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer shrink-0"
                              title="إرسال عبر الواتساب"
                            >
                              <Send className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3 text-gray-400 bg-[#efeae2]">
                          <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-md">
                            <MessageSquare className="w-8 h-8 text-emerald-600" />
                          </div>
                          <h3 className="font-extrabold text-sm text-gray-800">اختر محادثة طالب من القائمة البداية</h3>
                          <p className="text-xs text-gray-500 max-w-xs">
                            تظهر الأسماء والرسائل المعلقة على اليمين. اختر أي محادثة للرد الفوري بأسلوب الواتساب.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* Standard Cards View Option */
                  <div className="p-6 space-y-4">
                    {filteredMsgs.length === 0 ? (
                      <div className="py-10 text-center text-gray-400 space-y-2">
                        <Inbox className="w-12 h-12 mx-auto text-gray-300" />
                        <p className="text-xs font-bold text-gray-600">لا توجد رسائل مطابقة حالياً.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 max-h-[600px] overflow-y-auto pr-1 scrollbar-thin">
                        {filteredMsgs.map((msg) => (
                          <div
                            key={msg.id}
                            className={`border rounded-2xl p-4 sm:p-5 space-y-3.5 transition-all ${
                              msg.status === "pending"
                                ? "bg-amber-50/40 border-amber-300 shadow-xs"
                                : "bg-white border-gray-200"
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200/80 pb-3">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-extrabold text-sm text-gray-900">{msg.userName}</span>
                                  <span className="text-xs text-gray-500 font-mono">({msg.userEmail})</span>
                                  <span className="bg-emerald-100 text-emerald-900 text-[10px] font-black px-2 py-0.5 rounded-md">
                                    مستوى {msg.userLevel || 1}
                                  </span>
                                  <span className="bg-gray-100 text-gray-800 text-[10px] font-bold px-2 py-0.5 rounded-md">
                                    {msg.category}
                                  </span>
                                </div>
                                <h3 className="font-black text-gray-900 text-sm">{msg.subject}</h3>
                              </div>

                              <div className="flex items-center gap-3 self-start sm:self-center">
                                <span className="text-[10px] font-mono text-gray-400">
                                  {new Date(msg.createdAt).toLocaleString()}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSupportMessage(msg.id)}
                                  className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                                  title="حذف الرسالة"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            <div className="space-y-2 pt-1">
                              <span className="text-[11px] font-black text-gray-700 block">سجل المحادثة المحفوظ في السيرفر:</span>
                              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                {(msg.thread && msg.thread.length > 0 ? msg.thread : [
                                  { id: "m1", sender: "user" as const, senderName: msg.userName, text: msg.content, createdAt: msg.createdAt },
                                  ...(msg.reply ? [{ id: "m2", sender: "admin" as const, senderName: "مدير الأكاديمية", text: msg.reply, createdAt: msg.repliedAt || msg.createdAt }] : [])
                                ]).map((item) => (
                                  <div
                                    key={item.id}
                                    className={`p-3 rounded-xl text-xs font-medium space-y-1 ${
                                      item.sender === "admin"
                                        ? "bg-emerald-50 border border-emerald-200/80 mr-4 text-emerald-950"
                                        : "bg-[#FAF9F5] border border-gray-200/80 ml-4 text-gray-800"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between text-[10px] font-bold border-b border-black/5 pb-0.5">
                                      <span className={item.sender === "admin" ? "text-emerald-900 font-black" : "text-gray-700 font-extrabold"}>
                                        {item.senderName}
                                      </span>
                                      <span className="text-[9px] text-gray-400 font-mono">
                                        {new Date(item.createdAt).toLocaleString()}
                                      </span>
                                    </div>
                                    <p className="whitespace-pre-wrap leading-relaxed">{item.text}</p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-2 pt-2 border-t border-gray-100">
                              <div className="flex flex-col sm:flex-row items-stretch gap-2 pt-1">
                                <textarea
                                  rows={2}
                                  placeholder="اكتب رد مدير الأكاديمية للمستخدم..."
                                  value={replyInputText[msg.id] ?? ""}
                                  onChange={(e) => setReplyInputText({ ...replyInputText, [msg.id]: e.target.value })}
                                  className="flex-1 bg-white border border-gray-300 rounded-xl p-3 text-xs font-semibold focus:outline-none focus:border-emerald-600 resize-none"
                                />
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await handleSendReply(msg.id);
                                    setReplyInputText((prev) => ({ ...prev, [msg.id]: "" }));
                                  }}
                                  disabled={replySubmittingId === msg.id || !replyInputText[msg.id]?.trim()}
                                  className="py-2.5 px-5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-gray-200 disabled:text-gray-400 text-white font-black text-xs rounded-xl shadow-xs transition-all active:scale-98 shrink-0 flex items-center justify-center gap-1.5 cursor-pointer self-end sm:self-stretch"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                  <span>{replySubmittingId === msg.id ? "جاري الإرسال..." : "إرسال الرد للمستخدم"}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
            </div>
          )}

          {/* PAGE TAB 3: USERS & STUDENTS DIRECTORY */}
          {adminPageTab === "users" && (
            <div className="space-y-6">

              {/* BACKUP & MIGRATION CARD (EXPORT / IMPORT USERS FILE) */}
              <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 border border-emerald-700/60 rounded-2xl p-4 text-white shadow-sm space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">💾</span>
                      <h3 className="text-sm font-black text-white">
                        حفظ واسترجاع بيانات وجيميلات كافة المستخدمين (نقل السيرفرات)
                      </h3>
                      <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[9px] font-black px-2 py-0.5 rounded-full">
                        Server Migration Ready 🚀
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-100/90 font-medium">
                      يمكنك تحميل ملف يحتوي على جيميلات ومعلومات جميع المستخدمين والاحتفاظ به، أو استيراده في أي سيرفر جديد ليتم التعرف تلقائياً على إيميلات وحسابات المستخدمين القدامى فور تسجيل الدخول.
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => exportUsersToJSONFile(stats?.users || [])}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-2xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>📥 تصدير ملف JSON الكامل</span>
                    </button>

                    <button
                      onClick={() => exportUsersToCSVFile(stats?.users || [])}
                      className="px-3 py-2 bg-teal-700 hover:bg-teal-600 text-white rounded-xl text-xs font-black shadow-2xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>📊 تصدير الجيميلات (CSV)</span>
                    </button>

                    <label className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black shadow-2xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer">
                      <span>{isImportingUsers ? "جاري الاستيراد..." : "📤 استيراد ملف JSON إلى السيرفر"}</span>
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleImportUsersFile}
                        disabled={isImportingUsers}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {importStatusMsg && (
                  <div className="p-2.5 rounded-xl bg-white/10 border border-white/20 text-xs font-extrabold text-amber-200 animate-fade-in text-center dir-rtl">
                    {importStatusMsg}
                  </div>
                )}
              </div>

              {/* Filtering and Searching tools */}
          <div className="bg-[#FAF9F5] border border-border-beige p-4 rounded-2xl flex flex-col sm:flex-row items-center gap-4">
            
            {/* Search Input */}
            <div className="relative w-full sm:flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-warm-gray w-4 h-4" />
              <input 
                type="text"
                placeholder="Search students by name or email... • بحث باسم المستخدم أو البريد"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-border-soft rounded-xl text-xs sm:text-sm font-semibold text-text-dark focus:outline-none focus:border-brand-sage focus:ring-1 focus:ring-brand-sage"
              />
            </div>

            {/* Level Filter Dropdown */}
            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <span className="text-xs font-black text-text-charcoal shrink-0">Level Filter:</span>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="flex-1 sm:w-40 bg-white border border-border-soft px-3 py-2.5 rounded-xl text-xs font-bold text-text-charcoal focus:outline-none focus:border-brand-sage"
              >
                <option value="all">All Levels (كل الفئات)</option>
                <option value="1">Level 1 (مستوى ١)</option>
                <option value="2">Level 2 (مستوى ٢)</option>
                <option value="3">Level 3 (مستوى ٣)</option>
                <option value="4">Level 4 (مستوى ٤)</option>
                <option value="5">Level 5+ (مستوى ٥ فما فوق)</option>
              </select>
            </div>

          </div>

          {/* Users Table / List */}
          <div className="bg-white border border-border-soft rounded-2xl overflow-hidden shadow-xs">
            <div className="px-4 py-3.5 bg-gray-50/50 border-b border-border-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-xs font-black text-text-dark uppercase tracking-wider block">
                  Student Enrollment List ({filteredUsers.length} Users shown)
                </span>
                <p className="text-[10px] text-text-warm-gray font-bold">
                  ملاحظة: المستخدمون القدامى المسجلون سابقاً لهم تصريح دائم تلقائياً.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={isRefreshing}
                  onClick={handleBulkGrantPermanentAccess}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-extrabold text-[11px] transition-all active:scale-95 shadow-2xs flex items-center gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                  <span>منح تصريح دائم لكافة الحسابات الحالية</span>
                </button>
                <span className="text-[10px] font-black text-brand-sage-dark bg-brand-sage-light/50 px-2.5 py-1 rounded-full hidden md:inline-block">
                  Database Synced
                </span>
              </div>
            </div>

            {filteredUsers.length === 0 ? (
              <div className="p-12 text-center text-text-warm-gray space-y-1">
                <Users className="w-10 h-10 text-gray-300 mx-auto" />
                <p className="text-sm font-bold">No students found matching current filters.</p>
                <p className="text-xs">لم يتم العثور على متعلمين يطابقون خيارات البحث الحالية.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border-soft bg-gray-50/30 text-[10px] font-black uppercase text-text-warm-gray tracking-wider">
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">License Status / الترخيص</th>
                      <th className="py-3 px-4">English Progress</th>
                      <th className="py-3 px-4 text-center">Visits</th>
                      <th className="py-3 px-4">Registered Date</th>
                      <th className="py-3 px-4">Last Activity</th>
                      <th className="py-3 px-4 text-right">Actions / إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-soft text-xs font-semibold text-text-charcoal">
                    {filteredUsers.map((user) => {
                      const { level, xpInCurrentLevel, xpNeededForNextLevel } = calculateLevelFromXP(user.userXP);
                      const isIori = 
                        (user.displayName || "").toLowerCase().includes("iori") || 
                        (user.email || "").toLowerCase().includes("iori");
                      
                      return (
                        <tr key={user.uid} className="hover:bg-gray-50/50 transition-colors">
                          {/* Student Info */}
                          <td className="py-4 px-4 flex items-center gap-3">
                            {user.photoURL ? (
                              <img 
                                src={user.photoURL} 
                                alt={user.displayName || "S"} 
                                className="w-8.5 h-8.5 rounded-full border border-gray-200 shrink-0"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="w-8.5 h-8.5 rounded-full bg-brand-sage/10 text-brand-sage flex items-center justify-center text-xs font-black shrink-0">
                                {user.displayName ? user.displayName[0].toUpperCase() : "S"}
                              </div>
                            )}
                            <div className="space-y-0.5 min-w-0">
                              <p className="font-extrabold text-text-dark text-xs sm:text-sm truncate max-w-[160px] md:max-w-[200px]">
                                {user.displayName || "Anonymous Student"}
                              </p>
                              <p className="text-[10px] text-text-warm-gray font-mono flex items-center gap-1">
                                <Mail className="w-3 h-3 text-text-warm-gray/70 shrink-0" />
                                <span className="truncate max-w-[160px] md:max-w-[200px]">{user.email || "No email"}</span>
                              </p>
                            </div>
                          </td>

                          {/* License Status & Access Controls */}
                          <td className="py-4 px-4 text-xs font-semibold">
                            {user.hasLicense || user.email === "ahmedkangooni18@gmail.com" ? (
                              <div className="space-y-1">
                                <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-900 border border-emerald-300 px-2.5 py-0.5 rounded-md font-black text-[10px]">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>مُفعّل (تصريح دائم)</span>
                                </span>
                                {user.licenseKey && (
                                  <span className="block text-[9px] font-mono font-bold text-text-warm-gray">
                                    كود: {user.licenseKey}
                                  </span>
                                )}
                                {user.email !== "ahmedkangooni18@gmail.com" && (
                                  <button
                                    disabled={actionLoadingId === user.uid}
                                    onClick={() => handleToggleDirectAccess(user, false)}
                                    className="block px-2 py-0.5 text-rose-600 hover:text-rose-800 hover:underline text-[9px] font-bold transition-all cursor-pointer"
                                  >
                                    إلغاء التفعيل
                                  </button>
                                )}
                              </div>
                            ) : user.isTrial && user.trialDaysLeft !== null && user.trialDaysLeft > 0 ? (
                              <div className="space-y-1.5">
                                <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-950 border border-amber-300 px-2.5 py-1 rounded-md font-black text-[10px]">
                                  <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                                  <span>تجريبي: متبقي {user.trialDaysLeft} يوماً</span>
                                </span>
                                <div className="flex items-center gap-1 flex-wrap">
                                  <button
                                    disabled={actionLoadingId === user.uid}
                                    onClick={() => handleToggleDirectAccess(user, true)}
                                    className="px-2 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[9px] font-black transition-all active:scale-95 shadow-2xs cursor-pointer"
                                  >
                                    {actionLoadingId === user.uid ? "..." : "تفعيل دائم"}
                                  </button>
                                  <button
                                    disabled={actionLoadingId === user.uid}
                                    onClick={() => handleGrantTrial(user, 30)}
                                    className="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[9px] font-black transition-all active:scale-95 shadow-2xs cursor-pointer"
                                  >
                                    تجديد 30 يوم
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-1.5">
                                <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-900 border border-rose-300 px-2.5 py-1 rounded-md font-black text-[10px]">
                                  <Lock className="w-3.5 h-3.5 text-rose-600" />
                                  <span>مقفل (يحتاج كود/تصريح)</span>
                                </span>
                                <div className="flex items-center gap-1 flex-wrap">
                                  <button
                                    disabled={actionLoadingId === user.uid}
                                    onClick={() => handleToggleDirectAccess(user, true)}
                                    className="px-2 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[9px] font-black transition-all active:scale-95 shadow-2xs cursor-pointer"
                                  >
                                    {actionLoadingId === user.uid ? "..." : "تفعيل دائم"}
                                  </button>
                                  <button
                                    disabled={actionLoadingId === user.uid}
                                    onClick={() => handleGrantTrial(user, 30)}
                                    className="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[9px] font-black transition-all active:scale-95 shadow-2xs cursor-pointer"
                                  >
                                    منح 30 يوم
                                  </button>
                                  <button
                                    disabled={actionLoadingId === user.uid}
                                    onClick={() => handleApproveUserWithCustomDays(user)}
                                    className="px-2 py-1 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-[9px] font-black transition-all active:scale-95 shadow-2xs cursor-pointer"
                                    title="تحديد عدد أيام مخصص"
                                  >
                                    تحديد أمد مخصص ⏱️
                                  </button>
                                </div>
                              </div>
                            )}
                          </td>

                          {/* XP, Level, CEFR Tier & Active Stage */}
                          <td className="py-4 px-4">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[10px] font-black bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-lg shrink-0">
                                  Lvl {level}
                                </span>
                                <span className="text-[10px] font-black bg-indigo-100 text-indigo-900 border border-indigo-200 px-2 py-0.5 rounded-lg uppercase shrink-0">
                                  CEFR: {user.selectedLevelId || 'a1'}
                                </span>
                                <span className="text-[10px] font-black bg-emerald-100 text-emerald-900 border border-emerald-200 px-2 py-0.5 rounded-lg shrink-0">
                                  Phase {user.activeLessonPhase || 1}/5
                                </span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-[10px] font-black text-text-dark">
                                  {user.userXP} XP total
                                </span>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  {/* progress bar */}
                                  <div className="w-16 bg-gray-100 h-1 rounded-full overflow-hidden shrink-0">
                                    <div 
                                      className="h-full bg-amber-500 rounded-full"
                                      style={{ width: `${Math.round((xpInCurrentLevel / xpNeededForNextLevel) * 100)}%` }}
                                    />
                                  </div>
                                  <span className="text-[8px] font-mono font-bold text-text-warm-gray">
                                    {xpInCurrentLevel}/{xpNeededForNextLevel} XP
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Login / Visit Count */}
                          <td className="py-4 px-4 text-center font-mono">
                            <span className="inline-flex items-center justify-center bg-teal-50 text-teal-800 px-2.5 py-1 rounded-full font-black text-[11px] min-w-[32px] border border-teal-100">
                              {user.loginCount || 1}
                            </span>
                          </td>

                          {/* Registration Date */}
                          <td className="py-4 px-4 text-text-warm-gray font-medium text-[11px]">
                            {user.createdAt ? (
                              <div className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-text-warm-gray/60 shrink-0" />
                                <span>{new Date(user.createdAt).toLocaleDateString()}</span>
                              </div>
                            ) : (
                              <span className="text-gray-300 italic">Pre-analytics</span>
                            )}
                          </td>

                          {/* Last Active Date */}
                          <td className="py-4 px-4 text-text-charcoal font-bold text-[11px]">
                            {user.lastLoginAt || user.updatedAt ? (
                              <div className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                <span>{new Date(user.lastLoginAt || user.updatedAt || "").toLocaleString()}</span>
                              </div>
                            ) : (
                              <span className="text-gray-300 italic">No activity yet</span>
                            )}
                          </td>

                          {/* Quick Admin Actions */}
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              {user.email && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenGmailCompose([user.email!], "اشترك في الدورة الكاملة - أكاديمية A1 للغة الإنجليزية 🎓", `أهلاً بك ${user.displayName || "عزيزي الطالب"}،\n\nندعوك للاشتراك ومتابعة دروسك في الدورة الشاملة لتعلم اللغة الإنجليزية في أكاديمية A1.\nستحصل على تدريب تفاعلي كامل لتطوير مهارات النطق والاستماع.\n\nرابط المنصة للدخول المباشر:\nhttps://ais-pre-kymi7ancjnbfwgomq7bis5-170894706069.europe-west2.run.app\n\nنتمنى لك التوفيق والنجاح!`)}
                                  className="px-2 py-1 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-lg text-[10px] font-black transition-all active:scale-95 shadow-2xs flex items-center gap-1 cursor-pointer border border-blue-400"
                                  title="إرسال رسالة 'اشترك في الدورة' عبر Gmail"
                                >
                                  <Mail className="w-3 h-3 text-blue-200" />
                                  <span>إيميل (Gmail) ✉️</span>
                                </button>
                              )}
                              {isIori && (
                                <button
                                  disabled={actionLoadingId !== null}
                                  onClick={() => handleSetUserXP(user.uid, 813)}
                                  className="px-2 py-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg text-[10px] font-black transition-all active:scale-95 shadow-xs border border-amber-400 hover:brightness-105"
                                >
                                  {actionLoadingId === user.uid ? "..." : "Set Lvl 5 (813 XP) • لفل ٥"}
                                </button>
                              )}
                              <button
                                disabled={actionLoadingId !== null}
                                onClick={() => handleSetUserXP(user.uid, user.userXP + 100)}
                                className="px-1.5 py-1 bg-gray-50 hover:bg-amber-100 text-text-charcoal rounded-md text-[9px] font-black transition-all border border-gray-200"
                                title="+100 XP"
                              >
                                +100
                              </button>
                              <button
                                disabled={actionLoadingId !== null}
                                onClick={() => handleSetUserXP(user.uid, user.userXP + 1000)}
                                className="px-1.5 py-1 bg-gray-50 hover:bg-amber-200 text-text-charcoal rounded-md text-[9px] font-black transition-all border border-gray-200"
                                title="+1000 XP"
                              >
                                +1k
                              </button>
                              <button
                                disabled={actionLoadingId !== null}
                                onClick={() => {
                                  const val = prompt("Enter target XP amount:", String(user.userXP));
                                  if (val !== null) {
                                    const parsed = parseInt(val, 10);
                                    if (!isNaN(parsed) && parsed >= 0) {
                                      handleSetUserXP(user.uid, parsed);
                                    }
                                  }
                                }}
                                className="px-1.5 py-1 bg-gray-50 hover:bg-gray-100 text-text-charcoal rounded-md text-[9px] font-bold transition-all border border-gray-200"
                                title="Custom XP"
                              >
                                Custom
                              </button>
                              {user.email !== "ahmedkangooni18@gmail.com" && (
                                <button
                                  disabled={actionLoadingId !== null}
                                  onClick={() => handleDeleteUserAccount(user)}
                                  className="p-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-md text-[9px] font-bold transition-all border border-rose-200 cursor-pointer"
                                  title="حذف حساب الطالب"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          </div>
          )}

          {/* PAGE TAB: PERMANENT & TRIAL STUDENT SEGMENTS */}
          {adminPageTab === "segments" && (
            <div className="space-y-6 dir-rtl text-right animate-fade-in">
              {/* Header Banner */}
              <div className="bg-gradient-to-r from-amber-900 via-amber-950 to-slate-900 text-white rounded-3xl p-6 shadow-md border border-amber-500/30 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/30 border border-amber-300/40 flex items-center justify-center text-2xl shrink-0">
                      👑
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase bg-amber-400/20 text-amber-200 px-2.5 py-0.5 rounded-full border border-amber-300/30">
                        Student License Segmentation Center
                      </span>
                      <h2 className="text-xl font-black text-white mt-1">
                        قسم الطلاب الدائمين والطلاب التجريبيين
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="bg-amber-500/20 border border-amber-400/30 p-2.5 rounded-2xl flex items-center gap-2">
                      <Crown className="w-4 h-4 text-amber-300" />
                      <span className="text-xs font-bold text-amber-100">دائمين:</span>
                      <span className="bg-amber-400 text-amber-950 font-black text-xs px-2.5 py-0.5 rounded-xl">
                        {permanentStudentsList.length} طالب
                      </span>
                    </div>

                    <div className="bg-amber-500/20 border border-amber-400/30 p-2.5 rounded-2xl flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-300" />
                      <span className="text-xs font-bold text-amber-100">تجريبيين:</span>
                      <span className="bg-amber-300 text-amber-950 font-black text-xs px-2.5 py-0.5 rounded-xl">
                        {trialStudentsList.length} طالب
                      </span>
                    </div>

                    <div className="bg-white/10 border border-white/20 p-2.5 rounded-2xl flex items-center gap-2">
                      <Lock className="w-4 h-4 text-gray-300" />
                      <span className="text-xs font-bold text-white">غير مفعلين:</span>
                      <span className="bg-gray-200 text-gray-900 font-black text-xs px-2.5 py-0.5 rounded-xl">
                        {unactivatedStudentsList.length} طالب
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-amber-100/90 leading-relaxed font-medium">
                  لوحة مخصصة لإدارة وفصل الطلاب بحسب نوع اشتراكهم وترخيصهم. يمكنك ترقية الطلاب التجريبيين إلى طلاب دائمين بنقرة واحدة، أو تمديد فترة التجربة، أو مراسلتهم بالبريد الإلكتروني المباشر.
                </p>
              </div>

              {/* Sub-Tab Navigation Bar & Search Input */}
              <div className="bg-white border-2 border-amber-100 rounded-3xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  {/* Segment Tabs Buttons */}
                  <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 scrollbar-none">
                    <button
                      type="button"
                      onClick={() => setStudentSegmentTab("permanent")}
                      className={`px-5 py-3 rounded-2xl font-black text-xs transition-all flex items-center gap-2 cursor-pointer border whitespace-nowrap ${
                        studentSegmentTab === "permanent"
                          ? "bg-amber-600 text-white border-amber-700 shadow-sm ring-2 ring-amber-300 scale-[1.01]"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-amber-50"
                      }`}
                    >
                      <Crown className="w-4 h-4 text-amber-200" />
                      <span>👑 الطلاب الدائمون ({permanentStudentsList.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStudentSegmentTab("trial")}
                      className={`px-5 py-3 rounded-2xl font-black text-xs transition-all flex items-center gap-2 cursor-pointer border whitespace-nowrap ${
                        studentSegmentTab === "trial"
                          ? "bg-amber-600 text-white border-amber-700 shadow-sm ring-2 ring-amber-300 scale-[1.01]"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-amber-50"
                      }`}
                    >
                      <Clock className="w-4 h-4 text-amber-200" />
                      <span>⏳ الطلاب التجريبيون ({trialStudentsList.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStudentSegmentTab("unactivated")}
                      className={`px-5 py-3 rounded-2xl font-black text-xs transition-all flex items-center gap-2 cursor-pointer border whitespace-nowrap ${
                        studentSegmentTab === "unactivated"
                          ? "bg-slate-800 text-white border-slate-900 shadow-sm ring-2 ring-slate-400 scale-[1.01]"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      <Lock className="w-4 h-4 text-gray-300" />
                      <span>🔒 غير المفعلين ({unactivatedStudentsList.length})</span>
                    </button>
                  </div>

                  {/* Search Input Box */}
                  <div className="relative w-full md:w-72">
                    <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="ابحث بالاسم، الإيميل، أو الكود..."
                      value={segmentSearchQuery}
                      onChange={(e) => setSegmentSearchQuery(e.target.value)}
                      className="w-full pr-10 pl-4 py-2.5 bg-gray-50 border-2 border-gray-200 focus:border-amber-600 focus:bg-white rounded-2xl text-xs font-bold text-gray-900 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Display Selected Segment Content */}
                {studentSegmentTab === "permanent" && (
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                      <span className="text-xs font-black text-amber-950 flex items-center gap-2">
                        <Crown className="w-4 h-4 text-amber-600" />
                        <span>قائمة الطلاب الحاصلين على تصريح دائم مدى الحياة:</span>
                      </span>
                      <span className="text-[10px] font-bold text-gray-500">
                        إجمالي النتائج: {permanentStudentsList.filter(u => 
                          !segmentSearchQuery.trim() ||
                          (u.displayName || "").toLowerCase().includes(segmentSearchQuery.toLowerCase()) ||
                          (u.email || "").toLowerCase().includes(segmentSearchQuery.toLowerCase()) ||
                          (u.licenseKey || "").toLowerCase().includes(segmentSearchQuery.toLowerCase())
                        ).length} طالب
                      </span>
                    </div>

                    {permanentStudentsList.filter(u => 
                      !segmentSearchQuery.trim() ||
                      (u.displayName || "").toLowerCase().includes(segmentSearchQuery.toLowerCase()) ||
                      (u.email || "").toLowerCase().includes(segmentSearchQuery.toLowerCase()) ||
                      (u.licenseKey || "").toLowerCase().includes(segmentSearchQuery.toLowerCase())
                    ).length === 0 ? (
                      <div className="p-8 text-center bg-amber-50/50 rounded-2xl border border-amber-200/60 space-y-2">
                        <Crown className="w-10 h-10 text-amber-400 mx-auto" />
                        <p className="text-xs font-bold text-amber-950">لا يوجد طلاب دائمين يطابقون كلمة البحث.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {permanentStudentsList
                          .filter(u => 
                            !segmentSearchQuery.trim() ||
                            (u.displayName || "").toLowerCase().includes(segmentSearchQuery.toLowerCase()) ||
                            (u.email || "").toLowerCase().includes(segmentSearchQuery.toLowerCase()) ||
                            (u.licenseKey || "").toLowerCase().includes(segmentSearchQuery.toLowerCase())
                          )
                          .map((user) => (
                            <div key={user.uid} className="bg-gradient-to-br from-white via-amber-50/30 to-amber-100/40 border-2 border-amber-200 rounded-2xl p-4 shadow-2xs space-y-3 relative overflow-hidden">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                  {user.photoURL ? (
                                    <img src={user.photoURL} alt={user.displayName || "S"} className="w-10 h-10 rounded-full border-2 border-amber-300 shrink-0" referrerPolicy="no-referrer" />
                                  ) : (
                                    <div className="w-10 h-10 rounded-full bg-amber-500 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-xs">
                                      {user.displayName ? user.displayName[0].toUpperCase() : "S"}
                                    </div>
                                  )}
                                  <div className="space-y-0.5 min-w-0">
                                    <h4 className="font-extrabold text-gray-900 text-xs sm:text-sm truncate max-w-[160px]">
                                      {user.displayName || "طالب دائم"}
                                    </h4>
                                    <p className="text-[10px] font-mono text-gray-600 truncate max-w-[160px] dir-ltr text-right">
                                      {user.email || "بدون بريد"}
                                    </p>
                                  </div>
                                </div>

                                <span className="inline-flex items-center gap-1 bg-amber-500 text-white px-2.5 py-1 rounded-full font-black text-[10px] shadow-2xs shrink-0">
                                  <Crown className="w-3 h-3 text-amber-100" />
                                  <span>دائم 👑</span>
                                </span>
                              </div>

                              {user.licenseKey && (
                                <div className="bg-amber-100/80 border border-amber-300 rounded-xl px-3 py-1.5 flex items-center justify-between text-[10px] font-mono font-bold text-amber-950">
                                  <span>كود التفعيل:</span>
                                  <span className="text-amber-900 font-extrabold">{user.licenseKey}</span>
                                </div>
                              )}

                              <div className="flex items-center justify-between text-[10px] font-bold text-gray-500 pt-1 border-t border-amber-200/60">
                                <span>النقاط: {user.userXP} XP</span>
                                <span>الزيارات: {user.visitCount || 1}</span>
                              </div>

                              {/* Action Buttons */}
                              <div className="pt-2 flex items-center gap-2">
                                {user.email && (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenGmailCompose([user.email!], "نشكر اشتراكك في الدورة الكاملة - أكاديمية A1 للغة الإنجليزية 🎓", `أهلاً بك ${user.displayName || "عزيزي الطالب"}،\n\nنشكر تواصلك واشتراكك الدائم في أكاديمية A1 لتعلم اللغة الإنجليزية.\nيمكنك متابعة الدروس في أي وقت بالدخول إلى الحساب مباشرة.\n\nرابط المنصة:\nhttps://ais-pre-kymi7ancjnbfwgomq7bis5-170894706069.europe-west2.run.app`)}
                                    className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[11px] font-black transition-all active:scale-95 shadow-2xs flex items-center justify-center gap-1 cursor-pointer"
                                  >
                                    <Mail className="w-3.5 h-3.5 text-blue-200" />
                                    <span>مراسلة Gmail</span>
                                  </button>
                                )}

                                {user.email !== "ahmedkangooni18@gmail.com" && (
                                  <button
                                    disabled={actionLoadingId === user.uid}
                                    onClick={() => handleToggleDirectAccess(user, false)}
                                    className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-xl text-[11px] font-bold transition-all active:scale-95 cursor-pointer"
                                    title="إلغاء الترخيص الدائم"
                                  >
                                    إلغاء الترخيص
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )}

                {studentSegmentTab === "trial" && (
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                      <span className="text-xs font-black text-amber-950 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-600" />
                        <span>قائمة الطلاب في الفترة التجريبية المؤقتة:</span>
                      </span>
                      <span className="text-[10px] font-bold text-gray-500">
                        إجمالي النتائج: {trialStudentsList.filter(u => 
                          !segmentSearchQuery.trim() ||
                          (u.displayName || "").toLowerCase().includes(segmentSearchQuery.toLowerCase()) ||
                          (u.email || "").toLowerCase().includes(segmentSearchQuery.toLowerCase())
                        ).length} طالب
                      </span>
                    </div>

                    {trialStudentsList.filter(u => 
                      !segmentSearchQuery.trim() ||
                      (u.displayName || "").toLowerCase().includes(segmentSearchQuery.toLowerCase()) ||
                      (u.email || "").toLowerCase().includes(segmentSearchQuery.toLowerCase())
                    ).length === 0 ? (
                      <div className="p-8 text-center bg-amber-50/50 rounded-2xl border border-amber-200/60 space-y-2">
                        <Clock className="w-10 h-10 text-amber-400 mx-auto" />
                        <p className="text-xs font-bold text-amber-950">لا يوجد طلاب تجريبيين يطابقون كلمة البحث.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {trialStudentsList
                          .filter(u => 
                            !segmentSearchQuery.trim() ||
                            (u.displayName || "").toLowerCase().includes(segmentSearchQuery.toLowerCase()) ||
                            (u.email || "").toLowerCase().includes(segmentSearchQuery.toLowerCase())
                          )
                          .map((user) => (
                            <div key={user.uid} className="bg-white border-2 border-indigo-100 rounded-2xl p-4 shadow-2xs space-y-3 relative hover:border-amber-300 transition-all">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                  {user.photoURL ? (
                                    <img src={user.photoURL} alt={user.displayName || "S"} className="w-10 h-10 rounded-full border border-gray-200 shrink-0" referrerPolicy="no-referrer" />
                                  ) : (
                                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-black text-sm shrink-0">
                                      {user.displayName ? user.displayName[0].toUpperCase() : "S"}
                                    </div>
                                  )}
                                  <div className="space-y-0.5 min-w-0">
                                    <h4 className="font-extrabold text-gray-900 text-xs sm:text-sm truncate max-w-[160px]">
                                      {user.displayName || "طالب تجريبي"}
                                    </h4>
                                    <p className="text-[10px] font-mono text-gray-500 truncate max-w-[160px] dir-ltr text-right">
                                      {user.email || "بدون بريد"}
                                    </p>
                                  </div>
                                </div>

                                <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-950 border border-amber-300 px-2.5 py-1 rounded-full font-black text-[10px] shadow-2xs shrink-0">
                                  <Clock className="w-3 h-3 text-amber-600 animate-pulse" />
                                  <span>متبقي {user.trialDaysLeft ?? 7} يوماً</span>
                                </span>
                              </div>

                              <div className="flex items-center justify-between text-[10px] font-bold text-gray-500 pt-1 border-t border-gray-100">
                                <span>النقاط: {user.userXP} XP</span>
                                <span>الزيارات: {user.visitCount || 1}</span>
                              </div>

                              {/* Action Buttons */}
                              <div className="pt-2 space-y-2">
                                <button
                                  disabled={actionLoadingId === user.uid}
                                  onClick={() => handleToggleDirectAccess(user, true)}
                                  className="w-full py-2 px-3 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl text-[11px] font-black transition-all active:scale-95 shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <Crown className="w-3.5 h-3.5 text-amber-200" />
                                  <span>ترقية الآن إلى تصريح دائم 👑</span>
                                </button>

                                <div className="flex items-center gap-2">
                                  <button
                                    disabled={actionLoadingId === user.uid}
                                    onClick={() => handleGrantTrial(user, 30)}
                                    className="flex-1 py-1.5 px-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-950 border border-indigo-200 rounded-xl text-[10px] font-bold transition-all cursor-pointer"
                                  >
                                    تجديد 30 يوم ⏳
                                  </button>

                                  <button
                                    disabled={actionLoadingId === user.uid}
                                    onClick={() => handleGrantTrial(user, 7)}
                                    className="flex-1 py-1.5 px-2 bg-gray-50 hover:bg-gray-100 text-gray-800 border border-gray-200 rounded-xl text-[10px] font-bold transition-all cursor-pointer"
                                  >
                                    تمديد 7 أيام
                                  </button>

                                  {user.email && (
                                    <button
                                      type="button"
                                      onClick={() => handleOpenGmailCompose([user.email!], "تذكير: استكمل دروسك في أكاديمية A1 للغة الإنجليزية 🚀", `أهلاً بك ${user.displayName || "عزيزي الطالب"}،\n\nتنبيه بسيط بأن فترتك التجريبية قيد التفعيل حالياً.\nندعوك لاستكمال دروسك والتمتع بالتدريب التفاعلي اليوم.\n\nرابط الدخول المباشر:\nhttps://ais-pre-kymi7ancjnbfwgomq7bis5-170894706069.europe-west2.run.app`)}
                                      className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl text-[10px] font-bold transition-all cursor-pointer"
                                      title="إرسال تذكير Gmail"
                                    >
                                      <Mail className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )}

                {studentSegmentTab === "unactivated" && (
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                      <span className="text-xs font-black text-gray-900 flex items-center gap-2">
                        <Lock className="w-4 h-4 text-rose-600" />
                        <span>الحسابات غير المفعلة أو المنتهية الفترة التجريبية:</span>
                      </span>
                      <span className="text-[10px] font-bold text-gray-500">
                        إجمالي النتائج: {unactivatedStudentsList.filter(u => 
                          !segmentSearchQuery.trim() ||
                          (u.displayName || "").toLowerCase().includes(segmentSearchQuery.toLowerCase()) ||
                          (u.email || "").toLowerCase().includes(segmentSearchQuery.toLowerCase())
                        ).length} طالب
                      </span>
                    </div>

                    {unactivatedStudentsList.filter(u => 
                      !segmentSearchQuery.trim() ||
                      (u.displayName || "").toLowerCase().includes(segmentSearchQuery.toLowerCase()) ||
                      (u.email || "").toLowerCase().includes(segmentSearchQuery.toLowerCase())
                    ).length === 0 ? (
                      <div className="p-8 text-center bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
                        <Lock className="w-10 h-10 text-gray-300 mx-auto" />
                        <p className="text-xs font-bold text-gray-700">لا يوجد حسابات غير مفعلة تطابق كلمة البحث.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {unactivatedStudentsList
                          .filter(u => 
                            !segmentSearchQuery.trim() ||
                            (u.displayName || "").toLowerCase().includes(segmentSearchQuery.toLowerCase()) ||
                            (u.email || "").toLowerCase().includes(segmentSearchQuery.toLowerCase())
                          )
                          .map((user) => (
                            <div key={user.uid} className="bg-gray-50 border-2 border-gray-200 rounded-2xl p-4 space-y-3 relative">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-black text-sm shrink-0">
                                    {user.displayName ? user.displayName[0].toUpperCase() : "U"}
                                  </div>
                                  <div className="space-y-0.5 min-w-0">
                                    <h4 className="font-extrabold text-gray-900 text-xs sm:text-sm truncate max-w-[160px]">
                                      {user.displayName || "طالب غير مفعل"}
                                    </h4>
                                    <p className="text-[10px] font-mono text-gray-500 truncate max-w-[160px] dir-ltr text-right">
                                      {user.email || "بدون بريد"}
                                    </p>
                                  </div>
                                </div>

                                <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-900 border border-rose-300 px-2 py-0.5 rounded-full font-black text-[10px] shrink-0">
                                  <Lock className="w-3 h-3 text-rose-600" />
                                  <span>غير مفعل</span>
                                </span>
                              </div>

                              {/* Action Buttons */}
                              <div className="pt-2 flex items-center gap-2">
                                <button
                                  disabled={actionLoadingId === user.uid}
                                  onClick={() => handleToggleDirectAccess(user, true)}
                                  className="flex-1 py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-[11px] font-black transition-all active:scale-95 shadow-2xs cursor-pointer"
                                >
                                  تفعيل دائم 👑
                                </button>

                                <button
                                  disabled={actionLoadingId === user.uid}
                                  onClick={() => handleGrantTrial(user, 7)}
                                  className="py-2 px-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-[11px] font-black transition-all active:scale-95 shadow-2xs cursor-pointer"
                                >
                                  تجربة 7 أيام ⏳
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PAGE TAB: EMAIL GMAIL BROADCAST DISPATCHER */}
          {adminPageTab === "email" && (
            <div className="space-y-6 dir-rtl text-right animate-fade-in">
              {/* Header Banner */}
              <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 shadow-md border border-blue-500/30 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-blue-500/30 border border-blue-300/40 flex items-center justify-center text-2xl shrink-0">
                      ✉️
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase bg-blue-400/20 text-blue-200 px-2.5 py-0.5 rounded-full border border-blue-300/30">
                        Direct Gmail & Email Broadcast Center
                      </span>
                      <h2 className="text-xl font-black text-white mt-1">
                        مركز إرسال رسائل البريد الإلكتروني (Gmail) للطلاب
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 bg-white/10 p-2 rounded-2xl border border-white/20 shrink-0">
                    <span className="text-xs font-bold text-blue-100">إجمالي الطلاب بالبريد:</span>
                    <span className="bg-blue-500 text-white font-black text-xs px-3 py-1 rounded-xl shadow-xs">
                      {stats?.users.filter(u => u.email).length || 0} طالب
                    </span>
                  </div>
                </div>

                <p className="text-xs text-blue-100/90 leading-relaxed font-medium">
                  يمكنك من هنا إرسال رسائل بريد إلكتروني فورية كرسائل "اشترك في الدورة" أو تذكيرات الدرس لشخص واحد محدد، أو لجميع الطلاب المسجلين دفعة واحدة عبر تطبيق Gmail أو تطبيق البريد الخاص بك.
                </p>
              </div>

              {/* Email Composer Form Card */}
              <div className="bg-white border-2 border-indigo-100 rounded-3xl p-6 shadow-sm space-y-6">
                
                {/* Step 1: Select Recipients */}
                <div className="space-y-3">
                  <label className="text-xs font-black text-gray-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-600" />
                    <span>١. تحديد المستلمين (Recipients):</span>
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setEmailTargetType("all")}
                      className={`p-3.5 rounded-2xl border-2 text-xs font-black transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                        emailTargetType === "all"
                          ? "bg-indigo-50 border-indigo-600 text-indigo-950 shadow-xs"
                          : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      <span className="text-sm">👥 جميع الطلاب المسجلين</span>
                      <span className="text-[10px] font-bold text-indigo-700">({stats?.users.filter(u => u.email).length || 0} إيميل)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setEmailTargetType("selected")}
                      className={`p-3.5 rounded-2xl border-2 text-xs font-black transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                        emailTargetType === "selected"
                          ? "bg-indigo-50 border-indigo-600 text-indigo-950 shadow-xs"
                          : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      <span className="text-sm">☑️ تحديد طلاب محددين</span>
                      <span className="text-[10px] font-bold text-indigo-700">({selectedEmailUids.length} محددين)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setEmailTargetType("custom")}
                      className={`p-3.5 rounded-2xl border-2 text-xs font-black transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                        emailTargetType === "custom"
                          ? "bg-indigo-50 border-indigo-600 text-indigo-950 shadow-xs"
                          : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      <span className="text-sm">✏️ إدخال بريد مخصص يدوياً</span>
                      <span className="text-[10px] font-bold text-gray-500">شخص واحد</span>
                    </button>
                  </div>

                  {/* Conditional Recipient Pickers */}
                  {emailTargetType === "selected" && (
                    <div className="bg-indigo-50/50 border border-indigo-200 rounded-2xl p-4 space-y-3 animate-fade-in">
                      <div className="flex items-center justify-between gap-2 border-b border-indigo-200/80 pb-2">
                        <span className="text-xs font-black text-indigo-950">اختر الطلاب من القائمة:</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedEmailUids((stats?.users || []).filter(u => u.email).map(u => u.uid))}
                            className="px-2.5 py-1 bg-indigo-600 text-white text-[10px] font-extrabold rounded-lg hover:bg-indigo-700 transition-all cursor-pointer"
                          >
                            تحديد الكل ({stats?.users.filter(u => u.email).length || 0})
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedEmailUids([])}
                            className="px-2.5 py-1 bg-white text-gray-700 border border-gray-300 text-[10px] font-extrabold rounded-lg hover:bg-gray-100 transition-all cursor-pointer"
                          >
                            إلغاء التحديد
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1">
                        {(stats?.users || [])
                          .filter(u => u.email)
                          .map((u) => {
                            const isChecked = selectedEmailUids.includes(u.uid);
                            return (
                              <label
                                key={u.uid}
                                className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                                  isChecked ? "bg-white border-indigo-500 text-indigo-950 font-bold shadow-2xs" : "bg-white/60 border-gray-200 text-gray-700 hover:bg-white"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedEmailUids(prev => [...prev, u.uid]);
                                    } else {
                                      setSelectedEmailUids(prev => prev.filter(id => id !== u.uid));
                                    }
                                  }}
                                  className="w-4 h-4 accent-indigo-600 rounded"
                                />
                                <div className="truncate">
                                  <p className="truncate text-xs font-bold text-gray-900">{u.displayName || "طالب"}</p>
                                  <p className="truncate text-[10px] text-gray-500 font-mono">{u.email}</p>
                                </div>
                              </label>
                            );
                          })}
                      </div>
                    </div>
                  )}

                  {emailTargetType === "custom" && (
                    <div className="bg-indigo-50/50 border border-indigo-200 rounded-2xl p-4 space-y-2 animate-fade-in">
                      <label className="text-xs font-black text-indigo-950 block">أدخل بريد الشخص الذي تريد مراسلته:</label>
                      <input
                        type="email"
                        placeholder="example@gmail.com"
                        value={customEmailInput}
                        onChange={(e) => setCustomEmailInput(e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border-2 border-indigo-200 focus:border-indigo-600 rounded-xl text-xs font-mono font-bold text-gray-900 focus:outline-none dir-ltr"
                      />
                    </div>
                  )}
                </div>

                {/* Step 2: Templates Picker */}
                <div className="space-y-3 pt-2 border-t border-gray-100">
                  <label className="text-xs font-black text-gray-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>٢. القوالب الجاهزة للرسائل (Message Templates):</span>
                  </label>

                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                    <button
                      type="button"
                      onClick={() => applyEmailTemplate("subscribe")}
                      className={`px-4 py-2 rounded-xl text-xs font-black transition-all border whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                        emailTemplate === "subscribe"
                          ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-amber-50"
                      }`}
                    >
                      <span>🎓 اشترك في الدورة الكاملة</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => applyEmailTemplate("reminder")}
                      className={`px-4 py-2 rounded-xl text-xs font-black transition-all border whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                        emailTemplate === "reminder"
                          ? "bg-emerald-600 text-white border-emerald-700 shadow-xs"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-emerald-50"
                      }`}
                    >
                      <span>🚀 تذكير باستكمال الدروس</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => applyEmailTemplate("discount")}
                      className={`px-4 py-2 rounded-xl text-xs font-black transition-all border whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                        emailTemplate === "discount"
                          ? "bg-indigo-600 text-white border-indigo-700 shadow-xs"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-indigo-50"
                      }`}
                    >
                      <span>🎁 كود تفعيل خصم خاص</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => applyEmailTemplate("custom")}
                      className={`px-4 py-2 rounded-xl text-xs font-black transition-all border whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                        emailTemplate === "custom"
                          ? "bg-slate-800 text-white border-slate-900 shadow-xs"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-200"
                      }`}
                    >
                      <span>📝 كتابة رسالة مخصصة فارغة</span>
                    </button>
                  </div>
                </div>

                {/* Step 3: Message Subject & Content */}
                <div className="space-y-4 pt-2 border-t border-gray-100">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-gray-800 block">عنوان الرسالة (Email Subject):</label>
                    <input
                      type="text"
                      placeholder="أدخل عنوان الرسالة..."
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      className="w-full px-4 py-2.5 bg-[#FAF9F5] border border-gray-300 focus:border-indigo-600 rounded-xl text-xs font-bold text-gray-900 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-gray-800 block">نص الرسالة (Email Body):</label>
                    <textarea
                      rows={6}
                      placeholder="اكتب نص الرسالة هنا..."
                      value={emailBody}
                      onChange={(e) => setEmailBody(e.target.value)}
                      className="w-full p-4 bg-[#FAF9F5] border border-gray-300 focus:border-indigo-600 rounded-2xl text-xs font-semibold text-gray-900 focus:outline-none leading-relaxed"
                    />
                  </div>
                </div>

                {/* Step 4: Dispatch Action Buttons */}
                <div className="pt-3 border-t border-gray-200 space-y-3">
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleOpenGmailCompose()}
                      className="w-full sm:flex-1 py-3.5 px-5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 text-white font-black text-xs sm:text-sm rounded-2xl shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer border border-blue-400"
                    >
                      <Mail className="w-4 h-4 text-blue-200" />
                      <span>إرسال الرسالة عبر Gmail المباشر ({getRecipientEmails().length} مستلم) 🚀</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenMailtoCompose()}
                      className="w-full sm:w-auto py-3.5 px-4 bg-white hover:bg-gray-100 text-gray-800 border-2 border-gray-300 font-black text-xs rounded-2xl transition-all active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4 text-indigo-600" />
                      <span>فتح في تطبيق البريد (mailto)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const emails = getRecipientEmails();
                        if (emails.length === 0) {
                          alert("لا توجد إيميلات محددة لنسخها!");
                          return;
                        }
                        navigator.clipboard.writeText(emails.join("\n"));
                        setEmailCopiedMsg("تم نسخ قائمة الإيميلات بنجاح!");
                        setTimeout(() => setEmailCopiedMsg(null), 3000);
                      }}
                      className="w-full sm:w-auto py-3.5 px-4 bg-white hover:bg-indigo-50 text-indigo-950 border-2 border-indigo-200 font-black text-xs rounded-2xl transition-all active:scale-98 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-4 h-4 text-indigo-600" />
                      <span>نسخ الإيميلات ({getRecipientEmails().length})</span>
                    </button>
                  </div>

                  {emailCopiedMsg && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-2.5 rounded-xl text-xs font-black text-center animate-fade-in">
                      ✅ {emailCopiedMsg}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}
          {adminPageTab === "notifications" && (
            <div className="space-y-6 dir-rtl animate-fade-in">
              
              {/* Header Banner */}
              <div className="bg-gradient-to-r from-amber-800 via-amber-900 to-emerald-950 text-white rounded-3xl p-6 shadow-md border border-amber-500/30 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/30 border border-amber-300/40 flex items-center justify-center text-2xl shrink-0">
                    🔔
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase bg-amber-400/20 text-amber-200 px-2.5 py-0.5 rounded-full border border-amber-300/30">
                      Firebase Cloud Messaging (FCM) & Scheduled Functions
                    </span>
                    <h2 className="text-xl font-black text-white mt-1">
                      نظام الإشعارات المباشرة والتذكيرات المجدولة الآلية
                    </h2>
                  </div>
                </div>
                <p className="text-xs text-amber-100/90 leading-relaxed font-medium">
                  تم إعداد ودعم دالة الجدولة التلقائية لإرسال إشعارات تذكيرية يومية للمستخدمين مرتين في اليوم (10:00 صباحاً و 7:00 مساءً) لحثهم على استكمال التعلم والمراجعة.
                </p>
              </div>

              {/* Scheduled Jobs Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* Job 1: Morning */}
                <div className="bg-white border-2 border-emerald-200 rounded-3xl p-5 shadow-2xs space-y-4 relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🌅</span>
                      <div>
                        <h3 className="text-base font-black text-emerald-950">التذكير الصباحي المجدول</h3>
                        <p className="text-[10px] font-mono text-emerald-700 font-extrabold">Schedule: 0 10 * * * (10:00 AM)</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-900 text-xs font-black rounded-full border border-emerald-300">
                      مجدول تلقائياً ⏰
                    </span>
                  </div>

                  <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 space-y-2">
                    <div className="text-xs font-black text-emerald-950">
                      العنوان المقترح: <span className="text-emerald-800">صباح النشاط! 🌟 حان وقت درس الإنجليزي اليومي</span>
                    </div>
                    <p className="text-xs text-gray-700 font-medium leading-relaxed">
                      النص المشجع: "بدأت رحلة إنجازك اليومي! 5 دقائق فقط تفصلك عن زيادة حصيلتك اللغوية واكتساب كلمات جديدة. ادخل الآن واستكمل درسك 🚀"
                    </p>
                  </div>
                </div>

                {/* Job 2: Evening */}
                <div className="bg-white border-2 border-blue-200 rounded-3xl p-5 shadow-2xs space-y-4 relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🌙</span>
                      <div>
                        <h3 className="text-base font-black text-blue-950">التذكير المسائي للمراجعة</h3>
                        <p className="text-[10px] font-mono text-blue-700 font-extrabold">Schedule: 0 19 * * * (07:00 PM)</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-blue-100 text-blue-900 text-xs font-black rounded-full border border-blue-300">
                      مجدول تلقائياً ⏰
                    </span>
                  </div>

                  <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-4 space-y-2">
                    <div className="text-xs font-black text-blue-950">
                      العنوان المقترح: <span className="text-blue-800">تذكير مسائي ذكي 📚 راجع دروسك واحتفظ بتقدمك!</span>
                    </div>
                    <p className="text-xs text-gray-700 font-medium leading-relaxed">
                      النص المشجع: "المراجعة السريعة هي سر الحفظ الدائم! تفقّد النقاط والبطاقات التعليمية اليومية وواصل صدارة قائمة المتصدرين 🔥"
                    </p>
                  </div>
                </div>

              </div>

              {/* Codebase & Deployment Guide */}
              <div className="bg-white border border-border-beige rounded-3xl p-6 shadow-2xs space-y-4">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                  <Zap className="w-5 h-5 text-amber-600" />
                  <h3 className="text-base font-black text-text-dark">
                    تفاصيل الكود المكتوب في المشروع وطريقة النشر (Deployment Instructions)
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-bold">
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl space-y-1.5">
                    <span className="text-emerald-800 font-mono text-[11px] block">1. functions/src/index.ts</span>
                    <p className="text-gray-600 font-medium text-[11px] leading-normal">
                      يحتوي على دوال الجدولة <code>sendMorningReminder</code> و <code>sendEveningReminder</code> وآلية إرسال الـ Multicast وتنظيف التوكنات المنتهية.
                    </p>
                  </div>

                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl space-y-1.5">
                    <span className="text-emerald-800 font-mono text-[11px] block">2. public/firebase-messaging-sw.js</span>
                    <p className="text-gray-600 font-medium text-[11px] leading-normal">
                      Service Worker لاستقبال إشعارات الـ Push في الخلفية حتى عندما يكون الموقع مغلقاً.
                    </p>
                  </div>

                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl space-y-1.5">
                    <span className="text-emerald-800 font-mono text-[11px] block">3. src/utils/fcm.ts</span>
                    <p className="text-gray-600 font-medium text-[11px] leading-normal">
                      دوال أخذ الإذن من المتصفح، طلب التوكن، وحفظه في مجموعة <code>fcm_tokens</code> في Firestore.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-emerald-950 text-white rounded-2xl font-mono text-xs space-y-2">
                  <p className="text-emerald-300 font-bold font-sans">أمر رفع الدالة إلى سيرفرات Firebase Cloud Functions:</p>
                  <pre className="bg-black/50 p-3 rounded-xl border border-emerald-800/80 text-emerald-200 overflow-x-auto">
                    firebase deploy --only functions
                  </pre>
                </div>
              </div>

            </div>
          )}

          {/* PAGE TAB 5: REVIEWS & CUSTOMER FEEDBACK */}
          {adminPageTab === "reviews" && (
            <div className="space-y-6 dir-rtl animate-fade-in">
              
              {/* Header Banner & Summary Stats */}
              <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-900 text-white rounded-3xl p-6 shadow-md border border-amber-400/30 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-300/30 flex items-center justify-center text-2xl shrink-0">
                      ⭐
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase bg-amber-400/20 text-amber-200 px-2.5 py-0.5 rounded-full border border-amber-300/30">
                        مراجعات وانطباعات الزوار والطلاب 🌟
                      </span>
                      <h2 className="text-xl font-black text-white mt-1">
                        لوحة التقييمات وآراء العملاء
                      </h2>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => loadStats(true)}
                    className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition-all border border-emerald-600 flex items-center gap-2 cursor-pointer shadow-2xs"
                  >
                    <RefreshCw className="w-4 h-4 text-amber-300" />
                    <span>تحديث القائمة</span>
                  </button>
                </div>

                {/* Summary Metrics */}
                {(() => {
                  const total = siteReviews.length;
                  const avgRating = total > 0 
                    ? (siteReviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1) 
                    : "0.0";
                  const fiveStarCount = siteReviews.filter((r) => r.rating === 5).length;
                  const fourStarCount = siteReviews.filter((r) => r.rating === 4).length;

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                      <div className="p-3.5 bg-white/10 rounded-2xl border border-white/15 flex items-center justify-between">
                        <div>
                          <div className="text-[11px] text-emerald-200 font-bold">إجمالي التقييمات</div>
                          <div className="text-xl font-black text-white">{total} رأي</div>
                        </div>
                        <span className="text-2xl">📝</span>
                      </div>

                      <div className="p-3.5 bg-amber-400/15 rounded-2xl border border-amber-300/20 flex items-center justify-between">
                        <div>
                          <div className="text-[11px] text-amber-200 font-bold">متوسط التقييم العام</div>
                          <div className="text-xl font-black text-amber-300 flex items-center gap-1">
                            <span>{avgRating}</span>
                            <span className="text-sm font-normal">/ 5.0</span>
                          </div>
                        </div>
                        <span className="text-2xl">⭐</span>
                      </div>

                      <div className="p-3.5 bg-white/10 rounded-2xl border border-white/15 flex items-center justify-between">
                        <div>
                          <div className="text-[11px] text-emerald-200 font-bold">التقييمات الممتازة (5 نجوم)</div>
                          <div className="text-xl font-black text-emerald-300">{fiveStarCount} تقييم</div>
                        </div>
                        <span className="text-2xl">🌟</span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Reviews List */}
              <div className="bg-white border border-border-beige rounded-3xl p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2 border-b border-gray-100 pb-3">
                  <h3 className="text-base font-black text-text-dark flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-emerald-800" />
                    <span>آراء وانطباعات الزوار المسجلة ({siteReviews.length})</span>
                  </h3>
                </div>

                {siteReviews.length === 0 ? (
                  <div className="p-8 text-center bg-gray-50 border border-gray-200 rounded-2xl text-xs text-gray-500 font-bold space-y-2">
                    <div className="text-3xl">📭</div>
                    <p>لا توجد تقييمات أو آراء مكتوبة حتى الآن.</p>
                    <p className="text-[10px] text-emerald-800 font-semibold">تظهر التقييمات هنا تلقائياً فور كتابتها من قِبل الزوار والطلاب عند دخولهم الموقع.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {siteReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="bg-gray-50/80 border border-gray-200 rounded-2xl p-4 space-y-3 relative hover:border-emerald-300 transition-all shadow-2xs flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-gray-200/60 pb-2">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-emerald-800 text-amber-300 font-black flex items-center justify-center text-xs border border-emerald-900">
                                {rev.userName.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="text-xs font-black text-gray-900">{rev.userName}</div>
                                <div className="text-[10px] text-gray-500 font-mono">{rev.userEmail || "زائر بدون بريد"}</div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => rev.id && handleDeleteSiteReview(rev.id)}
                              disabled={isDeletingReviewId === rev.id}
                              className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-all cursor-pointer text-xs font-bold"
                              title="حذف التقييم"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Star Rating Icons */}
                          <div className="flex items-center gap-1 dir-ltr">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= rev.rating
                                    ? "fill-amber-400 text-amber-500"
                                    : "fill-gray-200 text-gray-300"
                                }`}
                              />
                            ))}
                            <span className="text-[10px] font-black text-amber-800 ml-1.5 font-mono">
                              ({rev.rating}/5)
                            </span>
                          </div>

                          {/* Comment Content */}
                          <p className="text-xs text-gray-800 font-medium leading-relaxed bg-white border border-gray-200/80 rounded-xl p-3 dir-rtl">
                            "{rev.comment}"
                          </p>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-gray-400 font-medium pt-1">
                          <span>{new Date(rev.createdAt).toLocaleString("ar-EG")}</span>
                          <span className="font-mono text-[9px] truncate max-w-[150px]">{rev.userId}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* PAGE TAB 6: LOGO MANAGEMENT */}
          {adminPageTab === "logo" && (
            <div className="space-y-6 dir-rtl animate-fade-in">
              {/* Header Banner */}
              <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-900 text-white rounded-3xl p-6 shadow-md border border-amber-400/30 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-300/30 flex items-center justify-center text-2xl shrink-0">
                    🖼️
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase bg-amber-400/20 text-amber-200 px-2.5 py-0.5 rounded-full border border-amber-300/30">
                      حفظ دائم لشعار الأكاديمية 🛡️
                    </span>
                    <h2 className="text-xl font-black text-white mt-1">
                      إدارة وحفظ شعار الموقع (اللوجو)
                    </h2>
                  </div>
                </div>
                <p className="text-xs text-emerald-100/90 font-medium leading-relaxed max-w-2xl">
                  تتيح لك هذه اللوحة رفع أو تغيير اللوجو الخاص بالموقع والأكاديمية وحفظه بشكل دائم على قاعدة بيانات الفايربيس (Firestore) وعلى جميع أجهزة الزوار والطلاب فوراً بدون الحاجة لإعادة رفعه كل مرة.
                </p>
              </div>

              {/* Status Alert Success */}
              {logoSaveSuccess && (
                <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-emerald-900 text-xs font-black flex items-center gap-2 animate-fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>تم حفظ وتثبيت اللوجو الجديد بنجاح في قاعدة البيانات وتطبيقه فوراً على كافة صفحات الموقع!</span>
                </div>
              )}

              {/* Current Logo Preview Card */}
              <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-2xs space-y-5">
                <h3 className="text-sm font-black text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                  <Sparkles className="w-4 h-4 text-emerald-700" />
                  <span>اللوجو المعتمد حالياً في جميع أركان الموقع</span>
                </h3>

                <div className="flex flex-col sm:flex-row items-center gap-6 p-4 bg-gray-50 border border-gray-200/80 rounded-2xl">
                  <div className="w-24 h-24 rounded-2xl bg-white border-2 border-emerald-600/30 p-1.5 shadow-md flex items-center justify-center shrink-0">
                    <img
                      src={currentLogoUrl}
                      alt="Current Logo Preview"
                      className="w-full h-full object-contain rounded-xl"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="space-y-2 text-right flex-1">
                    <div className="text-xs font-black text-gray-900">حالة الشعار: <span className="text-emerald-700">نشط ومحفوظ دائمياً ✓</span></div>
                    <p className="text-[11px] text-gray-500 leading-relaxed font-medium">
                      هذا اللوجو يُعرض الآن على شريط التنقل العلوي، والقائمة الجانبية، وبنرات التطبيق، وموجهات التثبيت PWA.
                    </p>
                    <div className="pt-1 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetLogo}
                        disabled={isSavingLogo}
                        className="px-3.5 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-bold rounded-xl transition-all cursor-pointer"
                      >
                        إعادة الشعار الافتراضي (/logo.jpg)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Upload Options Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  {/* Option 1: File Upload */}
                  <div className="p-5 bg-emerald-50/50 border border-emerald-200 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2 font-black text-xs text-emerald-950">
                      <Upload className="w-4 h-4 text-emerald-700" />
                      <span>الخيار الأول: رفع صورة اللوجو مباشرة من جهازك</span>
                    </div>
                    <p className="text-[11px] text-gray-600 leading-relaxed font-medium">
                      اختر ملف صورة (PNG, JPG, WEBP) من كمبيوترك أو هاتفك وسيتم تشفيرها وحفظها مباشرة في السيرفر.
                    </p>

                    <label className="block">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUploadLogo}
                        disabled={isSavingLogo}
                        className="hidden"
                        id="admin-logo-file-input"
                      />
                      <span className="w-full py-3 px-4 bg-emerald-800 hover:bg-emerald-900 text-white font-black text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs border border-emerald-900">
                        {isSavingLogo ? "جاري الحفظ والتثبيت..." : " اختيار صورة اللوجو وحفظها فوراً"}
                      </span>
                    </label>
                  </div>

                  {/* Option 2: Image URL */}
                  <div className="p-5 bg-gray-50 border border-gray-200 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2 font-black text-xs text-gray-900">
                      <Image className="w-4 h-4 text-emerald-700" />
                      <span>الخيار الثاني: إدخال رابط صورة مباشر (URL)</span>
                    </div>
                    <p className="text-[11px] text-gray-600 leading-relaxed font-medium">
                      إذا كان اللوجو مرفوعاً على رابط خارجي أو سيرفر خاص، الصق الرابط المباشر أدناه.
                    </p>

                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        placeholder="https://example.com/my-logo.png"
                        value={logoInputUrl}
                        onChange={(e) => setLogoInputUrl(e.target.value)}
                        className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono text-left dir-ltr focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleSaveLogoUrl}
                        disabled={isSavingLogo || !logoInputUrl.trim()}
                        className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white font-black text-xs rounded-xl transition-all cursor-pointer shrink-0"
                      >
                        حفظ الرابط
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>

        {/* Footer info banner */}
        <div className="bg-white border border-border-beige rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p className="text-[10px] text-text-warm-gray font-black uppercase">
            System Admin Panel Security • Access limited to ahmedkangooni18@gmail.com
          </p>
          <p className="text-[10px] text-brand-sage font-bold">
            All updates are saved automatically and securely in the Firebase DB.
          </p>
        </div>

        {/* Delete License Confirmation Modal */}
        {licenseToDelete && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white border-2 border-rose-300 rounded-3xl max-w-md w-full p-6 space-y-6 text-right dir-rtl shadow-2xl relative overflow-hidden">
              <div className="flex items-center gap-3 border-b border-rose-100 pb-3">
                <div className="w-10 h-10 bg-rose-100 text-rose-700 rounded-2xl flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-text-dark">
                    تأكيد حذف الترخيص
                  </h3>
                  <p className="text-xs text-text-warm-gray font-bold">
                    إلغاء أو حذف رمز الترخيص من قاعدة البيانات
                  </p>
                </div>
              </div>

              <div className="space-y-3 bg-rose-50/50 p-4 rounded-2xl border border-rose-100 text-xs">
                <p className="text-text-charcoal font-bold leading-relaxed">
                  هل أنت متأكد من رغبتك في حذف هذا الترخيص بشكل نهائي؟
                </p>
                <div className="bg-white p-3 rounded-xl border border-rose-200 space-y-1">
                  <p className="font-mono font-black text-sm text-text-dark dir-ltr text-center">
                    {licenseToDelete.key}
                  </p>
                  <p className="text-[11px] font-semibold text-text-warm-gray">
                    الحالة: {licenseToDelete.isUsed ? "🔴 مُستخدم من قِبل " + (licenseToDelete.usedByName || licenseToDelete.usedByEmail || "مستخدم") : "🟢 متاح غير مستخدم"}
                  </p>
                </div>
                {licenseToDelete.isUsed && (
                  <p className="text-[11px] text-rose-800 font-extrabold bg-rose-100 p-2 rounded-lg">
                    ⚠️ تنبيه: هذا الترخيص تم تفعيله سابقاً. حذفه من القائمة لا يلغي الترخيص مفعل عند المستخدم.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  disabled={isDeletingLicense}
                  onClick={confirmDeleteLicenseAction}
                  className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black text-xs transition-all active:scale-95 shadow-sm flex items-center justify-center gap-2"
                >
                  {isDeletingLicense ? "جاري الحذف..." : "نعم، حذف الترخيص نهائياً"}
                </button>
                <button
                  disabled={isDeletingLicense}
                  onClick={() => setLicenseToDelete(null)}
                  className="px-5 py-3 bg-gray-100 hover:bg-gray-200 text-text-charcoal rounded-xl font-black text-xs transition-all active:scale-95"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
