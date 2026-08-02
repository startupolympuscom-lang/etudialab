import { z } from "zod";

export const leadCaptureSchema = z
  .object({
    fullName: z.string().trim().min(1, "Le nom est requis").max(120),
    email: z.string().trim().email("Adresse e-mail invalide").optional().or(z.literal("")),
    whatsapp: z.string().trim().min(6, "Numéro WhatsApp invalide").max(30).optional().or(z.literal("")),
    contactType: z.enum(["student", "parent"]),
    consent: z.boolean(),
  })
  .refine((data) => !!data.email || !!data.whatsapp, {
    message: "Indique un e-mail ou un numéro WhatsApp",
    path: ["email"],
  })
  .refine((data) => data.consent === true, {
    message: "Merci d'accepter d'être contacté·e pour recevoir la ressource.",
    path: ["consent"],
  });

export type LeadCaptureInput = z.infer<typeof leadCaptureSchema>;
