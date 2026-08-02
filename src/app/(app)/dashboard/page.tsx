import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import {
  getActiveLearningPaths,
  getModuleProgressMap,
  getSkillMastery,
  getPendingRemediation,
  getUpcomingAssessments,
} from "@/lib/learning";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { Mascot } from "@/components/ui/mascot";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function DashboardPage() {
  const user = await requireUser();
  const paths = await getActiveLearningPaths(user.id);

  const allItems = paths.flatMap((p) =>
    p.items.map((item) => ({
      ...item,
      subjectName: p.subjectName,
      subjectColor: p.subjectColor,
      subjectId: p.subjectId,
      subjectCode: p.subjectCode,
    }))
  );
  const moduleIdsToWatch = allItems.filter((i) => i.status === "recommended" || i.status === "in_progress").map((i) => i.moduleId);

  const [progressMap, skillMastery, remediation, upcomingAssessments] = await Promise.all([
    getModuleProgressMap(user.id),
    getSkillMastery(user.id),
    getPendingRemediation(user.id),
    getUpcomingAssessments(user.id, moduleIdsToWatch),
  ]);

  const continueItem =
    allItems.find((i) => i.status === "in_progress") ?? allItems.find((i) => i.status === "recommended") ?? null;

  const totalItems = allItems.length;
  const completedItems = allItems.filter((i) => i.status === "completed").length;
  const overallProgress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  const recentlyCompleted = allItems
    .filter((i) => i.status === "completed")
    .map((i) => ({ ...i, completedAt: progressMap.get(i.moduleId)?.completedAt ?? null }))
    .sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""))
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-navy-500">
          {user.profile?.firstName ? `Salut, ${user.profile.firstName} !` : "Ton tableau de bord"}
        </h1>
        <p className="mt-1 text-sm text-navy-400">Voici où en est ton parcours aujourd&apos;hui.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Continuer l'apprentissage" subtitle={continueItem ? continueItem.subjectName : undefined} />
          {continueItem ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Badge tone="violet">{continueItem.unitTitle}</Badge>
                <h3 className="mt-2 font-heading text-xl font-bold text-navy-500">{continueItem.moduleTitle}</h3>
                {continueItem.recommendedReason && <p className="mt-1 text-sm text-navy-400">{continueItem.recommendedReason}</p>}
              </div>
              <ButtonLink href={`/learn/${continueItem.subjectCode}/${continueItem.moduleSlug}`} size="lg">
                Continuer
              </ButtonLink>
            </div>
          ) : (
            <EmptyState
              mood="study"
              title="Ton parcours arrive bientôt"
              description="Termine ton onboarding ou reviens bientôt : de nouveaux modules sont ajoutés régulièrement."
            />
          )}
        </Card>

        <Card>
          <CardHeader title="Progression globale" />
          <ProgressBar value={overallProgress} tone="cyan" label={`${completedItems} / ${totalItems} modules`} />
          <div className="mt-4 flex items-center gap-2 text-sm text-navy-400">
            <Mascot mood="mastery" size={28} />
            Chaque module maîtrisé te rapproche de ton objectif.
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Évaluations à venir" />
          {upcomingAssessments.length === 0 ? (
            <p className="text-sm text-navy-400">Aucune évaluation en attente pour le moment.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {upcomingAssessments.map((a) => (
                <li key={a.id} className="flex items-center justify-between rounded-xl border border-navy-100 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-navy-500">{a.title}</p>
                    <p className="text-xs text-navy-400">{a.moduleTitle}</p>
                  </div>
                  <ButtonLink href={`/assessment/${a.id}`} variant="coral" size="sm">
                    Démarrer
                  </ButtonLink>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Zones à retravailler" />
          {remediation.length === 0 ? (
            <p className="text-sm text-navy-400">Rien à retravailler pour l&apos;instant — continue comme ça !</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {remediation.map((r) => (
                <li key={r.id} className="flex items-center justify-between rounded-xl border border-coral-100 bg-coral-50/40 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-navy-500">{r.objectiveTitle}</p>
                    {r.moduleTitle && <p className="text-xs text-navy-400">{r.moduleTitle}</p>}
                  </div>
                  {r.practiceSetId && (
                    <ButtonLink href={`/practice/${r.practiceSetId}?remediation=${r.id}`} variant="coral" size="sm">
                      S&apos;entraîner
                    </ButtonLink>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Maîtrise par compétence" />
          {skillMastery.length === 0 ? (
            <p className="text-sm text-navy-400">Termine ta première évaluation pour voir ta maîtrise ici.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {skillMastery.map((s) => (
                <li key={s.objectiveId}>
                  <ProgressBar
                    value={s.masteryLevel * 100}
                    tone={s.status === "mastered" ? "cyan" : "violet"}
                    label={`${s.objectiveTitle} · ${s.subjectName}`}
                  />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Modules récemment terminés" />
          {recentlyCompleted.length === 0 ? (
            <p className="text-sm text-navy-400">Pas encore de module terminé.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {recentlyCompleted.map((i) => (
                <li key={i.id} className="flex items-center justify-between text-sm">
                  <span className="text-navy-500">{i.moduleTitle}</span>
                  <Badge tone="cyan">Terminé</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="flex justify-end">
        <Link href="/path" className="focus-ring rounded text-sm font-semibold text-violet-600">
          Voir mon parcours complet →
        </Link>
      </div>
    </div>
  );
}
