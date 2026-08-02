import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getAttemptSummary } from "@/lib/assessment-results";
import { Card } from "@/components/ui/card";
import { Mascot } from "@/components/ui/mascot";
import { ButtonLink } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";

export const metadata: Metadata = { title: "Résultats" };

export default async function AttemptResultsPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  const user = await requireUser();
  const summary = await getAttemptSummary(attemptId, user.id);
  if (!summary) notFound();

  const attemptsRemaining = summary.maxAttempts !== null ? summary.maxAttempts - summary.attemptNumber : null;

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <Mascot mood={summary.masteryAchieved ? "mastery" : "sad"} size={72} />

      <div>
        <h1 className="font-heading text-2xl font-extrabold text-navy-500">
          {summary.masteryAchieved ? "Maîtrise atteinte !" : "Pas encore là, mais on continue"}
        </h1>
        <p className="mt-2 text-sm text-navy-400">{summary.moduleTitle}</p>
      </div>

      <Card className="w-full">
        <ProgressBar
          value={summary.score}
          tone={summary.masteryAchieved ? "cyan" : "coral"}
          label={`Score : ${Math.round(summary.score)}% (seuil ${Math.round(summary.masteryThreshold * 100)}%)`}
        />
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm text-navy-500">
          <p>
            <span className="font-semibold">{summary.correctCount}</span> / {summary.totalCount} bonnes réponses
          </p>
          {summary.timeSpentSeconds !== null && <p>{Math.round(summary.timeSpentSeconds / 60)} min</p>}
        </div>
      </Card>

      {summary.masteryAchieved ? (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-navy-400">Bravo ! Cette compétence est validée. Ton prochain module t&apos;attend.</p>
          <ButtonLink href="/path" size="lg">
            Voir mon parcours
          </ButtonLink>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <p className="max-w-md text-sm text-navy-400">
            {attemptsRemaining === null || attemptsRemaining > 0
              ? "Regarde la correction détaillée, entraîne-toi sur les points à revoir, puis retente l'évaluation."
              : "Tu as atteint le nombre maximum de tentatives pour cette évaluation."}
          </p>
          <ButtonLink href={`/assessment/attempt/${attemptId}/review`} variant="coral" size="lg">
            Voir la correction détaillée
          </ButtonLink>
        </div>
      )}
    </div>
  );
}
