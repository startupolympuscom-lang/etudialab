import "server-only";
import { createClient } from "@/utils/supabase/server";
import type { QuestionType } from "@/lib/database.types";

// Same pattern as assessments.ts — see AGENTS.md. These queries only ever run
// against attempts with status 'submitted'/'graded', so revealing correct
// answers/explanations here is safe (never during an active attempt).

export interface AttemptSummary {
  attemptId: string;
  assessmentId: string;
  assessmentTitle: string;
  moduleId: string;
  moduleTitle: string;
  moduleSlug: string;
  subjectCode: string;
  score: number;
  masteryThreshold: number;
  masteryAchieved: boolean;
  timeSpentSeconds: number | null;
  correctCount: number;
  totalCount: number;
  attemptNumber: number;
  maxAttempts: number | null;
}

export async function getAttemptSummary(attemptId: string, userId: string): Promise<AttemptSummary | null> {
  const supabase = await createClient();

  const { data: attempt }: {
    data: {
      id: string;
      assessment_id: string;
      status: string;
      score: number | null;
      mastery_achieved: boolean | null;
      time_spent_seconds: number | null;
      attempt_number: number;
    } | null;
  } = await supabase
    .from("assessment_attempts")
    .select("id, assessment_id, status, score, mastery_achieved, time_spent_seconds, attempt_number")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!attempt || attempt.status === "in_progress") return null;

  const { data: assessment }: {
    data: { title: string; module_id: string; mastery_threshold: number; max_attempts: number | null } | null;
  } = await supabase
    .from("assessments")
    .select("title, module_id, mastery_threshold, max_attempts")
    .eq("id", attempt.assessment_id)
    .maybeSingle();
  if (!assessment) return null;

  const { data: moduleRow }: { data: { title: string; slug: string; unit_id: string } | null } = await supabase
    .from("modules")
    .select("title, slug, unit_id")
    .eq("id", assessment.module_id)
    .maybeSingle();

  let subjectCode = "";
  if (moduleRow) {
    const { data: unit }: { data: { curriculum_id: string } | null } = await supabase
      .from("units")
      .select("curriculum_id")
      .eq("id", moduleRow.unit_id)
      .maybeSingle();
    if (unit) {
      const { data: curriculum }: { data: { subject_id: string } | null } = await supabase
        .from("curricula")
        .select("subject_id")
        .eq("id", unit.curriculum_id)
        .maybeSingle();
      if (curriculum) {
        const { data: subject }: { data: { code: string } | null } = await supabase
          .from("subjects")
          .select("code")
          .eq("id", curriculum.subject_id)
          .maybeSingle();
        subjectCode = subject?.code ?? "";
      }
    }
  }

  const { data: answers }: { data: { is_correct: boolean | null }[] | null } = await supabase
    .from("attempt_answers")
    .select("is_correct")
    .eq("attempt_id", attemptId);

  const totalCount = (answers ?? []).length;
  const correctCount = (answers ?? []).filter((a) => a.is_correct === true).length;

  return {
    attemptId: attempt.id,
    assessmentId: attempt.assessment_id,
    assessmentTitle: assessment.title,
    moduleId: assessment.module_id,
    moduleTitle: moduleRow?.title ?? "",
    moduleSlug: moduleRow?.slug ?? "",
    subjectCode,
    score: attempt.score ?? 0,
    masteryThreshold: assessment.mastery_threshold,
    masteryAchieved: attempt.mastery_achieved ?? false,
    timeSpentSeconds: attempt.time_spent_seconds,
    correctCount,
    totalCount,
    attemptNumber: attempt.attempt_number,
    maxAttempts: assessment.max_attempts,
  };
}

export interface WrongAnswerReview {
  questionId: string;
  type: QuestionType;
  prompt: string;
  submittedAnswer: string;
  correctAnswer: string;
  explanation: string | null;
  methodSteps: string | null;
  referenceNote: string | null;
  referenceLessonId: string | null;
  objectiveTitle: string | null;
  needsManualReview: boolean;
}

