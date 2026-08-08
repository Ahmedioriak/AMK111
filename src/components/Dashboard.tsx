/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  Coffee, 
  Compass, 
  Users, 
  ShoppingBag, 
  Plane, 
  School, 
  Utensils, 
  Sparkles, 
  BookOpen, 
  Clock, 
  Globe, 
  Award,
  User, 
  LogOut, 
  Mail, 
  Lock, 
  Unlock,
  Plus, 
  ArrowRight, 
  ArrowLeft,
  GraduationCap, 
  AlertCircle,
  Briefcase,
  Key,
  ShieldAlert,
  Loader2,
  Bookmark,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  LockKeyhole,
  Heart,
  Edit3,
  Play,
  Volume2,
  Video,
  Trash2,
  PlusCircle,
  Check,
  ExternalLink
} from "lucide-react";
import { GrammarTenStepsPlayer } from "./GrammarTenStepsPlayer";
import { 
  auth, 
  db, 
  getLessonsFromFirestore, 
  saveLessonToFirestore, 
  FirestoreLesson 
} from "../firebase";
import { 
  signInAnonymously, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
  User as FirebaseUser 
} from "firebase/auth";
import { LessonData } from "../types";
import { OXFORD_3000_BY_LEVEL } from "../utils/oxfordWords";
import VocabularyReview from "./VocabularyReview";
import EmojiMatchingGame from "./EmojiMatchingGame";
import { calculateLevelFromXP } from "../utils/levelProgress";
import { A1_STORIES, A1Story } from "../data/a1Stories";
import { TRAVEL_LESSONS, TravelLesson } from "../data/travelLessons";
import { COMPANY_LESSONS } from "../data/companyLessons";
import { WORKPLACE_LESSONS } from "../data/workplaceLessons";
import { COMPANY_DIALOGUES } from "../data/companyDialogues";

const ALL_PRACTICE_LESSONS = [...COMPANY_DIALOGUES, ...COMPANY_LESSONS, ...WORKPLACE_LESSONS, ...TRAVEL_LESSONS];
import { GRAMMAR_LESSONS, GrammarLesson, convertGrammarLessonToLessonData } from "../data/grammarLessons";
import { DEFAULT_LISTENING_VIDEOS, ListeningVideo, extractYouTubeId, getYouTubeDirectUrl, getYouTubeEmbedUrl, PODCAST_EPISODES, PODCAST_EPISODES_A2, PODCAST_EPISODES_B1, PODCAST_EPISODES_B2, PODCAST_EPISODES_C1, ALL_PODCAST_EPISODES, LISTENING_CATEGORIES, ALL_LISTENING_PLAYLISTS, ListeningPlaylist } from "../data/listeningLessons";
import { speakText, speakWord } from "../utils/speech";
import VocabularyPhase from "./VocabularyPhase";
import StoryPhase from "./StoryPhase";
import ListeningPhase from "./ListeningPhase";
import ConversationPhase from "./ConversationPhase";
import WritingPhase from "./WritingPhase";

// Helper function to map a TravelLesson to the standard LessonData expected by A1 learning phases
function convertTravelLessonToLessonData(lesson: TravelLesson): LessonData {
  const vocabulary = lesson.keywords.map((kw) => {
    const matchingSentence = lesson.sentences.find((s) =>
      s.english.toLowerCase().includes(kw.eng.toLowerCase())
    );
    return {
      word: kw.eng,
      arabic: kw.arb,
      pronunciation: kw.eng,
      example: matchingSentence ? matchingSentence.english : `Where is the ${kw.eng}?`,
      exampleArabic: matchingSentence ? matchingSentence.arabic : `أين يقع ${kw.arb}؟`,
    };
  });

  return {
    theme: lesson.titleEn,
    title: lesson.titleEn,
    arabicTitle: lesson.titleAr,
    vocabulary,
    story: {
      title: lesson.titleEn,
      arabicTitle: lesson.titleAr,
      text: lesson.text || (lesson.sentences || []).map((s) => s.english).join(" "),
      sentences: lesson.sentences,
    },
    conversationPrompt: `Welcome to "${lesson.titleEn}"! Let's practice a real-life situation here. How can I help you today?`,
    conversationPromptArabic: `مرحباً بك في "${lesson.titleAr}"! دعنا نتمرن على موقف واقعي هنا. كيف يمكنني مساعدتك اليوم؟`,
    writingPrompt: `Write a short summary or paragraph about your experience in "${lesson.titleEn}" using at least 3 keywords from this lesson.`,
    writingPromptArabic: `اكتب ملخصاً أو فقرة قصيرة عن تجربتك في "${lesson.titleAr}" مستخدماً 3 كلمات مفتاحية من هذه الحصة على الأقل.`,
  };
}

// Level specifications
const LEVELS = [
  { id: "a1", label: "A1", ar: "مبتدئ • A1", themeColor: "emerald", borderCol: "border-t-emerald-600", bgCol: "bg-emerald-50/10", accentText: "text-emerald-700", badgeBg: "bg-emerald-100 text-emerald-800", desc: "أساسيات اللغة والجمل القصيرة" },
  { id: "a2", label: "A2", ar: "فوق المبتدئ • A2", themeColor: "indigo", borderCol: "border-t-indigo-600", bgCol: "bg-indigo-50/10", accentText: "text-indigo-700", badgeBg: "bg-indigo-100 text-indigo-800", desc: "المواضيع اليومية والتعبير البسيط" },
  { id: "b1", label: "B1", ar: "متوسط • B1", themeColor: "amber", borderCol: "border-t-amber-500", bgCol: "bg-amber-50/10", accentText: "text-amber-800", badgeBg: "bg-amber-100 text-amber-900", desc: "الحوارات المتوسطة وإبداء الرأي" },
  { id: "b2", label: "B2", ar: "فوق المتوسط • B2", themeColor: "rose", borderCol: "border-t-rose-600", bgCol: "bg-rose-50/10", accentText: "text-rose-700", badgeBg: "bg-rose-100 text-rose-800", desc: "المناقشات المتقدمة والمصطلحات" },
  { id: "c1", label: "C1", ar: "متقدم • C1", themeColor: "purple", borderCol: "border-t-purple-600", bgCol: "bg-purple-50/10", accentText: "text-purple-800", badgeBg: "bg-purple-100 text-purple-900", desc: "الطلاقة التامة والنقاش الأكاديمي" },
];

// Presets grouped by level
const LEVEL_PRESETS: Record<string, { en: string; ar: string; desc: string; icon: any }[]> = {
  a1: [
    { en: "At the Coffee Shop", ar: "في المقهى", desc: "Order drinks and chat with a barista.", icon: Coffee },
    { en: "My Morning Routine", ar: "روتيني الصباحي", desc: "Daily habits, time, and morning breakfast.", icon: Clock },
    { en: "Meeting a Friend", ar: "لقاء صديق", desc: "Greetings, simple introductions, and plans.", icon: Users },
  ],
  a2: [
    { en: "Buying Groceries", ar: "شراء البقالة", desc: "A2 food vocabulary, counting money, and shopping.", icon: ShoppingBag },
    { en: "Asking for Directions", ar: "السؤال عن الاتجاهات", desc: "Where things are, prepositions, and map reading.", icon: Compass },
    { en: "At the Airport", ar: "في المطار", desc: "Passports, luggage, boarding passes, and tickets.", icon: Plane },
  ],
  b1: [
    { en: "A Job Interview", ar: "مقابلة عمل", desc: "Talk about work experience, skills, and salaries.", icon: Briefcase },
    { en: "Booking a Hotel Room", ar: "حجز غرفة فندق", desc: "Check-in, amenities, and asking for services.", icon: Key },
    { en: "A Delicious Restaurant Dinner", ar: "عشاء لذيذ في مطعم", desc: "Reserve tables, explain tastes, and handle bills.", icon: Utensils },
  ],
  b2: [
    { en: "Debating Climate Change", ar: "مناقشة تغير المناخ", desc: "Formulating arguments, environment vocabulary, facts.", icon: Globe },
    { en: "Technology in Education", ar: "التكنولوجيا في التعليم", desc: "E-learning, digital tools, and study habits.", icon: School },
    { en: "Discussing a Business Plan", ar: "مناقشة خطة عمل", desc: "Revenue models, strategies, target audience, startup.", icon: Sparkles },
  ],
  c1: [
    { en: "Academic Discourse & Research", ar: "النقاش الأكاديمي والبحثي", desc: "Complex arguments, hypothesis testing, and scientific analysis.", icon: BookOpen },
    { en: "Executive Business Strategy", ar: "استراتيجية الأعمال التنفيذية", desc: "Corporate negotiations, market expansion, and leadership.", icon: Award },
    { en: "Philosophy & Society", ar: "الفلسفة والمجتمع", desc: "Abstract concepts, ethics, literature, and social critique.", icon: Globe },
  ],
};

const GENERATION_STEPS = [
  { en: "Connecting to server...", ar: "جاري الاتصال بالخادم..." },
  { en: "Generating interactive vocabulary items...", ar: "جاري إنشاء بطاقات المفردات التفاعلية..." },
  { en: "Writing cohesive level-appropriate reading story...", ar: "جاري كتابة قصة قراءة متكاملة تناسب المستوى..." },
  { en: "Synthesizing English-Arabic word matching pairs...", ar: "جاري دمج الكلمات الإنجليزية مع معانيها العربية..." },
  { en: "Configuring the Tutor Layla oral practice details...", ar: "جاري إعداد تفاصيل تمارين المعلمة ليلى اللفظية..." },
  { en: "Saving your custom class securely to Firestore...", ar: "جاري حفظ الحصة بأمان في قاعدة بيانات Firestore..." },
];

interface DashboardProps {
  key?: any;
  onStartLesson?: (lesson: LessonData) => void;
  onAwardXP?: (amount: number, reasonAr: string, reasonEn: string) => void;
  userXP: number;
  selectedLevelId?: 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | null;
  onSelectLevel?: (levelId: 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | null) => void;
  initialDiverseActive?: boolean;
  initialDiverseTab?: "overview" | "listening" | "reading" | "emoji" | "travel" | "grammar";
  initialShowReviewModal?: boolean;
}

