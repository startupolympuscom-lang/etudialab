"use server";

import { requireUser } from "@/lib/auth";
import { saveAnswer, submitAttempt, type SaveAnswerInput, type SubmitAttemptResult } from "@/lib/assessments";

export async function saveAnswerAction(attemptId: string, questionId: string, input: SaveAnswerInput): Promise<void> {
  const user = await requireUser();
  await saveAnswer(attemptId, user.id, questionId, input);
}

export async function submitAttemptAction(attemptId: string): Promise<SubmitAttemptResult> {
  const user = await requireUser();
  return submitAttempt(attemptId, user.id);
}
