/**
 * Ultra-Fast & Zero-Latency Audio Effect Manager for Web Applications
 * Powered by Web Audio API & Preloaded Audio Caching.
 * 
 * Sound plays instantly on pointerdown/touchstart (0ms latency, zero delay).
 */

// Singleton Web Audio Context
let audioCtx: AudioContext | null = null;
const audioBufferCache = new Map<string, AudioBuffer>();

/**
 * Safely initialize or resume the Web Audio Context
 */
export function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  if (!audioCtx) {
    const AudioCtxClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (AudioCtxClass) {
      audioCtx = new AudioCtxClass();
    }
  }

  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }

  return audioCtx;
}

/**
 * Check if Sound Effects are enabled in localStorage settings
 */
export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  return localStorage.getItem("amk_sound_effects_enabled") !== "false";
}

/**
 * Toggle Sound Effects ON/OFF
 */
export function setSoundEnabled(enabled: boolean): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("amk_sound_effects_enabled", enabled ? "true" : "false");
  }
}

/**
 * 1. INSTANT SYNTHETIC CLICK / POP (0ms Latency)
 * Synthesizes a crisp, pleasing UI click sound directly via Web Audio API.
 * No external MP3 needed, works 100% offline with zero network lag.
 */
export function playClickSound(volume: number = 0.15): void {
  if (!isSoundEnabled()) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    
    // Main Oscillator
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    // Pitch drop from 900Hz to 140Hz for a crisp, instant UI "tick/pop"
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.025);

    // Fast decay envelope (25ms total length)
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.03);
  } catch (e) {
    // Silent fail if audio context is blocked
  }
}

/**
 * 2. INSTANT LESSON SELECT SOUND
 * Smooth upward frequency sweep for selecting lessons/items
 */
export function playLessonSelectSound(volume: number = 0.2): void {
  if (!isSoundEnabled()) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(700, now + 0.05);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.06);
  } catch (e) {
    // Silent fail
  }
}

/**
 * 3. INSTANT SUCCESS CHIME
 * Dual-tone harmonic ascending chime (C5 -> E5 -> G5)
 */
export function playSuccessSound(volume: number = 0.25): void {
  if (!isSoundEnabled()) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = now + idx * 0.04;

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(volume, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.11);
    });
  } catch (e) {
    // Silent fail
  }
}

/**
 * 4. INSTANT ERROR SOUND
 * Low double tap
 */
export function playErrorSound(volume: number = 0.2): void {
  if (!isSoundEnabled()) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    [0, 0.06].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startTime = now + delay;

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, startTime);
      osc.frequency.linearRampToValueAtTime(110, startTime + 0.05);

      gain.gain.setValueAtTime(volume, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.06);
    });
  } catch (e) {
    // Silent fail
  }
}

/**
 * PRELOAD EXTERNAL MP3/WAV AUDIO FILE INTO MEMORY BUFFER
 * Pre-decodes audio buffer so it plays with ZERO lag when requested.
 */
export async function preloadAudioFile(url: string): Promise<void> {
  if (typeof window === "undefined" || audioBufferCache.has(url)) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    const decodedBuffer = await ctx.decodeAudioData(arrayBuffer);
    audioBufferCache.set(url, decodedBuffer);
  } catch (e) {
    console.warn(`Failed to preload audio from ${url}:`, e);
  }
}

/**
 * PLAY PRELOADED AUDIO FILE INSTANTLY FROM RAM BUFFER
 */
export function playPreloadedAudio(url: string, volume: number = 0.3): void {
  if (!isSoundEnabled()) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  const buffer = audioBufferCache.get(url);
  if (!buffer) {
    // Fallback: standard audio tag if not preloaded yet
    const audio = new Audio(url);
    audio.volume = volume;
    audio.play().catch(() => {});
    // Preload for next time
    preloadAudioFile(url);
    return;
  }

  try {
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();

    source.buffer = buffer;
    gain.gain.setValueAtTime(volume, ctx.currentTime);

    source.connect(gain);
    gain.connect(ctx.destination);

    source.start(0);
  } catch (e) {
    console.warn("Failed to play preloaded audio:", e);
  }
}

/**
 * GLOBAL AUTOMATIC ZERO-LATENCY TOUCH/CLICK SOUND ATTACHER
 * Attaches pointerdown & touchstart listeners for instant sound playback on touch down.
 */
let isGlobalListenerAttached = false;
let lastTriggerTime = 0;
let lastTriggerElement: Element | null = null;

export function attachGlobalClickSounds(): void {
  if (typeof window === "undefined" || isGlobalListenerAttached) return;

  isGlobalListenerAttached = true;

  // Unlock AudioContext on first user interaction for mobile Safari & Android
  const unlockAudio = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
  };

  ["touchstart", "pointerdown", "mousedown", "keydown"].forEach((evtName) => {
    window.addEventListener(evtName, unlockAudio, { passive: true, capture: true });
  });

  const triggerSound = (event: Event) => {
    const now = Date.now();
    const target = event.target as HTMLElement | null;
    if (!target) return;

    // Find closest clickable element
    const clickable = target.closest(
      "button, a, [role='button'], input[type='button'], input[type='submit'], .clickable-item, [data-clickable='true'], .lesson-card, [data-sound]"
    );

    if (!clickable) return;

    // Prevent double firing within 180ms for the same touch/click interaction
    if (now - lastTriggerTime < 180 && (lastTriggerElement === clickable || !lastTriggerElement)) {
      return;
    }

    lastTriggerTime = now;
    lastTriggerElement = clickable;

    // Ensure AudioContext is active
    const ctx = getAudioContext();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    // Determine sound type
    const soundType = clickable.getAttribute("data-sound");
    if (soundType === "lesson" || clickable.classList.contains("lesson-card")) {
      playLessonSelectSound(0.22);
    } else if (soundType === "success") {
      playSuccessSound(0.25);
    } else if (soundType === "error") {
      playErrorSound(0.2);
    } else if (soundType === "none" || clickable.getAttribute("data-no-sound") === "true") {
      // Opt-out element
      return;
    } else {
      playClickSound(0.14);
    }
  };

  // Listen on pointerdown (or touchstart) for ZERO PERCEIVED DELAY (instant touch-down sound)
  if (window.PointerEvent) {
    document.addEventListener("pointerdown", triggerSound, { capture: true, passive: true });
  } else {
    document.addEventListener("touchstart", triggerSound, { capture: true, passive: true });
    document.addEventListener("mousedown", triggerSound, { capture: true, passive: true });
  }

  // Backup click listener for accessibility (e.g. keyboard Enter / Space triggers)
  document.addEventListener("click", (e) => {
    // If click was triggered by keyboard (detail === 0), trigger sound
    if (e.detail === 0) {
      triggerSound(e);
    }
  }, { capture: true, passive: true });
}

// Auto-attach listeners immediately upon import in browser environment
if (typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachGlobalClickSounds);
  } else {
    attachGlobalClickSounds();
  }
}

