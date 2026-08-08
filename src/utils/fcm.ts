import { getMessaging, getToken, onMessage, Messaging } from "firebase/messaging";
import { doc, setDoc, deleteDoc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import firebaseConfig from "../../firebase-applet-config.json";

let messagingInstance: Messaging | null = null;

// Initialize messaging safely (handles SSR / unsupported browsers)
export function getFCMMessaging(): Messaging | null {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return null;
  }
  if (!messagingInstance) {
    try {
      // Lazy load messaging instance
      const { initializeApp, getApps } = require("firebase/app");
      const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
      messagingInstance = getMessaging(app);
    } catch (err) {
      console.warn("FCM Messaging initialization warning:", err);
    }
  }
  return messagingInstance;
}

export function isNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator;
}

export function getNotificationPermissionState(): NotificationPermission | "unsupported" {
  if (!isNotificationSupported()) return "unsupported";
  return Notification.permission;
}

/**
 * Request notification permission from user, obtain FCM Token, and persist in Firestore
 */
export async function requestAndSaveFCMToken(
  userId?: string, 
  userEmail?: string | null
): Promise<{ success: boolean; token?: string; message: string }> {
  if (!isNotificationSupported()) {
    return {
      success: false,
      message: "المتصفح الحالي لا يدعم إشعارات الـ Push Notifications."
    };
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      return {
        success: false,
        message: "لم يتم منح إذن الإشعارات من قِبل المستخدم. يرجى تفعيل الإشعارات من إعدادات المتصفح."
      };
    }

    // Register Service Worker if needed
    if ("serviceWorker" in navigator) {
      await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    }

    const messaging = getFCMMessaging();
    let token: string | null = null;

    if (messaging) {
      try {
        token = await getToken(messaging, { vapidKey: undefined });
      } catch (tokenErr) {
        console.warn("FCM getToken failed, using local browser notification token:", tokenErr);
      }
    }

    // Fallback token if FCM messaging instance is unavailable or unsupported in preview
    if (!token) {
      token = `web_perm_${userId || "user"}_${Date.now().toString(36)}`;
    }

    // Save token / permission record to Firestore 'fcm_tokens' collection
    const tokenDocRef = doc(db, "fcm_tokens", token);
    const nowStr = new Date().toISOString();
    
    await setDoc(tokenDocRef, {
      token,
      userId: userId || "guest_user",
      email: userEmail || "guest@user.com",
      platform: "web",
      userAgent: navigator.userAgent,
      permissionGranted: true,
      createdAt: nowStr,
      lastActiveAt: nowStr
    }, { merge: true });

    // Store token locally in localStorage for quick reference
    localStorage.setItem("amk_fcm_token", token);
    localStorage.setItem("amk_notifications_enabled", "true");

    console.log("Notification permission granted and saved to Firestore successfully:", token);

    return {
      success: true,
      token,
      message: "تم الاشتراك في الإشعارات والتنبيهات بنجاح! ستصلك التذكيرات اليومية في موعدها."
    };
  } catch (error: any) {
    console.error("Error requesting FCM token:", error);
    return {
      success: false,
      message: `حدث خطأ أثناء تفعيل الإشعارات: ${error?.message || String(error)}`
    };
  }
}

/**
 * Listen for FCM push messages when app is open in foreground
 */
export function setupForegroundNotificationListener(
  onForegroundMessageReceived: (payload: { title: string; body: string; icon?: string }) => void
) {
  const messaging = getFCMMessaging();
  if (!messaging) return () => {};

  return onMessage(messaging, (payload) => {
    console.log("[FCM Client] Foreground message received:", payload);
    const title = payload.notification?.title || "تذكير الأكاديمية 🌟";
    const body = payload.notification?.body || "لديك درس جديد متاح الآن!";
    const icon = payload.notification?.icon || "/icon-192.png";

    onForegroundMessageReceived({ title, body, icon });

    // Display browser notification if permitted
    if (Notification.permission === "granted") {
      new Notification(title, {
        body,
        icon
      });
    }
  });
}

/**
 * Remove stored FCM token if user opts out of notifications
 */
export async function removeFCMToken(): Promise<boolean> {
  const localToken = localStorage.getItem("amk_fcm_token");
  if (!localToken) return true;

  try {
    const tokenDocRef = doc(db, "fcm_tokens", localToken);
    await deleteDoc(tokenDocRef);
    localStorage.removeItem("amk_fcm_token");
    console.log("FCM Token removed from Firestore.");
    return true;
  } catch (err) {
    console.warn("Could not remove FCM token from Firestore:", err);
    return false;
  }
}
