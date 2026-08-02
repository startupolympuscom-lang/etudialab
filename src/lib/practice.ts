import "server-only";
import { createClient } from "@/utils/supabase/server";
import { asWritePayload, type PracticeAttemptInsert, type QuestionType } from "@/lib/database.types";

// Same pattern as assessments.ts — see AGENTS.md.

export interface PracticeSetIntro {
  id: string;
  title: string;
  description: string | null;
  objectiveTitle: string;
}

export async function getPracticeSetIntro(practiceSetId: string): Promise<PracticeSetIntro | null> {
  const supabase = await createClient();
  const { data: set }: { data: { id: string; title: string; description: string | null; objective_id: string } | null } =
    await supabase
      .from("practice_sets")
      .select("id, title, description, objective_id")
      .eq("id", practiceSetId)
      .eq("status", "published")
      .maybeSingle();
  if (!set) return null;

  const { data: objective }: { data: { title: string } | null } = await supabase
    .from("learning_objectives")
    .select("title")
    .eq("id", set.objective_id)
    .maybeSingle();

  return { id: set.id, title: set.title, description: set.description, objectiveTitle: objective?.title ?? "" };
}

export interface PracticeChoice {
  id: string;
  label: string;
}
export interface PracticeQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  choices: PracticeChoice[];
}

export async function getPracticeQuestions(practiceSetId: string): Promise<PracticeQuestion[]> {
  const supabase = await createClient();
  const { data: links }: { data: { question_id: string; sort_order: number }[] | null } = await supabase
    .from("practice_set_questions")
    .select("question_id, sort_order")
    .eq("practice_set_id", practiceSetId)
    .order("sort_order");
  const questionIds = (links ?? []).map((l) => l.question_id);
  if (questionIds.length === 0) return [];

  const { data: questions }: { data: { id: string; type: QuestionType; prompt: string }[] | null } = await supabase
    .from("assessment_questions")
    .select("id, type, prompt")
    .in("id", questionIds);

  const { data: choices }: { data: { id: string; question_id: string; label: string; sort_order: number }[] | null } = await supabase
    .from("question_choices")
    .select("id, question_id, label, sort_order")
    .in("question_id", questionIds)
    .order("sort_order");

  const order = new Map((links ?? []).map((l) => [l.question_id, l.sort_order]));
  const questionsList = (questions ?? [])
    .map((q) => ({
      id: q.id,
      type: q.type,
      prompt: q.prompt,
      choices: (choices ?? []).filter((c) => c.question_id === q.id).map((c) => ({ id: c.id, label: c.label })),
    }))
    .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));

  return questionsList;
}

export async function startPracticeAttempt(userId: string, practiceSetId: string, remediationId: string | null): Promise<string | null> {
  const supabase = await createClient();
  const payload: PracticeAttemptInsert = { user_id: userId, practice_set_id: practiceSetId, remediation_id: remediationId };
  const { data, error } = await supabase.from("practice_attempts").insert(asWritePayload(payload)).select("id").single();
  const row = data as { id: string } | null;
  if (error || !row) return null;
  return row.id;
}

export interface PracticeAnswerInput {
  selectedChoiceIds?: string[];
  numericResponse?: number | null;
  textResponse?: string | null;
}

export interface PracticeSubmitResultItem {
  questionId: string;
  isCorrect: boolean | null;
  correctLabel: string;
}

export interface PracticeSubmitResult {
  score: number;
  items: PracticeSubmitResultItem[];
}

export async function submitPracticeAttempt(
  practiceAttemptId: string,
  userId: string,
  answers: Record<string, PracticeAnswerInput>
): Promise<PracticeSubmitResult | null> {
  const supabase = await createClient();

  const { data: attempt }: { data: { id: string; practice_set_id: string; remediation_id: string | null; status: string } | null } =
    await supabase
      .from("practice_attempts")
      .select("id, practice_set_id, remediation_id, status")
      .eq("id", practiceAttemptId)
      .eq("user_id", userId)
      .maybeSingle();
  if (!attempt || attempt.status !== "in_progress") return null;

  const questions = await getPracticeQuestions(attempt.practice_set_id);
  const questionIds = questions.map((q) => q.id);

  const { data: fullQuestions }: {
    data: { id: string; type: QuestionType; numeric_answer: number | null; numeric_tolerance: number | null }[] | null;
  } = await supabase.from("assessment_questions").select("id, type, numeric_answer, numeric_tolerance").in("id", questionIds);

  const { data: choices }: { data: { id: string; question_id: string; label: string; is_correct: boolean }[] | null } = await supabase
    .from("question_choices")
    .select("id, question_id, label, is_correct")
    .in("question_id", questionIds);

  const choicesByQuestion = new Map<string, { id: string; label: string; is_correct: boolean }[]>();
  for (const c of choices ?? []) {
    const list = choicesByQuestion.get(c.question_id) ?? [];
    list.push(c);
    choicesByQuestion.set(c.question_id, list);
  }
  const fullById = new Map((fullQuestions ?? []).map((q) => [q.id, q]));

  let earned = 0;
  const items: PracticeSubmitResultItem[] = [];

  for (const q of questions) {
    const full = fullById.get(q.id);
    const answer = answers[q.id];
    const qChoices = choicesByQuestion.get(q.id) ?? [];
    let isCorrect: boolean | null = null;

    if (full?.type === "single_choice" || full?.type === "true_false") {
      const correctId = qChoices.find((c) => c.is_correct)?.id;
      isCorrect = !!answer && answer.selectedChoiceIds?.length === 1 && answer.selectedChoiceIds[0] === correctId;
    } else if (full?.type === "multiple_choice") {
      const correctIds = new Set(qChoices.filter((c) => c.is_correct).map((c) => c.id));
      const selectedIds = new Set(answer?.selectedChoiceIds ?? []);
      isCorrect = correctIds.size === selectedIds.size && Array.from(correctIds).every((id) => selectedIds.has(id));
    } else if (full?.type === "numeric") {
      const tolerance = full.numeric_tolerance ?? 0;
      isCorrect =
        answer?.numericResponse !== null &&
        answer?.numericResponse !== undefined &&
        full.numeric_answer !== null &&
        Math.abs(answer.numericResponse - full.numeric_answer) <= tolerance;
    }

    if (isCorrect) earned += 1;

    const answerPayload = {
      practice_attempt_id: practiceAttemptId,
      question_id: q.id,
      selected_choice_ids: answer?.selectedChoiceIds ?? [],
      numeric_response: answer?.numericResponse ?? null,
      text_response: answer?.textResponse ?? null,
      is_correct: isCorrect,
    };
    await supabase.from("practice_attempt_answers").insert(asWritePayload(answerPayload));

    items.push({
      questionId: q.id,
      isCorrect,
      correctLabel: qChoices
        .filter((c) => c.is_correct)
        .map((c) => c.label)
        .join(", "),
    });
  }

  const score = questions.length > 0 ? (earned / questions.length) * 100 : 0;

  const attemptUpdate = { status: "graded" as const, score, submitted_at: new Date().toISOString() };
  await supabase.from("practice_attempts").update(asWritePayload(attemptUpdate)).eq("id", practiceAttemptId);

  if (attempt.remediation_id) {
    const remediationUpdate = { status: "in_progress" as const };
    await supabase
      .from("remediation_recommendations")
      .update(asWritePayload(remediationUpdate))
      .eq("id", attempt.remediation_id)
      .eq("status", "pending");
  }

  return { score, items };
}
