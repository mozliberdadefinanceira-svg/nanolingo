import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Mentor } from "@/components/Mentor";
import { update } from "@/lib/progress";
import { WELCOME_STEPS, type WelcomeOption } from "@/lib/welcome";
import { WhatsAppContact } from "@/components/WhatsAppContact";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/boas-vindas")({
  head: () => ({ meta: [
    { title: "Boas-vindas — NanoLingo" },
    { name: "description", content: "O NanoLingo conhece-te: o teu motivo, a tua meta diária e o teu nível de inglês." },
    { property: "og:title", content: "Boas-vindas — NanoLingo" },
    { property: "og:description", content: "Começa a tua trilha de inglês com o NanoLingo." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Welcome,
});

const STEPS = WELCOME_STEPS;
type Opt = WelcomeOption;

function Welcome() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [seed, setSeed] = useState(0);
  const s = STEPS[step] ?? STEPS[0];
  if (!s) return null;
  const chosen = s.options.find((o) => o.id === answers[s.key]);
  const intro = step === 0 ? "Olá! Eu sou o NanoLingo. Vou conhecer-te em três passos. " : "";
  const message = chosen ? chosen.reply : intro + s.ask;

  function pick(o: Opt) { if (!s) return; setAnswers({ ...answers, [s.key]: o.id }); setSeed(seed + 1); }
  async function next() {
    if (step < STEPS.length - 1) { setStep(step + 1); return; }
    setStep(STEPS.length);
  }
  async function finish() {
    const level = answers["level"] ?? "zero";
    update((q) => ({ ...q, profile: { reason: answers["reason"] ?? "", dailyMinutes: Number(answers["dailyMinutes"] ?? 10), level } }));
    await nav({ to: "/", replace: true });
  }

  if (step === STEPS.length) return <div className="mx-auto min-h-screen max-w-md bg-background px-5 py-6"><WhatsAppContact onFinish={finish} /><Button variant="ghost" onClick={() => setStep(STEPS.length - 1)}>Voltar</Button></div>;

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background px-5 py-6">
      <div className="mb-4 flex gap-2" aria-label={`Passo ${step + 1} de ${STEPS.length}`}>
        {STEPS.map((_, i) => <span key={i} className={`h-2 flex-1 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-muted"}`} />)}
      </div>
      <Mentor key={`${step}-${chosen?.id ?? "ask"}`} crop="full" message={message} say={message} emotion={chosen ? "success" : "ready"} reactionSeed={seed} celebrating={!!chosen && step === STEPS.length - 1} />
      <h1 className="mb-4 mt-4 font-display text-2xl font-bold">{s.ask}</h1>
      <div className="grid grid-cols-2 gap-3">
        {s.options.map((o) => {
          const on = answers[s.key] === o.id;
          return (
            <Button key={o.id} variant="outline" type="button" aria-pressed={on} onClick={() => pick(o)}
              className={`h-auto whitespace-normal flex flex-col items-start gap-1 rounded-3xl border-2 p-4 text-left transition-transform active:scale-95 ${on ? "scale-[1.03] border-primary bg-primary/10 shadow-[var(--shadow-pop)]" : "border-border bg-card"}`}>
              <span className={`text-4xl ${on ? "animate-flame-pop" : ""}`} aria-hidden="true">{o.emoji}</span>
              <span className="font-bold">{o.label}</span>
              <span className="text-xs text-muted-foreground">{o.hint}</span>
            </Button>
          );
        })}
      </div>
      <div className="mt-auto flex gap-3 pt-6">
        {step > 0 && <Button variant="outline" type="button" onClick={() => setStep(step - 1)} className="h-auto px-5 py-4">Voltar</Button>}
        <Button type="button" disabled={!chosen} onClick={() => void next()} className="h-auto flex-1 py-4">
          Continuar
        </Button>
      </div>
    </div>
  );
}
