import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Mascot } from "@/components/ui/mascot";
import { RailDivider } from "@/components/ui/rails";
import { Badge } from "@/components/ui/badge";
import { listPublishedFreebies } from "@/lib/content";
import { freebieTypeLabel } from "@/lib/labels";

const PILLARS = [
  {
    key: "study",
    title: "Étudier",
    subtitle: "Comprendre",
    color: "bg-violet-500",
    text: "text-violet-600",
    bg: "bg-violet-50",
    description:
      "Des leçons claires, des exemples résolus et des ressources adaptées à ton niveau et à ta filière pour comprendre chaque notion en profondeur.",
  },
  {
    key: "practice",
    title: "Pratiquer",
    subtitle: "Appliquer",
    color: "bg-coral-500",
    text: "text-coral-600",
    bg: "bg-coral-50",
    description:
      "Des exercices ciblés et des exemples résolus pour t'entraîner sur chaque compétence avant de passer à l'évaluation.",
  },
  {
    key: "mastery",
    title: "Maîtriser",
    subtitle: "Prouver",
    color: "bg-cyan-500",
    text: "text-cyan-700",
    bg: "bg-cyan-50",
    description:
      "Des évaluations qui mesurent réellement ta compréhension, avec une remédiation ciblée tant que la maîtrise n'est pas atteinte.",
  },
] as const;

export default async function HomePage() {
  const freebies = await listPublishedFreebies().catch(() => []);

  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <Badge tone="violet">Étudier · Pratiquer · Maîtriser</Badge>
            <h1 className="mt-4 font-heading text-4xl font-extrabold leading-tight text-navy-500 sm:text-5xl">
              Sais quoi étudier <span className="text-violet-500">ensuite</span>.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-navy-400">
              EtudiaLab construit un parcours d&apos;apprentissage personnalisé selon ton niveau, tes objectifs et ta
              maîtrise réelle — pas seulement ce que tu as ouvert, mais ce que tu as compris.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/signup" size="lg">Créer mon compte gratuit</ButtonLink>
              <ButtonLink href="/how-it-works" variant="outline" size="lg">Comment ça marche</ButtonLink>
            </div>
            <RailDivider className="mt-10" />
          </div>
          <Card className="relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-navy-400">Module recommandé</p>
                <h2 className="mt-1 font-heading text-xl font-bold text-navy-500">Limites de fonctions</h2>
                <p className="mt-1 text-sm text-navy-400">Mathématiques · 2ème Bac Sciences Mathématiques</p>
              </div>
              <Mascot mood="study" size={48} />
            </div>
            <div className="mt-6 space-y-3">
              {PILLARS.map((p) => (
                <div key={p.key} className={`flex items-center gap-3 rounded-xl ${p.bg} px-4 py-3`}>
                  <span className={`h-2.5 w-2.5 rounded-full ${p.color}`} />
                  <span className={`text-sm font-semibold ${p.text}`}>{p.title}</span>
                  <span className="text-xs text-navy-400">{p.subtitle}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-extrabold text-navy-500">Un parcours guidé, pas un catalogue de vidéos</h2>
            <p className="mt-3 text-navy-400">
              EtudiaLab analyse ton niveau, ta filière et tes objectifs pour recommander le bon module au bon moment
              — puis vérifie que tu l&apos;as vraiment compris avant de passer à la suite.
            </p>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {PILLARS.map((p) => (
              <Card key={p.key}>
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${p.color} font-heading font-extrabold text-white`}>
                  {p.title[0]}
                </span>
                <h3 className="mt-4 font-heading text-lg font-bold text-navy-500">{p.title}</h3>
                <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">{p.subtitle}</p>
                <p className="mt-3 text-sm text-navy-400">{p.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-3xl font-extrabold text-navy-500">Ressources gratuites</h2>
              <p className="mt-2 text-navy-400">Fiches, checklists et quiz de diagnostic — sans engagement.</p>
            </div>
            <Link href="/freebies" className="focus-ring rounded text-sm font-semibold text-violet-600">
              Voir toutes les ressources →
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {freebies.slice(0, 3).map((f) => (
              <Card key={f.id}>
                <Badge tone="sunlit">{freebieTypeLabel(f.type)}</Badge>
                <h3 className="mt-3 font-heading text-lg font-bold text-navy-500">{f.title}</h3>
                {f.subtitle && <p className="mt-1 text-sm text-navy-400">{f.subtitle}</p>}
                <Link href={`/freebies/${f.slug}`} className="focus-ring mt-4 inline-block rounded text-sm font-semibold text-violet-600">
                  Télécharger gratuitement →
                </Link>
              </Card>
            ))}
            {freebies.length === 0 && (
              <p className="text-sm text-navy-400">De nouvelles ressources arrivent bientôt.</p>
            )}
          </div>
        </div>
      </section>

      <section className="bg-navy-500 py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 text-center sm:px-6">
          <Mascot mood="mastery" size={64} />
          <h2 className="font-heading text-3xl font-extrabold text-white">Prêt à savoir quoi étudier ensuite ?</h2>
          <p className="max-w-xl text-navy-100">
            Crée ton compte gratuit, réponds à quelques questions, et reçois ton premier module recommandé en
            quelques minutes.
          </p>
          <ButtonLink href="/signup" size="lg" variant="primary">Commencer gratuitement</ButtonLink>
        </div>
      </section>
    </div>
  );
}
