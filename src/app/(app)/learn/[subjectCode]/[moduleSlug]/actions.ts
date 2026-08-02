"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { markModuleStarted, markModuleCompleted, markLearningPathItemStarted } from "@/lib/learning";

export async function startModuleAction(moduleId: string): Promise<void> {
  const user = await requireUser();
  await markModuleStarted(user.id, moduleId);
  await markLearningPathItemStarted(user.id, moduleId);
}

export async function completeModuleContentAction(moduleId: string, subjectCode: string, moduleSlug: string): Promise<void> {
  const user = await requireUser();
  await markModuleCompleted(user.id, moduleId);
  revalidatePath(`/learn/${subjectCode}/${moduleSlug}`);
}
