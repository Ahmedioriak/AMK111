/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { subscribeSiteLogo, getSiteLogoUrl } from "../utils/logo";
import {
  User,
  Volume2,
  Sliders,
  RotateCcw,
  LogOut,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Globe,
  Bell,
  Trash2,
  Info,
  ChevronRight,
  Play,
  VolumeX,
  Radio,
  AudioWaveform,
  Smartphone,
  Download
} from "lucide-react";
import { User as FirebaseUser } from "firebase/auth";
import { get5VoiceChoices, speakVoiceSample, VoiceOption } from "../utils/speech";
import TutorialVideoCard from "./TutorialVideoCard";
import InstallAppGuideWidget from "./InstallAppGuideWidget";
import ReferralSystemWidget from "./ReferralSystemWidget";

import {
  requestAndSaveFCMToken,
  isNotificationSupported,
  getNotificationPermissionState
} from "../utils/fcm";

interface SettingsViewProps {
  currentUser: FirebaseUser | null;
  userXP: number;
  userLevel: number;
  onSignOut: () => void;
  onClose?: () => void;
  isNewUserPreview?: boolean;
  onToggleNewUserPreview?: () => void;
}

const AVATAR_OPTIONS = ["🎓", "🦁", "🐉", "⚡", "🚀", "🦉", "👑", "🌟", "🦊", "🎯"];

