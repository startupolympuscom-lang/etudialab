import { z } from "zod";
import { uuidLike } from "@/lib/validations/common";

export const locationStepSchema = z.object({
  country: z.string().trim().min(1, "Le pays est requis"),
  academic_system_id: uuidLike("Sélectionne un système éducatif"),
});

export const levelStepSchema = z.object({
  grade_id: uuidLike("Sélectionne un niveau"),
  branch_id: uuidLike().optional().or(z.literal("")),
});

export const subjectsStepSchema = z.object({
  subject_confidence: z.record(z.string(), z.number().min(1).max(5)).refine((v) => Object.keys(v).length > 0, {
    message: "Choisis au moins une matière",
  }),
});

export const goalsStepSchema = z.object({
  goals: z.array(z.string()).min(1, "Choisis au moins un objectif"),
  difficult_topics: z.string().max(2000).optional().or(z.literal("")),
  target_exam_date: z.string().optional().or(z.literal("")),
});

export const availabilityStepSchema = z.object({
  weekly_availability_hours: z.number().min(0).max(80),
  preferred_days: z.array(z.string()).min(1, "Choisis au moins un jour"),
  preferred_time_of_day: z.enum(["morning", "afternoon", "evening"]),
});

export const preferencesStepSchema = z.object({
  preferred_language: z.enum(["fr", "ar", "en"]),
  diagnostic_consent: z.boolean(),
});

export const GOAL_OPTIONS = [
  { value: "pass_exam", label: "Réussir mon examen" },
  { value: "fill_gaps", label: "Combler mes lacunes" },
  { value: "get_ahead", label: "Avancer en avance sur le programme" },
  { value: "prep_competitive", label: "Préparer un concours" },
] as const;

export const DAY_OPTIONS = [
  { value: "mon", label: "Lun" },
  { value: "tue", label: "Mar" },
  { value: "wed", label: "Mer" },
  { value: "thu", label: "Jeu" },
  { value: "fri", label: "Ven" },
  { value: "sat", label: "Sam" },
  { value: "sun", label: "Dim" },
] as const;
