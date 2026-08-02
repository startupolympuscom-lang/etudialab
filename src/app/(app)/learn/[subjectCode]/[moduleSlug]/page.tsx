import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import {
  getModuleBySlugForSubject,
  getLessonsForModule,
  getResourcesForModule,
  getObjectivesForModule,
  getMasteryAssessmentForModule,
} from "@/lib/modules";
import { getModuleProgressMap } from "@/lib/learning";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LessonContent } from "@/components/app/lesson-content";
import { StartModuleTracker, ModuleCompletionActions } from "./module-actions";

const RESOURCE_LABEL: Record<string, string> = {
  video: "Vidéo",
  pdf: "PDF",
  image: "Image",
  link: "Lien",
  worked_example: "Exemple corrigé",
  diagram: "Schéma",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subjectCode: string; moduleSlug: string }>;
}): Promise<Metadata> {
  const { subjectCode, moduleSlug } = await params;
  const moduleDetail = await getModuleBySlugForSubject(subjectCode, moduleSlug);
  return { title: moduleDetail?.title ?? "Module" };
}

export default async function ModulePage({ params }: { params: Promise<{ subjectCode: string; moduleSlug: string }> }) {
  const { subjectCode, moduleSlug } = await params;
  const user = await requireUser();
  const moduleDetail = await getModuleBySlugForSubject(subjectCode, moduleSlug);
  if (!moduleDetail) notFound();

  const [lessons, resources, objectives, assessment, progressMap] = await Promise.all([
    getLessonsForModule(moduleDetail.id),
    getResourcesForModule(moduleDetail.id),
    getObjectivesForModule(moduleDetail.id),
    getMasteryAssessmentForModule(moduleDetail.id),
    getModuleProgressMap(user.id),
  ]);

  const progress = progressMap.get(moduleDetail.id);

  return (
    <div className="flex flex-col gap-6">
      <StartModuleTracker moduleId={moduleDetail.id} />

      <div>
        <Badge tone="violet">{moduleDetail.unitTitle}</Badge>
        <h1 className="mt-2 font-heading text-2xl font-extrabold text-navy-500">{moduleDetail.title}</h1>
        {moduleDetail.description && <p className="mt-2 text-sm text-navy-400">{moduleDetail.description}</p>}
        {moduleDetail.estimatedMinutes && (
          <p className="mt-1 text-xs text-navy-400">Environ {moduleDetail.estimatedMinutes} minutes</p>
        )}
      </div>

      {objectives.length > 0 && (
        <Card>
          <CardHeader title="Ce que tu vas apprendre" />
          <ul className="flex flex-col gap-1.5">
            {objectives.map((o) => (
              <li key={o.id} className="flex items-start gap-2 text-sm text-navy-500">
                <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-violet-500" />
                {o.title}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {lessons.map((lesson) => (
        <Card key={lesson.id}>
          <h2 className="mb-3 font-heading text-lg font-bold text-navy-500">{lesson.title}</h2>
          {lesson.contentMarkdown && <LessonContent markdown={lesson.contentMarkdown} />}
        </Card>
      ))}

      {resources.length > 0 && (
        <Card>
          <CardHeader title="Ressources" />
          <ul className="flex flex-col gap-2">
            {resources.map((r) => (
              <li key={r.id} className="flex items-center justify-between rounded-xl border border-navy-100 px-4 py-3 text-sm">
                <span className="font-medium text-navy-500">{r.title}</span>
                <Badge tone="neutral">{RESOURCE_LABEL[r.type] ?? r.type}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="bg-navy-500 text-white">
        <p className="mb-4 text-sm text-navy-100">
          {progress?.status === "completed"
            ? "Tu as terminé le contenu de ce module. Prêt·e à prouver ta maîtrise ?"
            : "Une fois le contenu terminé, passe à l'évaluation pour prouver ta maîtrise."}
        </p>
        <ModuleCompletionActions
          moduleId={moduleDetail.id}
          subjectCode={subjectCode}
          moduleSlug={moduleSlug}
          initiallyCompleted={progress?.status === "completed"}
          assessmentId={assessment?.id ?? null}
        />
      </Card>
    </div>
  );
}
