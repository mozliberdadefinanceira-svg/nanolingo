import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClassOneLesson } from "@/components/ClassOneLesson";
import { classOneQuiz, classOneTopics } from "@/lib/class-one-lessons";
import * as speech from "@/lib/speech";

// This test exercises scoring/recovery; the real 5/7-second clock has its own lifecycle tests.
vi.mock("@/components/ClassOneRepetition", async () => {
  const { useEffect } = await import("react");
  return { ClassOneRepetition: ({ onEnd }: { onEnd: () => void }) => {
    useEffect(() => { onEnd(); }, []);
    return null;
  } };
});

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(speech, "speakSequence").mockImplementation((_parts, callbacks) => {
    queueMicrotask(() => callbacks?.onEnd?.());
    return () => {};
  });
  vi.spyOn(speech, "speak").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

async function write(answer: string) {
  const input = await screen.findByLabelText("Resposta escrita");
  fireEvent.change(input, { target: { value: answer } });
  fireEvent.click(screen.getByRole("button", { name: "OK" }));
}

describe("percurso completo da 1ª Classe", () => {
  it("reteaches only missed concepts and unlocks completion only after passing", async () => {
    const topic = classOneTopics().find((item) => item.id === "1.2");
    if (!topic) throw new Error("Missing topic 1.2");
    const onFinish = vi.fn();
    render(<ClassOneLesson topic={topic} locale="mz" returning onFinish={onFinish} />);

    fireEvent.click(screen.getByRole("button", { name: "Começar aula com voz" }));
    await screen.findByText("Prática guiada", {}, { timeout: 8000 });
    for (const word of topic.words) {
      await waitFor(() =>
        expect(
          document.querySelector("[data-practice-word]")?.getAttribute("data-practice-word"),
        ).toBe(word.id),
      );
      await write(word.en);
    }

    const questions = classOneQuiz(topic.id, "mz");
    await waitFor(() => expect(document.querySelector("[data-class-one-quiz]")).not.toBeNull());
    for (const [index, question] of questions.entries()) {
      await waitFor(() =>
        expect(
          document.querySelector("[data-class-one-quiz]")?.getAttribute("data-class-one-quiz"),
        ).toBe(question.id),
      );
      await write(index < 2 ? "resposta errada" : question.answer);
    }

    await screen.findByText("Vamos aprender o que faltou");
    expect(onFinish).not.toHaveBeenCalled();
    await waitFor(
      () =>
        expect(
          document.querySelector("[data-practice-word]")?.getAttribute("data-practice-word"),
        ).toBe("g1-bye"),
      { timeout: 8000 },
    );
    await write("Goodbye");
    await waitFor(() =>
      expect(
        document.querySelector("[data-practice-word]")?.getAttribute("data-practice-word"),
      ).toBe("g1-seeyoulater"),
    );
    await write("See you later");

    for (const question of questions) {
      await waitFor(() =>
        expect(
          document.querySelector("[data-class-one-quiz]")?.getAttribute("data-class-one-quiz"),
        ).toBe(question.id),
      );
      await write(question.answer);
    }
    await waitFor(
      () =>
        expect(onFinish).toHaveBeenCalledWith({
          correct: questions.length,
          total: questions.length,
          wrongIds: [],
          struggledIds: [],
        }),
      { timeout: 8000 },
    );
  }, 30000);
});
