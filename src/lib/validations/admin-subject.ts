import { z } from "zod";

export const subjectFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Le code est requis")
    .regex(/^[a-z0-9-]+$/, "Lettres minuscules, chiffres et tirets uniquement"),
  name: z.string().trim().min(1, "Le nom est requis").max(120),
});

export type SubjectFormValues = z.infer<typeof subjectFormSchema>;
