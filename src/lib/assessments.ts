import "server-only";
import { createClient } from "@/utils/supabase/server";
import {
  asWritePayload,
  type AssessmentAttemptInsert,
  type AssessmentAttemptUpdate,
  type AttemptAnswerInsert,
  type QuestionType,
} from "@/lib/database.types";

// Same pattern as learning.ts/modules.ts — see AGENTS.md.
// Sensitive fields (is_correct, explanation, method_steps, numeric_answer,
// short_text_answer) are NEVER selected while an attempt is in_progress —
// only fetched server-side after submission, for the results/review pages.

export interface AssessmentIntro {
  id: string;
  title: string;
  moduleId: string;
  moduleTitle: string;
  masteryThreshold: number;
  maxAttempts: number | null;
  timeLimitMinutes: number | null;
  attemptsUsed: number;
}

export async function getAssessmentIntro(assessmentId: string, userId: string): Promise<AssessmentIntro | null> {
  const supabase = await createClient();
  const { data: assessment }: {
    data: {
      id: string;
      title: string;
      module_id: string;
      mastery_threshold: number;
      max_attempts: number | null;
      time_limit_minutes: number | null;
    } | null;
  } = await supabase
    .from("assessments")
    .select("id, title, module_id, mastery_threshold, max_attempts, time_limit_minutes")
    .eq("id", assessmentId)
    .eq("status", "published")
    .maybeSingle();
  if (!assessment) return null;

  const { data: moduleRow }: { data: { title: string } | null } = await supabase
    .from("modules")
    .select("title")
    .eq("id", assessment.module_id)
    .maybeSingle();

  const { data: attempts }: { data: { id: string }[] | null } = await supabase
    .from("assessment_attempts")
    .select("id")
    .eq("user_id", userId)
    .eq("assessment_id", assessmentId);

  return {
    id: assessment.id,
    title: assessment.title,
    moduleId: assessment.module_id,
    moduleTitle: moduleRow?.title ?? "",
    masteryThreshold: assessment.mastery_threshold,
    maxAttempts: assessment.max_attempts,
    timeLimitMinutes: assessment.time_limit_minutes,
    attemptsUsed: (attempts ?? []).length,
  };
}

export interface StartAttemptResult {
  attemptId?: string;
  error?: string;
}

export async function startOrResumeAttempt(userId: string, assessmentId: string): Promise<StartAttemptResult> {
  const intro = await getAssessmentIntro(assessmentId, userId);
  if (!intro) return { error: "Cette évaluation n'est plus disponible." };

  const supabase = await createClient();

  const { data: inProgress }: { data: { id: string } | null } = await supabase
    .from("assessment_attempts")
    .select("id")
    .eq("user_id", userId)
    .eq("assessment_id", assessmentId)
    .eq("status", "in_progress")
    .maybeSingle();
  if (inProgress) return { attemptId: inProgress.id };

  if (intro.maxAttempts !== null && intro.attemptsUsed >= intro.maxAttempts) {
    return { error: "Tu as atteint le nombre maximum de tentatives pour cette évaluation. Contacte ton encadrant." };
  }

  const payload: AssessmentAttemptInsert = {
    user_id: userId,
    assessment_id: assessmentId,
    attempt_number: intro.attemptsUsed + 1,
    status: "in_progress",
  };
  const { data: created, error } = await supabase.from("assessment_attempts").insert(asWritePayload(payload)).select("id").single();
  const createdRow = created as { id: string } | null;
  if (error || !createdRow) return { error: "Impossible de démarrer l'évaluation. Réessaie." };
  return { attemptId: createdRow.id };
}

export interface AttemptChoice {
  id: string;
  label: string;
}

export interface AttemptQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  points: number;
  sortOrder: number;
  choices: AttemptChoice[];
}

export interface AttemptForTaking {
  attemptId: string;
  assessmentId: string;
  assessmentTitle: string;
  timeLimitMinutes: number | null;
  questions: AttemptQuestion[];
  savedAnswers: Record<string, { selectedChoiceIds: string[]; numericResponse: number | null; textResponse: string | null }>;
}

