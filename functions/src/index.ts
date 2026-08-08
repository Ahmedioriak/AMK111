/**
 * Firebase Cloud Functions for Automated Daily Study Reminders
 * Platform: AMK Academy (English Immersive Platform)
 * 
 * Features:
 * 1. Morning Reminder (10:00 AM) - Motivational & Kickstart
 * 2. Evening Reminder (7:00 PM / 19:00) - Review & Daily Progress Retention
 * 3. Efficient Batch FCM Push Notifications (sendEachForMulticast)
 * 4. Automatic cleanup of expired or invalid FCM device tokens
 * 5. On-Demand / HTTP trigger for Admin manual test broadcasts
 */

import { onSchedule } from "firebase-functions/v2/scheduler";
import { onRequest, CallableRequest, onCall } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const messaging = admin.messaging();

// Timezone configuration (default: Asia/Riyadh)
const TIMEZONE = "Asia/Riyadh";

// Notification Content Definitions (Arabic)
export const NOTIFICATIONS_CONTENT = {
  morning: {
    title: "صباح النشاط! 🌟 حان وقت درس الإنجليزي اليومي",
    body: "بدأت رحلة إنجازك اليومي! 5 دقائق فقط تفصلك عن زيادة حصيلتك اللغوية واكتساب كلمات جديدة. ادخل الآن واستكمل درسك 🚀",
    clickAction: "https://ai.studio/build",
    icon: "/icon-192.png"
  },
  evening: {
    title: "تذكير مسائي ذكي 📚 راجع دروسك واحتفظ بتقدمك!",
    body: "المراجعة السريعة هي سر الحفظ الدائم! تفقّد النقاط والبطاقات التعليمية اليومية وواصل صدارة قائمة المتصدرين 🔥",
    clickAction: "https://ai.studio/build",
    icon: "/icon-192.png"
  }
};

/**
 * Core engine to fetch FCM tokens from Firestore and send multicast push notifications
 */
async function sendNotificationToAllTokens(title: string, body: string, dataPayload: Record<string, string> = {}) {
  console.log(`[FCM Engine] Starting push notification dispatch. Title: "${title}"`);

  // 1. Fetch all FCM tokens stored in 'fcm_tokens' collection
  const tokensSnapshot = await db.collection("fcm_tokens").get();
  
  if (tokensSnapshot.empty) {
    console.log("[FCM Engine] No registered FCM tokens found in Firestore.");
    return { successCount: 0, failureCount: 0, totalTokens: 0, message: "لا توجد توكنات مخزنة لإرسال الإشعارات" };
  }

  const tokenDocs: { id: string; token: string }[] = [];
  tokensSnapshot.forEach((doc) => {
    const data = doc.data();
    if (data.token) {
      tokenDocs.push({ id: doc.id, token: data.token });
    }
  });

  const tokens = tokenDocs.map((t) => t.token);
  console.log(`[FCM Engine] Found ${tokens.length} total active FCM tokens.`);

  // 2. FCM Multicast allows maximum 500 tokens per batch request
  const CHUNK_SIZE = 500;
  let totalSuccess = 0;
  let totalFailure = 0;
  const deadTokenDocIds: string[] = [];

  for (let i = 0; i < tokens.length; i += CHUNK_SIZE) {
    const chunkTokens = tokens.slice(i, i + CHUNK_SIZE);
    const chunkDocs = tokenDocs.slice(i, i + CHUNK_SIZE);

    const message: admin.messaging.MulticastMessage = {
      tokens: chunkTokens,
      notification: {
        title,
        body,
      },
      webpush: {
        notification: {
          title,
          body,
          icon: "/icon-192.png",
          badge: "/icon-192.png",
          requireInteraction: false,
          vibrate: [200, 100, 200]
        },
        fcmOptions: {
          link: "/"
        }
      },
      data: {
        ...dataPayload,
        click_action: "/",
        timestamp: new Date().toISOString()
      }
    };

    try {
      const response = await messaging.sendEachForMulticast(message);
      totalSuccess += response.successCount;
      totalFailure += response.failureCount;

      // 3. Inspect responses to prune dead/invalid/unregistered tokens
      response.responses.forEach((resp, idx) => {
        if (!resp.success && resp.error) {
          const errorCode = resp.error.code;
          console.warn(`[FCM Token Fail] Token index ${idx} failed with code: ${errorCode}`);

          if (
            errorCode === "messaging/invalid-registration-token" ||
            errorCode === "messaging/registration-token-not-registered"
          ) {
            deadTokenDocIds.push(chunkDocs[idx].id);
          }
        }
      });
    } catch (err) {
      console.error("[FCM Engine] Error sending batch multicast:", err);
    }
  }

  // 4. Batch delete invalid tokens from Firestore to keep DB clean
  if (deadTokenDocIds.length > 0) {
    console.log(`[FCM Engine] Cleaning up ${deadTokenDocIds.length} dead/invalid tokens...`);
    const batch = db.batch();
    deadTokenDocIds.forEach((docId) => {
      batch.delete(db.collection("fcm_tokens").doc(docId));
    });
    await batch.commit();
    console.log("[FCM Engine] Dead tokens successfully pruned from Firestore.");
  }

  const resultMsg = `تم إرسال الإشعار بنجاح إلى ${totalSuccess} جهاز، وفشل ${totalFailure} (تم تنظيف ${deadTokenDocIds.length} توكن غير صالِح).`;
  console.log(`[FCM Engine Summary] ${resultMsg}`);

  return {
    successCount: totalSuccess,
    failureCount: totalFailure,
    totalTokens: tokens.length,
    prunedTokens: deadTokenDocIds.length,
    message: resultMsg
  };
}

