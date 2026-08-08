import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import { EMBEDDED_LOGO_DATA_URI } from "./embeddedLogo";

const LOCAL_LOGO_KEY = "amk_saved_site_logo_url_v1";
export const DEFAULT_SITE_LOGO = EMBEDDED_LOGO_DATA_URI;

function getInitialLogoUrl(): string {
  if (typeof window === "undefined") return DEFAULT_SITE_LOGO;
  const stored = localStorage.getItem(LOCAL_LOGO_KEY);
  if (!stored || stored === "/logo.jpg") {
    return DEFAULT_SITE_LOGO;
  }
  return stored;
}

let cachedLogoUrl: string = getInitialLogoUrl();

const listeners: Set<(url: string) => void> = new Set();

export function getSiteLogoUrl(): string {
  return cachedLogoUrl || DEFAULT_SITE_LOGO;
}

export function subscribeSiteLogo(callback: (url: string) => void): () => void {
  listeners.add(callback);
  callback(cachedLogoUrl || DEFAULT_SITE_LOGO);
  return () => {
    listeners.delete(callback);
  };
}

function notifyListeners(url: string) {
  cachedLogoUrl = url;
  if (typeof window !== "undefined") {
    localStorage.setItem(LOCAL_LOGO_KEY, url);
  }
  listeners.forEach((cb) => cb(url));
}

// Subscribe to Firestore real-time updates so logo changes update everywhere live
if (typeof window !== "undefined") {
  try {
    const statsDocRef = doc(db, "stats", "global");
    onSnapshot(statsDocRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data.siteLogoUrl && typeof data.siteLogoUrl === "string") {
          notifyListeners(data.siteLogoUrl);
        }
      }
    }, (err) => {
      console.warn("Firestore logo sync warn:", err);
    });
  } catch (err) {
    console.warn("Firestore logo listener error:", err);
  }
}

/**
 * Permanently saves the site logo image (Base64 string or image URL) to Firestore and localStorage
 */
export async function saveSiteLogoToFirestore(newLogoUrl: string): Promise<void> {
  notifyListeners(newLogoUrl);
  try {
    const statsDocRef = doc(db, "stats", "global");
    await setDoc(statsDocRef, { siteLogoUrl: newLogoUrl }, { merge: true });
    console.log("Site logo permanently saved to Firestore!");
  } catch (err) {
    console.error("Error saving site logo to Firestore:", err);
    throw err;
  }
}

/**
 * Reset logo back to default /logo.jpg
 */
export async function resetSiteLogoToDefault(): Promise<void> {
  notifyListeners(DEFAULT_SITE_LOGO);
  try {
    const statsDocRef = doc(db, "stats", "global");
    await setDoc(statsDocRef, { siteLogoUrl: DEFAULT_SITE_LOGO }, { merge: true });
  } catch (err) {
    console.error("Error resetting site logo:", err);
    throw err;
  }
}
