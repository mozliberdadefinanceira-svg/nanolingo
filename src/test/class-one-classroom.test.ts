import { describe, expect, it } from "vitest";
import { recordedSequence } from "@/lib/audio-catalog";
import { applyAnswer } from "@/lib/progress";
import {
  CLASS_ONE_GENERIC,
  CLASS_ONE_QUIZ_TOTAL,
  classOneAnswerMatches,
  classOneArticleBlock,
  classOneBlocks,
  classOneOpeningParts,
  classOneQuiz,
  classOneQuizPassed,
  classOneRecoveryWords,
  classOneReviewQuestions,
  classOneTopics,
} from "@/lib/class-one-lessons";

describe("1ª Classe — sala de aula completa", () => {
  it("keeps exactly the ten requested topics and teaches every expression", () => {
    const topics = classOneTopics();
    expect(topics).toHaveLength(10);
    for (const topic of topics) {
      const blocks = classOneBlocks(topic.id, "mz");
      for (const word of topic.words) {
        const block = blocks.find((item) => item.id === `teach-${word.id}`);
        expect(block, `${topic.id}: ${word.en}`).toBeDefined();
        expect(block?.parts.some((part) => part.lang === "en-US" && part.text === word.en)).toBe(
          true,
        );
        expect(
          block?.parts.filter((part) => part.lang.startsWith("pt")).length,
        ).toBeGreaterThanOrEqual(4);
      }
      expect(blocks.at(-1)?.id).toBe(`conversation-${topic.id}`);
      expect(classOneOpeningParts(topic.id, "mz", false)[0]?.text).toContain("Bem-vindo");
      expect(classOneOpeningParts(topic.id, "mz", true)[0]?.text).toContain("Bem-vindo de volta");
    }
  });

  it("uses five unaided questions and requires four correct answers", () => {
    for (const topic of classOneTopics()) {
      const quiz = classOneQuiz(topic.id, "mz");
      expect(quiz).toHaveLength(CLASS_ONE_QUIZ_TOTAL);
      expect(quiz.some((question) => question.kind === "scene")).toBe(true);
      expect(quiz.some((question) => question.kind === "meaning")).toBe(true);
      for (const question of quiz.filter((item) => item.kind === "scene")) {
        expect(question.scene?.icons.length).toBeGreaterThan(0);
        expect(question.english).toBeUndefined();
      }
    }
    expect(classOneQuizPassed(4, 5)).toBe(true);
    expect(classOneQuizPassed(5, 5)).toBe(true);
    expect(classOneQuizPassed(3, 5)).toBe(false);
    expect(classOneQuizPassed(5, 4)).toBe(false);
  });

  it("returns only the missed concepts for targeted reteaching", () => {
    expect(classOneRecoveryWords("1.10", ["this-phone", "that-car"])).toEqual([
      "g1-this",
      "g1-that",
    ]);
    expect(classOneRecoveryWords("1.1", ["morning-meeting"])).toEqual(["g1-goodmorning"]);
  });

  it("teaches the article a explicitly, including when water does not use it", () => {
    const block = classOneArticleBlock("mz");
    const script = block.parts.map((part) => part.text).join(" ");
    expect(script).toContain("um ou uma");
    expect(script).toContain("a phone");
    expect(script).toContain("a table");
    expect(script).toContain("Não usamos a");
    expect(script).toContain("water");
    const recovery = classOneBlocks("1.9", "mz", ["g1-phone"]);
    expect(recovery.some((item) => item.id === "teach-article-a")).toBe(true);
    expect(classOneBlocks("1.9", "mz", ["g1-water"]).some((item) => item.id === "teach-article-a")).toBe(false);
  });

  it("does not silently ignore a missing article in the unaided object quiz", () => {
    const question = classOneQuiz("1.9", "mz").find((item) => item.id === "a-phone");
    if (!question) throw new Error("Missing article question");
    expect(classOneAnswerMatches(question, ["phone"])).toBe(false);
    expect(classOneAnswerMatches(question, ["a phone"])).toBe(true);
    expect(classOneAnswerMatches(question, ["a fone"])).toBe(true);
  });

  it("builds a short later-day review even when all due words belong to one topic", () => {
    const ids = ["g1-hello", "g1-hi", "g1-goodmorning", "g1-goodafternoon", "g1-goodevening"];
    const review = classOneReviewQuestions(ids, "mz");
    expect(review).toHaveLength(5);
    expect(review.map((question) => question.sourceId)).toEqual(ids);
    expect(
      review.every((question) => question.kind === "scene" || question.kind === "meaning"),
    ).toBe(true);
  });

  it("schedules the short review for another day after guided and unaided practice", () => {
    expect(applyAnswer(undefined, true, true, "2026-12-06").due).toBe("2026-12-07");
    expect(applyAnswer(undefined, true, false, "2026-12-06").due).toBe("2026-12-07");
  });

  it.skip("has an offline recording for every opening, teaching block and generic prompt (aguarda o pacote de voz)", () => {
    for (const topic of classOneTopics())
      for (const locale of ["mz", "br"] as const) {
        for (const returning of [false, true]) {
          expect(
            recordedSequence(classOneOpeningParts(topic.id, locale, returning), true),
            `${topic.id} opening ${locale}`,
          ).toBeDefined();
        }
        for (const block of classOneBlocks(topic.id, locale)) {
          expect(
            recordedSequence(block.parts, true),
            `${topic.id} ${block.id} ${locale}`,
          ).toBeDefined();
        }
      }
    for (const locale of ["pt-PT", "pt-BR"])
      for (const text of Object.values(CLASS_ONE_GENERIC)) {
        expect(
          recordedSequence([{ text, lang: locale }], true),
          `${locale}: ${text}`,
        ).toBeDefined();
      }
  });
});
