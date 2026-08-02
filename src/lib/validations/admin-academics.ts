import { z } from "zod";

export const gradeFormSchema = z.object({
  academicSystemId: z.string().uuid("Sélectionne un système éducatif"),
  code: z
    .string()
    .trim()
    .min(1, "Le code est requis")
    .regex(/^[a-z0-9-]+$/, "Lettres minuscules, chiffres et tirets uniquement"),
  name: z.string().trim().min(1, "Le nom est requis").max(120),
  nameAr: z.string().max(120),
  nameEn: z.string().max(120),
  sortOrder: z.number().int().min(0).max(1000),
});

export type GradeFormValues = z.infer<typeof gradeFormSchema>;
