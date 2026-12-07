import recording from "@/assets/samples/good-morning-ava.mp3.asset.json";
import { assetUrl } from "@/lib/asset-url";

// Edited only from the supplied approved Ava take. English restored from -10% to normal.
export const MORNING_AUDIO = assetUrl(recording.url);
export const MORNING_DURATION = 22.197;
export const MORNING_CAPTIONS = [
  { start: 0.35, end: 2.94, text: "Bem-vindo à sua primeira aula de inglês." },
  { start: 3.49, end: 7.65, text: "Hoje vamos aprender a cumprimentar as pessoas com calma." },
  { start: 8.33, end: 10.25, text: "De manhã, dizemos…" },
  { start: 11.01, end: 11.95, text: "Good morning!", english: true },
  { start: 13.91, end: 14.85, text: "Good morning!", english: true },
  { start: 16.44, end: 17.28, text: "Muito bem!" },
  { start: 17.72, end: 19.81, text: "Você está a aprender muito bem!" },
];

export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
export const drawProgress = (time: number, start: number, duration = 1.6) =>
  clamp01((time - start) / duration);
export function morningFrame(time: number) {
  const t = Math.max(0, Math.min(MORNING_DURATION, time));
  return {
    time: t,
    caption: MORNING_CAPTIONS.find((cue) => t >= cue.start && t < cue.end),
    sunrise: drawProgress(t, 8, 1.8),
    greeting: drawProgress(t, 10.8, 0.7),
    speaker: t >= 10.8 && t < 12.3 ? "student" : t >= 13.7 && t < 15.2 ? "teacher" : null,
    finished: t >= MORNING_DURATION - 0.05,
  };
}

/** Fully download first: playback never streams or switches to browser speech. */
export async function loadMorningAudio(): Promise<{ blob: Blob; saved: boolean }> {
  let cache: Cache | undefined;
  try {
    if ("caches" in globalThis) {
      cache = await caches.open("lesson-audio");
      const saved = await cache.match(MORNING_AUDIO);
      if (saved?.ok) return { blob: await saved.blob(), saved: true };
    }
  } catch {
    /* Storage can be unavailable in private browsing; still play the complete file. */
  }
  const response = await fetch(MORNING_AUDIO);
  if (!response.ok)
    throw new Error("Não foi possível carregar a voz. Liga a internet e tenta novamente.");
  const blob = await response.blob();
  if (blob.size === 0) throw new Error("O áudio não chegou completo. Tenta novamente.");
  try {
    if (cache) {
      await cache.put(
        MORNING_AUDIO,
        new Response(blob, { headers: { "Content-Type": "audio/mpeg" } }),
      );
      return { blob, saved: true };
    }
  } catch {
    /* A full quota must not block playback. */
  }
  return { blob, saved: false };
}
