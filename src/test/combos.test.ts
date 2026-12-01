import { describe, it, expect } from "vitest";
import { LEVELS, ALL_WORDS } from "@/lib/content";
import { lessonSteps } from "@/components/Session";

const topic = (id: string) => {
  const found = LEVELS.flatMap((l) => l.topics).find((t) => t.id === id);
  if (!found) throw new Error(`Missing topic ${id}`);
  return found;
};
const tokens = (text: string) => text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) ?? [];

describe("connected phrases", () => {
  it("Tema 1.1 joins Hello and How are you? into one sentence", () => {
    expect(topic("1.1").combos?.map((w) => w.en)).toContain("Hello, how are you?");
  });
  it("Tema 1.2 reuses How are you? from Tema 1.1 with Good morning", () => {
    const en = topic("1.2").combos?.map((w) => w.en) ?? [];
    expect(en).toContain("Good morning, how are you?");
    expect(en).toContain("Good morning! I'm good, thanks!");
  });
  it("combined phrases come after every single word and are practised both ways", () => {
    const t = topic("1.1");
    const steps = lessonSteps(t.words, t.combos);
    const firstCombo = steps.findIndex((s) => s.word.combo);
    expect(firstCombo).toBe(t.words.length * 4);
    expect(steps.filter((s) => s.word.combo)).toHaveLength((t.combos?.length ?? 0) * 2);
  });
  it("combined phrases never enter the tracked vocabulary", () => {
    expect(ALL_WORDS.some((w) => w.combo)).toBe(false);
  });

  const laterTopics = LEVELS.filter((level) => level.n >= 2 && level.n <= 10).flatMap((level) => level.topics);

  it("covers all 54 lessons from level 2 through level 10", () => {
    expect(laterTopics).toHaveLength(54);
    expect(laterTopics.every((t) => (t.combos?.length ?? 0) >= 1)).toBe(true);
  });

  it.each(laterTopics)("$id only joins vocabulary taught in that very lesson", (t) => {
    const known = new Set(t.words.flatMap((word) => tokens(word.en)));
    expect(t.combos?.length).toBeGreaterThan(0);
    for (const phrase of t.combos ?? []) {
      expect(tokens(phrase.en).filter((token) => !known.has(token))).toEqual([]);
      expect(t.words.some((word) => word.en === phrase.en)).toBe(false);
      expect(phrase.combo).toBe(true);
    }
  });

  it.each(laterTopics)("$id practices all connected phrases at the end, in both directions", (t) => {
    const steps = lessonSteps(t.words, t.combos);
    const ending = steps.slice(t.words.length * 4);
    expect(steps.slice(0, t.words.length * 4).some((s) => s.word.combo)).toBe(false);
    expect(ending.map((s) => [s.type, s.word.id])).toEqual(
      (t.combos ?? []).flatMap((phrase) => [["inverted", phrase.id], ["listen", phrase.id]]),
    );
    expect(ending.length).toBeGreaterThan(0);
  });

  it("the restaurant combines the taught rice request with please without teaching a new request form", () => {
    expect(topic("2.2").combos?.map((w) => w.en)).toContain("I would like rice, please");
    expect(topic("2.2").combos?.some((w) => w.en.includes("Can I have"))).toBe(false);
  });
});