export async function getAttemptForTaking(attemptId: string, userId: string): Promise<AttemptForTaking | null> {
  const supabase = await createClient();

  const { data: attempt }: { data: { id: string; assessment_id: string; status: string } | null } = await supabase
    .from("assessment_attempts")
    .select("id, assessment_id, status")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!attempt || attempt.status !== "in_progress") return null;

  const { data: assessment }: { data: { title: string; time_limit_minutes: number | null; shuffle_questions: boolean } | null } =
    await supabase.from("assessments").select("title, time_limit_minutes, shuffle_questions").eq("id", attempt.assessment_id).maybeSingle();
  if (!assessment) return null;

  const { data: questions }: {
    data: { id: string; type: QuestionType; prompt: string; points: number; sort_order: number }[] | null;
  } = await supabase
    .from("assessment_questions")
    .select("id, type, prompt, points, sort_order")
    .eq("assessment_id", attempt.assessment_id)
    .order("sort_order");

  const questionIds = (questions ?? []).map((q) => q.id);
  const { data: choices }: { data: { id: string; question_id: string; label: string; sort_order: number }[] | null } = await supabase
    .from("question_choices")
    .select("id, question_id, label, sort_order")
    .in("question_id", questionIds.length > 0 ? questionIds : ["00000000-0000-0000-0000-000000000000"])
    .order("sort_order");

  const { data: savedAnswerRows }: {
    data: { question_id: string; selected_choice_ids: string[]; numeric_response: number | null; text_response: string | null }[] | null;
  } = await supabase
    .from("attempt_answers")
    .select("question_id, selected_choice_ids, numeric_response, text_response")
    .eq("attempt_id", attemptId);

  let orderedQuestions = (questions ?? []).map((q) => ({
    id: q.id,
    type: q.type,
    prompt: q.prompt,
    points: q.points,
    sortOrder: q.sort_order,
    choices: (choices ?? []).filter((c) => c.question_id === q.id).map((c) => ({ id: c.id, label: c.label })),
  }));

  if (assessment.shuffle_questions) {
    orderedQuestions = shuffleDeterministically(orderedQuestions, attemptId);
  }

  const savedAnswers: AttemptForTaking["savedAnswers"] = {};
  for (const row of savedAnswerRows ?? []) {
    savedAnswers[row.question_id] = {
      selectedChoiceIds: row.selected_choice_ids,
      numericResponse: row.numeric_response,
      textResponse: row.text_response,
    };
  }

  return {
    attemptId: attempt.id,
    assessmentId: attempt.assessment_id,
    assessmentTitle: assessment.title,
    timeLimitMinutes: assessment.time_limit_minutes,
    questions: orderedQuestions,
    savedAnswers,
  };
}

function shuffleDeterministically<T>(items: T[], seed: string): T[] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (hash * 1103515245 + 12345) >>> 0;
    const j = hash % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface SaveAnswerInput {
  selectedChoiceIds?: string[];
  numericResponse?: number | null;
  textResponse?: string | null;
}

export async function saveAnswer(attemptId: string, userId: string, questionId: string, input: SaveAnswerInput): Promise<void> {
  const supabase = await createClient();
  const { data: attempt }: { data: { id: string } | null } = await supabase
    .from("assessment_attempts")
    .select("id")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .eq("status", "in_progress")
    .maybeSingle();
  if (!attempt) return;

  const payload: AttemptAnswerInsert = {
    attempt_id: attemptId,
    question_id: questionId,
    selected_choice_ids: input.selectedChoiceIds ?? [],
    numeric_response: input.numericResponse ?? null,
    text_response: input.textResponse ?? null,
  };
  await supabase.from("attempt_answers").upsert(asWritePayload(payload), { onConflict: "attempt_id,question_id" });
}

export interface SubmitAttemptResult {
  error?: string;
  masteryAchieved?: boolean;
}

interface GradableQuestion {
  id: string;
  type: QuestionType;
  points: number;
  objective_id: string | null;
  numeric_answer: number | null;
  numeric_tolerance: number | null;
  short_text_answer: string | null;
  requires_manual_review: boolean;
}

