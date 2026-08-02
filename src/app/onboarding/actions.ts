"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { saveOnboardingStep, completeOnboarding } from "@/lib/onboarding";
import {
  locationStepSchema,
  levelStepSchema,
  subjectsStepSchema,
  goalsStepSchema,
  availabilityStepSchema,
  preferencesStepSchema,
} from "@/lib/validations/onboarding";

export interface OnboardingActionResult {
  error?: string;
}

export async function saveLocationStepAction(input: unknown): Promise<OnboardingActionResult> {
  const user = await requireUser("/onboarding");
  const parsed = locationStepSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  await saveOnboardingStep(user.id, "level", parsed.data);
  return {};
}

export async function saveLevelStepAction(input: unknown): Promise<OnboardingActionResult> {
  const user = await requireUser("/onboarding");
  const parsed = levelStepSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  await saveOnboardingStep(user.id, "subjects", {
    grade_id: parsed.data.grade_id,
    branch_id: parsed.data.branch_id || null,
  });
  return {};
}

export async function saveSubjectsStepAction(input: unknown): Promise<OnboardingActionResult> {
  const user = await requireUser("/onboarding");
  const parsed = subjectsStepSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  await saveOnboardingStep(user.id, "goals", { subject_confidence: parsed.data.subject_confidence });
  return {};
}

export async function saveGoalsStepAction(input: unknown): Promise<OnboardingActionResult> {
  const user = await requireUser("/onboarding");
  const parsed = goalsStepSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  await saveOnboardingStep(user.id, "availability", {
    goals: parsed.data.goals,
    difficult_topics: parsed.data.difficult_topics || null,
    target_exam_date: parsed.data.target_exam_date || null,
  });
  return {};
}

export async function saveAvailabilityStepAction(input: unknown): Promise<OnboardingActionResult> {
  const user = await requireUser("/onboarding");
  const parsed = availabilityStepSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  await saveOnboardingStep(user.id, "preferences", {
    weekly_availability_hours: parsed.data.weekly_availability_hours,
    preferred_schedule: { days: parsed.data.preferred_days, time_of_day: parsed.data.preferred_time_of_day },
  });
  return {};
}

export async function savePreferencesStepAction(input: unknown): Promise<OnboardingActionResult> {
  const user = await requireUser("/onboarding");
  const parsed = preferencesStepSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  await saveOnboardingStep(user.id, "review", parsed.data);
  return {};
}

export async function finishOnboardingAction(): Promise<OnboardingActionResult> {
  const user = await requireUser("/onboarding");
  await completeOnboarding(user.id);
  revalidatePath("/dashboard");
  return {};
}
