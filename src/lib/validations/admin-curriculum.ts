import { z } from "zod";

export const curriculumFormSchema = z.object({
  subjectId: z.string().uuid("Sélectionne une matière"),
  gradeId: z.string().uuid("Sélectionne un niveau"),
  academicSystemId: z.string().uuid("Sélectionne un système éducatif"),
  title: z.string().trim().min(1, "Le titre est requis").max(200),
  description: z.string().max(2000),
});

export type CurriculumFormValues = z.infer<typeof curriculumFormSchema>;

export const moduleFormSchema = z.object({
  title: z.string().trim().min(1, "Le titre est requis").max(200),
  description: z.string().max(2000),
  masteryThreshold: z.number().min(0.1).max(1),
});

export type ModuleFormValues = z.infer<typeof moduleFormSchema>;