/**
 * 1. Morning Scheduled Function: Triggers daily at 10:00 AM (0 10 * * *)
 */
export const sendMorningReminder = onSchedule(
  {
    schedule: "0 10 * * *",
    timeZone: TIMEZONE,
    retryCount: 2,
  },
  async (event) => {
    console.log("[Scheduled Job] Executing Morning Reminder at 10:00 AM...");
    await sendNotificationToAllTokens(
      NOTIFICATIONS_CONTENT.morning.title,
      NOTIFICATIONS_CONTENT.morning.body,
      { type: "morning_reminder" }
    );
  }
);

/**
 * 2. Evening Scheduled Function: Triggers daily at 7:00 PM / 19:00 (0 19 * * *)
 */
export const sendEveningReminder = onSchedule(
  {
    schedule: "0 19 * * *",
    timeZone: TIMEZONE,
    retryCount: 2,
  },
  async (event) => {
    console.log("[Scheduled Job] Executing Evening Review Reminder at 7:00 PM...");
    await sendNotificationToAllTokens(
      NOTIFICATIONS_CONTENT.evening.title,
      NOTIFICATIONS_CONTENT.evening.body,
      { type: "evening_reminder" }
    );
  }
);

/**
 * 3. HTTP Trigger for Admin Test Broadcast or manual triggering from Admin Panel
 */
export const sendManualNotification = onRequest(
  { cors: true },
  async (req, res) => {
    try {
      const { type, customTitle, customBody } = req.body || req.query || {};

      let title = NOTIFICATIONS_CONTENT.morning.title;
      let body = NOTIFICATIONS_CONTENT.morning.body;

      if (type === "evening") {
        title = NOTIFICATIONS_CONTENT.evening.title;
        body = NOTIFICATIONS_CONTENT.evening.body;
      } else if (customTitle && customBody) {
        title = String(customTitle);
        body = String(customBody);
      }

      const result = await sendNotificationToAllTokens(title, body, { type: type || "manual" });
      res.status(200).json({ status: "success", result });
    } catch (error: any) {
      console.error("[HTTP Trigger Error]:", error);
      res.status(500).json({ status: "error", message: error?.message || "Internal Server Error" });
    }
  }
);