export async function getAttemptReview(attemptId: string, userId: string): Promise<WrongAnswerReview[]> {
  const supabase = await createClient();

  const { data: attempt }: { data: { id: string; assessment_id: string; status: string } | null } = await supabase
    .from("assessment_attempts")
    .select("id, assessment_id, status")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!attempt || attempt.status === "in_progress") return [];

  const { data: answers }: {
    data: {
      question_id: string;
      selected_choice_ids: string[];
      numeric_response: number | null;
      text_response: string | null;
      is_correct: boolean | null;
      needs_manual_review: boolean;
    }[] | null;
  } = await supabase
    .from("attempt_answers")
    .select("question_id, selected_choice_ids, numeric_response, text_response, is_correct, needs_manual_review")
    .eq("attempt_id", attemptId);

  const wrongAnswers = (answers ?? []).filter((a) => a.is_correct === false);
  if (wrongAnswers.length === 0) return [];

  const questionIds = wrongAnswers.map((a) => a.question_id);
  const { data: questions }: {
    data: {
      id: string;
      type: QuestionType;
      prompt: string;
      explanation: string | null;
      method_steps: string | null;
      reference_note: string | null;
      reference_lesson_id: string | null;
      numeric_answer: number | null;
      short_text_answer: string | null;
      objective_id: string | null;
    }[] | null;
  } = await supabase
    .from("assessment_questions")
    .select("id, type, prompt, explanation, method_steps, reference_note, reference_lesson_id, numeric_answer, short_text_answer, objective_id")
    .in("id", questionIds);

  const { data: choices }: { data: { id: string; question_id: string; label: string; is_correct: boolean }[] | null } = await supabase
    .from("question_choices")
    .select("id, question_id, label, is_correct")
    .in("question_id", questionIds);

  const objectiveIds = (questions ?? []).map((q) => q.objective_id).filter((v): v is string => !!v);
  const { data: objectives }: { data: { id: string; title: string }[] | null } = await supabase
    .from("learning_objectives")
    .select("id, title")
    .in("id", objectiveIds.length > 0 ? objectiveIds : ["00000000-0000-0000-0000-000000000000"]);

  const questionById = new Map((questions ?? []).map((q) => [q.id, q]));
  const objectiveById = new Map((objectives ?? []).map((o) => [o.id, o]));
  const choicesByQuestion = new Map<string, { id: string; label: string; is_correct: boolean }[]>();
  for (const c of choices ?? []) {
    const list = choicesByQuestion.get(c.question_id) ?? [];
    list.push(c);
    choicesByQuestion.set(c.question_id, list);
  }

  return wrongAnswers.map((answer) => {
    const q = questionById.get(answer.question_id);
    const qChoices = choicesByQuestion.get(answer.question_id) ?? [];

    let submittedAnswer = "(aucune réponse)";
    let correctAnswer = "";

    if (q?.type === "numeric") {
      submittedAnswer = answer.numeric_response !== null ? String(answer.numeric_response) : "(aucune réponse)";
      correctAnswer = q.numeric_answer !== null ? String(q.numeric_answer) : "";
    } else if (q?.type === "short_text") {
      submittedAnswer = answer.text_response || "(aucune réponse)";
      correctAnswer = q.short_text_answer ?? "";
    } else {
      const selected = qChoices.filter((c) => answer.selected_choice_ids.includes(c.id));
      submittedAnswer = selected.length > 0 ? selected.map((c) => c.label).join(", ") : "(aucune réponse)";
      correctAnswer = qChoices
        .filter((c) => c.is_correct)
        .map((c) => c.label)
        .join(", ");
    }

    return {
      questionId: answer.question_id,
      type: q?.type ?? "single_choice",
      prompt: q?.prompt ?? "",
      submittedAnswer,
      correctAnswer,
      explanation: q?.explanation ?? null,
      methodSteps: q?.method_steps ?? null,
      referenceNote: q?.reference_note ?? null,
      referenceLessonId: q?.reference_lesson_id ?? null,
      objectiveTitle: q?.objective_id ? objectiveById.get(q.objective_id)?.title ?? null : null,
      needsManualReview: answer.needs_manual_review,
    };
  });
}
