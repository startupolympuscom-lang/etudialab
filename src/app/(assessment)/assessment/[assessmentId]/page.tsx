import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getAssessmentIntro } from "@/lib/assessments";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mascot } from "@/components/ui/mascot";
import { StartAttemptButton } from "./start-attempt-button";

export async function generateMetadata({ params }: { params: Promise<{ assessmentId: string }> }): Promise<Metadata> {
  const { assessmentId } = await params;
  const user = await requireUser();
  const intro = await getAssessmentIntro(assessmentId, user.id);
  return { title: intro?.title ?? "Évaluation" };
}

export default async function AssessmentIntroPage({ params }: { params: Promise<{ assessmentId: string }> }) {
  const { assessmentId } = await params;
  const user = await requireUser();
  const intro = await getAssessmentIntro(assessmentId, user.id);
  if (!intro) notFound();

  const attemptsRemaining = intro.maxAttempts !== null ? intro.maxAttempts - intro.attemptsUsed : null;
  const blocked = attemptsRemaining !== null && attemptsRemaining <= 0;

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <Mascot mood="study" size={56} />
      <div>
        <Badge tone="coral">{intro.moduleTitle}</Badge>
        <h1 className="mt-3 font-heading text-2xl font-extrabold text-navy-500">{intro.title}</h1>
      </div>

      <Card className="w-full text-left">
        <ul className="flex flex-col gap-2 text-sm text-navy-500">
          <li>• Seuil de maîtrise : {Math.round(intro.masteryThreshold * 100)}%</li>
          {intro.timeLimitMinutes && <li>• Temps limite : {intro.timeLimitMinutes} minutes</li>}
          <li>
            • Tentatives : {intro.attemptsUsed} utilisée{intro.attemptsUsed > 1 ? "s" : ""}
            {intro.maxAttempts !== null && ` sur ${intro.maxAttempts}`}
          </li>
          <li>• Tu peux naviguer entre les questions et revoir tes réponses avant de valider.</li>
          <li>• Les bonnes réponses ne sont révélées qu&apos;après la validation finale.</li>
        </ul>
      </Card>

      {blocked ? (
        <p className="text-sm font-semibold text-coral-600">
          Tu as atteint le nombre maximum de tentatives. Contacte ton encadrant pour continuer.
        </p>
      ) : (
        <StartAttemptButton assessmentId={assessmentId} />
      )}
    </div>
  );
}
