import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClassOneQuiz } from "@/components/ClassOneQuiz";
import { classOneQuiz } from "@/lib/class-one-lessons";
import * as speech from "@/lib/speech";

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(speech, "speakSequence").mockImplementation((_parts, callbacks) => {
    queueMicrotask(() => callbacks?.onEnd?.());
    return () => {};
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("provinha por imagem sem ajuda", () => {
  it("shows a scene without answer, translation, choices or pronunciation guide", () => {
    const question = classOneQuiz("1.1", "mz").find((item) => item.id === "morning-meeting");
    if (!question) throw new Error("Missing morning question");
    render(<ClassOneQuiz questions={[question]} onFinish={() => {}} />);
    expect(screen.getByLabelText("Imagem da pergunta")).toBeInTheDocument();
    expect(screen.queryByText("Good morning")).not.toBeInTheDocument();
    expect(screen.queryByText("Bom dia")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Como se lê")).not.toBeInTheDocument();
    expect(screen.queryByText("Toca na resposta certa")).not.toBeInTheDocument();
  });

  it("accepts a spoken or written answer and reports the unaided score", async () => {
    const question = classOneQuiz("1.1", "mz").find((item) => item.id === "morning-meeting");
    if (!question) throw new Error("Missing morning question");
    const onFinish = vi.fn();
    render(<ClassOneQuiz questions={[question]} onFinish={onFinish} />);
    fireEvent.change(await screen.findByLabelText("Resposta escrita"), {
      target: { value: "Good morning" },
    });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(screen.getByText("Muito bem!")).toBeInTheDocument();
    await waitFor(() =>
      expect(onFinish).toHaveBeenCalledWith(
        expect.objectContaining({ correct: 1, total: 1, wrongIds: [] }),
      ),
    );
  });

  it("does not reveal the correct answer after a miss", async () => {
    const question = classOneQuiz("1.1", "mz").find((item) => item.id === "morning-meeting");
    if (!question) throw new Error("Missing morning question");
    const onFinish = vi.fn();
    render(<ClassOneQuiz questions={[question]} onFinish={onFinish} />);
    fireEvent.change(await screen.findByLabelText("Resposta escrita"), {
      target: { value: "Good night" },
    });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(screen.getByText("Vamos rever isto no fim.")).toBeInTheDocument();
    expect(screen.queryByText("Resposta correta")).not.toBeInTheDocument();
    expect(screen.queryByText("Good morning")).not.toBeInTheDocument();
    await waitFor(() =>
      expect(onFinish).toHaveBeenCalledWith(
        expect.objectContaining({ correct: 0, wrongSources: ["g1-goodmorning"] }),
      ),
    );
  });
});
