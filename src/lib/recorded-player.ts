import { paceFactor } from "./speech-pace";
import { savedAudioUrl } from "./audio-downloads";
import type { RecordedClip } from "./recorded-audio";

export type RecordedPlayback = {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
};

/** Play one exact range of an MP3 sprite. The range contains the whole bilingual turn, so no language switch can stall it. */
export function playRecordedClip(clip: RecordedClip, callbacks: RecordedPlayback = {}): () => void {
  if (typeof Audio === "undefined") { callbacks.onError?.(); return () => {}; }
  const fromCache = typeof caches !== "undefined";
  const audio = fromCache ? new Audio() : new Audio(clip.url);
  let localUrl: string | undefined;
  audio.preload = "auto";
  const playbackRate = (callbacks.rate ?? 1) * paceFactor();
  audio.defaultPlaybackRate = playbackRate;
  audio.playbackRate = playbackRate;
  audio.preservesPitch = true;
  let stopped = false;
  let started = false;
  let timer: ReturnType<typeof setInterval> | undefined;
  let watchdog: ReturnType<typeof setTimeout> | undefined;
  let removeGestureListeners = () => {};
  const clear = () => {
    clearInterval(timer); clearTimeout(watchdog);
    removeGestureListeners(); removeGestureListeners = () => {};
    if (localUrl) { URL.revokeObjectURL(localUrl); localUrl = undefined; }
  };
  const finish = () => {
    if (stopped) return;
    stopped = true; clear(); audio.pause();
    callbacks.onEnd?.();
  };
  const fail = () => {
    if (stopped) return;
    stopped = true; clear(); audio.pause();
    callbacks.onError?.();
  };
  // Include the final syllable and MP3 decoder padding; the generator leaves a larger gap before the next clip.
  const tick = () => { if (audio.currentTime >= clip.end + 0.02) finish(); };
  const startWatchdog = () => {
    clearTimeout(watchdog);
    watchdog = setTimeout(() => { if (!started) fail(); }, 8000);
  };
  const attemptPlay = () => {
    let request: Promise<void> | undefined;
    try { request = audio.play(); } catch { fail(); return; }
    void Promise.resolve(request).catch((error: unknown) => {
      if (stopped) return;
      const blocked = typeof error === "object" && error !== null && "name" in error && error.name === "NotAllowedError";
      if (!blocked || typeof document === "undefined") { fail(); return; }
      // Autoplay was blocked. Keep this exact recording pending and resume it inside the first real gesture.
      clearTimeout(watchdog);
      removeGestureListeners();
      const retry = () => {
        if (stopped) return;
        clear();
        startWatchdog();
        attemptPlay();
      };
      document.addEventListener("pointerdown", retry, { once: true });
      document.addEventListener("keydown", retry, { once: true });
      removeGestureListeners = () => {
        document.removeEventListener("pointerdown", retry);
        document.removeEventListener("keydown", retry);
      };
    });
  };
  audio.onloadedmetadata = () => {
    if (stopped) return;
    // Setting a Blob source can reset the element's rate on mobile Chromium.
    audio.playbackRate = playbackRate;
    // MP3 seeking lands a few ms late and some phones fade in: start slightly early (the sprite has silence between clips)
    // and wait for the seek to finish, so short words like "oi" or "hoje" keep their first sound.
    const target = Math.max(0, clip.start - 0.08);
    if (Math.abs(audio.currentTime - target) < 0.005) { attemptPlay(); return; }
    let played = false;
    const go = () => { if (played || stopped) return; played = true; attemptPlay(); };
    audio.onseeked = go;
    setTimeout(go, 400);
    try { audio.currentTime = target; } catch { fail(); return; }
  };
  audio.onplaying = () => {
    if (stopped) return;
    started = true; clearTimeout(watchdog); removeGestureListeners(); removeGestureListeners = () => {};
    callbacks.onStart?.();
    timer = setInterval(tick, 20);
  };
  audio.onended = finish;
  audio.onerror = fail;
  if (fromCache) void savedAudioUrl(clip.url).then((url) => {
    if (stopped) { if (url) URL.revokeObjectURL(url); return; }
    localUrl = url;
    audio.src = url ?? clip.url;
  });
  // A missing or blocked file must fall back rather than leaving a silent lesson.
  startWatchdog();
  return () => {
    if (stopped) return;
    stopped = true; clear(); audio.onloadedmetadata = null; audio.onplaying = null;
    audio.onended = null; audio.onerror = null; audio.onseeked = null; audio.pause();
  };
}
