"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Mascot } from "@/components/ui/mascot";
import type { OnboardingResponseRow } from "@/lib/database.types";
import type { AcademicSystemOption, SubjectOption } from "@/lib/content";
import {
  GOAL_OPTIONS,
  DAY_OPTIONS,
  locationStepSchema,
  levelStepSchema,
  subjectsStepSchema,
  goalsStepSchema,
  availabilityStepSchema,
  preferencesStepSchema,
} from "@/lib/validations/onboarding";
import {
  saveLocationStepAction,
  saveLevelStepAction,
  saveSubjectsStepAction,
  saveGoalsStepAction,
  saveAvailabilityStepAction,
  savePreferencesStepAction,
  finishOnboardingAction,
} from "./actions";

interface GradeOption {
  id: string;
  code: string;
  name: string;
  academic_system_id: string;
}
interface BranchOption {
  id: string;
  code: string;
  name: string;
  grade_id: string;
}

const STEP_KEYS = ["location", "level", "subjects", "goals", "availability", "preferences", "review"] as const;
const STEP_TITLES = [
  "Ton pays et ton système éducatif",
  "Ton niveau et ta filière",
  "Tes matières",
  "Tes objectifs",
  "Tes disponibilités",
  "Tes préférences",
  "On récapitule",
];

interface FormData {
  country: string;
  academic_system_id: string;
  grade_id: string;
  branch_id: string;
  subject_confidence: Record<string, number>;
  goals: string[];
  difficult_topics: string;
  target_exam_date: string;
  weekly_availability_hours: number;
  preferred_days: string[];
  preferred_time_of_day: "morning" | "afternoon" | "evening";
  preferred_language: "fr" | "ar" | "en";
  diagnostic_consent: boolean;
}

function initialFormData(state: OnboardingResponseRow | null, defaultSystemId: string): FormData {
  return {
    country: state?.country ?? "Maroc",
    academic_system_id: state?.academic_system_id ?? defaultSystemId,
    grade_id: state?.grade_id ?? "",
    branch_id: state?.branch_id ?? "",
    subject_confidence: state?.subject_confidence ?? {},
    goals: state?.goals ?? [],
    difficult_topics: state?.difficult_topics ?? "",
    target_exam_date: state?.target_exam_date ?? "",
    weekly_availability_hours: state?.weekly_availability_hours ?? 5,
    preferred_days: state?.preferred_schedule?.days ?? [],
    preferred_time_of_day: (state?.preferred_schedule?.time_of_day as FormData["preferred_time_of_day"]) || "evening",
    preferred_language: state?.preferred_language ?? "fr",
    diagnostic_consent: state?.diagnostic_consent ?? false,
  };
}

