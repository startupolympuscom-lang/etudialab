"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { subjectFormSchema, type SubjectFormValues } from "@/lib/validations/admin-subject";
import { createSubjectAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { FormField, inputClass } from "@/components/ui/form-field";

export function SubjectForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SubjectFormValues>({ resolver: zodResolver(subjectFormSchema) });

  return (
    <form
      className="flex items-end gap-3"
      onSubmit={handleSubmit(async (values) => {
        setError(null);
        const result = await createSubjectAction(values);
        if (result.error) setError(result.error);
        else {
          reset();
          router.refresh();
        }
      })}
      noValidate
    >
      {error && <Alert tone="error">{error}</Alert>}
      <FormField label="Code" htmlFor="code" error={errors.code?.message}>
        <input id="code" className={inputClass} {...register("code")} />
      </FormField>
      <FormField label="Nom" htmlFor="name" error={errors.name?.message}>
        <input id="name" className={inputClass} {...register("name")} />
      </FormField>
      <Button type="submit" disabled={isSubmitting}>
        Ajouter
      </Button>
    </form>
  );
}
