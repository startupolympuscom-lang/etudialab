"use server";

import { requireUser } from "@/lib/auth";
import {
  startPracticeAttempt,
  submitPracticeAttempt,
  type PracticeAnswerInput,
  type PracticeSubmitResult,
} from "@/lib/practice";

export async function startPracticeAttemptAction(practiceSetId: string, remediationId: string | null): Promise<string | null> {
  const user = await requireUser();
  return startPracticeAttempt(user.id, practiceSetId, remediationId);
}

export async function submitPracticeAttemptAction(
  practiceAttemptId: string,
  answers: Record<string, PracticeAnswerInput>
): Promise<PracticeSubmitResult | null> {
  const user = await requireUser();
  return submitPracticeAttempt(practiceAttemptId, user.id, answers);
}
