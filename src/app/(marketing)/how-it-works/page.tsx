import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Mascot } from "@/components/ui/mascot";

export const metadata: Metadata = { title: "Comment ça marche" };

const STEPS = [
  {
    title: "1. Dis-nous qui tu es",
    description:
      "Niveau, filière, matières, objectifs, disponibilités : ton onboarding construit ton profil d'apprenant en quelques minutes, et tu peux le reprendre à tout moment si tu n'as pas fini.",
    color: "bg-violet-500",
  },
  {
    title: "2. Reçois ton parcours personnalisé",
    description:
      "EtudiaLab associe ton profil au bon programme et recommande le premier module à étudier, en respectant les prérequis de chaque notion.",
    color: "bg-violet-500",
  },
  {
    title: "3. Étudie chaque module",
    description:
      "Leçons, exemples résolus, ressources téléchargeables : tout ce qu'il faut pour comprendre une notion avant de t'entraîner.",
    color: "bg-coral-500",
  },
  {
    title: "4. Pratique avec des exercices ciblés",
    description: "Des exercices corrigés te permettent de t'entraîner activement, pas seulement de lire passivement.",
    color: "bg-coral-500",
  },
  {
    title: "5. Prouve ta maîtrise",
    description:
      "Une évaluation mesure ta compréhension réelle des objectifs du module. Le seuil de maîtrise (80% par défaut) doit être atteint pour valider le module.",
    color: "bg-cyan-500",
  },
  {
    title: "6. Si besoin, on corrige ensemble",
    description:
      "Chaque erreur est expliquée en détail : méthode correcte, pourquoi ta réponse était incorrecte, et un renvoi vers la leçon concernée. Puis un exercice ciblé et une nouvelle évaluation, jusqu'à la maîtrise.",
    color: "bg-cyan-500",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <h1 className="font-heading text-4xl font-extrabold text-navy-500">Comment fonctionne EtudiaLab</h1>
        <p className="mx-auto mt-4 max-w-2xl text-navy-400">
          Un cycle simple, répété pour chaque module : Étudier → Pratiquer → Maîtriser. Et quand la maîtrise n&apos;est
          pas encore là, une boucle de remédiation te ramène vers le succès plutôt que de te laisser bloqué.
        </p>
      </div>

      <ol className="mt-12 space-y-6">
        {STEPS.map((step) => (
          <li key={step.title} className="flex gap-4">
            <span className={`mt-1 h-3 w-3 flex-shrink-0 rounded-full ${step.color}`} aria-hidden="true" />
            <Card className="flex-1">
              <h2 className="font-heading text-lg font-bold text-navy-500">{step.title}</h2>
              <p className="mt-2 text-sm text-navy-400">{step.description}</p>
            </Card>
          </li>
        ))}
      </ol>

      <div className="mt-14 flex flex-col items-center gap-4 rounded-2xl bg-white p-8 text-center shadow-sm">
        <Mascot mood="mastery" size={56} />
        <h2 className="font-heading text-xl font-bold text-navy-500">Prêt à essayer ?</h2>
        <ButtonLink href="/signup" size="lg">Créer mon compte gratuit</ButtonLink>
      </div>
    </div>
  );
}
