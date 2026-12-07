import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Check, Mic, Volume2 } from "lucide-react";
import { ClassOneStudio } from "@/components/ClassOneStudio";
import { ClassOneRepetition } from "@/components/ClassOneRepetition";
import { unlockRepetitionClock } from "@/lib/repetition-clock";
import { classOneStudioFrame, estimateStudioDuration } from "@/lib/class-one-studio";
import {
  ClassOneQuiz,
  classOnePracticeMatches,
  type ClassOneQuizResult,
} from "@/components/ClassOneQuiz";
import { Mentor } from "@/components/Mentor";
import { MicButton } from "@/components/Session";
import { Button } from "@/components/ui/button";
import {
  CLASS_ONE_GENERIC,
  classOneBlocks,
  classOneCarryQuestions,
  classOneMixQueue,
  classOneQuizRequired,
  classOneOpeningParts,
  classOneQuiz,
  classOneQuizPassed,
  type TeacherBlock,
} from "@/lib/class-one-lessons";
import { ptOf, type Locale, type Topic, type Word } from "@/lib/content";
import { recordAnswer, update, useProgress } from "@/lib/progress";
import { pronunciationGuide } from "@/lib/pronunciation";
import { enAnswers } from "@/lib/content";
import { pauseSpeech, resumeSpeech, speak, speakSequence, speechLang, type SpokenPart } from "@/lib/speech";
import { unlockHandsFree } from "@/lib/handsfree";

export type ClassOneLessonResult = {
  correct: number;
  total: number;
  wrongIds: string[];
  struggledIds: string[];
};
type Phase = "opening" | "teach" | "repeat" | "practice" | "quizIntro" | "quiz" | "recoveryIntro" | "complete";

