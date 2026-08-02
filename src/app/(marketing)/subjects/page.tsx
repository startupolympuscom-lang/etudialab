import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { listSubjectsWithGrades } from "@/lib/content";

export const metadata: Metadata = { title: "Matières et niveaux" };

export default async function SubjectsPage() {
  const { subjects, grades } = await listSubjectsWithGrades();

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="font-heading text-4xl font-extrabold text-navy-500">Matières et niveaux pris en charge</h1>
      <p className="mt-4 max-w-2xl text-navy-400">
        EtudiaLab couvre les systèmes éducatifs marocains, du collège au baccalauréat, avec une architecture prête à
        accueillir d&apos;autres pays et matières.
      </p>

      <section className="mt-12">
        <h2 className="font-heading text-2xl font-bold text-navy-500">Niveaux</h2>
        {grades.length === 0 ? (
          <EmptyState className="mt-4" title="Niveaux à venir" description="Les niveaux scolaires seront bientôt disponibles." />
        ) : (
          <div className="mt-4 flex flex-wrap gap-3">
            {grades.map((g) => (
              <span key={g.id} className="rounded-full border border-navy-100 bg-white px-4 py-2 text-sm font-semibold text-navy-500">
                {g.name}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="font-heading text-2xl font-bold text-navy-500">Matières</h2>
        {subjects.length === 0 ? (
          <EmptyState className="mt-4" title="Matières à venir" description="De nouvelles matières arrivent bientôt." />
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((s) => (
              <Card key={s.id}>
                <h3 className="font-heading text-lg font-bold text-navy-500">{s.name}</h3>
              </Card>
            ))}
          </div>
        )}
      </section>

      <div className="mt-14 text-center">
        <ButtonLink href="/signup" size="lg">Trouver mon parcours</ButtonLink>
      </div>
    </div>
  );
}
