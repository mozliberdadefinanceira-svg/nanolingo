import type { SpokenPart } from "@/lib/speech";

export type StudioCaptionPlace = "bottom" | "teacher" | "student" | "center" | "top" | "object";
export type StudioCue = {
  index: number;
  start: number;
  end: number;
  text: string;
  english: boolean;
  place: StudioCaptionPlace;
  keys: string[];
};
export type StudioFrame = {
  cue: StudioCue | undefined;
  localTime: number;
  progress: number;
  beat: number;
};

const bare = (word: string) => word.replace(/[^\p{L}']/gu, "").toLowerCase();
const ENGLISH_SMALL_WORDS = new Set(["a", "am", "and", "are", "do", "i", "in", "is", "it", "my", "the", "to", "you"]);
const PORTUGUESE_KEYS = new Set([
  "manhã", "tarde", "noite", "chegada", "despedida", "sempre", "qualquer", "nome", "cidade",
  "pergunta", "resposta", "significa", "também", "perto", "longe", "pessoa", "objeto", "animal",
  "singulares", "singular", "contar", "contável", "género", "educado", "cortesia", "ajuda",
  "entendo", "entendeste", "repetir", "tenho", "tem", "am", "are", "have", "has", "water",
]);

/** A stable estimate is useful before metadata arrives; recorded progress replaces it immediately. */
export const studioPartWeight = (part: SpokenPart) => Math.max(900, part.text.length * 72);
export const estimateStudioDuration = (parts: SpokenPart[]) =>
  parts.reduce((total, part) => total + studioPartWeight(part), 0) / 1000;

function captionPlace(part: SpokenPart, index: number): StudioCaptionPlace {
  const english = part.lang.toLowerCase().startsWith("en");
  if (english) return part.text.trim().split(/\s+/).length <= 2 ? "center" : index % 2 ? "teacher" : "student";
  if (/repara|diferença|lembra-te|compara/i.test(part.text)) return "top";
  if (/vê esta cena|esta cena/i.test(part.text)) return "object";
  return index === 0 ? "teacher" : "bottom";
}

function captionKeys(part: SpokenPart) {
  const english = part.lang.toLowerCase().startsWith("en");
  return part.text
    .split(/\s+/)
    .filter((word) => {
      const clean = bare(word);
      if (clean.length < 3) return false;
      return english ? !ENGLISH_SMALL_WORDS.has(clean) : PORTUGUESE_KEYS.has(clean);
    })
    .map(bare);
}

/** Divide the real narration clock between its spoken parts, then between weighted words. */
export function classOneStudioCues(parts: SpokenPart[], duration?: number): StudioCue[] {
  const weights = parts.map(studioPartWeight);
  const totalWeight = weights.reduce((total, weight) => total + weight, 0) || 1;
  const total = Math.max(0.1, duration && duration > 0 ? duration : totalWeight / 1000);
  let cursor = 0;
  return parts.map((part, index) => {
    const start = cursor;
    cursor += ((weights[index] ?? 1) / totalWeight) * total;
    return {
      index,
      start,
      end: cursor,
      text: part.text,
      english: part.lang.toLowerCase().startsWith("en"),
      place: captionPlace(part, index),
      keys: captionKeys(part),
    };
  });
}

export function classOneStudioFrame(parts: SpokenPart[], elapsed: number, duration: number): StudioFrame {
  const cues = classOneStudioCues(parts, duration);
  const total = cues.at(-1)?.end ?? estimateStudioDuration(parts);
  const time = Math.max(0, Math.min(total, elapsed));
  const cue = cues.find((item) => time >= item.start && time < item.end) ?? (time >= total ? cues.at(-1) : cues[0]);
  return {
    cue,
    localTime: cue ? Math.max(0, time - cue.start) : 0,
    progress: total > 0 ? Math.min(1, time / total) : 0,
    beat: cue?.index ?? 0,
  };
}

export function studioCaptionWords(cue: StudioCue, localTime: number) {
  const words = cue.text.split(/\s+/).filter(Boolean);
  const weights = words.map((word) => Math.max(2, bare(word).length) + 1);
  const total = weights.reduce((sum, weight) => sum + weight, 0) || 1;
  const span = Math.max(0.1, cue.end - cue.start);
  const keys = new Set(cue.keys);
  let accumulated = 0;
  return words.map((text, index) => {
    const start = (accumulated / total) * span;
    accumulated += weights[index] ?? 1;
    const end = (accumulated / total) * span;
    return {
      text,
      key: keys.has(bare(text)),
      state: localTime >= start + 0.02 ? (localTime < end ? "active" : "spoken") : "pending",
    } as const;
  });
}
