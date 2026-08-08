import { db } from "../firebase";
import { 
  collection, 
  addDoc, 
  getDocs, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  where,
  limit 
} from "firebase/firestore";
import { User as FirebaseUser } from "firebase/auth";

export interface SiteReview {
  id?: string;
  userId: string;
  userName: string;
  userEmail: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: string;
  userAgent: string;
}

const LOCAL_STORAGE_KEY = "amk_site_review_submitted_v1";
const VISIT_COUNT_KEY = "amk_site_visit_count";
const CURRENT_SESSION_KEY = "amk_current_session_active";

/**
 * Tracks and returns total site visits across sessions.
 * Increments count only on new browser sessions.
 */
export function getAndIncrementVisitCount(): number {
  if (typeof window === "undefined") return 1;

  let visits = parseInt(localStorage.getItem(VISIT_COUNT_KEY) || "0", 10);

  if (!sessionStorage.getItem(CURRENT_SESSION_KEY)) {
    sessionStorage.setItem(CURRENT_SESSION_KEY, "true");
    visits += 1;
    localStorage.setItem(VISIT_COUNT_KEY, visits.toString());
  } else if (visits === 0) {
    visits = 1;
    localStorage.setItem(VISIT_COUNT_KEY, "1");
  }

  return visits;
}

/**
 * Check if the current browser/device has already submitted a review locally
 */
export function hasSubmittedReviewLocally(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(LOCAL_STORAGE_KEY) === "true";
}

/**
 * Check if the user (by email, uid, or local storage) has already submitted a review in Firestore
 */
export async function checkIfUserSubmittedReview(currentUser: FirebaseUser | null): Promise<boolean> {
  if (hasSubmittedReviewLocally()) {
    return true;
  }

  if (currentUser) {
    try {
      const email = currentUser.email;
      const uid = currentUser.uid;

      if (email) {
        const qEmail = query(
          collection(db, "site_reviews"),
          where("userEmail", "==", email),
          limit(1)
        );
        const snapEmail = await getDocs(qEmail);
        if (!snapEmail.empty) {
          if (typeof window !== "undefined") {
            localStorage.setItem(LOCAL_STORAGE_KEY, "true");
          }
          return true;
        }
      }

      if (uid) {
        const qUid = query(
          collection(db, "site_reviews"),
          where("userId", "==", uid),
          limit(1)
        );
        const snapUid = await getDocs(qUid);
        if (!snapUid.empty) {
          if (typeof window !== "undefined") {
            localStorage.setItem(LOCAL_STORAGE_KEY, "true");
          }
          return true;
        }
      }
    } catch (err) {
      console.error("Error checking user review in Firestore:", err);
    }
  }

  return false;
}

/**
 * Submit a new site review to Firestore and mark locally as submitted
 */
export async function submitSiteReview(
  rating: number,
  comment: string,
  currentUser: FirebaseUser | null,
  anonymousName?: string
): Promise<{ success: boolean; message: string }> {
  const trimmedComment = comment.trim();
  
  if (trimmedComment.length < 10) {
    return {
      success: false,
      message: "يرجى كتابة رأيك بوضوح (10 حروف على الأقل)."
    };
  }

  if (rating < 1 || rating > 5) {
    return {
      success: false,
      message: "يرجى تحديد تقييم بالنجوم (من 1 إلى 5 نجوم)."
    };
  }

  try {
    const userId = currentUser?.uid || `guest_${Date.now()}`;
    const userName = currentUser?.displayName || anonymousName || (currentUser?.email ? currentUser.email.split("@")[0] : "زائر جديد");
    const userEmail = currentUser?.email || "guest@amk.com";
    const nowStr = new Date().toISOString();

    const reviewData: Omit<SiteReview, "id"> = {
      userId,
      userName,
      userEmail,
      rating,
      comment: trimmedComment,
      createdAt: nowStr,
      userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "web"
    };

    await addDoc(collection(db, "site_reviews"), reviewData);

    // Save in localStorage to prevent modal from showing again
    localStorage.setItem(LOCAL_STORAGE_KEY, "true");

    return {
      success: true,
      message: "شكراً لك! تم إرسال تقييمك ورأيك بنجاح إلى إدارة الموقع ❤️"
    };
  } catch (error: any) {
    console.error("Error submitting site review:", error);
    return {
      success: false,
      message: `حدث خطأ أثناء إرسال التقييم: ${error?.message || String(error)}`
    };
  }
}

/**
 * Fetch all submitted site reviews for the Admin panel
 */
export async function fetchAllSiteReviews(): Promise<SiteReview[]> {
  try {
    const q = query(
      collection(db, "site_reviews"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    const reviews: SiteReview[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();
      reviews.push({
        id: docSnap.id,
        userId: data.userId || "guest",
        userName: data.userName || "مستخدم",
        userEmail: data.userEmail || "",
        rating: Number(data.rating) || 5,
        comment: data.comment || "",
        createdAt: data.createdAt || new Date().toISOString(),
        userAgent: data.userAgent || ""
      });
    });

    return reviews;
  } catch (error) {
    console.error("Error fetching site reviews:", error);
    return [];
  }
}

/**
 * Delete a site review (Admin function)
 */
export async function deleteSiteReview(reviewId: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, "site_reviews", reviewId));
    return true;
  } catch (error) {
    console.error("Error deleting site review:", error);
    return false;
  }
}
