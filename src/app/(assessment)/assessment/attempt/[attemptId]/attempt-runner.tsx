"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { AttemptForTaking } from "@/lib/assessments";
import { saveAnswerAction, submitAttemptAction } from "./actions";

interface AnswerState {
  selectedChoiceIds: string[];
  numericResponse: number | null;
  textResponse: string | null;
}

function emptyAnswer(): AnswerState {
  return { selectedChoiceIds: [], numericResponse: null, textResponse: null };
}

function isAnswered(a: AnswerState | undefined): boolean {
  if (!a) return false;
  return a.selectedChoiceIds.length > 0 || a.numericResponse !== null || (a.textResponse?.trim().length ?? 0) > 0;
}

export function AttemptRunner({ attempt }: { attempt: AttemptForTaking }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, AnswerState>>(() => {
    const initial: Record<string, AnswerState> = {};
    for (const q of attempt.questions) {
      const saved = attempt.savedAnswers[q.id];
      initial[q.id] = saved ?? emptyAnswer();
    }
    return initial;
  });
  const [index, setIndex] = useState(0); // questions.length === review step
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const totalSteps = attempt.questions.length + 1;
  const onReview = index === attempt.questions.length;
  const question = onReview ? null : attempt.questions[index];
  const answeredCount = useMemo(() => attempt.questions.filter((q) => isAnswered(answers[q.id])).length, [answers, attempt.questions]);

  function updateAnswer(questionId: string, patch: Partial<AnswerState>) {
    setAnswers((prev) => {
      const next = { ...prev, [questionId]: { ...prev[questionId], ...patch } };
      const toSave = next[questionId];
      void saveAnswerAction(attempt.attemptId, questionId, {
        selectedChoiceIds: toSave.selectedChoiceIds,
        numericResponse: toSave.numericResponse,
        textResponse: toSave.textResponse,
      });
      return next;
    });
  }

  function handleSubmit() {
    setError(null);
    startTransition(async () => {
      const result = await submitAttemptAction(attempt.attemptId);
      if (result.error) {
        setError(result.error);
        return;
      }
      router.push(`/assessment/attempt/${attempt.attemptId}/results`);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-xl font-bold text-navy-500">{attempt.assessmentTitle}</h1>
        <ProgressBar
          value={((index + 1) / totalSteps) * 100}
          tone="coral"
          label={onReview ? "Vérification finale" : `Question ${index + 1} / ${attempt.questions.length}`}
          className="mt-3"
        />
      </div>

      <nav aria-label="Navigation des questions" className="flex flex-wrap gap-2">
        {attempt.questions.map((q, i) => (
          <button
            key={q.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-current={i === index}
            className={`focus-ring h-8 w-8 rounded-full text-xs font-bold transition-colors ${
              i === index
                ? "bg-navy-500 text-white"
                : isAnswered(answers[q.id])
                  ? "bg-cyan-100 text-cyan-700"
                  : "bg-cloud-100 text-navy-400"
            }`}
          >
            {i + 1}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setIndex(attempt.questions.length)}
          aria-current={onReview}
          className={`focus-ring rounded-full px-3 text-xs font-bold ${onReview ? "bg-navy-500 text-white" : "bg-cloud-100 text-navy-400"}`}
        >
          Vérifier
        </button>
      </nav>

      {error && <Alert tone="error">{error}</Alert>}

      {!onReview && question && (
        <Card>
          <p className="mb-5 text-base font-semibold text-navy-500">{question.prompt}</p>
          <QuestionInput question={question} answer={answers[question.id]} onChange={(patch) => updateAnswer(question.id, patch)} />
        </Card>
      )}

      {onReview && (
        <Card>
          <h2 className="mb-4 font-heading text-lg font-bold text-navy-500">Vérifie tes réponses</h2>
          <ul className="flex flex-col gap-2">
            {attempt.questions.map((q, i) => (
              <li key={q.id} className="flex items-center justify-between rounded-xl border border-navy-100 px-4 py-3">
                <span className="text-sm text-navy-500">
                  {i + 1}. {q.prompt.slice(0, 60)}
                  {q.prompt.length > 60 ? "…" : ""}
                </span>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-semibold ${isAnswered(answers[q.id]) ? "text-cyan-700" : "text-coral-600"}`}>
                    {isAnswered(answers[q.id]) ? "Répondu" : "Sans réponse"}
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => setIndex(i)} type="button">
                    Modifier
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-navy-400">
            {answeredCount} / {attempt.questions.length} questions répondues. Une fois validée, l&apos;évaluation ne peut plus être
            modifiée.
          </p>
        </Card>
      )}

      <div className="flex items-center justify-between">
        <Button variant="ghost" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))} type="button">
          Précédent
        </Button>
        {onReview ? (
          <Button variant="coral" size="lg" disabled={isPending} onClick={handleSubmit} type="button">
            {isPending ? "Validation…" : "Valider définitivement"}
          </Button>
        ) : (
          <Button onClick={() => setIndex((i) => Math.min(totalSteps - 1, i + 1))} type="button">
            {index === attempt.questions.length - 1 ? "Vérifier mes réponses" : "Suivant"}
          </Button>
        )}
      </div>
    </div>
  );
}

function QuestionInput({
  question,
  answer,
  onChange,
}: {
  question: AttemptForTaking["questions"][number];
  answer: AnswerState;
  onChange: (patch: Partial<AnswerState>) => void;
}) {
  if (question.type === "single_choice" || question.type === "true_false") {
    return (
      <div className="flex flex-col gap-2">
        {question.choices.map((choice) => (
          <label
            key={choice.id}
            className={`focus-within:ring-2 focus-within:ring-violet-500 flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
              answer.selectedChoiceIds[0] === choice.id ? "border-violet-500 bg-violet-50" : "border-navy-100"
            }`}
          >
            <input
              type="radio"
              name={question.id}
              className="h-4 w-4"
              checked={answer.selectedChoiceIds[0] === choice.id}
              onChange={() => onChange({ selectedChoiceIds: [choice.id] })}
            />
            {choice.label}
          </label>
        ))}
      </div>
    );
  }

  if (question.type === "multiple_choice") {
    return (
      <div className="flex flex-col gap-2">
        {question.choices.map((choice) => {
          const checked = answer.selectedChoiceIds.includes(choice.id);
          return (
            <label
              key={choice.id}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
                checked ? "border-violet-500 bg-violet-50" : "border-navy-100"
              }`}
            >
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={checked}
                onChange={(e) =>
                  onChange({
                    selectedChoiceIds: e.target.checked
                      ? [...answer.selectedChoiceIds, choice.id]
                      : answer.selectedChoiceIds.filter((id) => id !== choice.id),
                  })
                }
              />
              {choice.label}
            </label>
          );
        })}
      </div>
    );
  }

  if (question.type === "numeric") {
    return (
      <input
        type="number"
        step="any"
        className="focus-ring h-12 w-full max-w-xs rounded-xl border border-navy-100 px-4 text-base"
        value={answer.numericResponse ?? ""}
        onChange={(e) => onChange({ numericResponse: e.target.value === "" ? null : Number(e.target.value) })}
      />
    );
  }

  return (
    <textarea
      rows={4}
      className="focus-ring w-full rounded-xl border border-navy-100 px-4 py-3 text-sm"
      value={answer.textResponse ?? ""}
      onChange={(e) => onChange({ textResponse: e.target.value })}
    />
  );
}
