import { useEffect, useRef, useState } from "react";
import { Check, Mic, Volume2, X } from "lucide-react";
import { MicButton } from "@/components/Session";
import { ClassOneScene } from "@/components/ClassOneScene";
import { Button } from "@/components/ui/button";
import {
  classOneAnswerMatches,
  CLASS_ONE_GENERIC,
  type QuizQuestion,
} from "@/lib/class-one-lessons";
import { recordAnswer, useProgress } from "@/lib/progress";
import { matchKind, normalize, speakSequence, speechLang, type SpokenPart } from "@/lib/speech";
import { unlockHandsFree } from "@/lib/handsfree";

export type ClassOneQuizResult = {
  correct: number;
  total: number;
  wrongIds: string[];
  wrongSources: string[];
};

const acceptedPractice = (answer: string, alternatives: string[]) => [answer, ...alternatives];

export function ClassOneQuiz({
  questions,
  onFinish,
}: {
  questions: QuizQuestion[];
  onFinish: (result: ClassOneQuizResult) => void;
}) {
  const p = useProgress();
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [heard, setHeard] = useState<string | null>(null);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [automatic, setAutomatic] = useState(false);
  const [autoRequest, setAutoRequest] = useState(0);
  const [audioProblem, setAudioProblem] = useState(false);
  const question = questions[index];
  const finished = useRef(false);
  const stopAudio = useRef<(() => void) | undefined>(undefined);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const promptParts = (item: QuizQuestion): SpokenPart[] => {
    const lang = speechLang("pt", p.locale);
    if (item.kind === "meaning")
      return [
        { text: CLASS_ONE_GENERIC.meaningPrompt, lang },
        { text: item.english ?? "", lang: "en-US" },
      ];
    return [{ text: CLASS_ONE_GENERIC.scenePrompt, lang }];
  };

  useEffect(() => {
    if (!question || wasCorrect !== null) return;
    setAudioProblem(false);
    const stop = speakSequence(promptParts(question), {
      onEnd: () => {
        if (automatic) setAutoRequest((value) => value + 1);
      },
      onError: () => setAudioProblem(true),
    });
    stopAudio.current = stop;
    return () => stop();
  }, [question?.id, wasCorrect, automatic]);

  useEffect(
    () => () => {
      stopAudio.current?.();
      clearTimeout(feedbackTimer.current);
    },
    [],
  );

  if (!question) return null;

  const advance = (nextCorrect: number, nextWrong: string[]) => {
    setHeard(null);
    setWasCorrect(null);
    if (index + 1 < questions.length) {
      setIndex((value) => value + 1);
      return;
    }
    if (finished.current) return;
    finished.current = true;
    onFinish({
      correct: nextCorrect,
      total: questions.length,
      wrongIds: nextWrong,
      wrongSources: [
        ...new Set(
          nextWrong
            .map((id) => questions.find((item) => item.id === id)?.sourceId)
            .filter((id): id is string => !!id),
        ),
      ],
    });
  };

  const settle = (ok: boolean) => {
    const nextCorrect = correct + (ok ? 1 : 0);
    const nextWrong = ok || wrongIds.includes(question.id) ? wrongIds : [...wrongIds, question.id];
    setCorrect(nextCorrect);
    setWrongIds(nextWrong);
    const lang = speechLang("pt", p.locale);
    // Let the previous prompt's cleanup finish before starting feedback on the shared speech channel.
    feedbackTimer.current = setTimeout(() => {
      const stop = speakSequence(
        [{ text: ok ? CLASS_ONE_GENERIC.correct : CLASS_ONE_GENERIC.wrongQuiz, lang }],
        {
          onEnd: () => advance(nextCorrect, nextWrong),
          onError: () => advance(nextCorrect, nextWrong),
        },
      );
      stopAudio.current = stop;
    }, 0);
  };

  const answer = (alternatives: string[]) => {
    if (!alternatives.length || wasCorrect !== null) return;
    const ok = classOneAnswerMatches(question, alternatives);
    setHeard(alternatives[0] ?? null);
    setWasCorrect(ok);
    recordAnswer(question.sourceId, ok, false);
    settle(ok);
  };

  const wantsPortuguese = question.kind === "meaning";
  const targetLanguage = wantsPortuguese ? speechLang("pt", p.locale) : "en-US";

  return (
    <section
      className="flex min-h-0 flex-1 flex-col gap-3"
      data-class-one-quiz={question.id}
      data-question-kind={question.kind}
    >
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${(index / questions.length) * 100}%` }}
          />
        </div>
        <span className="text-xs font-bold text-muted-foreground">
          {index + 1} de {questions.length}
        </span>
      </div>
      <div className="text-center">
        <p className="text-xs font-extrabold uppercase tracking-wide text-primary">
          Provinha sem ajuda
        </p>
        <h2 className="mt-1 font-display text-xl font-bold">
          {question.kind === "scene" ? "O que dirias nesta cena?" : "Ouve e diz o significado"}
        </h2>
      </div>

      {question.kind === "scene" && question.scene ? (
        <ClassOneScene scene={question.scene} sourceId={question.sourceId} large />
      ) : (
        <button
          type="button"
          onClick={() => speakSequence([{ text: question.english ?? "", lang: "en-US" }])}
          className="mx-auto grid h-28 w-28 place-items-center rounded-3xl border-2 border-primary/30 bg-card shadow-[var(--shadow-pop)]"
          aria-label="Ouvir expressão em inglês"
        >
          <Volume2 className="h-12 w-12 text-primary" />
        </button>
      )}

      <div className="rounded-2xl bg-muted px-4 py-3 text-center text-sm text-muted-foreground">
        {question.kind === "scene"
          ? "Sem áudio da resposta, sem opções e sem tradução."
          : "Responde em português com o significado que aprendeste."}
      </div>

      {wasCorrect !== null && (
        <div
          role="status"
          className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 font-bold ${wasCorrect ? "border-success/40 bg-success/10 text-success" : "border-accent/40 bg-accent/10 text-accent-foreground"}`}
        >
          {wasCorrect ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
          {wasCorrect ? "Muito bem!" : "Vamos rever isto no fim."}
        </div>
      )}
      {heard && <p className="text-center text-xs text-muted-foreground">Ouvi: “{heard}”</p>}
      {audioProblem && (
        <p role="alert" className="text-center text-xs text-muted-foreground">
          O áudio não arrancou. Podes continuar: toca no microfone quando estiveres pronto.
        </p>
      )}

      <div className="mt-auto flex flex-col items-center gap-2 pb-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={automatic}
          onClick={() => {
            unlockHandsFree(false);
            setAutomatic((value) => !value);
            setAutoRequest(0);
          }}
        >
          <Mic className="h-4 w-4" />
          {automatic ? "Microfone automático ligado" : "Ativar microfone automático"}
        </Button>
        <MicButton
          key={`${question.id}-${wasCorrect === null}`}
          lang={targetLanguage}
          autoStart={automatic ? autoRequest : 0}
          onResult={answer}
          compact
        />
      </div>
    </section>
  );
}

/** Practice keeps translation and accepts normal recognition tolerance; the article is only enforced in the unaided quiz. */
export function classOnePracticeMatches(heard: string[], answer: string, alternatives: string[]) {
  return (
    matchKind(heard, acceptedPractice(answer, alternatives)) !== "wrong" ||
    heard.some((item) => normalize(item) === normalize(answer))
  );
}