export async function submitAttempt(attemptId: string, userId: string): Promise<SubmitAttemptResult> {
  const supabase = await createClient();

  const { data: attempt }: { data: { id: string; assessment_id: string; status: string; started_at: string } | null } = await supabase
    .from("assessment_attempts")
    .select("id, assessment_id, status, started_at")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!attempt || attempt.status !== "in_progress") return { error: "Cette tentative n'est plus modifiable." };

  const { data: assessment }: { data: { module_id: string; mastery_threshold: number } | null } = await supabase
    .from("assessments")
    .select("module_id, mastery_threshold")
    .eq("id", attempt.assessment_id)
    .maybeSingle();
  if (!assessment) return { error: "Évaluation introuvable." };

  const { data: questions }: { data: GradableQuestion[] | null } = await supabase
    .from("assessment_questions")
    .select("id, type, points, objective_id, numeric_answer, numeric_tolerance, short_text_answer, requires_manual_review")
    .eq("assessment_id", attempt.assessment_id);

  const { data: choices }: { data: { id: string; question_id: string; is_correct: boolean }[] | null } = await supabase
    .from("question_choices")
    .select("id, question_id, is_correct")
    .in("question_id", (questions ?? []).map((q) => q.id));

  const { data: answers }: {
    data: { id: string; question_id: string; selected_choice_ids: string[]; numeric_response: number | null; text_response: string | null }[] | null;
  } = await supabase
    .from("attempt_answers")
    .select("id, question_id, selected_choice_ids, numeric_response, text_response")
    .eq("attempt_id", attemptId);

  const answerByQuestion = new Map((answers ?? []).map((a) => [a.question_id, a]));
  const choicesByQuestion = new Map<string, { id: string; is_correct: boolean }[]>();
  for (const c of choices ?? []) {
    const list = choicesByQuestion.get(c.question_id) ?? [];
    list.push({ id: c.id, is_correct: c.is_correct });
    choicesByQuestion.set(c.question_id, list);
  }

  let autoGradableTotal = 0;
  let autoGradableEarned = 0;
  const objectiveTotals = new Map<string, { total: number; earned: number }>();

  for (const q of questions ?? []) {
    const answer = answerByQuestion.get(q.id);
    let isCorrect: boolean | null = null;
    let pointsAwarded = 0;
    const needsManualReview = q.requires_manual_review;

    if (!needsManualReview) {
      const qChoices = choicesByQuestion.get(q.id) ?? [];
      if (q.type === "single_choice" || q.type === "true_false") {
        const correctId = qChoices.find((c) => c.is_correct)?.id;
        isCorrect = !!answer && answer.selected_choice_ids.length === 1 && answer.selected_choice_ids[0] === correctId;
      } else if (q.type === "multiple_choice") {
        const correctIds = new Set(qChoices.filter((c) => c.is_correct).map((c) => c.id));
        const selectedIds = new Set(answer?.selected_choice_ids ?? []);
        isCorrect =
          correctIds.size === selectedIds.size && Array.from(correctIds).every((id) => selectedIds.has(id));
      } else if (q.type === "numeric") {
        const tolerance = q.numeric_tolerance ?? 0;
        isCorrect =
          answer?.numeric_response !== null &&
          answer?.numeric_response !== undefined &&
          q.numeric_answer !== null &&
          Math.abs(answer.numeric_response - q.numeric_answer) <= tolerance;
      }
      pointsAwarded = isCorrect ? q.points : 0;
      autoGradableTotal += q.points;
      autoGradableEarned += pointsAwarded;

      if (q.objective_id) {
        const totals = objectiveTotals.get(q.objective_id) ?? { total: 0, earned: 0 };
        totals.total += q.points;
        totals.earned += pointsAwarded;
        objectiveTotals.set(q.objective_id, totals);
      }
    }

    if (answer) {
      const updatePayload = { is_correct: isCorrect, points_awarded: pointsAwarded, needs_manual_review: needsManualReview };
      await supabase.from("attempt_answers").update(asWritePayload(updatePayload)).eq("id", answer.id);
    }
  }

  const score = autoGradableTotal > 0 ? (autoGradableEarned / autoGradableTotal) * 100 : 0;
  const masteryAchieved = score >= assessment.mastery_threshold * 100;
  const nowIso = new Date().toISOString();
  const timeSpentSeconds = Math.max(0, Math.round((Date.now() - new Date(attempt.started_at).getTime()) / 1000));

  const attemptUpdate: AssessmentAttemptUpdate = {
    status: "graded",
    score,
    mastery_achieved: masteryAchieved,
    submitted_at: nowIso,
    graded_at: nowIso,
    time_spent_seconds: timeSpentSeconds,
  };
  await supabase.from("assessment_attempts").update(asWritePayload(attemptUpdate)).eq("id", attemptId);

  await applyMasteryResult(userId, attempt.assessment_id, assessment.module_id, attemptId, objectiveTotals, masteryAchieved, assessment.mastery_threshold);

  return { masteryAchieved };
}

