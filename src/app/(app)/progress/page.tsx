import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getActiveLearningPaths, getSkillMastery, getModuleProgressMap } from "@/lib/learning";
import { Card, CardHeader } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Progrès et maîtrise" };

export default async function ProgressPage() {
  const user = await requireUser();
  const [paths, skillMastery, progressMap] = await Promise.all([
    getActiveLearningPaths(user.id),
    getSkillMastery(user.id),
    getModuleProgressMap(user.id),
  ]);

  const bySubject = new Map<string, typeof skillMastery>();
  for (const s of skillMastery) {
    const list = bySubject.get(s.subjectName) ?? [];
    list.push(s);
    bySubject.set(s.subjectName, list);
  }

  const totalTimeSeconds = Array.from(progressMap.values()).reduce((sum, p) => sum + p.timeSpentSeconds, 0);
  const totalHours = Math.round((totalTimeSeconds / 3600) * 10) / 10;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-navy-500">Progrès et maîtrise</h1>
        <p className="mt-1 text-sm text-navy-400">Un aperçu clair, sans surcharge de métriques.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">Modules terminés</p>
          <p className="mt-2 font-heading text-3xl font-extrabold text-navy-500">
            {paths.reduce((sum, p) => sum + p.items.filter((i) => i.status === "completed").length, 0)}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">Compétences maîtrisées</p>
          <p className="mt-2 font-heading text-3xl font-extrabold text-navy-500">
            {skillMastery.filter((s) => s.status === "mastered").length} / {skillMastery.length}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">Temps total étudié</p>
          <p className="mt-2 font-heading text-3xl font-extrabold text-navy-500">{totalHours} h</p>
        </Card>
      </div>

      {bySubject.size === 0 ? (
        <EmptyState mood="neutral" title="Pas encore de données de maîtrise" description="Termine ta première évaluation pour voir ta progression ici." />
      ) : (
        Array.from(bySubject.entries()).map(([subjectName, skills]) => (
          <Card key={subjectName}>
            <CardHeader title={subjectName} />
            <ul className="flex flex-col gap-4">
              {skills.map((s) => (
                <li key={s.objectiveId}>
                  <ProgressBar
                    value={s.masteryLevel * 100}
                    tone={s.status === "mastered" ? "cyan" : s.status === "in_progress" ? "violet" : "coral"}
                    label={s.objectiveTitle}
                  />
                </li>
              ))}
            </ul>
          </Card>
        ))
      )}
    </div>
  );
}
