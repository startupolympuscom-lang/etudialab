import { z } from "zod";

export const freebieFormSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "Le slug est requis")
    .regex(/^[a-z0-9-]+$/, "Lettres minuscules, chiffres et tirets uniquement"),
  title: z.string().trim().min(1, "Le titre est requis").max(200),
  subtitle: z.string().max(300),
  description: z.string().max(4000),
  type: z.enum(["diagnostic_quiz", "revision_plan", "corrected_exam_pack", "formula_sheet", "study_checklist"]),
  resourceExternalUrl: z.union([z.string().url("URL invalide"), z.literal("")]),
});

export type FreebieFormValues = z.infer<typeof freebieFormSchema>;