async function applyMasteryResult(
  userId: string,
  assessmentId: string,
  moduleId: string,
  attemptId: string,
  objectiveTotals: Map<string, { total: number; earned: number }>,
  masteryAchieved: boolean,
  threshold: number
): Promise<void> {
  const supabase = await createClient();

  for (const [objectiveId, totals] of objectiveTotals.entries()) {
    const level = totals.total > 0 ? totals.earned / totals.total : 0;
    const status = level >= threshold ? "mastered" : "in_progress";
    const payload = { user_id: userId, objective_id: objectiveId, mastery_level: level, status, last_assessed_at: new Date().toISOString() };
    await supabase.from("skill_mastery").upsert(asWritePayload(payload), { onConflict: "user_id,objective_id" });

    if (status !== "mastered") {
      await createOrKeepRemediation(userId, attemptId, objectiveId, moduleId);
    } else {
      await resolvePendingRemediation(userId, objectiveId);
    }
  }

  if (masteryAchieved) {
    await unlockNextModule(userId, moduleId);
  }
}

async function createOrKeepRemediation(userId: string, attemptId: string, objectiveId: string, moduleId: string): Promise<void> {
  const supabase = await createClient();
  const { data: existing }: { data: { id: string } | null } = await supabase
    .from("remediation_recommendations")
    .select("id")
    .eq("user_id", userId)
    .eq("objective_id", objectiveId)
    .eq("status", "pending")
    .maybeSingle();
  if (existing) return;

  const { data: practiceSet }: { data: { id: string } | null } = await supabase
    .from("practice_sets")
    .select("id")
    .eq("objective_id", objectiveId)
    .eq("status", "published")
    .maybeSingle();

  const payload = {
    user_id: userId,
    attempt_id: attemptId,
    objective_id: objectiveId,
    module_id: moduleId,
    practice_set_id: practiceSet?.id ?? null,
  };
  await supabase.from("remediation_recommendations").insert(asWritePayload(payload));
}

async function resolvePendingRemediation(userId: string, objectiveId: string): Promise<void> {
  const supabase = await createClient();
  const payload = { status: "completed" as const, resolved_at: new Date().toISOString() };
  await supabase
    .from("remediation_recommendations")
    .update(asWritePayload(payload))
    .eq("user_id", userId)
    .eq("objective_id", objectiveId)
    .eq("status", "pending");
}

async function unlockNextModule(userId: string, moduleId: string): Promise<void> {
  const supabase = await createClient();
  const { data: paths }: { data: { id: string }[] | null } = await supabase.from("learning_paths").select("id").eq("user_id", userId);
  const pathIds = (paths ?? []).map((p) => p.id);
  if (pathIds.length === 0) return;

  const { data: item }: { data: { id: string; learning_path_id: string; sort_order: number } | null } = await supabase
    .from("learning_path_items")
    .select("id, learning_path_id, sort_order")
    .in("learning_path_id", pathIds)
    .eq("module_id", moduleId)
    .maybeSingle();
  if (!item) return;

  const completePayload = { status: "completed" as const };
  await supabase.from("learning_path_items").update(asWritePayload(completePayload)).eq("id", item.id);

  const { data: nextItem }: { data: { id: string } | null } = await supabase
    .from("learning_path_items")
    .select("id")
    .eq("learning_path_id", item.learning_path_id)
    .eq("status", "locked")
    .gt("sort_order", item.sort_order)
    .order("sort_order")
    .limit(1)
    .maybeSingle();

  if (nextItem) {
    const unlockPayload = {
      status: "recommended" as const,
      recommended_reason: "Débloqué après la maîtrise du module précédent.",
      unlocked_at: new Date().toISOString(),
    };
    await supabase.from("learning_path_items").update(asWritePayload(unlockPayload)).eq("id", nextItem.id);
  }
}
