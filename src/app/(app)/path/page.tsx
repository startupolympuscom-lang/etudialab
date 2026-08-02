import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getActiveLearningPaths, getModuleProgressMap } from "@/lib/learning";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar } from "@/components/ui/progress-bar";

export const metadata: Metadata = { title: "Mon parcours" };

const STATUS_LABEL: Record<string, string> = {
  locked: "Verrouillé",
  recommended: "Recommandé",
  in_progress: "En cours",
  completed: "Terminé",
  skipped: "Passé",
};

export default async function LearningPathPage() {
  const user = await requireUser();
  const [paths, progressMap] = await Promise.all([getActiveLearningPaths(user.id), getModuleProgressMap(user.id)]);

  if (paths.length === 0) {
    return (
      <EmptyState
        mood="study"
        title="Ton parcours n'est pas encore prêt"
        description="Termine ton onboarding pour recevoir un parcours personnalisé selon ton niveau."
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-navy-500">Mon parcours d&apos;apprentissage</h1>
        <p className="mt-1 text-sm text-navy-400">Ton chemin, matière par matière, du premier module à la maîtrise.</p>
      </div>

      {paths.map((path) => {
        const total = path.items.length;
        const completed = path.items.filter((i) => i.status === "completed").length;
        return (
          <Card key={path.id}>
            <CardHeader
              title={path.subjectName}
              subtitle={`${path.curriculumTitle} · ${path.gradeName}`}
              action={<ProgressBar value={total > 0 ? (completed / total) * 100 : 0} tone="violet" className="w-32" />}
            />
            <ol className="flex flex-col gap-2">
              {path.items.map((item, idx) => {
                const progress = progressMap.get(item.moduleId);
                const locked = item.status === "locked";
                return (
                  <li
                    key={item.id}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                      locked ? "border-navy-100 opacity-60" : "border-navy-100"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cloud-100 text-xs font-bold text-navy-400">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-navy-500">{item.moduleTitle}</p>
                        <p className="text-xs text-navy-400">{item.unitTitle}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone={item.status === "completed" ? "cyan" : item.status === "in_progress" ? "coral" : "neutral"}>
                        {STATUS_LABEL[item.status]}
                      </Badge>
                      {!locked && (
                        <ButtonLink href={`/learn/${path.subjectCode}/${item.moduleSlug}`} variant="ghost" size="sm">
                          {progress?.status === "completed" ? "Revoir" : "Ouvrir"}
                        </ButtonLink>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        );
      })}
    </div>
  );
}