export default function Dashboard({ 
  onStartLesson, 
  onAwardXP, 
  userXP, 
  selectedLevelId: propSelectedLevelId, 
  onSelectLevel,
  initialDiverseActive,
  initialDiverseTab,
  initialShowReviewModal
}: DashboardProps) {
  // Calculate level progress
  const { level: userLvl, xpInCurrentLevel, xpNeededForNextLevel } = calculateLevelFromXP(userXP);
  const xpPercentage = Math.round((xpInCurrentLevel / xpNeededForNextLevel) * 100);

  // Real-time states
  const [lessons, setLessons] = useState<FirestoreLesson[]>([]);
  const [isDbLoading, setIsDbLoading] = useState(true);
  const [internalSelectedLevelId, setInternalSelectedLevelId] = useState<'a1' | 'a2' | 'b1' | 'b2' | 'c1' | null>(null);

  const selectedLevelId = propSelectedLevelId !== undefined ? propSelectedLevelId : internalSelectedLevelId;

  const setSelectedLevelId = (val: 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | null) => {
    setInternalSelectedLevelId(val);
    if (onSelectLevel) {
      onSelectLevel(val);
    }
  };
  const [isReviewingVocab, setIsReviewingVocab] = useState(false);
  const [vocabReviewType, setVocabReviewType] = useState<"last" | "all">("all");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [isEmojiGameActive, setIsEmojiGameActive] = useState(false);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  // Diverse Activities state
  const [isDiverseActivitiesActive, setIsDiverseActivitiesActive] = useState(initialDiverseActive ?? false);
  const [diverseActivityTab, setDiverseActivityTab] = useState<"overview" | "listening" | "reading" | "emoji" | "travel" | "grammar">(initialDiverseTab ?? "overview");

  useEffect(() => {
    if (initialDiverseActive !== undefined) {
      setIsDiverseActivitiesActive(initialDiverseActive);
    }
  }, [initialDiverseActive]);

  useEffect(() => {
    if (initialDiverseTab !== undefined) {
      setDiverseActivityTab(initialDiverseTab);
      if (initialDiverseTab === "listening") {
        setActiveTab("listening");
      } else if (initialDiverseTab === "reading") {
        setActiveTab("reading");
      } else if (initialDiverseTab === "travel") {
        setActiveTab("travel");
      } else if (initialDiverseTab === "grammar") {
        setActiveTab("grammar");
      } else if (initialDiverseTab === "overview") {
        setActiveTab("exercises");
      }
    }
  }, [initialDiverseTab]);

  useEffect(() => {
    if (initialShowReviewModal) {
      setShowReviewModal(true);
    }
  }, [initialShowReviewModal]);
  const [selectedTravelLesson, setSelectedTravelLesson] = useState<TravelLesson | null>(null);
  const [travelPhase, setTravelPhase] = useState<number>(1);
  const [selectedGrammarLesson, setSelectedGrammarLesson] = useState<GrammarLesson | null>(null);
  const [grammarPhase, setGrammarPhase] = useState<number>(1);

  const travelLessonData = useMemo(() => {
    if (!selectedTravelLesson) return null;
    return convertTravelLessonToLessonData(selectedTravelLesson);
  }, [selectedTravelLesson]);

  const grammarLessonData = useMemo(() => {
    if (!selectedGrammarLesson) return null;
    return convertGrammarLessonToLessonData(selectedGrammarLesson);
  }, [selectedGrammarLesson]);

  const handleTravelPhaseComplete = () => {
    if (travelPhase < 5) {
      setTravelPhase((prev) => prev + 1);
    } else {
      if (selectedTravelLesson) {
        handleMarkStoryCompleted(selectedTravelLesson.id);
      }
      setTravelPhase(1);
    }
  };

  const handleGrammarPhaseComplete = () => {
    if (grammarPhase < 4) {
      setGrammarPhase((prev) => prev + 1);
    } else {
      if (selectedGrammarLesson) {
        handleMarkStoryCompleted(selectedGrammarLesson.id);
      }
      setGrammarPhase(1);
    }
  };

  // Tab states
  const [activeTab, setActiveTab] = useState<"exercises" | "reading" | "listening" | "travel" | "grammar">(
    initialDiverseTab === "listening"
      ? "listening"
      : initialDiverseTab === "reading"
      ? "reading"
      : initialDiverseTab === "travel"
      ? "travel"
      : initialDiverseTab === "grammar"
      ? "grammar"
      : "exercises"
  );

  // Reading Section states
  const [selectedStory, setSelectedStory] = useState<A1Story | null>(null);
  const [completedStoryIds, setCompletedStoryIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("completed_story_ids");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);
  const [selectedWordInfo, setSelectedWordInfo] = useState<{ en: string; ar: string } | null>(null);

  // Listening Section states
  const [activeListeningCategory, setActiveListeningCategory] = useState<string>("daily_lesson");
  const [customVideos, setCustomVideos] = useState<ListeningVideo[]>(() => {
    try {
      const saved = localStorage.getItem("custom_listening_lessons");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [selectedVideoId, setSelectedVideoId] = useState<string>(PODCAST_EPISODES[0]?.id || "podcast_ep_42");
  const [selectedListeningPlaylist, setSelectedListeningPlaylist] = useState<ListeningPlaylist | null>(null);
  
  // Custom video submission form states
  const [showAddVideoForm, setShowAddVideoForm] = useState(false);
  const [newVideoTitle, setNewVideoTitle] = useState("");
  const [newVideoTitleAr, setNewVideoTitleAr] = useState("");
  const [newVideoUrl, setNewVideoUrl] = useState("");
  const [newVideoDesc, setNewVideoDesc] = useState("");
  const [newVideoDescAr, setNewVideoDescAr] = useState("");
  const [newVideoNotes, setNewVideoNotes] = useState<{ en: string; ar: string }[]>([]);
  const [noteInputEn, setNoteInputEn] = useState("");
  const [noteInputAr, setNoteInputAr] = useState("");

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedId = extractYouTubeId(newVideoUrl);
    if (!parsedId) {
      alert("Invalid YouTube URL. Please enter a valid watch or share link. رابط يوتيوب غير صالح.");
      return;
    }

    const newVideo: ListeningVideo = {
      id: `custom_${Date.now()}`,
      title: newVideoTitle.trim() || "Custom Listening Lesson",
      arabicTitle: newVideoTitleAr.trim() || "درس استماع مخصص",
      youtubeId: parsedId,
      level: "a1",
      description: newVideoDesc.trim() || "Practice your listening skills with this custom video.",
      arabicDescription: newVideoDescAr.trim() || "تمرن على مهارات الاستماع مع هذا المقطع المخصص.",
      notes: newVideoNotes.length > 0 ? newVideoNotes : [
        { en: "Listen carefully to the pronunciation.", ar: "استمع بدقة إلى طريقة نطق الكلمات." }
      ]
    };

    const updated = [...customVideos, newVideo];
    setCustomVideos(updated);
    try {
      localStorage.setItem("custom_listening_lessons", JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save custom videos:", err);
    }

    setSelectedVideoId(newVideo.id);
    setShowAddVideoForm(false);
    // Clear fields
    setNewVideoTitle("");
    setNewVideoTitleAr("");
    setNewVideoUrl("");
    setNewVideoDesc("");
    setNewVideoDescAr("");
    setNewVideoNotes([]);
    
    // Award 5 XP to user for adding custom content
    onAwardXP?.(5, "إضافة درس استماع مخصص جديد +5 XP!", "Adding a new custom listening lesson +5 XP!");
  };

  const handleMarkStoryCompleted = (storyId: string) => {
    if (completedStoryIds.includes(storyId)) return;
    const updated = [...completedStoryIds, storyId];
    setCompletedStoryIds(updated);
    try {
      localStorage.setItem("completed_story_ids", JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save completed stories:", err);
    }
    onAwardXP?.(200, "قراءة القصة وإكمال تمرين الكلمات المترابطة +200 XP!", "Reading the story and completing connected words exercise +200 XP!");
  };

  // Authentication states
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Locked/Unlocked Progression states
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("completed_lesson_ids");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [unlockAllDev, setUnlockAllDev] = useState(false);

  // Generation states (generic & per-level)
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationTargetLevel, setGenerationTargetLevel] = useState<'a1' | 'a2' | 'b1' | 'b2' | 'c1' | null>(null);
  const [generationStep, setGenerationStep] = useState(0);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Batch Generation states
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [batchTargetLevel, setBatchTargetLevel] = useState<'a1' | 'a2' | 'b1' | 'b2' | 'c1' | null>(null);
  const [batchProgress, setBatchProgress] = useState(0);
  const [batchError, setBatchError] = useState<string | null>(null);

  // Expanding generator sections per level box
  const [expandedLevelAddPanel, setExpandedLevelAddPanel] = useState<'a1' | 'a2' | 'b1' | 'b2' | 'c1' | null>(null);
  
  // Custom theme inputs per level box
  const [customThemes, setCustomThemes] = useState<Record<string, string>>({
    a1: "",
    a2: "",
    b1: "",
    b2: "",
    c1: "",
  });

  // Companion Pet (Katkoon) states
  const [petName, setPetName] = useState(() => {
    try {
      return localStorage.getItem("companion_pet_name") || "Katkoon • كتكوني";
    } catch {
      return "Katkoon • كتكوني";
    }
  });
  const [isEditingPetName, setIsEditingPetName] = useState(false);
  const [tempPetName, setTempPetName] = useState("");
  const [petAffinity, setPetAffinity] = useState(() => {
    try {
      const saved = localStorage.getItem("companion_pet_affinity");
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const [showInteractHeart, setShowInteractHeart] = useState(false);

  const handleSavePetName = () => {
    const trimmed = tempPetName.trim();
    if (trimmed) {
      setPetName(trimmed);
      try {
        localStorage.setItem("companion_pet_name", trimmed);
      } catch (err) {
        console.error("Failed to save pet name:", err);
      }
    }
    setIsEditingPetName(false);
  };

  const handleFeedPet = () => {
    const nextAffinity = petAffinity + 1;
    setPetAffinity(nextAffinity);
    try {
      localStorage.setItem("companion_pet_affinity", String(nextAffinity));
    } catch (err) {
      console.error("Failed to save pet affinity:", err);
    }
    
    // Award 1 XP to the user
    onAwardXP?.(1, "التفاعل وإطعام حيوانك الأليف +1 XP!", "Interacting and feeding your pet +1 XP!");

    setShowInteractHeart(true);
    setTimeout(() => {
      setShowInteractHeart(false);
    }, 1200);
  };

  // Daily Tasks Roadmap State
  const todayDateStr = new Date().toISOString().split('T')[0];
  const [dailyTasksState, setDailyTasksState] = useState<{ date: string; task1: boolean; task2: boolean; task3: boolean }>(() => {
    try {
      const saved = localStorage.getItem("daily_tasks_state");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.date === todayDateStr) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to load daily_tasks_state:", e);
    }
    return { date: todayDateStr, task1: false, task2: false, task3: false };
  });

  const toggleDailyTask = (taskNum: 1 | 2 | 3) => {
    const updated = {
      ...dailyTasksState,
      date: todayDateStr,
      [`task${taskNum}`]: !dailyTasksState[`task${taskNum}` as 'task1' | 'task2' | 'task3']
    };
    setDailyTasksState(updated);
    try {
      localStorage.setItem("daily_tasks_state", JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save daily_tasks_state:", err);
    }
  };

  // Auto-mark tasks as completed when user finishes new lessons
  const prevCompletedCountRef = useRef(completedLessonIds.length);
  useEffect(() => {
    if (completedLessonIds.length > prevCompletedCountRef.current) {
      prevCompletedCountRef.current = completedLessonIds.length;
      setDailyTasksState(prev => {
        const updated = {
          ...prev,
          date: todayDateStr,
          task1: true,
          task3: true,
          task2: prev.task2 || completedLessonIds.length >= 2,
        };
        try {
          localStorage.setItem("daily_tasks_state", JSON.stringify(updated));
        } catch (e) {
          console.error("Error saving daily task state:", e);
        }
        return updated;
      });
    } else {
      prevCompletedCountRef.current = completedLessonIds.length;
    }
  }, [completedLessonIds]);

  // Helper to compile review vocabulary items
  const getReviewVocabulary = () => {
    const currentLvl = selectedLevelId || "a1";
    const levelLessons = lessons.filter((l) => l.level === currentLvl);
    const completedLessons = levelLessons.filter(isLessonCompleted);

    if (vocabReviewType === "last") {
      const target = completedLessons[completedLessons.length - 1] || levelLessons[0];
      if (target && target.vocabulary && target.vocabulary.length > 0) {
        return target.vocabulary;
      }
    } else {
      const sourceList = completedLessons.length > 0 ? completedLessons : levelLessons;
      const combined = sourceList.flatMap((l) => l.vocabulary || []);
      if (combined.length > 0) {
        return combined;
      }
    }

    return [
      { word: "Hello", arabic: "مرحباً", pronunciation: "Hello", example: "Hello, nice to meet you!", exampleArabic: "مرحباً، يسعدني لقاؤك!" },
      { word: "Book", arabic: "كتاب", pronunciation: "Book", example: "I am reading a book.", exampleArabic: "أنا أقرأ كتاباً." },
      { word: "Teacher", arabic: "معلم", pronunciation: "Teacher", example: "The teacher is helpful.", exampleArabic: "المعلم متعاون." },
      { word: "Student", arabic: "طالب", pronunciation: "Student", example: "She is a good student.", exampleArabic: "هي طالبة مجتهدة." },
      { word: "School", arabic: "مدرسة", pronunciation: "School", example: "We go to school daily.", exampleArabic: "نذهب للمدرسة يومياً." },
      { word: "Water", arabic: "ماء", pronunciation: "Water", example: "Drink fresh water.", exampleArabic: "اشرب ماءً نقيّاً." },
      { word: "Friend", arabic: "صديق", pronunciation: "Friend", example: "He is my best friend.", exampleArabic: "هو صديقي المفضّل." },
      { word: "Family", arabic: "عائلة", pronunciation: "Family", example: "I love my family.", exampleArabic: "أحب عائلتي." },
    ];
  };

  // Fetch lessons from Firestore on load & when auth state changes
  const loadLessons = async () => {
    setIsDbLoading(true);
    const fetched = await getLessonsFromFirestore();
    setLessons(fetched);
    setIsDbLoading(false);
  };

  const hasAttemptedAnonymous = useRef(false);

  // Real-time local storage listener for finished classes
  useEffect(() => {
    loadLessons();
    
    // Auth Listener
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
    });

    // Poll Completed Lessons list from local storage periodically in case user finished in this tab
    const handleStorageChange = () => {
      try {
        const saved = localStorage.getItem("completed_lesson_ids");
        if (saved) {
          setCompletedLessonIds(JSON.parse(saved));
        }
      } catch (e) {
        console.error("Error syncing storage completed list:", e);
      }
    };

    const interval = setInterval(handleStorageChange, 1500);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  // Update generation loading steps
  useEffect(() => {
    if (!isGenerating) {
      setGenerationStep(0);
      return;
    }
    const interval = setInterval(() => {
      setGenerationStep((prev) => (prev + 1) % GENERATION_STEPS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Handle Authentication (Email Sign up / Login)
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) return;

    setAuthError(null);
    setIsAuthLoading(true);

    try {
      if (isSignUpMode) {
        await createUserWithEmailAndPassword(auth, authEmail, authPassword);
      } else {
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
      }
      setAuthEmail("");
      setAuthPassword("");
    } catch (err: any) {
      console.error("Auth action failed:", err);
      if (err.code === "auth/email-already-in-use") {
        setAuthError("This email is already registered. البريد الإلكتروني مسجل بالفعل.");
      } else if (err.code === "auth/weak-password") {
        setAuthError("Password must be at least 6 characters. يجب أن تكون كلمة المرور من 6 خانات.");
      } else if (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        setAuthError("Incorrect credentials. معلومات الدخول غير صحيحة.");
      } else {
        setAuthError(err.message || "Authentication failed. فشلت عملية المصادقة.");
      }
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  // Generate Lesson for specific level and save to Firestore
  const handleGenerateLesson = async (lvl: 'a1' | 'a2' | 'b1' | 'b2' | 'c1', themeText: string, words?: string[], forcedLessonNum?: number) => {
    if (!themeText.trim() && (!words || words.length === 0)) return;
    
    setIsGenerating(true);
    setGenerationTargetLevel(lvl);
    setGenerationError(null);

    try {
      const lessonNum = forcedLessonNum !== undefined 
        ? forcedLessonNum 
        : (lessons.filter(l => l.level === lvl).length + 1);

      // 1. Call standard backend generation with level and optional custom words
      const response = await fetch("/api/lesson/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          theme: themeText, 
          level: lvl.toUpperCase(),
          words,
          lessonNum
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate lesson. Please check your connection or simplify your theme.");
      }

      const lessonData: LessonData = await response.json();

      lessonData.title = `${lessonNum}`;
      lessonData.arabicTitle = `الدرس ${lessonNum}`;

      // 2. Save instantly to Firebase Firestore under current user UID (or 'guest' if anonymous)
      const currentUserId = user?.uid || "anonymous_guest";
      const newId = await saveLessonToFirestore(lessonData, lvl, currentUserId);

      // Attach database properties to allow instant play tracking
      const playableLesson = {
        ...lessonData,
        id: newId,
        level: lvl,
        userId: currentUserId,
        createdAt: new Date().toISOString()
      };

      // 3. Reload real-time list
      await loadLessons();

      // 4. Start lesson immediately
      onStartLesson(playableLesson);
    } catch (err: any) {
      console.error("Generation error:", err);
      setGenerationError(err.message || "An unexpected error occurred during lesson construction.");
    } finally {
      setIsGenerating(false);
      setGenerationTargetLevel(null);
      // Clear specific theme input
      setCustomThemes(prev => ({ ...prev, [lvl]: "" }));
    }
  };

  // Batch generate 5 lessons in specified level using consecutive sets of 10 words from Oxford 3000
  const handleBatchGenerate = async (lvl: 'a1' | 'a2' | 'b1' | 'b2' | 'c1') => {
    setIsBatchGenerating(true);
    setBatchTargetLevel(lvl);
    setBatchProgress(0);
    setBatchError(null);

    try {
      const levelWordsList = OXFORD_3000_BY_LEVEL[lvl] || [];
      const currentLevelLessons = lessons.filter(l => l.level === lvl);
      const initialCount = currentLevelLessons.length;

      for (let i = 0; i < 5; i++) {
        const nextLessonNum = initialCount + i + 1;
        const themeTitle = `Oxford 3000 Level ${lvl.toUpperCase()} - Lesson ${nextLessonNum}`;
        
        // Pick 10 sequential words
        const startWordIndex = ((initialCount + i) * 10) % (levelWordsList.length || 1);
        let next10Words = levelWordsList.slice(startWordIndex, startWordIndex + 10);
        if (next10Words.length < 10 && levelWordsList.length > 0) {
          const needed = 10 - next10Words.length;
          next10Words = [...next10Words, ...levelWordsList.slice(0, needed)];
        }

        // Generate via API
        const response = await fetch("/api/lesson/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            theme: themeTitle, 
            level: lvl.toUpperCase(),
            words: next10Words,
            lessonNum: nextLessonNum
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to generate lesson #${nextLessonNum}.`);
        }

        const lessonData: LessonData = await response.json();
        lessonData.title = `${nextLessonNum}`;
        lessonData.arabicTitle = `الدرس ${nextLessonNum}`;

        const currentUserId = user?.uid || "anonymous_guest";
        await saveLessonToFirestore(lessonData, lvl, currentUserId);
        
        setBatchProgress(i + 1);
      }

      // Reload real-time list
      await loadLessons();
    } catch (err: any) {
      console.error("Batch generation error:", err);
      setBatchError(err.message || "Failed to complete batch lesson generation. فشل إعداد الدروس.");
    } finally {
      setIsBatchGenerating(false);
      setBatchTargetLevel(null);
    }
  };

  // Helper to slice sequential words
  const getNextSequentialWords = (lvl: 'a1' | 'a2' | 'b1' | 'b2' | 'c1', currentCount: number) => {
    const list = OXFORD_3000_BY_LEVEL[lvl] || [];
    const startIndex = (currentCount * 10) % (list.length || 1);
    let slice = list.slice(startIndex, startIndex + 10);
    if (slice.length < 10 && list.length > 0) {
      const needed = 10 - slice.length;
      slice = [...slice, ...list.slice(0, needed)];
    }
    return { slice, startIndex };
  };

  // Check if a specific lesson is locked in the sequential path
  const isLessonLocked = (levelLessons: FirestoreLesson[], idx: number, les: FirestoreLesson) => {
    if (unlockAllDev) return false;
    if (idx <= 1) return false; // Lessons 1 and 2 are always unlocked
    if (les) return false; // Any existing lesson is unlocked
    const prevLesson = levelLessons[idx - 1];
    if (!prevLesson) return false;
    return !isLessonCompleted(prevLesson);
  };

  // Check if a lesson is fully completed
  const isLessonCompleted = (les: FirestoreLesson) => {
    if (!les) return false;
    const identifier = les.id || `${les.level}_${les.title}`;
    return (
      completedLessonIds.includes(identifier) ||
      (les.id ? completedLessonIds.includes(les.id) : false) ||
      (les.title ? completedLessonIds.includes(`${les.level}_${les.title}`) : false)
    );
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      
      {/* TOP HEADER AREA - DYNAMIC ACCORDING TO ACTIVE TAB */}
      {activeTab === "listening" ? (
        <div id="listening-hero-banner" className="bg-gradient-to-r from-amber-700 via-amber-800 to-amber-900 rounded-xl sm:rounded-3xl p-2.5 sm:p-6 text-white shadow-xs relative overflow-hidden dir-rtl animate-fade-in border border-amber-600/30">
          <div className="absolute -top-10 -left-10 w-36 h-36 sm:w-48 sm:h-48 bg-amber-500/20 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-10 -right-10 w-36 h-36 sm:w-48 sm:h-48 bg-amber-900/40 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex flex-row items-center justify-between gap-2.5 sm:gap-5 relative z-10">
            <div className="flex items-center gap-2.5 sm:gap-4">
              <div className="w-8 sm:w-16 h-8 sm:h-16 rounded-lg sm:rounded-2xl bg-amber-600/60 border border-amber-400/40 flex items-center justify-center text-base sm:text-3xl shrink-0 shadow-inner">
                🎧
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="bg-amber-500/30 text-amber-200 border border-amber-400/30 text-[8px] sm:text-xs font-black uppercase px-2 sm:px-3 py-0.5 rounded-full">
                    Listening Laboratory • مختبر الاستماع
                  </span>
                </div>
                <h2 className="text-xs sm:text-2xl font-black text-white tracking-tight leading-tight">
                  قسم الاستماع التفاعلي والبودكاست الإنجليزي
                </h2>
                <p className="hidden sm:block text-xs sm:text-sm text-amber-100/90 font-medium sm:font-semibold leading-snug sm:leading-relaxed max-w-2xl">
                  تدرّب على الفهم السماعي والاستماع الطبيعي مقسماً حسب المستويات (A1 - C1) مع القارئ الصوتي المتزامن، ترجمة الكلمات الفورية، وترتيب السرعات.
                </p>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-3 shrink-0 bg-black/20 backdrop-blur-md border border-white/20 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl text-[10px] sm:text-xs font-black self-stretch md:self-auto justify-center">
              <span className="text-amber-200">🎙️ دروس استماع A1-C1</span>
              <span className="text-amber-400">•</span>
              <span className="text-emerald-300">⚡ نصوص وقارئ متزامن</span>
            </div>
          </div>
        </div>
      ) : activeTab === "reading" ? (
        <div id="reading-hero-banner" className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 rounded-xl sm:rounded-3xl p-2.5 sm:p-6 text-white shadow-xs relative overflow-hidden dir-rtl animate-fade-in border border-emerald-600/30">
          <div className="flex flex-row items-center justify-between gap-2.5 sm:gap-5 relative z-10">
            <div className="flex items-center gap-2.5 sm:gap-4">
              <div className="w-8 sm:w-16 h-8 sm:h-16 rounded-lg sm:rounded-2xl bg-emerald-600/60 border border-emerald-400/40 flex items-center justify-center text-base sm:text-3xl shrink-0 shadow-inner">
                📚
              </div>
              <div className="space-y-0.5">
                <span className="bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 text-[8px] sm:text-xs font-black uppercase px-2 sm:px-3 py-0.5 rounded-full">
                  Reading Laboratory • مختبر القراءة والقصص
                </span>
                <h2 className="text-xs sm:text-2xl font-black text-white tracking-tight leading-tight">
                  قصص تفاعلية مبسطة لزيادة الحصيلة اللغوية
                </h2>
                <p className="hidden sm:block text-xs sm:text-sm text-emerald-100/90 font-medium sm:font-semibold leading-snug sm:leading-relaxed">
                  اقرأ قصصاً ممتعة، اضغط على أي كلمة للاستماع لنطقها ومعرفة معناها العربي في القاموس التفاعلي.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === "travel" ? (
        <div id="travel-hero-banner" className="bg-gradient-to-r from-purple-800 via-indigo-900 to-purple-950 rounded-xl sm:rounded-3xl p-2.5 sm:p-6 text-white shadow-xs relative overflow-hidden dir-rtl animate-fade-in border border-purple-600/30">
          <div className="absolute -top-10 -left-10 w-36 h-36 sm:w-48 sm:h-48 bg-purple-500/20 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-10 -right-10 w-36 h-36 sm:w-48 sm:h-48 bg-indigo-900/40 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex flex-row items-center justify-between gap-2.5 sm:gap-5 relative z-10">
            <div className="flex items-center gap-2.5 sm:gap-4">
              <div className="w-8 sm:w-16 h-8 sm:h-16 rounded-lg sm:rounded-2xl bg-purple-600/60 border border-purple-400/40 flex items-center justify-center text-base sm:text-3xl shrink-0 shadow-inner">
                🧳
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="bg-purple-500/30 text-purple-200 border border-purple-400/30 text-[8px] sm:text-xs font-black uppercase px-2 sm:px-3 py-0.5 rounded-full">
                    Travel & Daily Situations • دليل المواقف والسفر اليومي
                  </span>
                </div>
                <h2 className="text-xs sm:text-2xl font-black text-white tracking-tight leading-tight">
                  دليل المحادثات والعبارات الأكثر استخداماً في السفر والحياة اليومية
                </h2>
                <p className="hidden sm:block text-xs sm:text-sm text-purple-100/90 font-medium sm:font-semibold leading-snug sm:leading-relaxed max-w-2xl">
                  تدرّب على الجمل والمفردات في المطار، الفندق، المطعم، وسائر مواقف السفر مع تمارين تفاعلية واستماع فوري.
                </p>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-3 shrink-0 bg-black/20 backdrop-blur-md border border-white/20 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl text-[10px] sm:text-xs font-black self-stretch md:self-auto justify-center">
              <span className="text-purple-200">✈️ 20 مواقف سفر حية</span>
              <span className="text-purple-400">•</span>
              <span className="text-emerald-300">💬 حوارات واستماع</span>
            </div>
          </div>
        </div>
      ) : activeTab === "exercises" ? (
        <div id="exercises-hero-banner" className="bg-gradient-to-r from-emerald-800 via-teal-900 to-emerald-950 rounded-xl sm:rounded-3xl p-2.5 sm:p-6 text-white shadow-xs relative overflow-hidden dir-rtl animate-fade-in border border-emerald-600/30">
          <div className="absolute -top-10 -left-10 w-36 h-36 sm:w-48 sm:h-48 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-10 -right-10 w-36 h-36 sm:w-48 sm:h-48 bg-teal-900/40 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex flex-row items-center justify-between gap-2.5 sm:gap-5 relative z-10">
            <div className="flex items-center gap-2.5 sm:gap-4">
              <div className="w-8 sm:w-16 h-8 sm:h-16 rounded-lg sm:rounded-2xl bg-emerald-700/60 border border-emerald-500/40 flex items-center justify-center text-base sm:text-3xl shrink-0 shadow-inner">
                🎓
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 text-[8px] sm:text-xs font-black uppercase px-2 sm:px-3 py-0.5 rounded-full">
                    Learning Path • مسار الدروس والتأسيس
                  </span>
                </div>
                <h2 className="text-xs sm:text-2xl font-black text-white tracking-tight leading-tight">
                  الدروس التفاعلية المنهجية وبنك المفردات الشامل
                </h2>
                <p className="hidden sm:block text-xs sm:text-sm text-emerald-100/90 font-medium sm:font-semibold leading-snug sm:leading-relaxed max-w-2xl">
                  تعلم الإنجليزية خطوة بخطوة من مستويات A1 حتى C1 عبر دروس تفاعلية متدرجة تشمل المفردات، النطق، الاستماع، والممارسة العملية.
                </p>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-3 shrink-0 bg-black/20 backdrop-blur-md border border-white/20 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl text-[10px] sm:text-xs font-black self-stretch md:self-auto justify-center">
              <span className="text-emerald-200">🎓 5 مستويات معتمدة A1-C1</span>
              <span className="text-emerald-400">•</span>
              <span className="text-amber-300">⚡ دروس تفاعلية متكاملة</span>
            </div>
          </div>
        </div>
      ) : null}

      {/* ERROR STATUS PANEL */}
      {generationError && (
        <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5 text-left flex items-start gap-3 shadow-sm animate-scale-up max-w-2xl mx-auto">
          <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
          <div>
            <h4 className="font-extrabold text-rose-900 text-sm">Class Construction Interrupted</h4>
            <p className="text-xs text-rose-600 mt-1 font-semibold leading-relaxed">{generationError}</p>
            <button 
              onClick={() => setGenerationError(null)}
              className="mt-3 text-[10px] bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg font-bold shadow-sm"
            >
              Dismiss Error
            </button>
          </div>
        </div>
      )}

      {/* GENERATION LOADING PANEL */}
      {isGenerating && (
        <div id="dashboard-loading-panel" className="bg-[#FAF9F5] border border-brand-sage/20 rounded-2xl p-6 text-center space-y-3 max-w-md mx-auto shadow-md">
          <div className="relative mx-auto w-10 h-10">
            <Loader2 className="w-10 h-10 text-brand-sage animate-spin" />
          </div>
          <h4 className="text-xs font-black text-text-dark uppercase tracking-wider">
            Constructing Interconnected Lesson for {generationTargetLevel?.toUpperCase()}...
          </h4>
          <div className="bg-white rounded-xl p-3 border border-border-soft shadow-inner">
            <p className="text-xs font-extrabold text-text-charcoal">
              {GENERATION_STEPS[generationStep].en}
            </p>
            <p className="text-[10px] text-text-warm-gray mt-1 font-semibold dir-rtl">
              {GENERATION_STEPS[generationStep].ar}
            </p>
          </div>
        </div>
      )}

      {/* Main dashboard has a clean level selection layout without root tabs */}

      {/* ACTIVE SCREEN ROUTER */}
      {isReviewingVocab ? (
        <VocabularyReview
          vocabulary={getReviewVocabulary()}
          reviewType={vocabReviewType}
          onClose={() => setIsReviewingVocab(false)}
          onAwardXP={onAwardXP}
          onComplete={() => {
            if (vocabReviewType === "last") {
              setDailyTasksState(prev => {
                const updated = { ...prev, date: todayDateStr, task1: true };
                try {
                  localStorage.setItem("daily_tasks_state", JSON.stringify(updated));
                } catch (e) {
                  console.error("Error saving daily task 1:", e);
                }
                return updated;
              });
            } else {
              setDailyTasksState(prev => {
                const updated = { ...prev, date: todayDateStr, task2: true };
                try {
                  localStorage.setItem("daily_tasks_state", JSON.stringify(updated));
                } catch (e) {
                  console.error("Error saving daily task 2:", e);
                }
                return updated;
              });
            }
          }}
        />
      ) : isEmojiGameActive ? (
        <EmojiMatchingGame 
          currentLevelId={selectedLevelId}
          onClose={() => setIsEmojiGameActive(false)}
          onAwardXP={onAwardXP}
        />
      ) : selectedLevelId === null ? (
        activeTab === "exercises" ? (
          <div className="space-y-3 dir-rtl">
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-5 items-stretch dir-rtl">
            {LEVELS.map((level, index) => {
              const lvl = level.id as 'a1' | 'a2' | 'b1' | 'b2' | 'c1';
              
              // Filter & Sort lessons belonging to this level
              const levelLessons = lessons
                .filter(l => l.level === lvl)
                .sort((a, b) => {
                  const numA = parseInt(a.title);
                  const numB = parseInt(b.title);
                  if (!isNaN(numA) && !isNaN(numB)) {
                    return numA - numB;
                  }
                  return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                });

              // Calculate total based on static oxfordWords list
              const list = OXFORD_3000_BY_LEVEL[lvl] || [];
              const hasStaticList = list.length > 0;
              const totalSequentialLessons = hasStaticList ? Math.ceil(list.length / 10) : levelLessons.length;

              // Calculate completed percentage
              const completedCount = levelLessons.filter(isLessonCompleted).length;
              const completedPercent = totalSequentialLessons > 0 
                ? Math.round((completedCount / totalSequentialLessons) * 100) 
                : 0;

              const isLastSingleItem = index === LEVELS.length - 1 && LEVELS.length % 2 !== 0;

              const levelGradients: Record<string, { bg: string; border: string; badge: string; text: string; icon: string; buttonBg: string; barBg: string }> = {
                a1: {
                  bg: "from-emerald-500/10 via-emerald-500/5 to-transparent",
                  border: "border-emerald-200 hover:border-emerald-500",
                  badge: "bg-emerald-100 text-emerald-800 border-emerald-300",
                  text: "text-emerald-950",
                  icon: "🌱",
                  buttonBg: "bg-emerald-600 hover:bg-emerald-700 text-white",
                  barBg: "bg-emerald-500"
                },
                a2: {
                  bg: "from-teal-500/10 via-teal-500/5 to-transparent",
                  border: "border-teal-200 hover:border-teal-500",
                  badge: "bg-teal-100 text-teal-800 border-teal-300",
                  text: "text-teal-950",
                  icon: "🌿",
                  buttonBg: "bg-teal-600 hover:bg-teal-700 text-white",
                  barBg: "bg-teal-500"
                },
                b1: {
                  bg: "from-sky-500/10 via-sky-500/5 to-transparent",
                  border: "border-sky-200 hover:border-sky-500",
                  badge: "bg-sky-100 text-sky-800 border-sky-300",
                  text: "text-sky-950",
                  icon: "🌳",
                  buttonBg: "bg-sky-600 hover:bg-sky-700 text-white",
                  barBg: "bg-sky-500"
                },
                b2: {
                  bg: "from-indigo-500/10 via-indigo-500/5 to-transparent",
                  border: "border-indigo-200 hover:border-indigo-500",
                  badge: "bg-indigo-100 text-indigo-800 border-indigo-300",
                  text: "text-indigo-950",
                  icon: "🚀",
                  buttonBg: "bg-indigo-600 hover:bg-indigo-700 text-white",
                  barBg: "bg-indigo-500"
                },
                c1: {
                  bg: "from-amber-500/10 via-amber-500/5 to-transparent",
                  border: "border-amber-200 hover:border-amber-500",
                  badge: "bg-amber-100 text-amber-900 border-amber-300",
                  text: "text-amber-950",
                  icon: "👑",
                  buttonBg: "bg-amber-600 hover:bg-amber-700 text-white",
                  barBg: "bg-amber-500"
                }
              };

              const styleConfig = levelGradients[lvl] || levelGradients.a1;

              return (
                <div 
                  id={`level-card-overview-${lvl}`}
                  key={lvl}
                  className={`bg-white border sm:border-2 ${styleConfig.border} bg-gradient-to-b ${styleConfig.bg} rounded-xl sm:rounded-3xl overflow-hidden shadow-2xs sm:shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between p-2.5 sm:p-5 text-right dir-rtl relative group cursor-pointer ${
                    isLastSingleItem ? 'col-span-2 sm:col-span-2 md:col-span-1' : ''
                  }`}
                  onClick={() => setSelectedLevelId(lvl)}
                >
                  <div className="space-y-1.5 sm:space-y-3.5 flex-1 flex flex-col justify-between">
                    {/* Level Card Top Header */}
                    <div className="flex items-center justify-between gap-1 sm:gap-2">
                      <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
                        <span className="text-sm sm:text-2xl p-0.5 sm:p-1.5 bg-white/80 rounded-lg sm:rounded-xl border border-gray-100 shadow-2xs shrink-0">
                          {styleConfig.icon}
                        </span>
                        <span className={`text-[9px] sm:text-xs font-black uppercase px-1.5 sm:px-3 py-0.5 rounded-full border truncate ${styleConfig.badge}`}>
                          Level {level.label}
                        </span>
                      </div>
                      <span className="text-[8px] sm:text-[10px] font-extrabold text-gray-700 bg-white/90 border border-gray-200/80 px-1.5 sm:px-2.5 py-0.5 rounded-md sm:rounded-lg shadow-2xs shrink-0">
                        {totalSequentialLessons} درساً
                      </span>
                    </div>

                    {/* Level Title & Description */}
                    <div className="space-y-0.5 sm:space-y-1">
                      <h3 className={`text-xs sm:text-lg font-black ${styleConfig.text} group-hover:text-emerald-700 transition-colors leading-tight sm:leading-snug`}>
                        {level.ar}
                      </h3>
                      <p className="text-[10px] sm:text-xs text-gray-600 font-medium leading-tight sm:leading-relaxed line-clamp-1 sm:line-clamp-2">
                        {level.desc}
                      </p>
                    </div>

                    {/* Progress Bar */}
                    {totalSequentialLessons > 0 ? (
                      <div className="space-y-1 sm:space-y-1.5 pt-1 sm:pt-2 border-t border-gray-100/80">
                        <div className="flex items-center justify-between text-[9px] sm:text-[11px] font-bold text-gray-600">
                          <span className="truncate">الإنجاز: {completedCount}/{totalSequentialLessons}</span>
                          <span className="font-extrabold text-gray-800 shrink-0">{completedPercent}%</span>
                        </div>
                        <div className="w-full bg-gray-100 h-1.5 sm:h-2 rounded-full overflow-hidden p-0.5 border border-gray-200/60">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${styleConfig.barBg}`}
                            style={{ width: `${completedPercent}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <p className="text-[9px] text-gray-400 font-bold">
                        جاهز للبدء
                      </p>
                    )}
                  </div>

                  <button
                    id={`enter-level-${lvl}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLevelId(lvl);
                    }}
                    className={`w-full mt-2 sm:mt-4 flex items-center justify-center gap-1 sm:gap-2 py-1.5 sm:py-3 rounded-lg sm:rounded-xl text-[10px] sm:text-sm font-black shadow-2xs transition-all active:scale-98 cursor-pointer ${styleConfig.buttonBg}`}
                  >
                    <span>دخول المستوى</span>
                    <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 rotate-180 shrink-0" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        ) : activeTab === "reading" ? (
          <div className="space-y-8 animate-fade-in text-left">
            {/* Reading Header */}
            <div className="bg-emerald-50/20 border border-emerald-100 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 shadow-xs">
              <div className="bg-emerald-100/60 p-4 rounded-2xl text-emerald-800 text-3xl shadow-inner">
                📚
              </div>
              <div className="space-y-1.5 text-center md:text-left flex-1">
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase px-2.5 py-1 rounded-full">
                  A1 Reading Lab • مختبر القراءة
                </span>
                <h2 className="text-xl font-extrabold text-emerald-950">
                  Interactive Stories • قصص تفاعلية ممتعة
                </h2>
                <p className="text-xs text-emerald-800 font-semibold leading-relaxed">
                  Improve your vocabulary by reading short, charming stories carefully restricted to CEFR A1 level. Click on any English word to speak it and see its Arabic meaning instantly!
                </p>
                <p className="text-xs text-emerald-600 font-bold dir-rtl mt-1">
                  طور حصيلتك اللغوية من خلال قراءة قصص قصيرة مبسطة تناسب مستوى مبتدئ A1 تماماً. اضغط على أي كلمة لعرض ترجمتها الفورية والاستماع لنطقها السليم!
                </p>
              </div>
            </div>

            {/* Stories Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {A1_STORIES.map((story, idx) => {
                const isCompleted = completedStoryIds.includes(story.id);
                return (
                  <div
                    key={story.id}
                    className={`border rounded-2xl p-5 bg-white transition-all hover:shadow-md cursor-pointer flex flex-col justify-between group relative overflow-hidden ${
                      isCompleted ? "border-emerald-200 bg-emerald-50/5" : "border-border-beige"
                    }`}
                    onClick={() => {
                      setSelectedStory(story);
                      setActiveSentenceIdx(null);
                      setSelectedWordInfo(null);
                    }}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">{story.coverEmoji}</span>
                        <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                          isCompleted ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-500"
                        }`}>
                          {isCompleted ? "Completed • مكتمل" : `Story ${idx + 1}`}
                        </span>
                      </div>
                      
                      <div>
                        <h3 className="font-extrabold text-text-charcoal group-hover:text-brand-sage transition-colors text-sm">
                          {story.englishTitle}
                        </h3>
                        <h4 className="text-xs font-black text-text-warm-gray dir-rtl">
                          {story.arabicTitle}
                        </h4>
                      </div>

                      <p className="text-[11px] text-text-warm-gray line-clamp-2 leading-relaxed">
                        {story.descriptionEn}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-border-beige/40 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-gray-400">
                        {story?.sentences?.length || 0} Sentences
                      </span>
                      <span className="text-xs font-black text-brand-sage group-hover:translate-x-1 transition-transform flex items-center gap-1">
                        Read Story <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Immersive Reader Overlay / Box */}
            {selectedStory && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in animate-duration-200">
                <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-gray-100 animate-scale-up animate-duration-200">
                  {/* Reader Header */}
                  <div className="bg-bg-cream border-b border-border-beige p-5 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{selectedStory.coverEmoji}</span>
                      <div>
                        <h3 className="font-extrabold text-text-charcoal text-sm">
                          {selectedStory.englishTitle}
                        </h3>
                        <h4 className="text-xs font-bold text-text-warm-gray dir-rtl">
                          {selectedStory.arabicTitle}
                        </h4>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedStory(null)}
                      className="bg-gray-100 hover:bg-gray-200 text-text-charcoal p-2 rounded-full transition-colors cursor-pointer text-xs font-black"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Reader Body */}
                  <div className="p-6 overflow-y-auto space-y-6 flex-1 text-left">
                    <div className="bg-emerald-50/10 border border-emerald-100/40 rounded-2xl p-4 text-center space-y-1">
                      <span className="text-[10px] font-black text-emerald-800 uppercase tracking-wider block">
                        Reading Tip • نصيحة للقراءة
                      </span>
                      <p className="text-[11px] text-emerald-700 font-bold leading-relaxed">
                        Click on any word to hear its pronunciation and see its exact Arabic meaning. Use the play button to hear whole sentences!
                      </p>
                      <p className="text-[10px] text-emerald-600 font-bold dir-rtl">
                        اضغط على أي كلمة للاستماع لنطقها ومعرفة معناها العربي. استخدم زر التشغيل لسماع جمل كاملة!
                      </p>
                    </div>

                    <div className="space-y-4">
                      {selectedStory.sentences.map((sentence, sIdx) => {
                        const isActive = activeSentenceIdx === sIdx;
                        return (
                          <div
                            key={sIdx}
                            className={`p-4 rounded-2xl transition-all border ${
                              isActive 
                                ? "bg-emerald-50/20 border-emerald-200 ring-1 ring-emerald-200" 
                                : "bg-[#FAF9F5]/40 border-border-beige hover:border-emerald-100 hover:bg-white"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              {/* Read Aloud Button */}
                              <button
                                onClick={() => {
                                  setActiveSentenceIdx(sIdx);
                                  speakText(sentence.english, 0.85, undefined, () => {
                                    setActiveSentenceIdx(null);
                                  });
                                }}
                                className={`p-2 rounded-xl border transition-all shrink-0 cursor-pointer ${
                                  isActive
                                    ? "bg-emerald-600 text-white border-emerald-700 shadow-sm"
                                    : "bg-white text-emerald-700 border-emerald-100 hover:bg-emerald-50"
                                }`}
                                title="Pronounce Sentence"
                              >
                                <Volume2 className="w-4 h-4" />
                              </button>

                              <div className="space-y-2 flex-1">
                                {/* Interactive Words Block */}
                                <div className="flex flex-wrap gap-x-1.5 gap-y-2 text-base font-bold text-text-charcoal leading-relaxed tracking-wide">
                                  {sentence.words.map((wToken, wIdx) => {
                                    // Strip punctuation for matching
                                    const cleanWord = wToken.en.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
                                    const isWordSelected = selectedWordInfo?.en === cleanWord;
                                    return (
                                      <span
                                        key={wIdx}
                                        onClick={() => {
                                          if (cleanWord.trim()) {
                                            speakWord(cleanWord);
                                            setSelectedWordInfo(wToken);
                                          }
                                        }}
                                        className={`px-1.5 py-0.5 rounded-md cursor-pointer transition-colors ${
                                          isWordSelected
                                            ? "bg-amber-100 text-amber-950 font-extrabold shadow-xs"
                                            : "hover:bg-emerald-50 hover:text-emerald-800"
                                        }`}
                                      >
                                        {wToken.en}
                                      </span>
                                    );
                                  })}
                                </div>

                                <div className="text-xs font-bold text-text-warm-gray dir-rtl border-t border-border-beige/30 pt-1.5 leading-relaxed">
                                  {sentence.arabic}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Word Translation / Footer Section */}
                  <div className="bg-bg-cream border-t border-border-beige p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      {selectedWordInfo ? (
                        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-center gap-3 w-full sm:w-auto animate-scale-up">
                          <div className="bg-amber-100 p-2 rounded-xl text-amber-800 font-extrabold text-sm font-mono shadow-inner">
                            {selectedWordInfo.en}
                          </div>
                          <div className="text-left">
                            <span className="block text-[10px] font-mono text-amber-600 font-bold uppercase leading-none">Meaning • المعنى</span>
                            <span className="text-sm font-extrabold text-amber-950 mt-1 block">
                              {selectedWordInfo.ar || "Article / Pronoun • أداة ربط / ضمير"}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-text-warm-gray font-semibold">
                          Click on any word to show its instant dictionary card here!
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                      {completedStoryIds.includes(selectedStory.id) ? (
                        <div className="flex items-center gap-1 bg-emerald-100 border border-emerald-200 text-emerald-800 px-4 py-2 rounded-xl text-xs font-black">
                          <Check className="w-4 h-4" /> Completed • لقد أتممت قراءتها!
                        </div>
                      ) : (
                        <button
                          onClick={() => handleMarkStoryCompleted(selectedStory.id)}
                          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-xs font-black shadow-md active:scale-95 transition-all cursor-pointer"
                        >
                          Mark as Completed (+50 XP) • تم الإنجاز
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : activeTab === "travel" ? (
          <div id="travel-situations-main-view" className="border-2 border-purple-200 bg-gradient-to-b from-purple-50/50 via-white to-indigo-50/20 p-4 sm:p-6 md:p-8 rounded-3xl shadow-xs space-y-6 animate-fade-in text-left">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-purple-100 pb-3 gap-3 dir-rtl">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🧳</span>
                <h3 className="font-extrabold text-purple-950 text-base sm:text-lg">
                  دليل السفر والحياة اليومية • Travel & Daily Life Guide
                </h3>
              </div>
              <span className="text-xs font-black text-purple-700 bg-purple-100 px-3 py-1 rounded-full border border-purple-200">
                {ALL_PRACTICE_LESSONS.length} حصة تفاعلية • {ALL_PRACTICE_LESSONS.length * 10} كلمة مفتاحية
              </span>
            </div>

            {!selectedTravelLesson ? (
              /* Grid of 20 Lessons */
              <div className="space-y-6">
                <div className="bg-white/90 border border-purple-100 p-4 sm:p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-2xs">
                  <div className="space-y-1 text-right">
                    <h4 className="text-sm sm:text-base font-black text-purple-950">اختر موقفاً لبدء التمرن والممارسة التفاعلية:</h4>
                    <p className="text-xs font-medium text-purple-800">
                      تتضمن كل حصة 10 كلمات مفتاحية أساسية مع الاستماع للنطق الصحيح والنص الحواري التفاعلي.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 bg-purple-50 px-4 py-2 rounded-xl border border-purple-100 text-xs font-black text-purple-900 shrink-0">
                    <span>التقدم:</span>
                    <span className="text-purple-700 font-extrabold">
                      {ALL_PRACTICE_LESSONS.filter(l => completedStoryIds.includes(l.id)).length} / {ALL_PRACTICE_LESSONS.length} حصة
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-5 dir-rtl">
                  {ALL_PRACTICE_LESSONS.map((lesson) => {
                    const isCompleted = completedStoryIds.includes(lesson.id);
                    return (
                      <div
                        key={lesson.id}
                        onClick={() => {
                          setSelectedTravelLesson(lesson);
                          setTravelPhase(1);
                          setSelectedWordInfo(null);
                        }}
                        className={`p-2.5 sm:p-5 bg-white border rounded-xl sm:rounded-3xl shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group space-y-2 sm:space-y-3 ${
                          isCompleted ? "border-purple-300 bg-purple-50/20" : "border-gray-200/80 hover:border-purple-300"
                        }`}
                      >
                        <div className="space-y-1.5 sm:space-y-2">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-lg sm:text-2xl p-1 sm:p-2 bg-purple-50 rounded-lg sm:rounded-2xl border border-purple-100 shrink-0">
                              {lesson.coverEmoji}
                            </span>
                            <div className="flex flex-wrap items-center justify-end gap-1">
                              <span className="text-[9px] sm:text-[10px] font-black uppercase px-1.5 sm:px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                                حصة {lesson.lessonNumber}
                              </span>
                              {isCompleted && (
                                <span className="text-[9px] sm:text-[10px] font-black uppercase px-1.5 py-0.5 rounded-full bg-emerald-600 text-white flex items-center gap-0.5">
                                  <Check className="w-2.5 h-2.5" /> تم
                                </span>
                              )}
                            </div>
                          </div>

                          <div>
                            <h3 className="font-black text-gray-900 text-xs sm:text-base group-hover:text-purple-700 transition-colors line-clamp-2 leading-tight">
                              {lesson.titleEn}
                            </h3>
                            <h4 className="text-[10px] sm:text-xs font-bold text-purple-900 dir-rtl text-right mt-0.5 line-clamp-1">
                              {lesson.titleAr}
                            </h4>
                          </div>
                        </div>

                        <div className="pt-1.5 border-t border-gray-100">
                          <button
                            type="button"
                            className="w-full py-1.5 sm:py-2 bg-purple-800 hover:bg-purple-900 text-white font-black text-[11px] sm:text-xs rounded-lg sm:rounded-xl transition-all cursor-pointer shadow-xs flex items-center justify-center gap-1 active:scale-98 min-h-[36px] sm:min-h-[38px]"
                          >
                            <span>{isCompleted ? "مراجعة الموقف" : "ابدأ الموقف"}</span>
                            <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* 5-Phase Interactive Lesson View for Travel & Daily Life */
              <div className="bg-white border border-purple-200 rounded-3xl p-4 sm:p-6 md:p-8 space-y-6 animate-fade-in text-left shadow-xs">
                {/* Top Header */}
                <div className="flex items-center justify-between border-b border-purple-100 pb-4 dir-rtl">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl p-2 bg-purple-50 rounded-2xl border border-purple-100">
                      {selectedTravelLesson.coverEmoji}
                    </span>
                    <div>
                      <h3 className="text-lg font-black text-purple-950">
                        {selectedTravelLesson.titleAr}
                      </h3>
                      <p className="text-xs font-bold text-slate-500 font-mono">
                        {selectedTravelLesson.titleEn}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTravelLesson(null);
                      setTravelPhase(1);
                    }}
                    className="px-3.5 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-900 rounded-xl text-xs font-black border border-purple-200 transition-colors cursor-pointer"
                  >
                    ← العودة لقائمة الحصص
                  </button>
                </div>

                {/* Launch Travel Lesson Runner */}
                {travelLessonData && (
                  <div className="space-y-4 text-center py-6">
                    <p className="text-sm font-bold text-slate-700">
                      جاهز للبدء في حصة "{selectedTravelLesson.titleAr}" ({selectedTravelLesson.titleEn})؟
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (onStartLesson) {
                          onStartLesson(travelLessonData);
                          setSelectedTravelLesson(null);
                        }
                      }}
                      className="px-6 py-3 bg-purple-700 hover:bg-purple-800 text-white font-black text-sm rounded-xl shadow-md transition-all cursor-pointer"
                    >
                      ابدأ التمرن التفاعلي الآن (5 مراحل) ←
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          (() => {
            // IF NO LEVEL IS SELECTED IN LISTENING MODE, DISPLAY ALL 5 CEFR LEVEL CARDS
            if (selectedLevelId === null) {
              return (
                <div id="listening-level-overview-container" className="space-y-6 animate-fade-in text-right dir-rtl">
                  
                  {/* Grid Header Intro */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-amber-50/60 border border-amber-200/80 p-4 rounded-2xl">
                    <div className="space-y-0.5">
                      <h3 className="text-sm sm:text-base font-black text-amber-950 flex items-center gap-2">
                        <span>🎧</span> اختر مستوى الاستماع للبدء
                      </h3>
                      <p className="text-xs text-amber-900/80 font-medium">
                        محتوى صوتی وتدريبات استماع تفاعلية مقسمة حسب إطار CEFR الأوروبي
                      </p>
                    </div>
                    <span className="text-xs font-bold text-amber-800 bg-amber-100/90 border border-amber-300/60 px-3 py-1 rounded-xl shrink-0">
                      5 مستويات تعليمية
                    </span>
                  </div>

                  {/* Notification banner if user clicks locked level */}
                  {lockedNotice && (
                    <div className="bg-rose-50 border-2 border-rose-300 text-rose-950 p-3.5 rounded-2xl flex items-center justify-between text-xs font-extrabold shadow-sm animate-fade-in">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-rose-200 text-rose-800 flex items-center justify-center shrink-0">
                          <Lock className="w-4 h-4" />
                        </div>
                        <span>{lockedNotice}</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => setLockedNotice(null)} 
                        className="text-rose-700 hover:text-rose-950 font-black px-2.5 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 cursor-pointer transition-colors"
                      >
                        إغلاق ✕
                      </button>
                    </div>
                  )}

                  {/* Responsive Grid of 5 Level Cards (2 Columns on Mobile) */}
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4 items-stretch">
                    {LEVELS.map((level, index) => {
                      const lvlId = level.id as 'a1' | 'a2' | 'b1' | 'b2' | 'c1';
                      const isLocked = false;
                      const episodeCount = lvlId === "a1" ? PODCAST_EPISODES.length
                        : lvlId === "a2" ? PODCAST_EPISODES_A2.length
                        : lvlId === "b1" ? PODCAST_EPISODES_B1.length
                        : lvlId === "b2" ? PODCAST_EPISODES_B2.length
                        : PODCAST_EPISODES_C1.length;

                      const levelGradients: Record<string, { bg: string; border: string; badge: string; text: string; icon: string; buttonBg: string }> = {
                        a1: {
                          bg: "from-emerald-500/10 via-emerald-500/5 to-transparent",
                          border: "border-emerald-200 hover:border-emerald-500",
                          badge: "bg-emerald-100 text-emerald-800 border-emerald-300",
                          text: "text-emerald-950",
                          icon: "🌱",
                          buttonBg: "bg-emerald-700 hover:bg-emerald-800 text-white"
                        },
                        a2: {
                          bg: "from-teal-500/10 via-teal-500/5 to-transparent",
                          border: "border-teal-200 hover:border-teal-500",
                          badge: "bg-teal-100 text-teal-800 border-teal-300",
                          text: "text-teal-950",
                          icon: "🌿",
                          buttonBg: "bg-teal-700 hover:bg-teal-800 text-white"
                        },
                        b1: {
                          bg: "from-sky-500/10 via-sky-500/5 to-transparent",
                          border: "border-sky-200 hover:border-sky-500",
                          badge: "bg-sky-100 text-sky-800 border-sky-300",
                          text: "text-sky-950",
                          icon: "🌳",
                          buttonBg: "bg-sky-700 hover:bg-sky-800 text-white"
                        },
                        b2: {
                          bg: "from-indigo-500/10 via-indigo-500/5 to-transparent",
                          border: "border-indigo-200 hover:border-indigo-500",
                          badge: "bg-indigo-100 text-indigo-800 border-indigo-300",
                          text: "text-indigo-950",
                          icon: "🚀",
                          buttonBg: "bg-indigo-700 hover:bg-indigo-800 text-white"
                        },
                        c1: {
                          bg: "from-amber-500/10 via-amber-500/5 to-transparent",
                          border: "border-amber-200 hover:border-amber-500",
                          badge: "bg-amber-100 text-amber-900 border-amber-300",
                          text: "text-amber-950",
                          icon: "👑",
                          buttonBg: "bg-amber-700 hover:bg-amber-800 text-white"
                        }
                      };

                      const styleConfig = levelGradients[lvlId] || levelGradients.a1;
                      const isLastSingleItem = index === LEVELS.length - 1 && LEVELS.length % 2 !== 0;

                      return (
                        <button
                          key={level.id}
                          type="button"
                          id={`listening-level-card-${level.id}`}
                          onClick={() => {
                            if (isLocked) {
                              setLockedNotice(`قسم (${level.ar}) غير جاهز حالياً، سيتوفر قريباً!`);
                              return;
                            }
                            setLockedNotice(null);
                            setSelectedLevelId(lvlId);
                            if (onSelectLevel) onSelectLevel(lvlId);
                          }}
                          className={`bg-white border sm:border-2 ${styleConfig.border} bg-gradient-to-b ${styleConfig.bg} rounded-xl sm:rounded-3xl p-2.5 sm:p-5 shadow-2xs hover:shadow-xl transition-all cursor-pointer text-right flex flex-col justify-between group relative overflow-hidden h-full ${
                            isLastSingleItem ? 'col-span-2 sm:col-span-2 md:col-span-1' : ''
                          }`}
                        >
                          <div className="space-y-1.5 sm:space-y-3.5 w-full">
                            {/* Card Header Badges */}
                            <div className="flex items-center justify-between gap-1 sm:gap-2 w-full">
                              <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
                                <span className="text-sm sm:text-2xl p-0.5 sm:p-1.5 bg-white/80 rounded-lg sm:rounded-xl border border-gray-100 shadow-2xs shrink-0">
                                  {styleConfig.icon}
                                </span>
                                <span className={`text-[9px] sm:text-xs font-black uppercase px-1.5 sm:px-3 py-0.5 rounded-full border truncate ${styleConfig.badge}`}>
                                  Level {level.label}
                                </span>
                              </div>
                              {isLocked ? (
                                <span className="text-[8px] sm:text-[10px] font-black text-rose-700 bg-rose-100/90 border border-rose-300/80 px-1.5 sm:px-2 py-0.5 rounded-md sm:rounded-lg flex items-center gap-1 shadow-2xs shrink-0">
                                  <Lock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-rose-600" /> مغلق
                                </span>
                              ) : (
                                <span className="text-[8px] sm:text-[10px] font-extrabold text-gray-700 bg-white/90 border border-gray-200/80 px-1.5 sm:px-2.5 py-0.5 rounded-md sm:rounded-lg shadow-2xs shrink-0">
                                  🎙️ {episodeCount} درساً
                                </span>
                              )}
                            </div>

                            {/* Title & Description */}
                            <div className="space-y-0.5 sm:space-y-1">
                              <h3 className={`text-xs sm:text-lg font-black ${styleConfig.text} group-hover:text-amber-700 transition-colors leading-tight sm:leading-snug`}>
                                {level.ar}
                              </h3>
                              <p className="text-[10px] sm:text-xs text-gray-600 font-medium leading-tight sm:leading-relaxed line-clamp-1 sm:line-clamp-2">
                                {level.desc}
                              </p>

                              {isLocked && (
                                <div className="mt-1.5 sm:mt-2.5 p-1.5 sm:p-2.5 bg-rose-50/90 border border-rose-200/80 rounded-lg sm:rounded-xl flex items-center gap-1 text-rose-800 text-[9px] sm:text-[11px] font-extrabold shadow-2xs">
                                  <Lock className="w-3 h-3 text-rose-600 shrink-0" />
                                  <span>هذا القسم غير جاهز</span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Action Footer Button extending width 100% */}
                          <div className="mt-2.5 sm:mt-5 pt-2 sm:pt-3 border-t border-gray-100/80 w-full">
                            {isLocked ? (
                              <div className="w-full py-1.5 sm:py-2 bg-gray-100 text-gray-400 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-black flex items-center justify-center gap-1">
                                <Lock className="w-3 h-3" /> قسم مغلق
                              </div>
                            ) : (
                              <div className={`w-full py-1.5 sm:py-2.5 ${styleConfig.buttonBg} rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-black shadow-xs flex items-center justify-center gap-1 sm:gap-2 transition-all group-hover:shadow-md`}>
                                <span>ابدأ الاستماع</span>
                                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 rotate-180" />
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            }

            // Filter videos based on active category
            let activeCategoryVideos: ListeningVideo[] = [];
            if (activeListeningCategory === "daily_lesson" || activeListeningCategory === "podcast_a1") {
              activeCategoryVideos = selectedLevelId === "a2"
                ? PODCAST_EPISODES_A2
                : selectedLevelId === "b1"
                ? PODCAST_EPISODES_B1
                : selectedLevelId === "b2"
                ? PODCAST_EPISODES_B2
                : selectedLevelId === "c1"
                ? PODCAST_EPISODES_C1
                : PODCAST_EPISODES;
            } else if (activeListeningCategory === "review_lesson" || activeListeningCategory === "general_lessons") {
              activeCategoryVideos = DEFAULT_LISTENING_VIDEOS;
            } else {
              activeCategoryVideos = ALL_PODCAST_EPISODES;
            }
            
            const currentVideo = activeCategoryVideos.find(v => v.id === selectedVideoId) || activeCategoryVideos[0];
            
            return (
              <div className="space-y-6 animate-fade-in text-left">
                {/* SUB-SECTIONS NAVIGATION */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-indigo-600 text-white text-xs font-black px-2.5 py-0.5 rounded-lg">
                      {selectedLevelId?.toUpperCase()}
                    </span>
                    <span className="text-xs font-bold text-gray-700">دروس الاستماع</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLevelId(null);
                      if (onSelectLevel) onSelectLevel(null);
                    }}
                    className="text-[11px] font-extrabold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg border border-indigo-100 transition-all cursor-pointer"
                  >
                    ← تغيير المستوى
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {LISTENING_CATEGORIES.map((cat) => {
                    const isActive = activeListeningCategory === cat.id;
                    let count = 0;
                    if (cat.id === "daily_lesson" || cat.id === "podcast_a1") {
                      count = selectedLevelId === "a2"
                        ? PODCAST_EPISODES_A2.length
                        : selectedLevelId === "b1"
                        ? PODCAST_EPISODES_B1.length
                        : selectedLevelId === "b2"
                        ? PODCAST_EPISODES_B2.length
                        : selectedLevelId === "c1"
                        ? PODCAST_EPISODES_C1.length
                        : PODCAST_EPISODES.length;
                    } else if (cat.id === "review_lesson" || cat.id === "general_lessons") {
                      count = DEFAULT_LISTENING_VIDEOS.length;
                    } else {
                      count = ALL_PODCAST_EPISODES.length;
                    }

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setActiveListeningCategory(cat.id);
                          const catVideos = (cat.id === "daily_lesson" || cat.id === "podcast_a1")
                            ? (selectedLevelId === "a2"
                                ? PODCAST_EPISODES_A2
                                : selectedLevelId === "b1"
                                ? PODCAST_EPISODES_B1
                                : selectedLevelId === "b2"
                                ? PODCAST_EPISODES_B2
                                : selectedLevelId === "c1"
                                ? PODCAST_EPISODES_C1
                                : PODCAST_EPISODES)
                            : (cat.id === "review_lesson" || cat.id === "general_lessons")
                            ? DEFAULT_LISTENING_VIDEOS
                            : ALL_PODCAST_EPISODES;
                          if (catVideos.length > 0) {
                            setSelectedVideoId(catVideos[0].id);
                          } else {
                            setSelectedVideoId("");
                          }
                        }}
                        className={`border rounded-2xl p-4 text-left transition-all cursor-pointer flex flex-col justify-between hover:shadow-md hover:scale-[1.01] ${
                          isActive
                            ? "border-indigo-500 bg-indigo-50/20 ring-1 ring-indigo-300"
                            : "border-border-beige bg-white"
                        }`}
                      >
                        <div className="space-y-1.5 w-full">
                          <div className="flex items-center justify-between w-full">
                            <span className="text-xl">{cat.icon}</span>
                            <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                              isActive ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-500"
                            }`}>
                              {count} Video{count !== 1 ? "s" : ""}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-extrabold text-text-charcoal text-xs">
                              {cat.nameEn}
                            </h3>
                            <h4 className="text-[11px] font-black text-text-warm-gray dir-rtl">
                              {cat.nameAr}
                            </h4>
                          </div>
                          <p className="text-[10px] text-text-warm-gray leading-relaxed font-semibold">
                            {cat.descriptionEn}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Grid of Player + Sidebar */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                  
                  {/* 1. Sidebar list of Videos */}
                  <div className="space-y-4 lg:col-span-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-black text-text-charcoal flex items-center gap-2">
                        <Video className="w-4 h-4 text-indigo-600" />
                        Select Video • اختر درساً
                      </h3>
                      
                      {/* Toggle Add Custom Link Form Button */}
                      <button
                        type="button"
                        onClick={() => setShowAddVideoForm(!showAddVideoForm)}
                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-black px-2.5 py-1.5 rounded-lg border border-indigo-200 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        Add Link • إضافة رابط
                      </button>
                    </div>

                    {/* Add Video Form Overlay/Card */}
                    {showAddVideoForm && (
                      <form onSubmit={handleAddVideo} className="bg-white border-2 border-indigo-100 rounded-2xl p-4 shadow-sm space-y-3.5 animate-scale-up">
                        <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                          <span className="text-[11px] font-black text-indigo-950">Add Custom Video • إضافة فيديو مخصص</span>
                          <button type="button" onClick={() => setShowAddVideoForm(false)} className="text-gray-400 hover:text-gray-600 font-extrabold">✕</button>
                        </div>
                        
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-500 uppercase">Lesson Title (English)</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Shopping at the Supermarket"
                            value={newVideoTitle}
                            onChange={e => setNewVideoTitle(e.target.value)}
                            className="w-full border border-border-beige rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-semibold"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-500 uppercase block text-right">عنوان الدرس (بالعربية)</label>
                          <input
                            type="text"
                            required
                            placeholder="مثال: التسوق في السوبرماركت"
                            value={newVideoTitleAr}
                            onChange={e => setNewVideoTitleAr(e.target.value)}
                            className="w-full border border-border-beige rounded-lg px-2.5 py-1.5 text-xs text-right focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-semibold"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-500 uppercase">YouTube Link or Video ID</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. https://www.youtube.com/watch?v=..."
                            value={newVideoUrl}
                            onChange={e => setNewVideoUrl(e.target.value)}
                            className="w-full border border-border-beige rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-semibold"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-500 uppercase">Description (English)</label>
                          <textarea
                            placeholder="Simple description..."
                            value={newVideoDesc}
                            onChange={e => setNewVideoDesc(e.target.value)}
                            rows={2}
                            className="w-full border border-border-beige rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-semibold"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-500 uppercase block text-right">الوصف (بالعربية)</label>
                          <textarea
                            placeholder="وصف مبسط باللغة العربية..."
                            value={newVideoDescAr}
                            onChange={e => setNewVideoDescAr(e.target.value)}
                            rows={2}
                            className="w-full border border-border-beige rounded-lg px-2.5 py-1.5 text-xs text-right focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-semibold"
                          />
                        </div>

                        {/* Video Notes Builder */}
                        <div className="border-t border-border-beige/50 pt-3 space-y-2">
                          <span className="text-[10px] font-black text-gray-600 block">Vocab Notes • الكلمات والعبارات المترجمة ({newVideoNotes.length})</span>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              placeholder="English phrase"
                              value={noteInputEn}
                              onChange={e => setNoteInputEn(e.target.value)}
                              className="border border-border-beige rounded-lg p-1 text-[11px] font-semibold"
                            />
                            <input
                              type="text"
                              placeholder="الترجمة العربية"
                              value={noteInputAr}
                              onChange={e => setNoteInputAr(e.target.value)}
                              className="border border-border-beige rounded-lg p-1 text-[11px] text-right font-semibold"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (noteInputEn.trim() && noteInputAr.trim()) {
                                setNewVideoNotes([...newVideoNotes, { en: noteInputEn.trim(), ar: noteInputAr.trim() }]);
                                setNoteInputEn("");
                                setNoteInputAr("");
                              }
                            }}
                            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-[10px] font-black py-1 rounded-md transition-colors cursor-pointer"
                          >
                            + Add Vocabulary Note • إضافة مفردة
                          </button>

                          <div className="max-h-20 overflow-y-auto space-y-1">
                            {newVideoNotes.map((note, index) => (
                              <div key={index} className="flex justify-between items-center text-[9px] bg-gray-50 p-1 px-2 rounded border border-gray-100">
                                <span className="font-mono text-gray-600">{note.en} ➔ {note.ar}</span>
                                <button type="button" onClick={() => setNewVideoNotes(newVideoNotes.filter((_, i) => i !== index))} className="text-red-500 hover:text-red-700 font-black">✕</button>
                              </div>
                            ))}
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
                        >
                          Add & Play Link • إدراج وتشغيل الدرس
                        </button>
                      </form>
                    )}

                    {/* List items */}
                    <div className="space-y-2.5 max-h-[480px] overflow-y-auto">
                      {activeCategoryVideos.length === 0 ? (
                        <div className="text-center py-8 text-xs font-semibold text-text-warm-gray bg-white border border-border-beige rounded-2xl p-4">
                          No custom videos added yet. Click "Add Link" to add your own!
                        </div>
                      ) : (
                        activeCategoryVideos.map((video) => {
                          const isActive = video.id === selectedVideoId;
                          const isCustom = video.id.startsWith("custom_");
                          const isPlaylist = video.youtubeId.includes("list=");
                          return (
                            <div
                              key={video.id}
                              onClick={() => setSelectedVideoId(video.id)}
                              className={`border rounded-2xl p-4 cursor-pointer transition-all flex justify-between items-center ${
                                isActive 
                                  ? "bg-indigo-50/30 border-indigo-300 ring-1 ring-indigo-200" 
                                  : "bg-white border-border-beige hover:border-indigo-100 hover:shadow-xs"
                              }`}
                            >
                              <div className="space-y-1 text-left flex-1 min-w-0 pr-3">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs">{isPlaylist ? "📺" : "🎬"}</span>
                                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                                    isPlaylist ? "bg-red-100 text-red-800" : isCustom ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-500"
                                  }`}>
                                    {isPlaylist ? "Playlist • قائمة تشغيل" : isCustom ? "Custom • مضاف" : "Lesson • درس"}
                                  </span>
                                </div>
                                <h4 className="text-xs font-extrabold text-text-charcoal truncate">
                                  {video.title}
                                </h4>
                                <p className="text-[10px] font-black text-text-warm-gray dir-rtl truncate">
                                  {video.arabicTitle}
                                </p>
                              </div>

                              <div className="shrink-0 flex items-center gap-1">
                                <a
                                  href={getYouTubeDirectUrl(video.youtubeId)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1 text-[10px] font-bold"
                                  title="فتح على يوتيوب ↗"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                                {isCustom ? (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const updated = customVideos.filter(v => v.id !== video.id);
                                      setCustomVideos(updated);
                                      localStorage.setItem("custom_listening_lessons", JSON.stringify(updated));
                                      if (selectedVideoId === video.id) {
                                        const remaining = activeCategoryVideos.filter(v => v.id !== video.id);
                                        setSelectedVideoId(remaining.length > 0 ? remaining[0].id : "");
                                      }
                                    }}
                                    className="text-red-400 hover:text-red-600 p-1.5 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                    title="Delete Custom Lesson"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <Play className={`w-4 h-4 ${isActive ? "text-indigo-600 animate-pulse" : "text-gray-400"}`} />
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* 2. Central Video Player + Interactive Vocabulary Cards */}
                  <div className="lg:col-span-2 space-y-6">
                    {currentVideo ? (
                      <div className="space-y-6">
                        {/* Video Embed */}
                        <div className="border border-border-beige bg-black rounded-3xl overflow-hidden shadow-md aspect-video relative">
                          <iframe
                            className="w-full h-full"
                            src={getYouTubeEmbedUrl(currentVideo.youtubeId)}
                            title={currentVideo.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        </div>

                        {/* Video Title and Details */}
                        <div className="bg-white border border-border-beige rounded-2xl p-5 space-y-3 shadow-xs">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="space-y-1">
                              <h3 className="text-base font-extrabold text-text-charcoal">
                                {currentVideo.title}
                              </h3>
                              <h4 className="text-xs font-black text-text-warm-gray dir-rtl mt-0.5">
                                {currentVideo.arabicTitle}
                              </h4>
                            </div>

                            <a
                              href={getYouTubeDirectUrl(currentVideo.youtubeId)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-black text-xs px-4 py-2.5 rounded-xl transition-all shadow-xs hover:shadow-md active:scale-95 shrink-0"
                            >
                              <ExternalLink className="w-4 h-4" />
                              <span>
                                {currentVideo.youtubeId.includes("list=")
                                  ? "فتح قائمة التشغيل على يوتيوب ↗"
                                  : "مشاهدة على يوتيوب ↗"}
                              </span>
                            </a>
                          </div>
                          
                          <p className="text-[11px] text-text-warm-gray leading-relaxed">
                            {currentVideo.description}
                          </p>
                          <p className="text-[11px] text-indigo-700 font-semibold dir-rtl">
                            {currentVideo.arabicDescription}
                          </p>
                        </div>

                        {/* Video Dialogue Notes & Vocabulary review */}
                        <div className="bg-[#FAF9F5]/40 border border-border-beige rounded-2xl p-5 space-y-4">
                          <div>
                            <h3 className="text-xs font-black text-indigo-950 uppercase tracking-wider">
                              Listening Vocabulary & Dialogue Notes • مفردات الحوار واستخلاصات الدرس
                            </h3>
                            <p className="text-[10px] text-gray-500 font-semibold mt-0.5">
                              Expand the vocabulary card below to master the core sentences used in the video.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            {currentVideo.notes.map((note, idx) => (
                              <div
                                key={idx}
                                className="bg-white border border-border-beige/50 rounded-xl p-3.5 hover:border-indigo-200 transition-colors shadow-xs flex items-center justify-between group"
                              >
                                <div className="text-left space-y-1 flex-1">
                                  <span className="block font-mono text-xs font-extrabold text-text-charcoal group-hover:text-indigo-700 transition-colors">
                                    {note.en}
                                  </span>
                                  <span className="block text-[11px] text-text-warm-gray font-black dir-rtl">
                                    {note.ar}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => speakWord(note.en)}
                                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 p-2 rounded-lg border border-indigo-100 transition-colors cursor-pointer"
                                  title="Pronounce Phrase"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="bg-white border border-border-beige rounded-3xl p-12 text-center text-gray-400 font-bold">
                        No listening lesson selected. Please choose a video from the sidebar.
                      </div>
                    )}
                  </div>

                </div>
              </div>
            );
          })()
        )
      ) : (
        /* INNER PAGE FOR THE SELECTED LEVEL */
        <div className="space-y-8 animate-fade-in text-left">
          {/* BREADCRUMB */}
          <div className="flex items-center justify-end">
            <span className="text-xs font-mono text-text-warm-gray font-bold">
              Pathway / Level {selectedLevelId.toUpperCase()} {isReviewingVocab ? " / Vocabulary Review" : isDiverseActivitiesActive ? ` / Diverse Activities / ${diverseActivityTab === "listening" ? "Listening" : diverseActivityTab === "reading" ? "Reading" : "Emoji Matcher"}` : ""}
            </span>
          </div>

          {/* ACTIVE LEVEL CARD HEADER */}
          {(() => {
            const level = LEVELS.find(l => l.id === selectedLevelId)!;
            const levelLessons = lessons
              .filter(l => l.level === selectedLevelId)
              .sort((a, b) => {
                const numA = parseInt(a.title);
                const numB = parseInt(b.title);
                if (!isNaN(numA) && !isNaN(numB)) {
                  return numA - numB;
                }
                return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
              });

            const list = OXFORD_3000_BY_LEVEL[selectedLevelId] || [];
            const hasStaticList = list.length > 0;
            const totalSequentialLessons = hasStaticList ? Math.ceil(list.length / 10) : levelLessons.length;

            const completedCount = levelLessons.filter(isLessonCompleted).length;
            const completedPercent = totalSequentialLessons > 0 
              ? Math.round((completedCount / totalSequentialLessons) * 100) 
              : 0;

            // Generate full lesson pathway list
            const allLessonsInLevel = Array.from({ length: totalSequentialLessons }, (_, idx) => {
              const lessonNum = idx + 1;
              const titleStr = `${lessonNum}`;
              const existing = levelLessons.find(l => l.title === titleStr);
              
              // Get the 10 words for this lesson
              const startIndex = idx * 10;
              const lessonWords = list.slice(startIndex, startIndex + 10);
              
              return {
                id: existing?.id || `dynamic_${selectedLevelId}_${lessonNum}`,
                title: titleStr,
                theme: existing?.theme || `Oxford 3000 Level ${selectedLevelId.toUpperCase()} - Lesson ${lessonNum}`,
                arabicTitle: existing?.arabicTitle || `الدرس ${lessonNum}`,
                vocabulary: existing?.vocabulary || lessonWords.map(w => ({ word: w, arabic: "", pronunciation: "", example: "", exampleArabic: "" })),
                story: existing?.story || null,
                existing: existing || null,
                wordsList: lessonWords,
                lessonNum
              };
            });

            const isLessonIndexLocked = (idx: number, item?: any) => {
              if (unlockAllDev) return false;
              if (idx <= 1) return false; // Lesson 1 and Lesson 2 are always unlocked
              if (item?.existing) return false; // Any lesson that exists in database is unlocked
              const prev = allLessonsInLevel[idx - 1];
              if (!prev) return true;
              if (prev.existing) {
                return !isLessonCompleted(prev.existing);
              }
              return true;
            };

            const { slice: nextSeqWords, startIndex: nextSeqIndex } = getNextSequentialWords(selectedLevelId, levelLessons.length);

            const isLevelBatchGenerating = isBatchGenerating && batchTargetLevel === selectedLevelId;
            const isLevelSingleGenerating = isGenerating && generationTargetLevel === selectedLevelId;

            if (isReviewingVocab) {
              const completedLessonsInThisLevel = unlockAllDev 
                ? levelLessons 
                : levelLessons.filter(isLessonCompleted);
              
              let reviewVocab = [];
              if (vocabReviewType === "last" && completedLessonsInThisLevel.length > 0) {
                const lastLesson = completedLessonsInThisLevel[completedLessonsInThisLevel.length - 1];
                reviewVocab = lastLesson ? lastLesson.vocabulary : [];
              } else {
                reviewVocab = completedLessonsInThisLevel.flatMap(les => les.vocabulary);
              }

              return (
                <VocabularyReview 
                  vocabulary={reviewVocab} 
                  onClose={() => setIsReviewingVocab(false)} 
                  onAwardXP={onAwardXP}
                  reviewType={vocabReviewType}
                />
              );
            }

            if (isDiverseActivitiesActive) {
              return (
                <div className="space-y-8 animate-fade-in">
                  {/* OVERVIEW PAGE: 3 Colorful Activity Cards */}
                  {diverseActivityTab === "overview" && (
                    <div className="space-y-3 sm:space-y-4 animate-fade-in">
                      {/* Diverse Activities Header Card */}
                      <div className="bg-gradient-to-r from-indigo-50/70 via-purple-50/50 to-amber-50/60 border border-indigo-100 rounded-2xl p-2.5 sm:p-3 flex items-center gap-2.5 shadow-xs text-right dir-rtl">
                        <div className="bg-white/80 p-2 rounded-xl text-indigo-800 text-xl shadow-2xs border border-indigo-100 select-none shrink-0">
                          ✨
                        </div>
                        <div>
                          <h2 className="text-xs sm:text-sm font-black text-indigo-950">
                            أنشطة متنوعة • Diverse Activities
                          </h2>
                        </div>
                      </div>

                      {/* 5 Colorful Activity Cards Grid */}
                      <div className={`grid grid-cols-2 ${selectedLevelId === "b1" || selectedLevelId === "b2" || selectedLevelId === "c1" ? "sm:grid-cols-2 md:grid-cols-4 max-w-6xl mx-auto" : "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5"} gap-2.5 sm:gap-4 md:gap-5 dir-rtl`}>
                        {/* Box 1: Listening Lab (Hidden for B1, B2 & C1) */}
                        {selectedLevelId !== "b1" && selectedLevelId !== "b2" && selectedLevelId !== "c1" && (
                          <button
                            id="launch-diverse-activities-btn"
                            type="button"
                            onClick={() => {
                              setDiverseActivityTab("listening");
                              setSelectedStory(null);
                              setSelectedTravelLesson(null);
                              setSelectedGrammarLesson(null);
                              const levelVideos = ALL_PODCAST_EPISODES.filter(v => v.level === selectedLevelId);
                              const defaultVideos = DEFAULT_LISTENING_VIDEOS.filter(v => v.level === selectedLevelId);
                              if (levelVideos.length > 0) {
                                setSelectedVideoId(levelVideos[0].id);
                              } else if (defaultVideos.length > 0) {
                                setSelectedVideoId(defaultVideos[0].id);
                              }
                            }}
                            className="p-3 sm:p-4 md:p-5 rounded-2xl sm:rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-800 text-white shadow-md hover:shadow-2xl hover:scale-[1.02] transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between text-right group"
                          >
                            <div className="space-y-2 sm:space-y-3 w-full">
                              <div className="flex items-center justify-between gap-1">
                                <span className="p-2 sm:p-2.5 md:p-3 rounded-xl sm:rounded-2xl bg-white/20 text-lg sm:text-2xl md:text-3xl shadow-inner group-hover:scale-110 transition-transform">
                                  🎧
                                </span>
                                <span className="text-[8px] sm:text-[9px] md:text-[10px] font-black uppercase px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-white/20 text-white border border-white/20 truncate">
                                  النشاط 1 • Listening
                                </span>
                              </div>
                              <div>
                                <h3 className="text-xs sm:text-sm md:text-base font-black text-white leading-snug">معمل الاستماع</h3>
                                <p className="text-[9px] sm:text-[11px] md:text-xs mt-1 leading-tight sm:leading-relaxed text-indigo-100 font-medium line-clamp-3">
                                  مقاطع وحوارات تفاعلية لتقوية الفهم والاستماع السريع
                                </p>
                              </div>
                            </div>
                            <div className="pt-3 sm:pt-4 flex items-center justify-between border-t border-white/20 mt-3 sm:mt-4 w-full">
                              <span className="text-[9px] sm:text-xs font-black bg-white text-indigo-950 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl shadow-xs group-hover:bg-amber-400 group-hover:text-black transition-colors whitespace-nowrap">
                                دخول ←
                              </span>
                              <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-200" />
                            </div>
                          </button>
                        )}

                        {/* Box 2: Reading Practice */}
                        <button
                          type="button"
                          onClick={() => {
                            setDiverseActivityTab("reading");
                            setSelectedStory(null);
                            setSelectedTravelLesson(null);
                            setSelectedGrammarLesson(null);
                          }}
                          className="p-3 sm:p-4 md:p-5 rounded-2xl sm:rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white shadow-md hover:shadow-2xl hover:scale-[1.02] transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between text-right group"
                        >
                          <div className="space-y-2 sm:space-y-3 w-full">
                            <div className="flex items-center justify-between gap-1">
                              <span className="p-2 sm:p-2.5 md:p-3 rounded-xl sm:rounded-2xl bg-white/20 text-lg sm:text-2xl md:text-3xl shadow-inner group-hover:scale-110 transition-transform">
                                📖
                              </span>
                              <span className="text-[8px] sm:text-[9px] md:text-[10px] font-black uppercase px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-white/20 text-white border border-white/20 truncate">
                                النشاط 2 • Reading
                              </span>
                            </div>
                            <div>
                              <h3 className="text-xs sm:text-sm md:text-base font-black text-white leading-snug">ممارسة القراءة</h3>
                              <p className="text-[9px] sm:text-[11px] md:text-xs mt-1 leading-tight sm:leading-relaxed text-emerald-100 font-medium line-clamp-3">
                                قصص ممتعة ومبسطة مع إمكانية نطق الكلمات والجمل
                              </p>
                            </div>
                          </div>
                          <div className="pt-3 sm:pt-4 flex items-center justify-between border-t border-white/20 mt-3 sm:mt-4 w-full">
                            <span className="text-[9px] sm:text-xs font-black bg-white text-emerald-950 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl shadow-xs group-hover:bg-amber-400 group-hover:text-black transition-colors whitespace-nowrap">
                              دخول ←
                            </span>
                            <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-200" />
                          </div>
                        </button>

                        {/* Box 3: Emoji Matcher Game */}
                        <button
                          type="button"
                          onClick={() => {
                            setDiverseActivityTab("emoji");
                            setSelectedStory(null);
                            setSelectedTravelLesson(null);
                            setSelectedGrammarLesson(null);
                          }}
                          className="p-3 sm:p-4 md:p-5 rounded-2xl sm:rounded-3xl border-2 border-amber-200 bg-gradient-to-br from-amber-500 via-rose-600 to-purple-700 text-white shadow-md hover:shadow-2xl hover:scale-[1.02] transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between text-right group"
                        >
                          <div className="space-y-2 sm:space-y-3 w-full">
                            <div className="flex items-center justify-between gap-1">
                              <span className="p-2 sm:p-2.5 md:p-3 rounded-xl sm:rounded-2xl bg-white/20 text-lg sm:text-2xl md:text-3xl shadow-inner group-hover:scale-110 transition-transform">
                                🧩
                              </span>
                              <span className="text-[8px] sm:text-[9px] md:text-[10px] font-black uppercase px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-white/20 text-white border border-white/20 truncate">
                                النشاط 3 • Game
                              </span>
                            </div>
                            <div>
                              <h3 className="text-xs sm:text-sm md:text-base font-black text-white leading-snug">مطابقة الكلمات</h3>
                              <p className="text-[9px] sm:text-[11px] md:text-xs mt-1 leading-tight sm:leading-relaxed text-amber-100 font-medium line-clamp-3">
                                تحدي تفاعلي لربط الإيموجي بالكلمة الإنجليزية الصحيحة
                              </p>
                            </div>
                          </div>
                          <div className="pt-3 sm:pt-4 flex items-center justify-between border-t border-white/20 mt-3 sm:mt-4 w-full">
                            <span className="text-[9px] sm:text-xs font-black bg-white text-amber-950 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl shadow-xs group-hover:bg-amber-400 group-hover:text-black transition-colors whitespace-nowrap">
                              دخول ←
                            </span>
                            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-200" />
                          </div>
                        </button>

                        {/* Box 4: Travel & Daily Life Guide */}
                        <button
                          type="button"
                          onClick={() => {
                            setDiverseActivityTab("travel");
                            setSelectedStory(null);
                            setSelectedTravelLesson(null);
                            setSelectedGrammarLesson(null);
                          }}
                          className="p-3 sm:p-4 md:p-5 rounded-2xl sm:rounded-3xl border-2 border-purple-200 bg-gradient-to-br from-purple-700 via-indigo-800 to-blue-900 text-white shadow-md hover:shadow-2xl hover:scale-[1.02] transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between text-right group"
                        >
                          <div className="space-y-2 sm:space-y-3 w-full">
                            <div className="flex items-center justify-between gap-1">
                              <span className="p-2 sm:p-2.5 md:p-3 rounded-xl sm:rounded-2xl bg-white/20 text-lg sm:text-2xl md:text-3xl shadow-inner group-hover:scale-110 transition-transform">
                                🧳
                              </span>
                              <span className="text-[8px] sm:text-[9px] md:text-[10px] font-black uppercase px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-white/20 text-white border border-white/20 truncate">
                                النشاط 4 • Travel
                              </span>
                            </div>
                            <div>
                              <h3 className="text-xs sm:text-sm md:text-base font-black text-white leading-snug">دليل السفر</h3>
                              <p className="text-[9px] sm:text-[11px] md:text-xs mt-1 leading-tight sm:leading-relaxed text-purple-100 font-medium line-clamp-3">
                                20 حصة تفاعلية مع 200 كلمة مفتاحية لمواقف السفر
                              </p>
                            </div>
                          </div>
                          <div className="pt-3 sm:pt-4 flex items-center justify-between border-t border-white/20 mt-3 sm:mt-4 w-full">
                            <span className="text-[9px] sm:text-xs font-black bg-white text-purple-950 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl shadow-xs group-hover:bg-amber-400 group-hover:text-black transition-colors whitespace-nowrap">
                              دخول ←
                            </span>
                            <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-200" />
                          </div>
                        </button>

                        {/* Box 5: Grammar Learning */}
                        <button
                          type="button"
                          onClick={() => {
                            setDiverseActivityTab("grammar");
                            setSelectedStory(null);
                            setSelectedTravelLesson(null);
                            setSelectedGrammarLesson(null);
                          }}
                          className="p-3 sm:p-4 md:p-5 rounded-2xl sm:rounded-3xl border-2 border-teal-200 bg-gradient-to-br from-teal-700 via-emerald-800 to-cyan-900 text-white shadow-md hover:shadow-2xl hover:scale-[1.02] transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between text-right group"
                        >
                          <div className="space-y-2 sm:space-y-3 w-full">
                            <div className="flex items-center justify-between gap-1">
                              <span className="p-2 sm:p-2.5 md:p-3 rounded-xl sm:rounded-2xl bg-white/20 text-lg sm:text-2xl md:text-3xl shadow-inner group-hover:scale-110 transition-transform">
                                📝
                              </span>
                              <span className="text-[8px] sm:text-[9px] md:text-[10px] font-black uppercase px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-white/20 text-white border border-white/20 truncate">
                                النشاط 5 • Grammar
                              </span>
                            </div>
                            <div>
                              <h3 className="text-xs sm:text-sm md:text-base font-black text-white leading-snug">تعلم القواعد</h3>
                              <p className="text-[9px] sm:text-[11px] md:text-xs mt-1 leading-tight sm:leading-relaxed text-teal-100 font-medium line-clamp-3">
                                25 درساً تفاعلياً للقواعد لجميع المستويات (A1-C1)
                              </p>
                            </div>
                          </div>
                          <div className="pt-3 sm:pt-4 flex items-center justify-between border-t border-white/20 mt-3 sm:mt-4 w-full">
                            <span className="text-[9px] sm:text-xs font-black bg-white text-teal-950 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl shadow-xs group-hover:bg-amber-400 group-hover:text-black transition-colors whitespace-nowrap">
                              دخول ←
                            </span>
                            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-200" />
                          </div>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* DEDICATED ACTIVITY PAGE VIEWS (Header Navigation bar) */}
                  {diverseActivityTab !== "overview" && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-4 bg-white p-4 rounded-3xl border border-border-soft shadow-xs animate-fade-in">
                      <div className="flex items-center gap-2">
                        {diverseActivityTab === "listening" && (
                          <span className="bg-indigo-600 text-white text-xs font-black px-3.5 py-1.5 rounded-xl shadow-2xs flex items-center gap-1.5">
                            <span>🎧</span> النشاط الأول: معمل الاستماع والتفاعل
                          </span>
                        )}
                        {diverseActivityTab === "reading" && (
                          <span className="bg-emerald-600 text-white text-xs font-black px-3.5 py-1.5 rounded-xl shadow-2xs flex items-center gap-1.5">
                            <span>📖</span> النشاط الثاني: ممارسة القراءة والقصص
                          </span>
                        )}
                        {diverseActivityTab === "emoji" && (
                          <span className="bg-rose-600 text-white text-xs font-black px-3.5 py-1.5 rounded-xl shadow-2xs flex items-center gap-1.5">
                            <span>🧩</span> النشاط الثالث: لعبة مطابقة الصور والكلمات
                          </span>
                        )}
                        {diverseActivityTab === "travel" && (
                          <span className="bg-purple-700 text-white text-xs font-black px-3.5 py-1.5 rounded-xl shadow-2xs flex items-center gap-1.5">
                            <span>🧳</span> النشاط الرابع: دليل السفر والحياة اليومية
                          </span>
                        )}
                        {diverseActivityTab === "grammar" && (
                          <span className="bg-teal-700 text-white text-xs font-black px-3.5 py-1.5 rounded-xl shadow-2xs flex items-center gap-1.5">
                            <span>📝</span> النشاط الخامس: تعلم القواعد النحوية
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Diverse Activity Content rendering */}
                  {diverseActivityTab === "listening" && (
                    <div className="border-2 border-indigo-200 bg-gradient-to-b from-indigo-50/40 via-white to-blue-50/20 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-indigo-100 pb-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">🎧</span>
                          <div>
                            <h3 className="font-extrabold text-indigo-950 text-base">
                              النشاط الأول: معمل الاستماع وقوائم التشغيل • Listening Playlists
                            </h3>
                            <p className="text-xs text-indigo-700 font-medium dir-rtl text-right">
                              اختر قائمة التشغيل للمستوى المطلوب للوصول للمقاطع الصوتية
                            </p>
                          </div>
                        </div>

                        {selectedListeningPlaylist && (
                          <button
                            type="button"
                            onClick={() => setSelectedListeningPlaylist(null)}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-2xl transition-all shadow-2xs shrink-0 cursor-pointer"
                          >
                            <ArrowLeft className="w-4 h-4" />
                            <span>العودة لقوائم التشغيل • Back to Playlists</span>
                          </button>
                        )}
                      </div>

                      {/* STEP 1: PLAYLIST SELECTION FOR SELECTED LEVEL */}
                      {!selectedListeningPlaylist ? (
                        <div className="space-y-6 animate-fade-in">
                          <div className="bg-white border border-indigo-100 rounded-2xl p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs font-black text-indigo-950">
                              قوائم التشغيل للمستوى: {selectedLevelId ? selectedLevelId.toUpperCase() : "جميع المستويات"}
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                { id: null, label: "الكل" },
                                { id: "a1", label: "A1" },
                                { id: "a2", label: "A2" },
                                { id: "b1", label: "B1" },
                                { id: "b2", label: "B2" },
                                { id: "c1", label: "C1" },
                              ].map((lvl) => (
                                <button
                                  key={lvl.label}
                                  type="button"
                                  onClick={() => setSelectedLevelId(lvl.id as any)}
                                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                    selectedLevelId === lvl.id
                                      ? "bg-indigo-600 text-white"
                                      : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                                  }`}
                                >
                                  {lvl.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {ALL_LISTENING_PLAYLISTS.filter(
                              (pl) => (!selectedLevelId || pl.level === selectedLevelId) && pl.videos && pl.videos.length > 0
                            ).map((playlist) => (
                              <div
                                key={playlist.id}
                                onClick={() => {
                                  setSelectedListeningPlaylist(playlist);
                                  if (playlist.videos && playlist.videos.length > 0) {
                                    setSelectedVideoId(playlist.videos[0].id);
                                  }
                                }}
                                className="p-5 bg-white border border-indigo-100/90 hover:border-indigo-400 rounded-3xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 cursor-pointer group"
                              >
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-2xl p-2 bg-indigo-50 rounded-2xl border border-indigo-100 group-hover:scale-110 transition-transform">
                                      {playlist.coverEmoji}
                                    </span>
                                    <span className="text-[10px] font-black uppercase bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full">
                                      Level {playlist.level.toUpperCase()}
                                    </span>
                                  </div>

                                  <div>
                                    <h4 className="font-extrabold text-sm text-gray-900 group-hover:text-indigo-600 transition-colors">
                                      {playlist.title}
                                    </h4>
                                    <p className="text-xs text-indigo-900 font-bold dir-rtl text-right mt-1">
                                      {playlist.arabicTitle}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                                      {playlist.description}
                                    </p>
                                  </div>
                                </div>

                                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                                  <span className="text-[11px] font-bold text-gray-500">
                                    🎬 {playlist.videos.length} مقطع صوتي
                                  </span>
                                  <span className="text-xs font-black bg-indigo-600 text-white px-3 py-1 rounded-xl shadow-2xs group-hover:bg-amber-400 group-hover:text-black transition-colors">
                                    فتح القائمة ←
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        (() => {
                          const activeCategoryVideos = selectedListeningPlaylist.videos || [];
                          let currentVideo = activeCategoryVideos.find(v => v.id === selectedVideoId);
                          if (!currentVideo && activeCategoryVideos.length > 0) {
                            currentVideo = activeCategoryVideos[0];
                          }

                        return (
                          <div className="space-y-6 animate-fade-in">
                            {/* Player and Lesson Content split */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                              {/* Sidebar (List of videos) */}
                              <div className="lg:col-span-1 bg-[#FAF9F5]/60 border border-border-beige rounded-2xl p-4 space-y-4">
                                <div className="flex items-center justify-between border-b border-border-beige/40 pb-2">
                                  <h3 className="text-xs font-black text-text-charcoal uppercase tracking-wider">
                                    Lessons Available • الدروس المتوفرة
                                  </h3>
                                </div>

                                <div className="space-y-2.5 max-h-[400px] overflow-y-auto text-left">
                                  {activeCategoryVideos.length === 0 ? (
                                    <div className="text-center py-8 text-xs font-semibold text-text-warm-gray bg-white border border-border-beige rounded-2xl p-4">
                                      No videos for Level {selectedLevelId.toUpperCase()} yet.
                                    </div>
                                  ) : (
                                    activeCategoryVideos.map((video) => {
                                      const isActive = video.id === selectedVideoId;
                                      return (
                                        <div
                                          key={video.id}
                                          onClick={() => setSelectedVideoId(video.id)}
                                          className={`border rounded-2xl p-4 cursor-pointer transition-all flex justify-between items-center ${
                                            isActive 
                                              ? "bg-indigo-50/30 border-indigo-300 ring-1 ring-indigo-200" 
                                              : "bg-white border-border-beige hover:border-indigo-100 hover:shadow-xs"
                                          }`}
                                        >
                                          <div className="space-y-1 text-left flex-1 min-w-0 pr-3">
                                            <div className="flex items-center gap-1.5">
                                              <span className="text-xs">{video.youtubeId.includes("list=") ? "📺" : "🎬"}</span>
                                              <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                                                video.youtubeId.includes("list=") ? "bg-red-100 text-red-800" : "bg-gray-100 text-gray-500"
                                              }`}>
                                                {video.youtubeId.includes("list=") ? "Playlist • قائمة تشغيل" : "Lesson • درس"}
                                              </span>
                                            </div>
                                            <h4 className="text-xs font-extrabold text-text-charcoal truncate">
                                              {video.title}
                                            </h4>
                                            <p className="text-[10px] font-black text-text-warm-gray dir-rtl truncate">
                                              {video.arabicTitle}
                                            </p>
                                          </div>

                                          <div className="shrink-0 flex items-center gap-1">
                                            <a
                                              href={getYouTubeDirectUrl(video.youtubeId)}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              onClick={(e) => e.stopPropagation()}
                                              className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1 text-[10px] font-bold"
                                              title="فتح على يوتيوب ↗"
                                            >
                                              <ExternalLink className="w-3.5 h-3.5" />
                                            </a>
                                            <Play className={`w-4 h-4 ${isActive ? "text-indigo-600 animate-pulse" : "text-gray-400"}`} />
                                          </div>
                                        </div>
                                      );
                                    })
                                  )}
                                </div>
                              </div>

                              {/* Player & Dialogue info */}
                              <div className="lg:col-span-2 space-y-6">
                                {currentVideo ? (
                                  <div className="space-y-6">
                                    {/* Video Container */}
                                    <div className="relative aspect-video w-full rounded-3xl overflow-hidden bg-black shadow-lg border border-border-beige">
                                      <iframe
                                        src={getYouTubeEmbedUrl(currentVideo.youtubeId)}
                                        title={currentVideo.title}
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        allowFullScreen
                                        className="absolute top-0 left-0 w-full h-full"
                                      />
                                    </div>

                                    {/* Video Title and Description */}
                                    <div className="bg-white border border-border-beige rounded-2xl p-5 space-y-3 shadow-xs">
                                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="space-y-1">
                                          <h3 className="text-base font-extrabold text-text-charcoal">
                                            {currentVideo.title}
                                          </h3>
                                          <h4 className="text-xs font-black text-text-warm-gray dir-rtl mt-0.5 text-right">
                                            {currentVideo.arabicTitle}
                                          </h4>
                                        </div>

                                        <a
                                          href={getYouTubeDirectUrl(currentVideo.youtubeId)}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-black text-xs px-4 py-2.5 rounded-xl transition-all shadow-xs hover:shadow-md active:scale-95 shrink-0"
                                        >
                                          <ExternalLink className="w-4 h-4" />
                                          <span>
                                            {currentVideo.youtubeId.includes("list=")
                                              ? "فتح قائمة التشغيل على يوتيوب ↗"
                                              : "مشاهدة على يوتيوب ↗"}
                                          </span>
                                        </a>
                                      </div>
                                      <div className="border-t border-border-beige/40 pt-3 space-y-1.5">
                                        <p className="text-[11px] text-text-warm-gray leading-relaxed">
                                          {currentVideo.description}
                                        </p>
                                        <p className="text-[11px] text-indigo-700 font-semibold dir-rtl text-right">
                                          {currentVideo.arabicDescription}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Vocabulary review */}
                                    <div className="bg-[#FAF9F5]/40 border border-border-beige rounded-2xl p-5 space-y-4">
                                      <div>
                                        <h3 className="text-xs font-black text-indigo-950 uppercase tracking-wider">
                                          Listening Vocabulary & Dialogue Notes • مفردات الحوار واستخلاصات الدرس
                                        </h3>
                                      </div>

                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-left">
                                        {currentVideo.notes.map((note, idx) => (
                                          <div
                                            key={idx}
                                            className="bg-white border border-border-beige/50 rounded-xl p-3.5 hover:border-indigo-200 transition-colors shadow-xs flex items-center justify-between group"
                                          >
                                            <div className="text-left space-y-1 flex-1">
                                              <span className="block font-mono text-xs font-extrabold text-text-charcoal group-hover:text-indigo-700 transition-colors">
                                                {note.en}
                                              </span>
                                              <span className="block text-[11px] text-text-warm-gray font-black dir-rtl text-right">
                                                {note.ar}
                                              </span>
                                            </div>
                                            <button
                                              type="button"
                                              onClick={() => speakWord(note.en)}
                                              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 p-2 rounded-lg border border-indigo-100 transition-colors cursor-pointer"
                                            >
                                              <Volume2 className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="bg-white border border-border-beige rounded-3xl p-12 text-center text-gray-400 font-bold">
                                    No listening lesson selected. Choose a video from the list on the left.
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Add Custom Video Form Overlay */}
                            {showAddVideoForm && (
                              <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
                                <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-gray-100">
                                  <div className="bg-bg-cream border-b border-border-beige p-5 flex items-center justify-between">
                                    <h3 className="font-extrabold text-text-charcoal text-sm">
                                      Add Custom YouTube Lesson • إضافة درس يوتيوب مخصص
                                    </h3>
                                    <button
                                      onClick={() => setShowAddVideoForm(false)}
                                      className="bg-gray-100 hover:bg-gray-200 text-text-charcoal p-2 rounded-full transition-colors cursor-pointer text-xs font-black animate-scale-up"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                  <form onSubmit={handleAddVideo} className="p-6 overflow-y-auto space-y-4 text-left">
                                    <div className="space-y-1">
                                      <label className="block text-[10px] font-black text-text-charcoal uppercase">English Title • العنوان بالإنجليزية</label>
                                      <input
                                        type="text"
                                        required
                                        value={newVideoTitle}
                                        onChange={(e) => setNewVideoTitle(e.target.value)}
                                        className="w-full bg-[#FAF9F5] border border-border-beige rounded-xl px-4 py-2.5 text-xs text-text-charcoal focus:ring-1 focus:ring-indigo-300 focus:outline-none"
                                        placeholder="e.g., Learning colors and clothing items"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="block text-[10px] font-black text-text-charcoal uppercase">Arabic Title • العنوان بالعربية</label>
                                      <input
                                        type="text"
                                        required
                                        value={newVideoTitleAr}
                                        onChange={(e) => setNewVideoTitleAr(e.target.value)}
                                        className="w-full bg-[#FAF9F5] border border-border-beige rounded-xl px-4 py-2.5 text-xs text-text-charcoal focus:ring-1 focus:ring-indigo-300 focus:outline-none dir-rtl text-right"
                                        placeholder="مثال: تعلم الألوان والملابس بالإنجليزية"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="block text-[10px] font-black text-text-charcoal uppercase">YouTube URL • رابط اليوتيوب</label>
                                      <input
                                        type="url"
                                        required
                                        value={newVideoUrl}
                                        onChange={(e) => setNewVideoUrl(e.target.value)}
                                        className="w-full bg-[#FAF9F5] border border-border-beige rounded-xl px-4 py-2.5 text-xs text-text-charcoal focus:ring-1 focus:ring-indigo-300 focus:outline-none"
                                        placeholder="e.g., https://www.youtube.com/watch?v=..."
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="block text-[10px] font-black text-text-charcoal uppercase">English Description • الوصف بالإنجليزية</label>
                                      <textarea
                                        value={newVideoDesc}
                                        onChange={(e) => setNewVideoDesc(e.target.value)}
                                        className="w-full bg-[#FAF9F5] border border-border-beige rounded-xl px-4 py-2.5 text-xs text-text-charcoal focus:ring-1 focus:ring-indigo-300 focus:outline-none h-20 resize-none"
                                        placeholder="Describe the topics covered in this video..."
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="block text-[10px] font-black text-text-charcoal uppercase">Arabic Description • الوصف بالعربية</label>
                                      <textarea
                                        value={newVideoDescAr}
                                        onChange={(e) => setNewVideoDescAr(e.target.value)}
                                        className="w-full bg-[#FAF9F5] border border-border-beige rounded-xl px-4 py-2.5 text-xs text-text-charcoal focus:ring-1 focus:ring-indigo-300 focus:outline-none h-20 resize-none dir-rtl text-right"
                                        placeholder="اكتب وصفاً مختصراً للمواضيع المذكورة في الفيديو..."
                                      />
                                    </div>
                                    
                                    <button
                                      type="submit"
                                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 rounded-xl text-xs shadow-md active:scale-95 transition-all mt-4"
                                    >
                                      Save Lesson • حفظ الدرس الجديد
                                    </button>
                                  </form>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })())}
                    </div>
                  )}

                  {diverseActivityTab === "reading" && (
                    <div className="border-2 border-emerald-200 bg-gradient-to-b from-emerald-50/40 via-white to-teal-50/20 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
                      <div className="flex items-center gap-2 border-b border-emerald-100 pb-3">
                        <span className="text-xl">📖</span>
                        <h3 className="font-extrabold text-emerald-950 text-base">
                          النشاط الثاني: ممارسة القراءة والقصص • Reading Practice Box
                        </h3>
                      </div>
                      {(() => {
                        const levelStories = A1_STORIES.filter(story => story.level === selectedLevelId);
                        
                        if (selectedStory) {
                          return (
                            <div className="bg-white border border-border-beige rounded-3xl p-6 md:p-8 space-y-6 animate-fade-in text-left shadow-xs">
                              {/* Page Header */}
                              <div className="border-b border-border-beige/50 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                  <span className="text-4xl p-3 bg-[#FAF9F5] rounded-2xl border border-border-beige/40">
                                    {selectedStory.coverEmoji}
                                  </span>
                                  <div>
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100">
                                        Level {selectedStory.level.toUpperCase()}
                                      </span>
                                      {completedStoryIds.includes(selectedStory.id) && (
                                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center gap-1">
                                          <Check className="w-2.5 h-2.5" /> Completed • مكتمل
                                        </span>
                                      )}
                                    </div>
                                    <h3 className="font-extrabold text-text-charcoal text-lg">
                                      {selectedStory.englishTitle}
                                    </h3>
                                    <h4 className="text-sm font-bold text-text-warm-gray dir-rtl">
                                      {selectedStory.arabicTitle}
                                    </h4>
                                  </div>
                                </div>

                                <button
                                  onClick={() => setSelectedStory(null)}
                                  className="self-start sm:self-center bg-[#FAF9F5] hover:bg-[#F3F0E6] text-text-charcoal border border-border-beige/80 px-4 py-2 rounded-xl transition-all cursor-pointer text-xs font-black flex items-center gap-2 shadow-xs active:scale-95"
                                >
                                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Stories • العودة للقصص
                                </button>
                              </div>

                              {/* Story Description */}
                              <div className="bg-[#FAF9F5]/80 border border-border-beige/40 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="space-y-1">
                                  <p className="text-xs text-text-charcoal font-semibold leading-relaxed">
                                    {selectedStory.descriptionEn}
                                  </p>
                                  <p className="text-xs text-text-warm-gray font-bold dir-rtl text-right">
                                    {selectedStory.descriptionAr}
                                  </p>
                                </div>
                                <div className="shrink-0 bg-emerald-50 border border-emerald-100/60 rounded-xl p-3 text-center md:max-w-[240px]">
                                  <span className="text-[10px] font-black text-emerald-800 uppercase tracking-wider block mb-1">
                                    Interactive Tip • نصيحة تفاعلية
                                  </span>
                                  <p className="text-[10px] text-emerald-700 font-bold leading-relaxed">
                                    Click any word to hear pronunciation & translation. Tap the play button for the full sentence.
                                  </p>
                                </div>
                              </div>

                              {/* Interactive Reader Sentences */}
                              <div className="space-y-4 max-w-4xl mx-auto">
                                {selectedStory.sentences.map((sentence, sIdx) => {
                                  const isActive = activeSentenceIdx === sIdx;
                                  return (
                                    <div
                                      key={sIdx}
                                      className={`p-5 rounded-2xl transition-all border ${
                                        isActive 
                                          ? "bg-indigo-50/20 border-indigo-200 ring-1 ring-indigo-200 shadow-sm" 
                                          : "bg-[#FAF9F5]/30 border-border-beige hover:border-indigo-100 hover:bg-white"
                                      }`}
                                    >
                                      <div className="flex items-start gap-4">
                                        <button
                                          onClick={() => {
                                            setActiveSentenceIdx(sIdx);
                                            speakText(sentence.english, 0.85, undefined, () => {
                                              setActiveSentenceIdx(null);
                                            });
                                          }}
                                          className={`p-2.5 rounded-xl border transition-all shrink-0 cursor-pointer ${
                                            isActive
                                              ? "bg-indigo-600 text-white border-indigo-700 shadow-sm scale-105"
                                              : "bg-white text-indigo-600 border-indigo-100 hover:bg-indigo-50"
                                          }`}
                                        >
                                          <Volume2 className="w-4 h-4" />
                                        </button>

                                        <div className="space-y-3 flex-1">
                                          <div className="flex flex-wrap gap-x-1.5 gap-y-2 text-base font-bold text-text-charcoal leading-relaxed tracking-wide">
                                            {sentence.words.map((wToken, wIdx) => {
                                              const cleanWord = wToken.en.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
                                              const isWordSelected = selectedWordInfo?.en === cleanWord;
                                              return (
                                                <span
                                                  key={wIdx}
                                                  onClick={() => {
                                                    if (cleanWord.trim()) {
                                                      speakWord(cleanWord);
                                                      setSelectedWordInfo(wToken);
                                                    }
                                                  }}
                                                  className={`px-1.5 py-0.5 rounded-md cursor-pointer transition-colors ${
                                                    isWordSelected
                                                      ? "bg-amber-100 text-amber-950 font-extrabold shadow-xs scale-105 ring-1 ring-amber-200"
                                                      : "hover:bg-indigo-50 hover:text-indigo-800"
                                                  }`}
                                                >
                                                  {wToken.en}
                                                </span>
                                              );
                                            })}
                                          </div>

                                          <div className="text-sm font-bold text-text-warm-gray dir-rtl border-t border-border-beige/30 pt-2 leading-relaxed text-right">
                                            {sentence.arabic}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              {/* Story Page Footer */}
                              <div className="border-t border-border-beige pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
                                <div className="flex items-center gap-3 w-full md:w-auto">
                                  {selectedWordInfo ? (
                                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3 w-full md:w-auto animate-scale-up">
                                      <div className="bg-amber-100 px-3 py-1.5 rounded-xl text-amber-800 font-extrabold text-sm font-mono shadow-inner">
                                        {selectedWordInfo.en}
                                      </div>
                                      <div className="text-left">
                                        <span className="block text-[10px] font-mono text-amber-600 font-bold uppercase leading-none">Meaning • المعنى</span>
                                        <span className="text-sm font-extrabold text-amber-950 mt-1 block">
                                          {selectedWordInfo.ar || "Article / Pronoun • أداة ربط / ضمير"}
                                        </span>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="text-xs text-text-warm-gray font-semibold bg-[#FAF9F5]/40 border border-border-beige/40 px-4 py-3 rounded-xl w-full">
                                      💡 Click on any English word in the story to view its instant translation and hear its audio!
                                    </div>
                                  )}
                                </div>

                                <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                                  {completedStoryIds.includes(selectedStory.id) ? (
                                    <div className="flex items-center gap-2 bg-emerald-100 border border-emerald-200 text-emerald-800 px-5 py-3 rounded-xl text-xs font-black">
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600 animate-bounce" /> Story Completed • لقد أنهيت قراءة هذه القصة بنجاح!
                                    </div>
                                  ) : (
                                    <button
                                      onClick={() => handleMarkStoryCompleted(selectedStory.id)}
                                      className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3.5 rounded-xl text-xs font-black shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                                    >
                                      Mark as Completed (+50 XP) • أكملت القراءة
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-6 animate-fade-in text-left">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                              {levelStories.length === 0 ? (
                                <div className="col-span-full bg-[#FAF9F5]/40 border border-dashed border-border-beige rounded-3xl py-12 px-6 text-center space-y-3">
                                  <BookOpen className="w-10 h-10 text-border-beige mx-auto" />
                                  <h4 className="font-extrabold text-text-charcoal text-sm">
                                    Level {selectedLevelId.toUpperCase()} Stories under Construction
                                  </h4>
                                  <p className="text-xs text-text-warm-gray max-w-md mx-auto font-medium">
                                    We are preparing pre-saved, high-quality stories for level {selectedLevelId.toUpperCase()}! In the meantime, you can switch to Level A1 to practice interactive reading.
                                  </p>
                                  <p className="text-xs text-brand-brown font-bold dir-rtl">
                                    جاري تجهيز قصص مخصصة ومثيرة لهذا المستوى! في هذه الأثناء، يرجى الانتقال لمستوى A1 للاستمتاع بالقراءة التفاعلية.
                                  </p>
                                </div>
                              ) : (
                                levelStories.map((story, idx) => {
                                  const isCompleted = completedStoryIds.includes(story.id);
                                  return (
                                    <div
                                      key={story.id}
                                      className={`border rounded-2xl p-5 bg-white transition-all hover:shadow-md hover:scale-[1.01] cursor-pointer flex flex-col justify-between group relative overflow-hidden ${
                                        isCompleted ? "border-emerald-200 bg-emerald-50/5" : "border-border-beige"
                                      }`}
                                      onClick={() => {
                                        setSelectedStory(story);
                                        setActiveSentenceIdx(null);
                                        setSelectedWordInfo(null);
                                      }}
                                    >
                                      <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                          <span className="text-2xl">{story.coverEmoji}</span>
                                          <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                                            isCompleted ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-500"
                                          }`}>
                                            {isCompleted ? "Completed • مكتمل" : `Story ${idx + 1}`}
                                          </span>
                                        </div>
                                        
                                        <div>
                                          <h3 className="font-extrabold text-text-charcoal group-hover:text-indigo-600 transition-colors text-sm">
                                            {story.englishTitle}
                                          </h3>
                                          <h4 className="text-xs font-black text-text-warm-gray dir-rtl text-right">
                                            {story.arabicTitle}
                                          </h4>
                                        </div>

                                        <p className="text-[11px] text-text-warm-gray line-clamp-2 leading-relaxed">
                                          {story.descriptionEn}
                                        </p>
                                      </div>

                                      <div className="pt-4 mt-4 border-t border-border-beige/40 flex items-center justify-between">
                                        <span className="text-[10px] font-mono text-gray-400">
                                          {story?.sentences?.length || 0} Sentences
                                        </span>
                                        <span className="text-xs font-black text-indigo-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                                          Read Story <ArrowRight className="w-3.5 h-3.5" />
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {diverseActivityTab === "emoji" && (
                    <div className="border-2 border-amber-200 bg-gradient-to-b from-amber-50/40 via-white to-rose-50/20 p-6 md:p-8 rounded-3xl shadow-sm space-y-6 animate-fade-in text-left">
                      <div className="flex items-center gap-2 border-b border-amber-100 pb-3 dir-rtl">
                        <span className="text-xl">🧩</span>
                        <h3 className="font-extrabold text-amber-950 text-base">
                          النشاط الثالث: لعبة الصور والكلمات • Emoji Matcher Game Box
                        </h3>
                      </div>
                      <EmojiMatchingGame 
                        currentLevelId={selectedLevelId}
                        onClose={() => setDiverseActivityTab("overview")}
                        onAwardXP={onAwardXP}
                      />
                    </div>
                  )}

                  {/* Travel & Daily Life Guide Activity Box */}
                  {diverseActivityTab === "travel" && (
                    <div className="border-2 border-purple-200 bg-gradient-to-b from-purple-50/50 via-white to-indigo-50/20 p-6 md:p-8 rounded-3xl shadow-sm space-y-6 animate-fade-in text-left">
                      <div className="flex items-center justify-between border-b border-purple-100 pb-3 dir-rtl">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">🧳</span>
                          <h3 className="font-extrabold text-purple-950 text-base">
                            النشاط الرابع: دليل السفر والحياة اليومية • Travel & Daily Life Guide
                          </h3>
                        </div>
                        <span className="text-xs font-black text-purple-700 bg-purple-100 px-3 py-1 rounded-full">
                          {ALL_PRACTICE_LESSONS.length} حصة تفاعلية • {ALL_PRACTICE_LESSONS.length * 10} كلمة مفتاحية
                        </span>
                      </div>

                      {!selectedTravelLesson ? (
                        /* Grid of 20 Lessons */
                        <div className="space-y-6">
                          <div className="bg-white/80 border border-purple-100 p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
                            <div className="space-y-1 text-right">
                              <h4 className="text-base font-black text-purple-950">اختر حصة لبدء التمرن والممارسة التفاعلية:</h4>
                              <p className="text-xs font-medium text-purple-800">
                                تتضمن كل حصة 10 كلمات مفتاحية أساسية مع الاستماع للنطق الصحيح والنص الحواري التفاعلي.
                              </p>
                            </div>
                            <div className="flex items-center gap-2 bg-purple-50 px-4 py-2 rounded-xl border border-purple-100 text-xs font-black text-purple-900">
                              <span>التقدم:</span>
                              <span className="text-purple-700 font-extrabold">
                                {ALL_PRACTICE_LESSONS.filter(l => completedStoryIds.includes(l.id)).length} / {ALL_PRACTICE_LESSONS.length} حصة
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 dir-rtl">
                            {ALL_PRACTICE_LESSONS.map((lesson) => {
                              const isCompleted = completedStoryIds.includes(lesson.id);
                              return (
                                <div
                                  key={lesson.id}
                                  className={`p-3.5 sm:p-4 rounded-2xl border-2 transition-all flex flex-col justify-between text-right bg-white hover:shadow-md hover:border-purple-300 ${
                                    isCompleted ? "border-emerald-200 bg-emerald-50/20" : "border-purple-100"
                                  }`}
                                >
                                  <div className="flex items-center gap-3">
                                    <span className="text-2xl sm:text-3xl p-2 bg-purple-50 rounded-2xl border border-purple-100 shrink-0 select-none">
                                      {lesson.coverEmoji}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center justify-between gap-1 mb-1">
                                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                                          حصة {lesson.lessonNumber}
                                        </span>
                                        {isCompleted && (
                                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-0.5">
                                            <Check className="w-3 h-3" /> مكتمل
                                          </span>
                                        )}
                                      </div>
                                      <h4 className="text-sm font-black text-slate-900 truncate">
                                        {lesson.titleAr}
                                      </h4>
                                      <h5 className="text-[11px] font-bold text-slate-500 font-mono truncate">
                                        {lesson.titleEn}
                                      </h5>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedTravelLesson(lesson);
                                      setTravelPhase(1);
                                      setSelectedWordInfo(null);
                                    }}
                                    className={`w-full mt-3 py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                      isCompleted
                                        ? "bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-200"
                                        : "bg-purple-700 hover:bg-purple-800 text-white shadow-2xs active:scale-95"
                                    }`}
                                  >
                                    {isCompleted ? "مراجعة الحصة ←" : "دخول الحصة والتمرن ←"}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        /* 5-Phase Interactive Lesson View for Travel & Daily Life */
                        <div className="bg-white border border-purple-200 rounded-3xl p-6 md:p-8 space-y-6 animate-fade-in text-left shadow-xs">
                          {/* Top Header */}
                          <div className="border-b border-purple-100 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <span className="text-4xl p-3 bg-purple-50 rounded-2xl border border-purple-100 shrink-0">
                                {selectedTravelLesson.coverEmoji}
                              </span>
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                                    حصة {selectedTravelLesson.lessonNumber} من 20 • Travel Guide
                                  </span>
                                  {completedStoryIds.includes(selectedTravelLesson.id) && (
                                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center gap-1">
                                      <Check className="w-2.5 h-2.5" /> Completed • مكتمل
                                    </span>
                                  )}
                                </div>
                                <h3 className="font-extrabold text-slate-900 text-lg">
                                  {selectedTravelLesson.titleEn}
                                </h3>
                                <h4 className="text-sm font-bold text-slate-500 dir-rtl">
                                  {selectedTravelLesson.titleAr}
                                </h4>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedTravelLesson(null);
                                setTravelPhase(1);
                              }}
                              className="self-start sm:self-center bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 px-4 py-2 rounded-xl transition-all cursor-pointer text-xs font-black flex items-center gap-2 shadow-xs active:scale-95"
                            >
                              <ArrowLeft className="w-3.5 h-3.5" /> Back to Lessons • العودة للحصص
                            </button>
                          </div>

                          {/* Full Scenario Story Box */}
                          {selectedTravelLesson.text && (
                            <div className="bg-purple-50/80 border-2 border-purple-200 rounded-3xl p-5 sm:p-6 space-y-3 shadow-xs">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 dir-rtl">
                                <span className="text-xs font-black text-purple-950 uppercase tracking-wider flex items-center gap-1.5">
                                  <BookOpen className="w-4 h-4 text-purple-700" />
                                  📖 قصة الموقف الكاملة لهذه الحصة (Scenario Story)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => speakText(selectedTravelLesson.text, 0.8)}
                                  className="bg-purple-700 hover:bg-purple-800 text-white px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs active:scale-95 shrink-0 self-start sm:self-auto"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                  <span>استمع للقصة كاملة</span>
                                </button>
                              </div>
                              <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed dir-ltr text-left bg-white p-4 sm:p-5 rounded-2xl border border-purple-100 shadow-2xs">
                                {selectedTravelLesson.text}
                              </p>
                            </div>
                          )}

                          {/* LESSON PROGRESS STEPS BAR (5 Phases identical to A1) */}
                          <div className="space-y-3">
                            <div className="flex items-center justify-between dir-rtl">
                              <span className="text-xs font-black text-purple-950 flex items-center gap-1.5">
                                <Sparkles className="w-4 h-4 text-purple-600" />
                                مراحل التعليم والتمرن الـ 5 المعتمدة لهذه الحصة:
                              </span>
                              <span className="text-[11px] font-bold text-purple-700">
                                المرحلة {travelPhase} من 5
                              </span>
                            </div>

                            <div className="bg-purple-50/60 border border-purple-200 rounded-2xl p-2 flex overflow-x-auto whitespace-nowrap scrollbar-none md:flex-wrap gap-1.5 shadow-2xs">
                              {[
                                { phase: 1, title: "Vocabulary", duration: "15m", ar: "الكلمات" },
                                { phase: 2, title: "Story Reading", duration: "15m", ar: "القراءة" },
                                { phase: 3, title: "Listening", duration: "10m", ar: "الاستماع" },
                                { phase: 4, title: "Oral Repetition", duration: "10m", ar: "التكرار اللفظي" },
                                { phase: 5, title: "Writing", duration: "10m", ar: "الكتابة" },
                              ].map((step) => {
                                const isActive = travelPhase === step.phase;
                                const isCompleted = travelPhase > step.phase;

                                return (
                                  <button
                                    id={`travel-step-nav-btn-${step.phase}`}
                                    key={step.phase}
                                    onClick={() => setTravelPhase(step.phase)}
                                    className={`min-w-[130px] md:flex-1 md:min-w-[105px] shrink-0 flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all relative ${
                                      isActive
                                        ? "bg-purple-700 text-white shadow-xs font-bold animate-fade-in"
                                        : isCompleted
                                        ? "bg-white text-purple-900 hover:bg-purple-100/60 border border-purple-200 font-bold"
                                        : "bg-white/70 hover:bg-white border border-purple-100 text-slate-600 font-medium"
                                    }`}
                                  >
                                    <div className="flex flex-col">
                                      <span className="text-[9px] uppercase font-black opacity-80 leading-none">
                                        Phase {step.phase}
                                      </span>
                                      <span className="text-xs mt-0.5 leading-tight font-extrabold truncate">
                                        {step.title}
                                      </span>
                                      <span className="text-[9px] font-semibold leading-none opacity-90 dir-rtl text-left">
                                        {step.ar}
                                      </span>
                                    </div>

                                    <span
                                      className={`text-[9px] px-1.5 py-0.5 rounded-md font-black shrink-0 ml-1.5 ${
                                        isActive
                                          ? "bg-purple-900 text-white"
                                          : isCompleted
                                          ? "bg-purple-100 border border-purple-200 text-purple-800"
                                          : "bg-slate-100 text-slate-500"
                                      }`}
                                    >
                                      {step.duration}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* DYNAMIC PHASE COMPONENT MOUNT */}
                          {travelLessonData && (
                            <div className="mt-6">
                              {travelPhase === 1 && (
                                <VocabularyPhase
                                  vocabulary={travelLessonData.vocabulary}
                                  onCompletePhase={handleTravelPhaseComplete}
                                />
                              )}
                              {travelPhase === 2 && (
                                <StoryPhase
                                  story={travelLessonData.story}
                                  vocabulary={travelLessonData.vocabulary}
                                  onCompletePhase={handleTravelPhaseComplete}
                                />
                              )}
                              {travelPhase === 3 && (
                                <ListeningPhase
                                  story={travelLessonData.story}
                                  vocabulary={travelLessonData.vocabulary}
                                  onCompletePhase={handleTravelPhaseComplete}
                                />
                              )}
                              {travelPhase === 4 && (
                                <ConversationPhase
                                  lesson={travelLessonData}
                                  onCompletePhase={handleTravelPhaseComplete}
                                />
                              )}
                              {travelPhase === 5 && (
                                <WritingPhase
                                  lesson={travelLessonData}
                                  onResetLesson={() => {
                                    handleMarkStoryCompleted(selectedTravelLesson.id);
                                    setTravelPhase(1);
                                  }}
                                />
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Activity 5: Grammar Learning */}
                  {diverseActivityTab === "grammar" && (
                    <div className="space-y-6 animate-fade-in">
                      {!selectedGrammarLesson ? (
                        <div className="space-y-6 animate-fade-in text-right">
                          {/* Level Banner & Level Selector */}
                          <div className="bg-gradient-to-r from-teal-50 via-emerald-50 to-blue-50 border border-teal-200 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs dir-rtl">
                            <div className="flex items-center gap-4">
                              <span className="text-4xl p-3 bg-white rounded-2xl shadow-2xs border border-teal-100 shrink-0">📝</span>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="bg-teal-700 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md">
                                    مستوى {selectedLevelId.toUpperCase()}
                                  </span>
                                  <h3 className="text-lg font-black text-teal-950">
                                    دروس القواعد النحوية لمستوى {selectedLevelId.toUpperCase()}
                                  </h3>
                                </div>
                                <p className="text-xs text-teal-800 font-bold mt-1">
                                  اختر درساً لبدء المراحل التعليمية الـ 5 المعتمدة (الكلمات، القراءة والأمثلة، الاستماع، المحادثة، الكتابة)
                                </p>
                              </div>
                            </div>

                            {/* Direct Level Switcher */}
                            <div className="flex flex-wrap items-center gap-1.5 bg-white/90 p-1.5 rounded-2xl border border-teal-200 shadow-2xs dir-ltr shrink-0">
                              <span className="text-[10px] font-black text-teal-900 px-1 dir-rtl">المستوى:</span>
                              {(["a1", "a2", "b1", "b2", "c1"] as const).map((lvl) => (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() => setSelectedLevelId(lvl)}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                    selectedLevelId === lvl
                                      ? "bg-teal-700 text-white shadow-xs"
                                      : "bg-teal-50 text-teal-900 hover:bg-teal-100"
                                  }`}
                                >
                                  {lvl.toUpperCase()}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Lessons Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 dir-rtl">
                            {GRAMMAR_LESSONS.filter(l => l.level === selectedLevelId).map((lesson) => {
                              const isCompleted = completedStoryIds.includes(lesson.id);
                              return (
                                <div
                                  key={lesson.id}
                                  className="bg-white border-2 border-teal-100 hover:border-teal-300 rounded-3xl p-6 transition-all hover:shadow-md flex flex-col justify-between space-y-4 text-right group"
                                >
                                  <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                      <span className="text-3xl p-2.5 bg-teal-50 rounded-2xl border border-teal-100 group-hover:scale-110 transition-transform">
                                        {lesson.coverEmoji}
                                      </span>
                                      <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-black text-teal-800 bg-teal-100 px-2.5 py-1 rounded-full">
                                          الدرس {lesson.lessonNumber} من 5
                                        </span>
                                        {isCompleted && (
                                          <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> مكتمل
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    <div>
                                      <h4 className="text-base font-black text-slate-900 group-hover:text-teal-900 transition-colors">
                                        {lesson.titleAr}
                                      </h4>
                                      <span className="text-xs font-extrabold text-teal-700 font-mono block mt-0.5 dir-ltr text-right">
                                        {lesson.titleEn}
                                      </span>
                                    </div>

                                    <p className="text-xs font-medium text-slate-600 leading-relaxed">
                                      {lesson.descriptionAr}
                                    </p>

                                    {/* Grammar Rule Box */}
                                    <div className="bg-teal-50/80 border border-teal-200/90 rounded-2xl p-3 text-[11px] font-bold text-teal-950 space-y-1">
                                      <span className="text-[10px] font-black text-teal-700 uppercase block">💡 القاعدة الأساسية:</span>
                                      <p className="leading-relaxed">{lesson.ruleExplanationAr}</p>
                                    </div>

                                    {/* Keywords tags */}
                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                      {lesson.keywords.map((kw, idx) => (
                                        <span
                                          key={idx}
                                          className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg border border-slate-200"
                                        >
                                          {kw.eng} ({kw.arb})
                                        </span>
                                      ))}
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedGrammarLesson(lesson);
                                      setGrammarPhase(1);
                                      setSelectedWordInfo(null);
                                    }}
                                    className={`w-full py-3 px-4 rounded-2xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
                                      isCompleted
                                        ? "bg-teal-100 hover:bg-teal-200 text-teal-900 border border-teal-200"
                                        : "bg-teal-700 hover:bg-teal-800 text-white shadow-xs"
                                    }`}
                                  >
                                    <span>{isCompleted ? "مراجعة الدرس النحوي ←" : "دخول الدرس والمراحل الـ 5 ←"}</span>
                                    <Sparkles className="w-4 h-4 text-amber-300" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        /* 10-Stage Interactive Lesson View for Grammar */
                        <GrammarTenStepsPlayer
                          lesson={selectedGrammarLesson}
                          onCompleteLesson={() => {
                            handleMarkStoryCompleted(selectedGrammarLesson.id);
                            if (onAwardXP) onAwardXP(50, "إتقان حصة القواعد النحوية كاملة", "Grammar Lesson Mastery");
                            setSelectedGrammarLesson(null);
                          }}
                          onBack={() => {
                            setSelectedGrammarLesson(null);
                          }}
                          onAwardXP={onAwardXP}
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div className="space-y-8">
                <div className={`border border-border-beige rounded-3xl p-6 ${level.borderCol} ${level.bgCol} bg-white flex flex-col md:flex-row md:items-center md:justify-between gap-6`}>
                  <div className="space-y-2 max-w-xl">
                    <span className={`inline-block text-xs font-black uppercase px-2.5 py-1 rounded-full ${level.badgeBg}`}>
                      Active Tier: {level.label}
                    </span>
                    <h3 className={`text-2xl font-black ${level.accentText} leading-tight`}>
                      {level.ar}
                    </h3>
                    <p className="text-xs text-text-warm-gray font-semibold leading-relaxed">
                      {level.desc}
                    </p>
                  </div>

                  {totalSequentialLessons > 0 ? (
                    <div className="min-w-[240px] space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-bold text-text-warm-gray uppercase tracking-wider">
                        <span>Course Progress: {completedCount}/{totalSequentialLessons} completed</span>
                        <span>{completedPercent}%</span>
                      </div>
                      <div className="w-full bg-[#EBE9E2] h-2 rounded-full overflow-hidden">
                        <div 
                          className="h-full transition-all duration-500 bg-brand-sage"
                          style={{ width: `${completedPercent}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] font-bold text-text-warm-gray bg-white border border-border-soft px-4 py-2.5 rounded-xl">
                      0 Classes Prepared • لا توجد دروس حالياً
                    </div>
                  )}
                </div>



                {/* SINGLE COLUMN FULL-WIDTH PATHWAY */}
                <div className="max-w-4xl mx-auto space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-border-soft">
                    <h4 className="text-xs font-black text-text-dark uppercase tracking-wider">
                      Learning Path Classes ({allLessonsInLevel.length}) • حصص المسار التعليمي
                    </h4>
                    <span className="text-[10px] font-mono font-bold text-text-warm-gray">
                      Sequential Progression • تقدم متسلسل تلقائي
                    </span>
                  </div>

                  {isDbLoading ? (
                    <div className="py-12 text-center text-xs font-bold text-text-warm-gray flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-brand-sage" />
                      Connecting to database...
                    </div>
                  ) : allLessonsInLevel.length === 0 ? (
                    <div className="bg-bg-cream/40 border border-dashed border-border-beige rounded-3xl py-12 px-6 text-center space-y-3">
                      <BookOpen className="w-10 h-10 text-border-beige mx-auto" />
                      <h4 className="font-extrabold text-text-charcoal text-sm">
                        {selectedLevelId.toUpperCase()} Level Lessons are Offline
                      </h4>
                      <p className="text-xs text-text-warm-gray max-w-md mx-auto font-medium">
                        We are preparing pre-saved, high-quality lessons for this level! In the meantime, please enjoy the interactive, pre-saved classes under A1 Beginner or A2 Elementary levels.
                      </p>
                      <p className="text-xs text-brand-brown font-bold dir-rtl">
                        جاري تجهيز دروس مخصصة لهذا المستوى! في هذه الأثناء، يرجى الاستمتاع بالدروس التفاعلية والمحفوظة المتوفرة في مستويات A1 المبتدئ أو A2 فوق المبتدئ.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-1 gap-2.5 md:gap-4">
                      {allLessonsInLevel.map((les, idx) => {
                        const locked = isLessonIndexLocked(idx, les);
                        const completed = les.existing ? isLessonCompleted(les.existing) : false;
                        
                        return (
                          <div
                            id={`lesson-item-${les.id}`}
                            key={les.id}
                            className={`border transition-all hover:shadow-md flex flex-col justify-between ${
                              locked 
                                ? "bg-gray-100/50 border-gray-200 opacity-60 cursor-not-allowed select-none"
                                : completed
                                  ? "bg-emerald-50/10 border-emerald-200 hover:border-emerald-300"
                                  : "bg-bg-cream hover:bg-white border-border-beige hover:border-brand-sage shadow-sm"
                            } p-3 rounded-xl gap-2 min-h-[145px] md:p-5 md:rounded-2xl md:gap-4 md:min-h-0`}
                          >
                            {/* Top row */}
                            <div className="space-y-1 md:space-y-2">
                              <div className="flex items-center justify-between">
                                <span className={`text-[9px] md:text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 md:px-2.5 md:py-1 rounded-md ${
                                  locked
                                    ? "bg-gray-200 text-gray-500"
                                    : completed
                                      ? "bg-emerald-100 text-emerald-800"
                                      : "bg-brand-sage-light text-brand-sage-dark"
                                }`}>
                                  L #{les.title}
                                </span>

                                {/* Lock status banner */}
                                <div className="flex items-center gap-1">
                                  {locked ? (
                                    <span className="text-[9px] md:text-[10px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-0.5">
                                      <Lock className="w-3 h-3 md:w-3.5 md:h-3.5 text-gray-400" />
                                      <span className="hidden md:inline">Locked • مغلق</span>
                                    </span>
                                  ) : completed ? (
                                    <span className="text-[9px] md:text-[10px] font-black uppercase tracking-wider text-emerald-700 flex items-center gap-0.5">
                                      <CheckCircle2 className="w-3 h-3 md:w-3.5 md:h-3.5 text-emerald-600 fill-emerald-100" />
                                      <span className="hidden md:inline">Completed • مكتمل</span>
                                    </span>
                                  ) : les.existing ? (
                                    <span className="text-[9px] md:text-[10px] font-black uppercase tracking-wider text-brand-sage flex items-center gap-0.5">
                                      <Unlock className="w-3 h-3 md:w-3.5 md:h-3.5 text-brand-sage" />
                                      <span className="hidden md:inline">Available • متاح</span>
                                    </span>
                                  ) : (
                                    <span className="text-[9px] md:text-[10px] font-black uppercase tracking-wider text-indigo-600 flex items-center gap-0.5">
                                      <Sparkles className="w-3 h-3 md:w-3.5 md:h-3.5 text-indigo-500" />
                                      <span className="hidden md:inline">Ready • جاهز</span>
                                    </span>
                                  )}
                                </div>
                              </div>

                              <h4 className={`text-[11px] md:text-base font-black text-text-dark leading-snug line-clamp-2 md:line-clamp-none ${locked && "text-text-warm-gray"}`}>
                                {les.theme.startsWith("Oxford 3000") ? `Dialogue #${les.title}` : les.theme}
                              </h4>
                              
                              {/* TARGET WORDS CAPS PREVIEW - HIDE ON MOBILE TO KEEP CARD SQUARE & SMALL */}
                              <div className="hidden md:block space-y-1.5 pt-2 border-t border-border-soft/40">
                                <span className="text-[9px] font-black text-text-warm-gray uppercase tracking-widest block">
                                  Target Words (10 الكلمات المستهدفة للدرس)
                                </span>
                                <div className="flex flex-wrap gap-1">
                                  {les.vocabulary.map((vocab, vIdx) => (
                                    <span 
                                      key={vIdx} 
                                      className={`text-[10px] font-mono font-black border px-2 py-0.5 rounded-md shadow-sm transition-colors ${
                                        locked
                                          ? "bg-gray-200 border-gray-300 text-gray-400"
                                          : completed
                                            ? "bg-white border-emerald-200 text-emerald-800"
                                            : "bg-white border-border-beige text-text-charcoal hover:border-brand-sage/40"
                                      }`}
                                    >
                                      {vocab.word}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Trigger action button */}
                            <div className="pt-1 flex justify-stretch w-full md:justify-end md:w-auto">
                              {locked ? (
                                <button
                                  disabled
                                  className="flex items-center justify-center gap-1 bg-gray-200 text-gray-400 w-full md:w-auto px-2 py-1 md:px-4 md:py-2 rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-extrabold cursor-not-allowed border border-gray-300"
                                >
                                  <Lock className="w-3 h-3" />
                                  <span>Locked • مغلق</span>
                                </button>
                              ) : (
                                <button
                                  id={`start-btn-${les.id}`}
                                  onClick={() => {
                                    if (les.existing) {
                                      onStartLesson(les.existing);
                                    } else {
                                      handleGenerateLesson(selectedLevelId, les.theme, les.wordsList, les.lessonNum);
                                    }
                                  }}
                                  className={`flex items-center justify-center gap-1 w-full md:w-auto px-2 py-1.5 md:px-5 md:py-2.5 rounded-lg md:rounded-xl text-[10px] md:text-xs font-black shadow-xs transition-all active:scale-95 ${
                                    completed
                                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                      : les.existing
                                        ? "bg-brand-sage text-white hover:bg-brand-sage-dark"
                                        : "bg-indigo-600 hover:bg-indigo-700 text-white"
                                  }`}
                                >
                                  <span>
                                    {completed 
                                      ? "Review • مراجعة" 
                                      : les.existing 
                                        ? "Enter • دخول" 
                                        : "Build • إنشاء"}
                                  </span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* VOCAB REVIEW OPTIONS MODAL */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-xl border border-gray-100 text-center space-y-5 animate-scale-up">
            <div>
              <div className="bg-amber-100 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto text-xl shadow-inner text-amber-800">
                🎓
              </div>
              <h3 className="text-sm font-black text-amber-950 mt-3">
                Vocabulary Review • مراجعة المفردات
              </h3>
              <p className="text-xs text-amber-800 font-semibold mt-1">
                Where would you like to start your vocabulary review?
              </p>
              <p className="text-xs text-amber-600 font-bold dir-rtl mt-0.5">
                أين تود أن تبدأ مراجعة وتثبيت كلماتك اليوم؟
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {/* Option 1: Last Lesson */}
              <button
                onClick={() => {
                  setVocabReviewType("last");
                  setIsReviewingVocab(true);
                  setShowReviewModal(false);
                }}
                className="bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-black p-4 rounded-2xl border border-amber-200/80 transition-all flex items-center justify-between active:scale-98 shadow-xs cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <div className="bg-white p-2 rounded-xl text-amber-700 shadow-xs">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block font-black text-amber-950">Review Last Lesson</span>
                    <span className="block text-[10px] text-amber-700 font-semibold mt-0.5">آخر درس درستَه</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-amber-500 group-hover:translate-x-1 transition-transform" />
              </button>

              {/* Option 2: All Completed Lessons */}
              <button
                onClick={() => {
                  setVocabReviewType("all");
                  setIsReviewingVocab(true);
                  setShowReviewModal(false);
                }}
                className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-black p-4 rounded-2xl transition-all flex items-center justify-between active:scale-98 shadow-sm cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <div className="bg-white/20 p-2 rounded-xl text-white">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block font-black text-white">Review All Completed</span>
                    <span className="block text-[10px] text-amber-100 font-semibold mt-0.5">جميع الدروس المنجزة</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setShowReviewModal(false)}
                className="text-xs font-black text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 px-5 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                Cancel • إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

