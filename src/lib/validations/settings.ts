import { z } from "zod";

export const profileSettingsSchema = z.object({
  firstName: z.string().trim().min(1, "Le prénom est requis").max(80),
  lastName: z.string().trim().min(1, "Le nom est requis").max(80),
  locale: z.enum(["fr", "ar", "en"]),
});

export type ProfileSettingsInput = z.infer<typeof profileSettingsSchema>;
