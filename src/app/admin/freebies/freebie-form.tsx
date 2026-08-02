"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { freebieFormSchema, type FreebieFormValues } from "@/lib/validations/admin-freebie";
import { createFreebieAction, updateFreebieAction, setFreebieStatusAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { FormField, inputClass, textareaClass } from "@/components/ui/form-field";
import { contentStatusLabel } from "@/lib/labels";
import type { ContentStatus } from "@/lib/database.types";

export function FreebieForm({
  freebieId,
  status,
  defaultValues,
}: {
  freebieId?: string;
  status?: ContentStatus;
  defaultValues?: FreebieFormValues;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FreebieFormValues>({
    resolver: zodResolver(freebieFormSchema),
    defaultValues: defaultValues ?? { type: "formula_sheet", slug: "", title: "", subtitle: "", description: "", resourceExternalUrl: "" },
  });

  const onSubmit = async (values: FreebieFormValues) => {
    setError(null);
    const result = freebieId ? await updateFreebieAction(freebieId, values) : await createFreebieAction(values);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (!freebieId && result.id) {
      router.push(`/admin/freebies/${result.id}`);
    } else {
      router.refresh();
    }
  };

  async function handleStatusChange(next: "published" | "unpublished" | "draft") {
    if (!freebieId) return;
    if (next === "unpublished" && !confirm("Dépublier cette ressource ? Elle ne sera plus visible publiquement.")) return;
    setStatusMsg(null);
    const result = await setFreebieStatusAction(freebieId, next);
    if (result.error) setError(result.error);
    else {
      setStatusMsg(`Statut mis à jour : ${contentStatusLabel(next)}`);
      router.refresh();
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {freebieId && status && (
        <div className="flex items-center gap-3 rounded-xl border border-navy-100 bg-white px-4 py-3">
          <span className="text-sm text-navy-400">Statut actuel :</span>
          <Badge tone={status === "published" ? "success" : "neutral"}>{contentStatusLabel(status)}</Badge>
          <div className="ml-auto flex gap-2">
            {status !== "published" && (
              <Button size="sm" onClick={() => handleStatusChange("published")} type="button">
                Publier
              </Button>
            )}
            {status === "published" && (
              <Button size="sm" variant="danger" onClick={() => handleStatusChange("unpublished")} type="button">
                Dépublier
              </Button>
            )}
          </div>
        </div>
      )}
      {statusMsg && <Alert tone="success">{statusMsg}</Alert>}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        {error && <Alert tone="error">{error}</Alert>}

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Titre" htmlFor="title" error={errors.title?.message} required>
            <input id="title" className={inputClass} {...register("title")} />
          </FormField>
          <FormField label="Slug (URL)" htmlFor="slug" error={errors.slug?.message} required hint="/freebies/ton-slug">
            <input id="slug" className={inputClass} {...register("slug")} />
          </FormField>
        </div>

        <FormField label="Sous-titre" htmlFor="subtitle" error={errors.subtitle?.message}>
          <input id="subtitle" className={inputClass} {...register("subtitle")} />
        </FormField>

        <FormField label="Description" htmlFor="description" error={errors.description?.message}>
          <textarea id="description" rows={4} className={textareaClass} {...register("description")} />
        </FormField>

        <FormField label="Type" htmlFor="type" required>
          <select id="type" className={inputClass} {...register("type")}>
            <option value="diagnostic_quiz">Quiz de diagnostic</option>
            <option value="revision_plan">Plan de révision</option>
            <option value="corrected_exam_pack">Pack d&apos;examens corrigés</option>
            <option value="formula_sheet">Fiche formule</option>
            <option value="study_checklist">Checklist de révision</option>
          </select>
        </FormField>

        <FormField label="URL externe de la ressource" htmlFor="resourceExternalUrl" error={errors.resourceExternalUrl?.message} hint="Ou utilise le Storage Supabase (à venir) pour un fichier hébergé.">
          <input id="resourceExternalUrl" className={inputClass} {...register("resourceExternalUrl")} />
        </FormField>

        <Button type="submit" disabled={isSubmitting} className="self-start">
          {isSubmitting ? "Enregistrement…" : freebieId ? "Enregistrer" : "Créer la ressource"}
        </Button>
      </form>
    </div>
  );
}
