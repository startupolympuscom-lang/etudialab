import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { listPublishedFreebies } from "@/lib/content";
import { freebieTypeLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Ressources gratuites" };

export default async function FreebiesPage() {
  const freebies = await listPublishedFreebies();

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="font-heading text-4xl font-extrabold text-navy-500">Ressources gratuites</h1>
      <p className="mt-4 max-w-2xl text-navy-400">
        Quiz de diagnostic, plans de révision, fiches formules, examens corrigés et checklists — téléchargeables
        gratuitement, sans engagement.
      </p>

      {freebies.length === 0 ? (
        <EmptyState className="mt-10" title="Aucune ressource pour le moment" description="Reviens bientôt, de nouvelles ressources arrivent." />
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {freebies.map((f) => (
            <Card key={f.id}>
              <Badge tone="sunlit">{freebieTypeLabel(f.type)}</Badge>
              <h2 className="mt-3 font-heading text-lg font-bold text-navy-500">{f.title}</h2>
              {f.subtitle && <p className="mt-1 text-sm text-navy-400">{f.subtitle}</p>}
              <Link href={`/freebies/${f.slug}`} className="focus-ring mt-4 inline-block rounded text-sm font-semibold text-violet-600">
                Télécharger gratuitement →
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
