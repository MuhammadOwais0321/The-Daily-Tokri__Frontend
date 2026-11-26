"use client";

type BrowserAudioContextWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

let sharedAudioContext: AudioContext | null = null;
let unlockListenerCount = 0;
let lastPlayedAt = 0;
const recentPlayedIds = new Set<string>();

const CHIME_COOLDOWN_MS = 600;
const DEDUPE_TTL_MS = 5_000;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  const win = window as BrowserAudioContextWindow;
  const AudioCtx = window.AudioContext ?? win.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioContext || sharedAudioContext.state === "closed") {
    sharedAudioContext = new AudioCtx();
  }

  return sharedAudioContext;
}

function handleUserGestureUnlock() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === "suspended") {
    void ctx.resume().catch(() => {
      // Ignore autoplay resume errors until a valid gesture occurs
    });
  }
}

/**
 * Registers user-gesture listeners to unlock the browser's `AudioContext`
 * so subsequent real-time notification chimes are not blocked by autoplay policy.
 */
export function registerNotificationAudioUnlock(): () => void {
  if (typeof window === "undefined") return () => {};

  if (unlockListenerCount === 0) {
    window.addEventListener("pointerdown", handleUserGestureUnlock, {
      passive: true,
    });
    window.addEventListener("keydown", handleUserGestureUnlock, {
      passive: true,
    });
  }
  unlockListenerCount += 1;

  return () => {
    unlockListenerCount = Math.max(0, unlockListenerCount - 1);
    if (unlockListenerCount === 0) {
      window.removeEventListener("pointerdown", handleUserGestureUnlock);
      window.removeEventListener("keydown", handleUserGestureUnlock);
    }
  };
}

/**
 * Plays a gentle two-tone chime using the Web Audio API (no external audio files needed).
 * Deduplicates by `dedupeKey` and cooldown so multiple mounted header listeners never double-ring.
 */
export function playNotificationChime(dedupeKey?: string): void {
  if (typeof window === "undefined") return;

  if (dedupeKey) {
    if (recentPlayedIds.has(dedupeKey)) return;
    recentPlayedIds.add(dedupeKey);
    setTimeout(() => {
      recentPlayedIds.delete(dedupeKey);
    }, DEDUPE_TTL_MS);
  }

  const nowMs = Date.now();
  if (nowMs - lastPlayedAt < CHIME_COOLDOWN_MS) {
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  const triggerNotes = () => {
    lastPlayedAt = Date.now();
    const start = ctx.currentTime;

    const notes = [
      { freq: 783.99, delay: 0, duration: 0.14 }, // G5
      { freq: 1046.5, delay: 0.11, duration: 0.24 }, // C6
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(note.freq, start + note.delay);

      gain.gain.setValueAtTime(0.0001, start + note.delay);
      gain.gain.exponentialRampToValueAtTime(0.14, start + note.delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        start + note.delay + note.duration,
      );

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start + note.delay);
      osc.stop(start + note.delay + note.duration + 0.02);
    }
  };

  if (ctx.state === "suspended") {
    void ctx
      .resume()
      .then(() => {
        if (ctx.state === "running") {
          triggerNotes();
        }
      })
      .catch(() => {
        // Ignore if browser has not received a user gesture yet
      });
    return;
  }

  try {
    triggerNotes();
  } catch {
    // Ignore audio synthesis errors in restricted environments
  }
}
