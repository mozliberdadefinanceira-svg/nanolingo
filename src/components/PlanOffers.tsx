import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLAN_LABEL, purchasablePlans, type Plan } from "@/lib/plans";
import type { PaymentSettings } from "@/lib/payments";
import { activeLaunchOffer, planPrice, type LaunchOffer } from "@/lib/launch-offer";

export type PaidPlan = Exclude<Plan, "free">;

const BENEFITS: Record<PaidPlan, string[]> = {
  basic: [
    "Base prática essencial para falar inglês no dia a dia",
    "Aulas com voz, pronúncia e revisão até ao tema 4.2",
    "Validade de 3 meses",
  ],
  advanced: [
    "Acesso total até à fluência e filmes sem legendas",
    "Inclui tudo do Básico — não precisas pagar o Básico antes",
    "Diálogos, exames e todas as classes",
    "Validade de 3 meses",
  ],
};

export function PlanOffers({ currentPlan, settings, pending = false, offer, now = new Date(), onSelect }: {
  currentPlan: Plan;
  settings: PaymentSettings;
  pending?: boolean;
  offer?: LaunchOffer | null;
  now?: Date;
  onSelect: (plan: PaidPlan) => void;
}) {
  const options = purchasablePlans(currentPlan);
  const promo = activeLaunchOffer(offer, now);
  const price = (plan: PaidPlan, country: "mz" | "br") => {
    const value = planPrice(settings, plan, country, offer, now);
    if (!value) return "—";
    return country === "mz" ? `${value} MT` : `R$ ${value}`;
  };

  return (
    <div className="mt-4 grid gap-4">
      {(["basic", "advanced"] as const).map((plan) => {
        const purchasable = options.includes(plan);
        const disabled = !purchasable || pending;
        return (
          <article key={plan} className={`flex flex-col rounded-2xl border-2 p-5 ${plan === "advanced" ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-display text-2xl font-bold">Plano {PLAN_LABEL[plan]}</h2>
              {plan === "advanced" && <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">Acesso total</span>}
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-primary">
              🇲🇿 {price(plan, "mz")} <span className="text-muted-foreground">·</span> 🇧🇷 {price(plan, "br")}
            </p>
            {promo && <p className="mt-1 text-sm font-semibold text-muted-foreground">Preço normal em Moçambique: <s>{settings.mz[plan]} MT</s></p>}
            <ul className="mt-3 flex-1 space-y-1.5 text-sm">
              {BENEFITS[plan].map((benefit) => <li key={benefit} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{benefit}</li>)}
            </ul>
            {plan === "basic" && <p className="mt-3 rounded-xl bg-accent/15 p-3 text-sm font-semibold">⚠️ Depois dos 3 meses, para continuar até à fluência é necessário renovar ou fazer upgrade para o Avançado.</p>}
            <Button size="lg" className="mt-5 w-full" disabled={disabled} onClick={() => onSelect(plan)}>
              {pending ? "Comprovativo em análise" : purchasable ? "Fazer pagamento" : "Plano já ativo"}
            </Button>
          </article>
        );
      })}
    </div>
  );
}
