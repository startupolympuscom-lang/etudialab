import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Tarifs" };

const PLANS = [
  {
    name: "Découverte",
    price: "Gratuit",
    description: "Pour découvrir la méthode Étudier · Pratiquer · Maîtriser.",
    features: ["1 matière", "Ressources gratuites", "Suivi de progression de base"],
    cta: { href: "/signup", label: "Commencer gratuitement" },
    highlighted: false,
  },
  {
    name: "EtudiaLab+",
    price: "Bientôt disponible",
    description: "Parcours complet, illimité, avec remédiation avancée.",
    features: [
      "Toutes les matières de ton niveau",
      "Parcours personnalisé illimité",
      "Remédiation ciblée illimitée",
      "Suivi détaillé par compétence",
    ],
    cta: { href: "/signup", label: "Être prévenu·e" },
    highlighted: true,
  },
] as const;

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <Badge tone="sunlit">Tarifs</Badge>
        <h1 className="mt-4 font-heading text-4xl font-extrabold text-navy-500">Un tarif simple, à venir</h1>
        <p className="mx-auto mt-4 max-w-xl text-navy-400">
          EtudiaLab est aujourd&apos;hui gratuit pendant la phase de lancement. Voici l&apos;offre à venir.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {PLANS.map((plan) => (
          <Card key={plan.name} className={plan.highlighted ? "border-violet-200 ring-2 ring-violet-500" : undefined}>
            <h2 className="font-heading text-xl font-bold text-navy-500">{plan.name}</h2>
            <p className="mt-1 font-heading text-3xl font-extrabold text-navy-500">{plan.price}</p>
            <p className="mt-2 text-sm text-navy-400">{plan.description}</p>
            <ul className="mt-5 space-y-2 text-sm text-navy-500">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
                  {f}
                </li>
              ))}
            </ul>
            <ButtonLink href={plan.cta.href} size="md" className="mt-6 w-full" variant={plan.highlighted ? "primary" : "outline"}>
              {plan.cta.label}
            </ButtonLink>
          </Card>
        ))}
      </div>
    </div>
  );
}
