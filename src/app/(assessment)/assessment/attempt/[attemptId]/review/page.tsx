import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getAttemptSummary, getAttemptReview } from "@/lib/assessment-results";
import { getPendingRemediation } from "@/lib/learning";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Correction détaillée" };

export default async function AttemptReviewPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  const user = await requireUser();
  const [summary, review, remediation] = await Promise.all([
    getAttemptSummary(attemptId, user.id),
    getAttemptReview(attemptId, user.id),
    getPendingRemediation(user.id),
  ]);
  if (!summary) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-navy-500">Correction détaillée</h1>
        <p className="mt-1 text-sm text-navy-400">{summary.moduleTitle}</p>
      </div>

      {review.length === 0 ? (
        <EmptyState mood="mastery" title="Aucune erreur à revoir" description="Toutes tes réponses auto-corrigées étaient justes." />
      ) : (
        review.map((r, i) => (
          <Card key={r.questionId}>
            <div className="mb-3 flex items-start justify-between gap-3">
              <p className="font-semibold text-navy-500">
                {i + 1}. {r.prompt}
              </p>
              {r.objectiveTitle && <Badge tone="coral">{r.objectiveTitle}</Badge>}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-coral-50 px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-wide text-coral-700">Ta réponse</p>
                <p className="mt-1 text-sm text-navy-500">{r.submittedAnswer}</p>
              </div>
              <div className="rounded-xl bg-cyan-50 px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-wide text-cyan-700">Réponse correcte</p>
                <p className="mt-1 text-sm text-navy-500">{r.correctAnswer || (r.needsManualReview ? "En cours de correction" : "")}</p>
              </div>
            </div>

            {r.methodSteps && (
              <div className="mt-3">
                <p className="text-xs font-bold uppercase tracking-wide text-navy-400">Méthode</p>
                <p className="mt-1 whitespace-pre-line text-sm text-navy-500">{r.methodSteps}</p>
              </div>
            )}

            {r.explanation && (
              <div className="mt-3">
                <p className="text-xs font-bold uppercase tracking-wide text-navy-400">Pourquoi ta réponse était incorrecte</p>
                <p className="mt-1 text-sm text-navy-500">{r.explanation}</p>
              </div>
            )}

            {r.referenceNote && <p className="mt-3 text-xs text-navy-400">📖 {r.referenceNote}</p>}
          </Card>
        ))
      )}

      {remediation.length > 0 && (
        <Card className="border-coral-200 bg-coral-50/40">
          <h2 className="font-heading text-lg font-bold text-navy-500">Entraînement ciblé recommandé</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {remediation.map((r) => (
              <li key={r.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-3">
                <span className="text-sm font-semibold text-navy-500">{r.objectiveTitle}</span>
                {r.practiceSetId ? (
                  <ButtonLink href={`/practice/${r.practiceSetId}?remediation=${r.id}`} variant="coral" size="sm">
                    S&apos;entraîner
                  </ButtonLink>
                ) : (
                  <Badge tone="neutral">Bientôt disponible</Badge>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="flex justify-center">
        <ButtonLink href={`/assessment/${summary.assessmentId}`} size="lg">
          Retenter l&apos;évaluation
        </ButtonLink>
      </div>
    </div>
  );
}