export default function SettingsView({
  currentUser,
  userXP,
  userLevel,
  onSignOut,
  onClose,
  isNewUserPreview = false,
  onToggleNewUserPreview
}: SettingsViewProps) {
  const [siteLogoUrl, setSiteLogoUrl] = useState<string>(getSiteLogoUrl());

  useEffect(() => {
    const unsubscribe = subscribeSiteLogo((url) => setSiteLogoUrl(url));
    return () => unsubscribe();
  }, []);

  // Local state for settings preferences
  const [studentName, setStudentName] = useState(() => {
    return localStorage.getItem("student_name") || currentUser?.displayName || "طالب AMK";
  });

  const [studentAvatar, setStudentAvatar] = useState(() => {
    return localStorage.getItem("student_avatar") || "🎓";
  });

  const [audioSpeed, setAudioSpeed] = useState<"slow" | "normal" | "fast">(
    (localStorage.getItem("audio_speed_pref") as any) || "normal"
  );

  const [autoPlayAudio, setAutoPlayAudio] = useState<boolean>(() => {
    return localStorage.getItem("audio_autoplay_pref") !== "false";
  });

  const [dailyGoalXP, setDailyGoalXP] = useState<number>(() => {
    return parseInt(localStorage.getItem("daily_xp_goal") || "30");
  });

  // Voice Selection State
  const [voiceChoices, setVoiceChoices] = useState<VoiceOption[]>([]);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>(() => {
    return localStorage.getItem("tts_voice_id") || "voice_sarah_female_gentle";
  });
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>(() => {
    return localStorage.getItem("tts_voice_name") || "";
  });
  const [testPhrase, setTestPhrase] = useState("Hello! Welcome to AMK English Academy. How are you today?");
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  const [showSaveToast, setShowSaveToast] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isAppInstalled, setIsAppInstalled] = useState(false);

  // FCM Notification State
  const [fcmStatus, setFcmStatus] = useState<string>("");
  const [isSubscribingFcm, setIsSubscribingFcm] = useState(false);
  const [fcmSubscribed, setFcmSubscribed] = useState(() => {
    return localStorage.getItem("amk_fcm_token") !== null;
  });

  const handleToggleFcmNotifications = async () => {
    setIsSubscribingFcm(true);
    setFcmStatus("");
    const result = await requestAndSaveFCMToken(currentUser?.uid, currentUser?.email);
    setIsSubscribingFcm(false);
    if (result.success) {
      setFcmSubscribed(true);
      setFcmStatus(result.message);
    } else {
      setFcmStatus(result.message);
    }
  };

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsAppInstalled(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallPWA = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsAppInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      alert("لثبيت التطبيق على جهازك:\n\n• على آيفون (Safari): اضغط زر المشاركة ⎋ ثم اختر 'إضافة إلى الشاشة الرئيسية Add to Home Screen'.\n• على أندرويد (Chrome): اضغط القائمة ⠇ ثم اختر 'تثبيت التطبيق Install App'.");
    }
  };

  // Load voices on mount & handle browser voiceschanged event
  useEffect(() => {
    const loadVoices = () => {
      const choices = get5VoiceChoices();
      setVoiceChoices(choices);

      // Check if saved voice exists in valid choices or needs migration
      const savedId = localStorage.getItem("tts_voice_id");
      const isValidSavedId = savedId && choices.some(c => c.id === savedId);

      if (!isValidSavedId && choices.length > 0) {
        const defaultChoice = choices.find(c => c.id === "voice_sarah_female_gentle") || choices[0];
        setSelectedVoiceId(defaultChoice.id);
        setSelectedVoiceName(defaultChoice.voiceName);
        localStorage.setItem("tts_voice_id", defaultChoice.id);
        localStorage.setItem("tts_voice_name", defaultChoice.voiceName);
        localStorage.setItem("tts_gemini_voice", defaultChoice.geminiVoice);
        localStorage.setItem("tts_prompt_style", defaultChoice.promptStyle);
        localStorage.setItem("tts_voice_pitch", String(defaultChoice.pitch));
        localStorage.setItem("tts_voice_rate", String(defaultChoice.rate));
      }
    };

    loadVoices();

    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const handleTestVoice = (option: VoiceOption) => {
    setPlayingVoiceId(option.id);
    speakVoiceSample(option, testPhrase);
    setTimeout(() => {
      setPlayingVoiceId(null);
    }, 3500);
  };

  const handleSelectVoice = (option: VoiceOption) => {
    setSelectedVoiceId(option.id);
    setSelectedVoiceName(option.voiceName);
    localStorage.setItem("tts_voice_id", option.id);
    localStorage.setItem("tts_voice_name", option.voiceName);
    localStorage.setItem("tts_gemini_voice", option.geminiVoice);
    localStorage.setItem("tts_prompt_style", option.promptStyle);
    localStorage.setItem("tts_voice_pitch", String(option.pitch));
    localStorage.setItem("tts_voice_rate", String(option.rate));
    // Auto play test sample on selection
    handleTestVoice(option);
  };

  // Save changes to localStorage
  const handleSaveSettings = () => {
    localStorage.setItem("student_name", studentName);
    localStorage.setItem("student_avatar", studentAvatar);
    localStorage.setItem("audio_speed_pref", audioSpeed);
    localStorage.setItem("audio_autoplay_pref", String(autoPlayAudio));
    localStorage.setItem("daily_xp_goal", String(dailyGoalXP));
    if (selectedVoiceId) {
      localStorage.setItem("tts_voice_id", selectedVoiceId);
    }
    if (selectedVoiceName) {
      localStorage.setItem("tts_voice_name", selectedVoiceName);
    }

    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 3000);
  };

  const handleResetProgress = () => {
    localStorage.removeItem("completed_lessons");
    localStorage.removeItem("daily_tasks_state");
    localStorage.removeItem("vocab_mastery");
    setShowConfirmReset(false);
    setShowSaveToast(true);
    setTimeout(() => {
      window.location.reload();
    }, 1200);
  };

  return (
    <div id="settings-page-view" className="max-w-4xl mx-auto space-y-6 dir-rtl animate-fade-in pb-12">
      
      {/* Toast Notification */}
      {showSaveToast && (
        <div className="fixed bottom-6 left-6 z-50 bg-emerald-800 text-white px-4 py-3 rounded-2xl shadow-xl border border-emerald-600 flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-300" />
          <span className="text-xs font-black">تم حفظ التغييرات والإعدادات بنجاح!</span>
        </div>
      )}

      {/* Page Title & Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-emerald-950 rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-white shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-emerald-700/60 border border-emerald-500/40 flex items-center justify-center text-2xl sm:text-3xl shrink-0 shadow-inner">
              ⚙️
            </div>
            <div>
              <span className="bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 text-[9px] sm:text-xs font-black uppercase px-2.5 py-0.5 rounded-full">
                App Preferences • إعدادات الحساب
              </span>
              <h1 className="text-base sm:text-2xl font-black text-white tracking-tight mt-1">
                إعدادات التطبيق وتفضيلات التعلم
              </h1>
              <p className="text-[11px] sm:text-sm text-emerald-100/90 font-medium">
                خصص تجربتك التعليمية، سرعة الصوت، وأهدافك اليومية بسهولة.
              </p>
            </div>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              إغلاق ✕
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* MAIN COLUMN (2 Spans) */}
        <div className="md:col-span-2 space-y-5">
          


          {/* PINNED TUTORIAL VIDEO CARD */}
          <TutorialVideoCard isPinned={true} allowDismiss={false} badgeText="فيديو شرح مهم جداً 🔴" />

          {/* INSTALL APP GUIDE WIDGET */}
          <InstallAppGuideWidget />

          {/* SECTION 1: USER PROFILE & AVATAR */}
          <div className="bg-white border border-border-soft rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-border-soft/60 pb-3">
              <User className="w-5 h-5 text-brand-sage" />
              <h2 className="text-sm sm:text-base font-black text-text-charcoal">
                الملف الشخصي والهوية
              </h2>
            </div>

            <div className="space-y-4 text-xs font-bold">
              {/* Student Name */}
              <div>
                <label className="block text-text-warm-gray mb-1.5">اسم المتعلم:</label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#f8faf8] border border-border-soft rounded-xl text-xs font-black focus:outline-none focus:border-brand-sage text-text-charcoal"
                  placeholder="أدخل اسمك هنا..."
                />
              </div>

              {/* Avatar Picker */}
              <div>
                <label className="block text-text-warm-gray mb-1.5">رمز الصورة الشخصية (Emoji Avatar):</label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => setStudentAvatar(emoji)}
                      className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all cursor-pointer ${
                        studentAvatar === emoji
                          ? "bg-brand-sage text-white scale-110 shadow-xs border-2 border-brand-sage-dark"
                          : "bg-gray-100 hover:bg-gray-200 text-gray-800"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: AUDIO & PRONUNCIATION */}
          <div className="bg-white border border-border-soft rounded-2xl p-4 sm:p-5 shadow-2xs space-y-5">
            <div className="flex items-center justify-between border-b border-border-soft/60 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-brand-sage" />
                <h2 className="text-sm sm:text-base font-black text-text-charcoal">
                  تفضيلات الصوت واختيار نطق الكلمات والدروس
                </h2>
              </div>
              <span className="text-[10px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                5 أصوات متنوعة (رجال ونساء) عالية الدقة ✨
              </span>
            </div>

            <div className="space-y-5 text-xs font-bold">
              
              {/* VOICE CHOICES SELECTOR */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-text-charcoal font-black text-xs block">
                    اختر الصوت المفضل لنطق الكلمات والدروس (5 Male & Female Studio Voices):
                  </label>
                  <span className="text-[10px] text-text-warm-gray font-bold">
                    سيتم استخدام الصوت المختار في نطق الكلمات والحصص فوراً
                  </span>
                </div>

                {/* Custom Test Sentence Input */}
                <div className="bg-[#f8faf8] border border-border-soft rounded-2xl p-3 space-y-1.5">
                  <label className="text-[10px] text-text-warm-gray font-black block">
                    جملة التجربة والاختبار (Custom Test Sentence):
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={testPhrase}
                      onChange={(e) => setTestPhrase(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-mono font-bold text-gray-800 focus:outline-none focus:border-emerald-600"
                      placeholder="اكتب أي نص إنجليزي لاختبار الصوت..."
                    />
                  </div>
                </div>

                {/* 5 Voice Options Cards */}
                <div className="grid grid-cols-1 gap-3">
                  {voiceChoices.map((opt) => {
                    const isSelected = selectedVoiceId === opt.id;
                    const isPlaying = playingVoiceId === opt.id;
                    const isFemale = opt.gender.includes("نسائي") || opt.gender.includes("Female");

                    return (
                      <div
                        key={opt.id}
                        className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          isSelected
                            ? "bg-emerald-50/80 border-emerald-500 shadow-xs"
                            : "bg-white border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs sm:text-sm font-black text-text-charcoal">
                              {opt.labelAr}
                            </span>
                            <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200">
                              {opt.accent}
                            </span>
                            <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full ${
                              isFemale 
                                ? "bg-pink-100 text-pink-900 border border-pink-200"
                                : "bg-blue-100 text-blue-900 border border-blue-200"
                            }`}>
                              {opt.gender}
                            </span>
                            {opt.id === "voice_sarah_female_gentle" && (
                              <span className="text-[9px] font-black px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-300 shadow-2xs">
                                الصوت الافتراضي للمستخدمين الجدد ⭐
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-text-warm-gray font-mono font-semibold">
                            {opt.labelEn} {opt.voiceName ? `(${opt.voiceName})` : "(نظام الجهاز القياسي)"}
                          </p>
                        </div>

                        {/* Control Buttons */}
                        <div className="flex items-center gap-2 shrink-0">
                          {/* Test Listen Button */}
                          <button
                            type="button"
                            onClick={() => handleTestVoice(opt)}
                            className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                              isPlaying
                                ? "bg-amber-500 text-white animate-pulse"
                                : "bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-300"
                            }`}
                          >
                            <AudioWaveform className={`w-3.5 h-3.5 ${isPlaying ? "animate-spin" : ""}`} />
                            <span>{isPlaying ? "جاري التشغيل..." : "🔊 تجربة الصوت"}</span>
                          </button>

                          {/* Select Voice Button */}
                          <button
                            type="button"
                            onClick={() => handleSelectVoice(opt)}
                            className={`px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${
                              isSelected
                                ? "bg-emerald-700 text-white shadow-2xs"
                                : "bg-gray-100 hover:bg-gray-200 text-gray-800"
                            }`}
                          >
                            {isSelected ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                                <span>الصوت الحالي</span>
                              </>
                            ) : (
                              <span>اختيار الصوت</span>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Audio Speed */}
              <div className="pt-2 border-t border-gray-100">
                <label className="block text-text-warm-gray mb-1.5">سرعة النطق الصوتي القياسية:</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "slow", label: "بطيء (0.75x) 🐢" },
                    { id: "normal", label: "طبيعي (1.0x) ⚡" },
                    { id: "fast", label: "سريع (1.25x) 🚀" }
                  ].map((speed) => (
                    <button
                      key={speed.id}
                      onClick={() => setAudioSpeed(speed.id as any)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
                        audioSpeed === speed.id
                          ? "bg-emerald-700 text-white border-emerald-800 shadow-2xs"
                          : "bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200"
                      }`}
                    >
                      {speed.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto play audio toggle */}
              <div className="flex items-center justify-between p-3 bg-[#f8faf8] border border-border-soft rounded-xl">
                <div>
                  <p className="text-text-charcoal font-black">التشغيل التلقائي للصوت</p>
                  <p className="text-[10px] text-text-warm-gray font-semibold">تشغيل نطق الكلمة فور الضغط عليها</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoPlayAudio}
                    onChange={(e) => setAutoPlayAudio(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-700"></div>
                </label>
              </div>
            </div>
          </div>

          {/* SECTION 3: DAILY LEARNING GOAL */}
          <div className="bg-white border border-border-soft rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-border-soft/60 pb-3">
              <Sliders className="w-5 h-5 text-brand-sage" />
              <h2 className="text-sm sm:text-base font-black text-text-charcoal">
                الهدف اليومي لنقاط الخبرة (XP Goal)
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {[
                { xp: 10, title: "خفيف", desc: "10 XP / يومياً" },
                { xp: 30, title: "قياسي", desc: "30 XP / يومياً" },
                { xp: 50, title: "مكثف", desc: "50 XP / يومياً" }
              ].map((goal) => (
                <button
                  key={goal.xp}
                  onClick={() => setDailyGoalXP(goal.xp)}
                  className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                    dailyGoalXP === goal.xp
                      ? "bg-emerald-50 border-emerald-500 text-emerald-950 shadow-2xs"
                      : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <div className="text-xs font-black">{goal.title}</div>
                  <div className="text-[10px] text-text-warm-gray mt-0.5">{goal.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* SECTION: REFERRAL REWARDS SYSTEM */}
          <ReferralSystemWidget currentUser={currentUser} />

          {/* SECTION: AUTOMATED DAILY PUSH NOTIFICATIONS */}
          <div className="bg-white border border-border-soft rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-border-soft/60 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-600" />
                <h2 className="text-sm sm:text-base font-black text-text-charcoal">
                  التذكيرات اليومية التلقائية (10:00 صباحاً و 7:00 مساءً)
                </h2>
              </div>
              <span className="text-[10px] font-black bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                Firebase Push Notifications 🔔
              </span>
            </div>

            <p className="text-xs text-text-warm-gray leading-relaxed font-medium">
              احصل على تذكيرات يومية تلقائية محفزة على هاتفك أو حاسوبك تدعوك لدخول الأكاديمية ومراجعة المفردات:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-bold">
              <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-900 font-black">
                  <span>🌅</span>
                  <span>تذكير الصباح (10:00 AM)</span>
                </div>
                <p className="text-[10px] text-emerald-800 font-semibold">
                  رسائل صباحية محفزة للانطلاق في درس جديد وتطوير لغتك.
                </p>
              </div>

              <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 text-blue-900 font-black">
                  <span>🌙</span>
                  <span>تذكير المساء (7:00 PM)</span>
                </div>
                <p className="text-[10px] text-blue-800 font-semibold">
                  تذكير مسائي ذكي لمراجعة كلماتك وتثبيت معلوماتك اليومية.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleToggleFcmNotifications}
                disabled={isSubscribingFcm}
                className={`w-full py-3 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs ${
                  fcmSubscribed
                    ? "bg-emerald-800 hover:bg-emerald-900 text-white"
                    : "bg-amber-600 hover:bg-amber-700 text-white"
                }`}
              >
                <Bell className="w-4 h-4" />
                <span>
                  {isSubscribingFcm
                    ? "جاري تفعيل الإشعارات والتأكد من الصلاحية..."
                    : fcmSubscribed
                    ? "الإشعارات التلقائية مفعّلة على جهازك (انقر لإعادة التجديد) ✓"
                    : "تفعيل الإشعارات اليومية المباشرة (Push Notifications)"}
                </span>
              </button>

              {fcmStatus && (
                <div className="mt-2.5 p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs font-extrabold text-gray-800 text-center animate-fade-in">
                  {fcmStatus}
                </div>
              )}
            </div>
          </div>

          {/* SAVE BUTTON */}
          <button
            onClick={handleSaveSettings}
            className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm rounded-xl shadow-sm transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>حفظ الإعدادات والتغيرات</span>
          </button>

        </div>

        {/* SIDE COLUMN */}
        <div className="space-y-5">
          
          {/* PWA INSTALL APP CARD */}
          <div className="bg-gradient-to-br from-emerald-900 to-emerald-950 text-white rounded-2xl p-4 shadow-md space-y-3 border border-emerald-700/50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white overflow-hidden p-0.5 shadow-sm shrink-0 border border-emerald-400/40">
                <img src={siteLogoUrl} alt="AMK Academy Logo" className="w-full h-full object-cover rounded-xl" referrerPolicy="no-referrer" />
              </div>
              <div>
                <h3 className="text-xs font-black text-white flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-300" />
                  <span>تثبيت التطبيق (PWA)</span>
                </h3>
                <p className="text-[10px] text-emerald-200 font-bold mt-0.5">
                  أكاديمية الانغماس للغة الإنجليزية
                </p>
              </div>
            </div>

            <p className="text-[11px] text-emerald-100/90 font-medium leading-relaxed dir-rtl text-right">
              قم بتثبيت التطبيق على هاتف الذكي أو جهازك اللوحي للوصول السريع بدون متصفح والتعلم بسهولة وفي أي وقت.
            </p>

            <button
              onClick={handleInstallPWA}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-emerald-950 font-black text-xs rounded-xl shadow-xs transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>{isAppInstalled ? "التطبيق مثبت على جهازك ✓" : "تثبيت التطبيق على هاتفك الآن"}</span>
            </button>
          </div>

          {/* ACCOUNT STATUS CARD */}
          <div className="bg-white border border-border-soft rounded-2xl p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 border-b border-border-soft/60 pb-2.5">
              <ShieldCheck className="w-4 h-4 text-brand-sage" />
              <h3 className="text-xs font-black text-text-charcoal">معلومات الحساب</h3>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 bg-[#f8faf8] rounded-xl border border-border-soft">
                <span className="text-[10px] text-text-warm-gray block font-bold">الحساب الحالي:</span>
                <span className="font-extrabold text-text-charcoal truncate block mt-0.5">
                  {currentUser?.email || "زائر (Guest Student)"}
                </span>
              </div>

              <div className="p-2.5 bg-emerald-50/70 rounded-xl border border-emerald-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-emerald-800 block font-bold">المستوى والنقاط:</span>
                  <span className="font-black text-emerald-950 text-sm">{userXP.toLocaleString()} XP</span>
                </div>
                <span className="text-2xl">{studentAvatar}</span>
              </div>

              <button
                onClick={onSignOut}
                className="w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </div>

          {/* DANGER ZONE / RESET */}
          <div className="bg-white border border-rose-200 rounded-2xl p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 border-b border-rose-100 pb-2.5">
              <RotateCcw className="w-4 h-4 text-rose-600" />
              <h3 className="text-xs font-black text-rose-900">إعادة ضبط التقدم</h3>
            </div>

            <p className="text-[11px] text-gray-600 font-medium leading-relaxed">
              إذا كنت ترغب في بدء التعلم من جديد، يمكنك مسح سجّل الدروس المكتملة.
            </p>

            {showConfirmReset ? (
              <div className="space-y-2 pt-1">
                <p className="text-[10px] text-rose-700 font-black">هل أنت تأكيد من إعادة ضبط دروسك؟</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleResetProgress}
                    className="py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black rounded-lg cursor-pointer"
                  >
                    نعم، امسح
                  </button>
                  <button
                    onClick={() => setShowConfirmReset(false)}
                    className="py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-[10px] font-black rounded-lg cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowConfirmReset(true)}
                className="w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>إعادة ضبط الدروس المكتملة</span>
              </button>
            )}
          </div>

          {/* SYSTEM INFO */}
          <div className="bg-emerald-950 text-white rounded-2xl p-4 shadow-2xs space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-black text-emerald-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AMK English Platform</span>
            </div>
            <p className="text-[10px] text-emerald-200/80 font-medium leading-snug">
              منصة تفاعلية وفق الإطار المرجعي الأوروبي المشترك للغات (CEFR - A1 to C1).
            </p>
            <div className="text-[9px] text-emerald-400/60 font-mono pt-1">
              v2.5.0 • Powered by Google AI
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