export function OnboardingWizard({
  initialState,
  academicSystems,
  grades,
  branches,
  subjects,
  firstName,
}: {
  initialState: OnboardingResponseRow | null;
  academicSystems: AcademicSystemOption[];
  grades: GradeOption[];
  branches: BranchOption[];
  subjects: SubjectOption[];
  firstName: string | null;
}) {
  const router = useRouter();
  const defaultSystemId = academicSystems[0]?.id ?? "";
  const [data, setData] = useState<FormData>(() => initialFormData(initialState, defaultSystemId));
  const [stepIndex, setStepIndex] = useState(() => {
    const idx = STEP_KEYS.indexOf((initialState?.current_step as (typeof STEP_KEYS)[number]) ?? "location");
    return idx >= 0 ? idx : 0;
  });
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const availableGrades = useMemo(
    () => grades.filter((g) => g.academic_system_id === data.academic_system_id),
    [grades, data.academic_system_id]
  );
  const availableBranches = useMemo(() => branches.filter((b) => b.grade_id === data.grade_id), [branches, data.grade_id]);

  const progressPercent = ((stepIndex + 1) / STEP_TITLES.length) * 100;

  function goNext() {
    setStepIndex((i) => Math.min(i + 1, STEP_TITLES.length - 1));
  }
  function goBack() {
    setError(null);
    setStepIndex((i) => Math.max(i - 1, 0));
  }

  function handleNext() {
    setError(null);

    if (stepIndex === 0) {
      const parsed = locationStepSchema.safeParse({ country: data.country, academic_system_id: data.academic_system_id });
      if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Formulaire invalide");
      startTransition(async () => {
        const result = await saveLocationStepAction(parsed.data);
        if (result.error) return setError(result.error);
        goNext();
      });
      return;
    }

    if (stepIndex === 1) {
      const parsed = levelStepSchema.safeParse({ grade_id: data.grade_id, branch_id: data.branch_id });
      if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Formulaire invalide");
      startTransition(async () => {
        const result = await saveLevelStepAction(parsed.data);
        if (result.error) return setError(result.error);
        goNext();
      });
      return;
    }

    if (stepIndex === 2) {
      const parsed = subjectsStepSchema.safeParse({ subject_confidence: data.subject_confidence });
      if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Formulaire invalide");
      startTransition(async () => {
        const result = await saveSubjectsStepAction(parsed.data);
        if (result.error) return setError(result.error);
        goNext();
      });
      return;
    }

    if (stepIndex === 3) {
      const parsed = goalsStepSchema.safeParse({
        goals: data.goals,
        difficult_topics: data.difficult_topics,
        target_exam_date: data.target_exam_date,
      });
      if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Formulaire invalide");
      startTransition(async () => {
        const result = await saveGoalsStepAction(parsed.data);
        if (result.error) return setError(result.error);
        goNext();
      });
      return;
    }

    if (stepIndex === 4) {
      const parsed = availabilityStepSchema.safeParse({
        weekly_availability_hours: data.weekly_availability_hours,
        preferred_days: data.preferred_days,
        preferred_time_of_day: data.preferred_time_of_day,
      });
      if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Formulaire invalide");
      startTransition(async () => {
        const result = await saveAvailabilityStepAction(parsed.data);
        if (result.error) return setError(result.error);
        goNext();
      });
      return;
    }

    if (stepIndex === 5) {
      const parsed = preferencesStepSchema.safeParse({
        preferred_language: data.preferred_language,
        diagnostic_consent: data.diagnostic_consent,
      });
      if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Formulaire invalide");
      startTransition(async () => {
        const result = await savePreferencesStepAction(parsed.data);
        if (result.error) return setError(result.error);
        goNext();
      });
    }
  }

  function handleFinish() {
    setError(null);
    startTransition(async () => {
      const result = await finishOnboardingAction();
      if (result.error) return setError(result.error);
      router.push("/dashboard");
      router.refresh();
    });
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mb-6 flex items-center gap-4">
        <Mascot mood="study" size={44} />
        <div>
          <p className="text-sm font-semibold text-navy-400">
            {firstName ? `Bienvenue, ${firstName} !` : "Bienvenue sur EtudiaLab !"}
          </p>
          <h1 className="font-heading text-xl font-bold text-navy-500">{STEP_TITLES[stepIndex]}</h1>
        </div>
      </div>

      <ProgressBar value={progressPercent} tone="violet" className="mb-6" />

      <Card>
        {error && <Alert tone="error" className="mb-4">{error}</Alert>}

        {stepIndex === 0 && (
          <div className="flex flex-col gap-4">
            <Field label="Pays">
              <input
                className={inputCls}
                value={data.country}
                onChange={(e) => setData((d) => ({ ...d, country: e.target.value }))}
              />
            </Field>
            <Field label="Système éducatif">
              <select
                className={inputCls}
                value={data.academic_system_id}
                onChange={(e) => setData((d) => ({ ...d, academic_system_id: e.target.value, grade_id: "", branch_id: "" }))}
              >
                {academicSystems.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        )}

        {stepIndex === 1 && (
          <div className="flex flex-col gap-4">
            <Field label="Niveau">
              <select
                className={inputCls}
                value={data.grade_id}
                onChange={(e) => setData((d) => ({ ...d, grade_id: e.target.value, branch_id: "" }))}
              >
                <option value="">Choisir un niveau…</option>
                {availableGrades.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </Field>
            {availableBranches.length > 0 && (
              <Field label="Filière (optionnel)">
                <select className={inputCls} value={data.branch_id} onChange={(e) => setData((d) => ({ ...d, branch_id: e.target.value }))}>
                  <option value="">Aucune filière spécifique</option>
                  {availableBranches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </div>
        )}

        {stepIndex === 2 && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-navy-400">Choisis tes matières et indique ton niveau de confiance (1 = débutant, 5 = confiant).</p>
            {subjects.map((subject) => {
              const selected = subject.id in data.subject_confidence;
              return (
                <div key={subject.id} className="flex items-center justify-between rounded-xl border border-navy-100 px-4 py-3">
                  <label className="flex items-center gap-2 text-sm font-semibold text-navy-500">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-navy-200"
                      checked={selected}
                      onChange={(e) =>
                        setData((d) => {
                          const next = { ...d.subject_confidence };
                          if (e.target.checked) next[subject.id] = 3;
                          else delete next[subject.id];
                          return { ...d, subject_confidence: next };
                        })
                      }
                    />
                    {subject.name}
                  </label>
                  {selected && (
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <button
                          key={level}
                          type="button"
                          aria-label={`Confiance ${level} sur 5`}
                          aria-pressed={data.subject_confidence[subject.id] === level}
                          onClick={() =>
                            setData((d) => ({ ...d, subject_confidence: { ...d.subject_confidence, [subject.id]: level } }))
                          }
                          className={`focus-ring h-7 w-7 rounded-full text-xs font-bold ${
                            data.subject_confidence[subject.id] === level ? "bg-violet-500 text-white" : "bg-cloud-100 text-navy-400"
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {stepIndex === 3 && (
          <div className="flex flex-col gap-4">
            <Field label="Tes objectifs">
              <div className="flex flex-col gap-2">
                {GOAL_OPTIONS.map((g) => (
                  <label key={g.value} className="flex items-center gap-2 text-sm text-navy-500">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-navy-200"
                      checked={data.goals.includes(g.value)}
                      onChange={(e) =>
                        setData((d) => ({
                          ...d,
                          goals: e.target.checked ? [...d.goals, g.value] : d.goals.filter((v) => v !== g.value),
                        }))
                      }
                    />
                    {g.label}
                  </label>
                ))}
              </div>
            </Field>
            <Field label="Notions difficiles (optionnel)">
              <textarea
                className={textareaCls}
                rows={3}
                value={data.difficult_topics}
                onChange={(e) => setData((d) => ({ ...d, difficult_topics: e.target.value }))}
              />
            </Field>
            <Field label="Date d'examen visée (optionnel)">
              <input
                type="date"
                className={inputCls}
                value={data.target_exam_date}
                onChange={(e) => setData((d) => ({ ...d, target_exam_date: e.target.value }))}
              />
            </Field>
          </div>
        )}

        {stepIndex === 4 && (
          <div className="flex flex-col gap-4">
            <Field label="Heures disponibles par semaine">
              <input
                type="number"
                min={0}
                max={80}
                className={inputCls}
                value={data.weekly_availability_hours}
                onChange={(e) => setData((d) => ({ ...d, weekly_availability_hours: Number(e.target.value) }))}
              />
            </Field>
            <Field label="Jours préférés">
              <div className="flex flex-wrap gap-2">
                {DAY_OPTIONS.map((day) => {
                  const active = data.preferred_days.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setData((d) => ({
                          ...d,
                          preferred_days: active ? d.preferred_days.filter((v) => v !== day.value) : [...d.preferred_days, day.value],
                        }))
                      }
                      className={`focus-ring rounded-full px-3 py-1.5 text-xs font-semibold ${
                        active ? "bg-violet-500 text-white" : "bg-cloud-100 text-navy-400"
                      }`}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
            </Field>
            <Field label="Moment préféré">
              <select
                className={inputCls}
                value={data.preferred_time_of_day}
                onChange={(e) => setData((d) => ({ ...d, preferred_time_of_day: e.target.value as FormData["preferred_time_of_day"] }))}
              >
                <option value="morning">Matin</option>
                <option value="afternoon">Après-midi</option>
                <option value="evening">Soir</option>
              </select>
            </Field>
          </div>
        )}

        {stepIndex === 5 && (
          <div className="flex flex-col gap-4">
            <Field label="Langue préférée">
              <select
                className={inputCls}
                value={data.preferred_language}
                onChange={(e) => setData((d) => ({ ...d, preferred_language: e.target.value as FormData["preferred_language"] }))}
              >
                <option value="fr">Français</option>
                <option value="ar">العربية</option>
                <option value="en">English</option>
              </select>
            </Field>
            <label className="flex items-start gap-2 text-sm text-navy-500">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-navy-200"
                checked={data.diagnostic_consent}
                onChange={(e) => setData((d) => ({ ...d, diagnostic_consent: e.target.checked }))}
              />
              J&apos;accepte de passer une évaluation de diagnostic pour affiner mon parcours personnalisé.
            </label>
          </div>
        )}

        {stepIndex === 6 && (
          <div className="flex flex-col items-center gap-4 text-center">
            <Mascot mood="mastery" size={56} />
            <p className="text-sm text-navy-400">
              Merci ! On construit ton parcours personnalisé à partir de ton niveau, tes matières et tes objectifs.
            </p>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between">
          <Button variant="ghost" onClick={goBack} disabled={stepIndex === 0 || isPending} type="button">
            Précédent
          </Button>
          {stepIndex < STEP_TITLES.length - 1 ? (
            <Button onClick={handleNext} disabled={isPending} type="button">
              {isPending ? "…" : "Suivant"}
            </Button>
          ) : (
            <Button onClick={handleFinish} disabled={isPending} type="button">
              {isPending ? "Création du parcours…" : "Terminer et voir mon parcours"}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-navy-500">{label}</span>
      {children}
    </div>
  );
}

const inputCls =
  "focus-ring h-11 w-full rounded-xl border border-navy-100 bg-white px-3.5 text-sm text-navy-500 placeholder:text-navy-400";
const textareaCls =
  "focus-ring w-full rounded-xl border border-navy-100 bg-white px-3.5 py-2.5 text-sm text-navy-500 placeholder:text-navy-400";
