import type { QuestionType } from "@/lib/database.types";

/**
 * Pure grading logic, extracted from lib/assessments.ts so it can be unit
 * tested without a database. This is the single source of truth for how an
 * answer is marked correct — assessments.ts and practice.ts both call these.
 */

export function isChoiceAnswerCorrect(
  type: Extract<QuestionType, "single_choice" | "true_false" | "multiple_choice">,
  selectedChoiceIds: string[],
  correctChoiceIds: string[]
): boolean {
  if (type === "single_choice" || type === "true_false") {
    return selectedChoiceIds.length === 1 && correctChoiceIds.length === 1 && selectedChoiceIds[0] === correctChoiceIds[0];
  }
  // multiple_choice: exact set match required
  if (selectedChoiceIds.length !== correctChoiceIds.length) return false;
  const correctSet = new Set(correctChoiceIds);
  return selectedChoiceIds.every((id) => correctSet.has(id));
}

export function isNumericAnswerCorrect(response: number | null, answer: number | null, tolerance: number): boolean {
  if (response === null || answer === null) return false;
  return Math.abs(response - answer) <= tolerance;
}

/** Score as a 0-100 percentage from earned/total points. Returns 0 when there's nothing to grade. */
export function computeScorePercent(earnedPoints: number, totalPoints: number): number {
  if (totalPoints <= 0) return 0;
  return (earnedPoints / totalPoints) * 100;
}

/** threshold is a 0-1 fraction (e.g. 0.8 for 80%); score is a 0-100 percentage. */
export function isMasteryAchieved(scorePercent: number, thresholdFraction: number): boolean {
  return scorePercent >= thresholdFraction * 100;
}

export function computeObjectiveMasteryLevel(earnedPoints: number, totalPoints: number): number {
  if (totalPoints <= 0) return 0;
  return earnedPoints / totalPoints;
}

export type MasteryStatus = "not_started" | "in_progress" | "mastered";

export function resolveMasteryStatus(masteryLevel: number, thresholdFraction: number): MasteryStatus {
  if (masteryLevel >= thresholdFraction) return "mastered";
  if (masteryLevel > 0) return "in_progress";
  return "not_started";
}
