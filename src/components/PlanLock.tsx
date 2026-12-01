import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { LockKeyhole } from "lucide-react";
import { Shell } from "@/components/Shell";
import { LaunchOfferBanner } from "@/components/LaunchOfferBanner";
import { getLaunchOffer } from "@/lib/plans.functions";
import { PLAN_LABEL, tastingText, type Plan } from "@/lib/plans";

export function PlanLock({ need, title, level }: { need: Exclude<Plan, "free">; title: string; level?: string | undefined }) {
  const upgrade = need === "advanced";
  const { data: offer } = useQuery({ queryKey: ["launch-offer"], queryFn: () => getLaunchOffer(), staleTime: 60000 });
  return <Shell>
    <LaunchOfferBanner offer={offer} />
    <div className="mx-auto mt-8 max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
      <LockKeyhole className="mx-auto mb-3 size-10 text-primary" />
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      <p className="mt-3 text-muted-foreground">{upgrade
        ? "Chegaste ao fim do Plano Básico. Faz upgrade para o Plano Avançado para continuar até ao Nível 10."
        : `${tastingText(level)} Assina o Plano Básico para continuar a aprender.`}</p>
      <Link to="/planos" search={{ plan: need }} className="mt-6 block rounded-2xl bg-primary py-4 font-bold text-primary-foreground">{upgrade ? "Fazer upgrade para" : "Assinar o Plano"} {PLAN_LABEL[need]}</Link>
      <Link to="/" className="mt-3 block py-2 font-semibold text-muted-foreground">Voltar ao início</Link>
    </div>
  </Shell>;
}
