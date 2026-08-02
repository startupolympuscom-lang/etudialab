import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getAttemptForTaking } from "@/lib/assessments";
import { AttemptRunner } from "./attempt-runner";

export const metadata: Metadata = { title: "Évaluation en cours" };

export default async function AttemptPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  const user = await requireUser();
  const attempt = await getAttemptForTaking(attemptId, user.id);
  if (!attempt) {
    // Already submitted or invalid — send them to the results page instead of a dead end.
    redirect(`/assessment/attempt/${attemptId}/results`);
  }
  if (attempt.questions.length === 0) notFound();

  return <AttemptRunner attempt={attempt} />;
}