export function ClassOneLesson({
  topic,
  locale,
  returning,
  onFinish,
}: {
  topic: Topic;
  locale: Locale;
  returning: boolean;
  onFinish: (result: ClassOneLessonResult) => void;
}) {
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState<Phase>("opening");
  const [blockIndex, setBlockIndex] = useState(0);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceWords, setPracticeWords] = useState<Word[]>(topic.words);
  const [recoverySources, setRecoverySources] = useState<string[] | null>(null);
  const [automatic, setAutomatic] = useState(false);
  const [autoRequest, setAutoRequest] = useState(0);
  const [practiceFeedback, setPracticeFeedback] = useState<boolean | null>(null);
  const [heard, setHeard] = useState<string | null>(null);
  const [audioProblem, setAudioProblem] = useState(false);
  const [replay, setReplay] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [narration, setNarration] = useState({ elapsed: 0, duration: 0 });
  const [paused, setPaused] = useState(false);
  const [subtitles, setSubtitles] = useState(true);
  const [showProgress, setShowProgress] = useState(true);
  const completed = useRef(false);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const passedScore = useRef(0);
  const blocks = useMemo(
    () => classOneBlocks(topic.id, locale, recoverySources ?? undefined),
    [topic.id, locale, recoverySources],
  );
  const block = blocks[blockIndex] as TeacherBlock | undefined;
  const word = practiceWords[practiceIndex];
  const p = useProgress();
  const fresh = useMemo(() => classOneQuiz(topic.id, locale), [topic.id, locale]);
  const carryIds = (p.classOneCarry ?? []).filter((id) => !topic.words.some((item) => item.id === id));
  const questions = useMemo(
    () => classOneMixQueue(fresh, classOneCarryQuestions(carryIds, locale)),
    [fresh, cycle, locale],
  );
  const wrongRef = useRef<string[]>([]);
  const lang = speechLang("pt", locale);
  const openingParts = useMemo(
    () => classOneOpeningParts(topic.id, locale, returning),
    [topic.id, locale, returning],
  );
  const teachingParts = useMemo(
    () => !block ? [] : blockIndex === 0 && !recoverySources
      ? [{ text: CLASS_ONE_GENERIC.teachingStart, lang }, ...block.parts]
      : block.parts,
    [block, blockIndex, recoverySources, lang],
  );
  const currentCue = phase === "teach" ? classOneStudioFrame(teachingParts, narration.elapsed, narration.duration).cue : undefined;
  const currentPart = currentCue ? teachingParts[currentCue.index] : undefined;
  const visibleReference = phase === "repeat" && block?.repeat ? { en: block.repeat.expression, pt: block.repeat.translation }
    : currentPart?.lang.startsWith("en") && currentPart.translation ? { en: currentPart.text, pt: currentPart.translation } : undefined;

  const afterSpoken = (next: () => void) => ({
    onEnd: next,
    onError: () => {
      setAudioProblem(true);
      if (phase === "opening" || phase === "teach" || phase === "recoveryIntro") setPaused(true);
      else next();
    },
  });

  useEffect(() => {
    if (!started || phase === "quiz" || phase === "complete" || phase === "repeat") return;
    setAudioProblem(false);
    setPaused(false);
    let parts: SpokenPart[] = [];
    let next = () => {};
    if (phase === "opening") {
      parts = openingParts;
      next = () => setPhase("teach");
    } else if (phase === "teach") {
      if (!block) return;
      parts = teachingParts;
      next = () => {
        if (block.repeat) setPhase("repeat");
        else advanceTeaching();
      };
    } else if (phase === "practice") {
      if (!word || practiceFeedback !== null) return;
      parts = [
        ...(practiceIndex === 0 ? [{ text: CLASS_ONE_GENERIC.practiceStart, lang }] : []),
        { text: CLASS_ONE_GENERIC.practicePrompt, lang },
        { text: word.en, lang: "en-US" },
      ];
      next = () => {
        if (automatic) setAutoRequest((value) => value + 1);
      };
    } else if (phase === "quizIntro") {
      parts = [{ text: CLASS_ONE_GENERIC.quizStart, lang }];
      next = () => setPhase("quiz");
    } else if (phase === "recoveryIntro") {
      parts = [{ text: CLASS_ONE_GENERIC.failed, lang }];
      next = () => setPhase("teach");
    }
    setNarration({ elapsed: 0, duration: estimateStudioDuration(parts) });
    const stop = speakSequence(parts, {
      ...afterSpoken(next),
      onProgress: setNarration,
    });
    return () => stop();
  }, [
    started,
    phase,
    block?.id,
    blockIndex,
    practiceIndex,
    practiceFeedback,
    word?.id,
    automatic,
    replay,
    cycle,
  ]);

  useEffect(() => {
    if (phase !== "complete" || completed.current) return;
    completed.current = true;
    const stop = speakSequence([{ text: CLASS_ONE_GENERIC.passed, lang }], {
      onEnd: () =>
        onFinish({
          correct: passedScore.current,
          total: fresh.length,
          wrongIds: wrongRef.current,
          struggledIds: wrongRef.current,
        }),
      onError: () =>
        onFinish({
          correct: passedScore.current,
          total: fresh.length,
          wrongIds: wrongRef.current,
          struggledIds: wrongRef.current,
        }),
    });
    return () => stop();
  }, [phase]);

  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  const start = () => {
    unlockHandsFree(false);
    unlockRepetitionClock();
    setStarted(true);
  };
  const advanceTeaching = () => {
    if (blockIndex + 1 < blocks.length) {
      setBlockIndex((value) => value + 1);
      setPhase("teach");
    } else {
      setPhase("practice");
      setPracticeIndex(0);
    }
  };
  const togglePause = () => {
    if (paused) resumeSpeech();
    else pauseSpeech();
    setPaused((value) => !value);
  };
  const studioControls = {
    paused,
    subtitles,
    showProgress,
    onTogglePause: togglePause,
    onReplay: () => {
      if (phase === "repeat") setPhase("teach");
      setReplay((value) => value + 1);
    },
    onToggleSubtitles: () => setSubtitles((value) => !value),
    onToggleProgress: () => setShowProgress((value) => !value),
  };

  const answerPractice = (alternatives: string[]) => {
    if (!word || !alternatives.length || practiceFeedback !== null) return;
    const ok = classOnePracticeMatches(alternatives, word.en, enAnswers(word).slice(1));
    setHeard(alternatives[0] ?? null);
    setPracticeFeedback(ok);
    recordAnswer(word.id, ok, true);
    const parts: SpokenPart[] = ok
      ? [{ text: CLASS_ONE_GENERIC.correct, lang }]
      : [
          { text: CLASS_ONE_GENERIC.wrongPractice, lang },
          { text: word.note ?? `Repara: ${word.en} significa ${ptOf(word, locale)}.`, lang },
          { text: word.en, lang: "en-US" },
        ];
    feedbackTimer.current = setTimeout(() => {
      speakSequence(parts, {
        onEnd: () => {
          if (!ok) {
            setPracticeFeedback(null);
            setHeard(null);
            setReplay((value) => value + 1);
            setAutoRequest(0);
            return;
          }
          setPracticeFeedback(null);
          setHeard(null);
          setAutoRequest(0);
          if (practiceIndex + 1 < practiceWords.length) setPracticeIndex((value) => value + 1);
          else setPhase("quizIntro");
        },
        onError: () => {
          setPracticeFeedback(null);
          setHeard(null);
          setReplay((value) => value + 1);
        },
      });
    }, 0);
  };

  const finishQuiz = (result: ClassOneQuizResult) => {
    const passed = classOneQuizPassed(result.correct, result.total);
    // Resolved earlier misses leave the carry list; on a pass, this theme's misses join it for the next themes.
    update((q) => ({
      ...q,
      classOneCarry: [
        ...new Set([
          ...(q.classOneCarry ?? []).filter((id) => !result.carryResolved.includes(id)),
          ...(passed ? result.wrongSources : []),
        ]),
      ],
    }));
    if (passed) {
      passedScore.current = result.correct;
      wrongRef.current = result.wrongSources;
      setPhase("complete");
      return;
    }
    setRecoverySources(
      result.wrongSources.length ? result.wrongSources : topic.words.map((item) => item.id),
    );
    const missed = topic.words.filter((item) => result.wrongSources.includes(item.id));
    setPracticeWords(missed.length ? missed : topic.words);
    setBlockIndex(0);
    setPracticeIndex(0);
    setPracticeFeedback(null);
    setHeard(null);
    setAutoRequest(0);
    setCycle((value) => value + 1);
    setPhase("recoveryIntro");
  };

  const phaseLabel =
    phase === "opening"
      ? "Apresentação"
      : phase === "teach" || phase === "repeat"
        ? "Explicação do professor"
        : phase === "practice"
          ? "Prática guiada"
          : phase === "quiz"
            ? "Provinha"
            : phase === "complete"
              ? "Tema conquistado"
              : "Preparar a provinha";

  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      data-class-one-lesson={topic.id}
      data-phase={phase}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-extrabold text-primary">
          {phaseLabel}
        </span>
      </div>

      {!started ? (
        <div className="flex flex-1 flex-col overflow-y-auto pb-4">
          <Mentor crop="avatar" emotion="ready" />
          <div className="text-center">
            <h2 className="font-display text-2xl font-extrabold">
              {returning ? "Bem-vindo de volta" : "Bem-vindo"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tema {topic.id.split(".")[1]} · {topic.title}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm">
              Primeiro ouves a explicação completa. Depois praticas comigo e fazes uma provinha para
              abrir o próximo tema.
            </p>
          </div>
          <ExpressionOverview topic={topic} locale={locale} />
          <Button
            size="lg"
            onClick={start}
            className="mx-auto mt-4 h-auto w-full max-w-sm rounded-2xl py-4 font-display text-lg font-bold"
          >
            <Volume2 className="h-6 w-6" />
            Começar aula com voz
          </Button>
        </div>
      ) : phase === "opening" ? (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-3">
          <ClassOneStudio
            topicId={topic.id}
            title={topic.title}
            eyebrow={`1ª CLASSE / TEMA ${topic.id.split(".")[1]} · APRESENTAÇÃO`}
            scene={blocks[0]?.scene ?? { icons: [topic.emoji] }}
            parts={openingParts}
            elapsed={narration.elapsed}
            duration={narration.duration}
            {...studioControls}
          />
          <p className="mt-3 text-center text-xs font-semibold text-muted-foreground">
            Ouve a apresentação e vê tudo o que vais aprender.
          </p>
          <ExpressionOverview topic={topic} locale={locale} />
          <AudioProblem visible={audioProblem} onRetry={() => setReplay((value) => value + 1)} />
        </div>
      ) : (phase === "teach" || phase === "repeat") && block ? (
        <div
          className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-3"
          data-current-block={block.id}
        >
          <ClassOneStudio
            topicId={topic.id}
            title={block.title}
            eyebrow={recoverySources
              ? "EXPLICAÇÃO DE RECUPERAÇÃO"
              : `EXPLICAÇÃO ${Math.min(blockIndex + 1, blocks.length)} DE ${blocks.length}`}
            scene={block.scene}
            parts={teachingParts}
            elapsed={phase === "repeat" ? narration.duration : narration.elapsed}
            duration={narration.duration}
            {...studioControls}
          />
          {phase === "repeat" && block.repeat && (
            <ClassOneRepetition key={`${block.id}-${replay}`} seconds={block.repeat.seconds} paused={paused} onEnd={advanceTeaching} />
          )}
          {visibleReference && (
            <div className="studio-reference">
              <strong>{visibleReference.en}</strong>
              <p>{visibleReference.pt}</p>
              <small aria-label="Como se lê">🗣️ {block.repeat?.reading ?? pronunciationGuide(visibleReference.en)}</small>
            </div>
          )}
          <details className="studio-transcript">
            <summary>Ler a explicação completa</summary>
            <div>
              {block.parts.map((part, index) => (
                <p key={`${part.text}-${index}`}>{part.text}</p>
              ))}
            </div>
          </details>
          <div className="mt-2 flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground">
            <BookOpen className="h-4 w-4" />
            {phase === "repeat" ? "Sem microfone e sem avaliação." : "Ouve a explicação. Quando aparecer o relógio, repete sozinho."}
          </div>
          <AudioProblem visible={audioProblem} onRetry={() => setReplay((value) => value + 1)} />
        </div>
      ) : phase === "practice" && word ? (
        <div
          className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-2"
          data-practice-word={word.id}
        >
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(practiceIndex / practiceWords.length) * 100}%` }}
            />
          </div>
          <p className="text-center text-xs font-bold text-muted-foreground">
            Expressão {practiceIndex + 1} de {practiceWords.length}
          </p>
          <div className="rounded-3xl border-2 border-primary/30 bg-card p-5 text-center shadow-[var(--shadow-pop)]">
            <p className="text-xs font-extrabold uppercase tracking-wide text-primary">Inglês</p>
            <h2 className="mt-1 break-words font-display text-4xl font-extrabold text-primary">
              {word.en}
            </h2>
            <p className="mt-2 text-base font-bold text-primary" aria-label="Como se lê">
              🗣️ {pronunciationGuide(word.en)}
            </p>
            <Button
              type="button"
              variant="secondary"
              className="mt-3"
              onClick={() => speak(word.en)}
            >
              <Volume2 className="h-5 w-5" />
              Ouvir
            </Button>
          </div>
          <div className="rounded-2xl bg-secondary p-4 text-center">
            <p className="text-xs font-extrabold uppercase tracking-wide text-secondary-foreground/70">
              Português
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-secondary-foreground">
              {ptOf(word, locale)}
            </p>
          </div>
          {practiceFeedback !== null && (
            <div
              role="status"
              className={`rounded-2xl px-4 py-3 text-center font-bold ${practiceFeedback ? "bg-success/10 text-success" : "bg-accent/15 text-accent-foreground"}`}
            >
              {practiceFeedback ? <Check className="mr-2 inline h-5 w-5" /> : null}
              {practiceFeedback ? "Muito bem!" : "Vamos ouvir e tentar outra vez."}
            </div>
          )}
          {heard && <p className="text-center text-xs text-muted-foreground">Ouvi: “{heard}”</p>}
          <div className="mt-auto flex flex-col items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-pressed={automatic}
              onClick={() => {
                setAutomatic((value) => !value);
                setAutoRequest(0);
              }}
            >
              <Mic className="h-4 w-4" />
              {automatic ? "Microfone automático ligado" : "Ativar microfone automático"}
            </Button>
            <MicButton
              key={`${word.id}-${practiceFeedback === null}`}
              lang="en-US"
              autoStart={automatic ? autoRequest : 0}
              onResult={answerPractice}
            />
          </div>
        </div>
      ) : phase === "quiz" ? (
        <ClassOneQuiz key={`quiz-${cycle}`} questions={questions} onFinish={finishQuiz} />
      ) : phase === "complete" ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Mentor crop="full" celebrating />
          <h2 className="font-display text-3xl font-extrabold">Passaste!</h2>
          <p>O próximo tema está aberto. A revisão rápida aparece noutro dia.</p>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Mentor crop="full" emotion={phase === "recoveryIntro" ? "support" : "ready"} />
          <h2 className="font-display text-3xl font-extrabold">
            {phase === "recoveryIntro"
              ? "Vamos aprender o que faltou"
              : "Estás pronto para a provinha?"}
          </h2>
          <p className="max-w-md text-muted-foreground">
            {phase === "recoveryIntro"
              ? "Só vamos rever as expressões que erraste. Depois praticas e tentas outra vez."
              : `${fresh.length} perguntas novas: precisas de ${classOneQuizRequired(fresh.length)} certas (85%). Erros de temas anteriores aparecem com destaque e têm de ficar todos certos.`}
          </p>
          <AudioProblem visible={audioProblem} onRetry={() => setReplay((value) => value + 1)} />
        </div>
      )}
    </div>
  );
}

function ExpressionOverview({ topic, locale }: { topic: Topic; locale: Locale }) {
  return (
    <div className="mt-4 grid gap-2 text-left sm:grid-cols-2">
      {topic.words.map((word) => (
        <div key={word.id} className="class-one-overview rounded-2xl border px-4 py-3">
          <p className="font-display text-lg font-extrabold text-primary">{word.en}</p>
          <small aria-label="Como se lê">🗣️ {pronunciationGuide(word.en)}</small>
          <p className="mt-1 text-sm font-semibold">{ptOf(word, locale)}</p>
        </div>
      ))}
    </div>
  );
}

function AudioProblem({ visible, onRetry }: { visible: boolean; onRetry: () => void }) {
  if (!visible) return null;
  return (
    <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
      <Volume2 className="h-4 w-4" />
      Ativar áudio e continuar
    </Button>
  );
}
