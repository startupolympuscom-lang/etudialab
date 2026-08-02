import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getSubjectByCode, getCurriculumOutlineForSubject } from "@/lib/modules";
import { getModuleProgressMap } from "@/lib/learning";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export async function generateMetadata({ params }: { params: Promise<{ subjectCode: string }> }): Promise<Metadata> {
  const { subjectCode } = await params;
  const subject = await getSubjectByCode(subjectCode);
  return { title: subject?.name ?? "Matière" };
}

const STATUS_LABEL: Record<string, string> = {
  not_started: "À faire",
  in_progress: "En cours",
  completed: "Terminé",
};

export default async function SubjectPage({ params }: { params: Promise<{ subjectCode: string }> }) {
  const { subjectCode } = await params;
  const user = await requireUser();
  const subject = await getSubjectByCode(subjectCode);
  if (!subject) notFound();

  const [outline, progressMap] = await Promise.all([getCurriculumOutlineForSubject(subject.id), getModuleProgressMap(user.id)]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Badge tone="violet">Matière</Badge>
        <h1 className="mt-2 font-heading text-2xl font-extrabold text-navy-500">{subject.name}</h1>
      </div>

      {outline.length === 0 ? (
        <EmptyState mood="study" title="Contenu à venir" description="Le programme de cette matière arrive bientôt." />
      ) : (
        outline.map((unit) => (
          <Card key={unit.unitId}>
            <h2 className="font-heading text-lg font-bold text-navy-500">{unit.unitTitle}</h2>
            <ul className="mt-4 flex flex-col gap-2">
              {unit.modules.map((m) => {
                const progress = progressMap.get(m.id);
                return (
                  <li key={m.id} className="flex items-center justify-between rounded-xl border border-navy-100 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-navy-500">{m.title}</p>
                      {!m.isRequired && <span className="text-xs text-navy-400">Enrichissement optionnel</span>}
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone={progress?.status === "completed" ? "cyan" : progress?.status === "in_progress" ? "coral" : "neutral"}>
                        {STATUS_LABEL[progress?.status ?? "not_started"]}
                      </Badge>
                      <ButtonLink href={`/learn/${subjectCode}/${m.slug}`} variant="ghost" size="sm">
                        Ouvrir
                      </ButtonLink>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))
      )}
    </div>
  );
}
