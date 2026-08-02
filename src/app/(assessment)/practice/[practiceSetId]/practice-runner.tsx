"use client";

import { useState, useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { Mascot } from "@/components/ui/mascot";
import type { PracticeQuestion } from "@/lib/practice";
import { startPracticeAttemptAction, submitPracticeAttemptAction } from "./actions";

interface AnswerState {
  selectedChoiceIds: string[];
  numericResponse: number | null;
}

export function PracticeRunner({
  practiceSetId,
  remediationId,
  questions,
}: {
  practiceSetId: string;
  remediationId: string | null;
  questions: PracticeQuestion[];
}) {
  const [answers, setAnswers] = useState<Record<string, AnswerState>>(() =>
    Object.fromEntries(questions.map((q) => [q.id, { selectedChoiceIds: [], numericResponse: null }]))
  );
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [result, setResult] = useState<{ score: number; items: { questionId: string; isCorrect: boolean | null; correctLabel: string }[] } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function update(questionId: string, patch: Partial<AnswerState>) {
    setAnswers((prev) => ({ ...prev, [questionId]: { ...prev[questionId], ...patch } }));
  }

  function handleSubmit() {
    setError(null);
    startTransition(async () => {
      let currentAttemptId = attemptId;
      if (!currentAttemptId) {
        currentAttemptId = await startPracticeAttemptAction(practiceSetId, remediationId);
        if (!currentAttemptId) {
          setError("Impossible de démarrer l'entraînement.");
          return;
        }
        setAttemptId(currentAttemptId);
      }
      const res = await submitPracticeAttemptAction(currentAttemptId, answers);
      if (!res) {
        setError("Une erreur est survenue.");
        return;
      }
      setResult(res);
    });
  }

  if (result) {
    return (
      <Card className="flex flex-col items-center gap-4 text-center">
        <Mascot mood={result.score >= 70 ? "mastery" : "practice"} size={56} />
        <h2 className="font-heading text-xl font-bold text-navy-500">Score : {Math.round(result.score)}%</h2>
        <ul className="w-full text-left">
          {questions.map((q, i) => {
            const item = result.items.find((r) => r.questionId === q.id);
            return (
              <li key={q.id} className="flex items-center justify-between border-b border-navy-100 py-2 text-sm">
                <span className="text-navy-500">
                  {i + 1}. {q.prompt}
                </span>
                <span className={item?.isCorrect ? "font-semibold text-cyan-700" : "font-semibold text-coral-600"}>
                  {item?.isCorrect ? "✓" : "✗"}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="text-sm text-navy-400">
          Quand tu te sens prêt·e, retourne à ton parcours pour retenter l&apos;évaluation et prouver ta maîtrise.
        </p>
        <ButtonLink href="/path" size="lg">
          Retourner à mon parcours
        </ButtonLink>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {error && <Alert tone="error">{error}</Alert>}
      {questions.map((q, i) => (
        <Card key={q.id}>
          <p className="mb-4 font-semibold text-navy-500">
            {i + 1}. {q.prompt}
          </p>
          {q.type === "numeric" ? (
            <input
              type="number"
              step="any"
              className="focus-ring h-11 w-full max-w-xs rounded-xl border border-navy-100 px-4 text-sm"
              value={answers[q.id]?.numericResponse ?? ""}
              onChange={(e) => update(q.id, { numericResponse: e.target.value === "" ? null : Number(e.target.value) })}
            />
          ) : (
            <div className="flex flex-col gap-2">
              {q.choices.map((choice) => (
                <label
                  key={choice.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
                    answers[q.id]?.selectedChoiceIds[0] === choice.id ? "border-violet-500 bg-violet-50" : "border-navy-100"
                  }`}
                >
                  <input
                    type="radio"
                    name={q.id}
                    className="h-4 w-4"
                    checked={answers[q.id]?.selectedChoiceIds[0] === choice.id}
                    onChange={() => update(q.id, { selectedChoiceIds: [choice.id] })}
                  />
                  {choice.label}
                </label>
              ))}
            </div>
          )}
        </Card>
      ))}
      <Button size="lg" disabled={isPending} onClick={handleSubmit} className="self-center">
        {isPending ? "Correction…" : "Valider mes réponses"}
      </Button>
    </div>
  );
}
