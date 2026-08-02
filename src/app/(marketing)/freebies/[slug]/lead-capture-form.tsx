"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { leadCaptureSchema, type LeadCaptureInput } from "@/lib/validations/lead";
import { submitLeadAction, type UtmParams } from "./actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { FormField, inputClass } from "@/components/ui/form-field";
import { Mascot } from "@/components/ui/mascot";

export function LeadCaptureForm({ slug, utm }: { slug: string; utm: UtmParams }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [delivered, setDelivered] = useState<{ resourceUrl?: string; description?: string | null } | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LeadCaptureInput>({
    resolver: zodResolver(leadCaptureSchema),
    defaultValues: { contactType: "student", consent: false },
  });

  const email = watch("email");

  const onSubmit = async (values: LeadCaptureInput) => {
    setServerError(null);
    const result = await submitLeadAction(slug, values, utm);
    if (result.error && !result.resourceUrl && !result.description) {
      setServerError(result.error);
      return;
    }
    setDelivered({ resourceUrl: result.resourceUrl, description: result.description });
  };

  if (delivered) {
    return (
      <Card className="flex flex-col items-center gap-4 text-center">
        <Mascot mood="mastery" size={56} />
        <h2 className="font-heading text-xl font-bold text-navy-500">Ta ressource est prête !</h2>
        {delivered.resourceUrl ? (
          <a
            href={delivered.resourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring inline-flex h-11 items-center justify-center rounded-xl bg-violet-500 px-5 text-sm font-semibold text-white hover:bg-violet-600"
          >
            Télécharger maintenant
          </a>
        ) : (
          delivered.description && <p className="whitespace-pre-line text-sm text-navy-500">{delivered.description}</p>
        )}
        <div className="mt-4 w-full border-t border-navy-100 pt-4">
          <p className="text-sm text-navy-400">
            Crée ton compte pour recevoir un parcours d&apos;apprentissage personnalisé selon ton niveau.
          </p>
          <ButtonLink
            href={email ? `/signup?email=${encodeURIComponent(email)}` : "/signup"}
            size="md"
            className="mt-3 w-full"
          >
            Créer mon compte gratuit
          </ButtonLink>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <h2 className="font-heading text-lg font-bold text-navy-500">Recevoir gratuitement</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 flex flex-col gap-4" noValidate>
        {serverError && <Alert tone="error">{serverError}</Alert>}

        <FormField label="Nom complet" htmlFor="fullName" error={errors.fullName?.message} required>
          <input id="fullName" className={inputClass} {...register("fullName")} />
        </FormField>

        <FormField label="Adresse e-mail" htmlFor="email" error={errors.email?.message} hint="E-mail ou WhatsApp requis">
          <input id="email" type="email" className={inputClass} {...register("email")} />
        </FormField>

        <FormField label="Numéro WhatsApp" htmlFor="whatsapp" error={errors.whatsapp?.message}>
          <input id="whatsapp" type="tel" className={inputClass} {...register("whatsapp")} />
        </FormField>

        <FormField label="Tu es" htmlFor="contactType" required>
          <select id="contactType" className={inputClass} {...register("contactType")}>
            <option value="student">Élève</option>
            <option value="parent">Parent</option>
          </select>
        </FormField>

        <label className="flex items-start gap-2 text-xs text-navy-400">
          <input type="checkbox" className="focus-ring mt-0.5 h-4 w-4 rounded border-navy-200" {...register("consent")} />
          J&apos;accepte d&apos;être contacté·e par EtudiaLab au sujet de cette ressource et de mon parcours
          d&apos;apprentissage.
        </label>
        {errors.consent && <p className="text-xs font-medium text-coral-600">{errors.consent.message}</p>}

        <Button type="submit" size="lg" disabled={isSubmitting} className="mt-2">
          {isSubmitting ? "Envoi…" : "Recevoir la ressource"}
        </Button>
      </form>
    </Card>
  );
}
