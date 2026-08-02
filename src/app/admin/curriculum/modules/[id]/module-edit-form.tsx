"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { moduleFormSchema, type ModuleFormValues } from "@/lib/validations/admin-curriculum";
import { updateModuleFieldsAction } from "../../curricula/actions";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { FormField, inputClass, textareaClass } from "@/components/ui/form-field";

export function ModuleEditForm({ moduleId, defaultValues }: { moduleId: string; defaultValues: ModuleFormValues }) {
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ModuleFormValues>({ resolver: zodResolver(moduleFormSchema), defaultValues });

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(async (values) => {
        setMessage(null);
        const result = await updateModuleFieldsAction(moduleId, values);
        setMessage(result.error ? { tone: "error", text: result.error } : { tone: "success", text: "Module mis à jour." });
      })}
      noValidate
    >
      {message && <Alert tone={message.tone}>{message.text}</Alert>}
      <FormField label="Titre" htmlFor="title" error={errors.title?.message}>
        <input id="title" className={inputClass} {...register("title")} />
      </FormField>
      <FormField label="Description" htmlFor="description">
        <textarea id="description" rows={3} className={textareaClass} {...register("description")} />
      </FormField>
      <FormField label="Seuil de maîtrise" htmlFor="masteryThreshold" error={errors.masteryThreshold?.message} hint="Entre 0.1 et 1 (ex: 0.8 = 80%)">
        <input
          id="masteryThreshold"
          type="number"
          step="0.05"
          min={0.1}
          max={1}
          className={inputClass}
          {...register("masteryThreshold", { valueAsNumber: true })}
        />
      </FormField>
      <Button type="submit" disabled={isSubmitting} className="self-start">
        Enregistrer
      </Button>
    </form>
  );
}
