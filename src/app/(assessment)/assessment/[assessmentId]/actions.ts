"use server";

import { requireUser } from "@/lib/auth";
import { startOrResumeAttempt, type StartAttemptResult } from "@/lib/assessments";

export async function startOrResumeAttemptAction(assessmentId: string): Promise<StartAttemptResult> {
  const user = await requireUser();
  return startOrResumeAttempt(user.id, assessmentId);
}
