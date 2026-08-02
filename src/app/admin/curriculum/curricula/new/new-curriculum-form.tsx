"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { curriculumFormSchema, type CurriculumFormValues } from "@/lib/validations/admin-curriculum";
import { createCurriculumAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { FormField, inputClass, textareaClass } from "@/components/ui/form-field";

export function NewCurriculumForm({
  subjects,
  systems,
  grades,
}: {
  subjects: { id: string; name: string }[];
  systems: { id: string; name: string }[];
  grades: { id: string; name: string; academicSystemId: string }[];
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CurriculumFormValues>({
    resolver: zodResolver(curriculumFormSchema),
    defaultValues: { academicSystemId: systems[0]?.id ?? "", subjectId: subjects[0]?.id ?? "", gradeId: "", title: "", description: "" },
  });

  const selectedSystem = watch("academicSystemId");
  const filteredGrades = grades.filter((g) => g.academicSystemId === selectedSystem);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(async (values) => {
        setError(null);
        const result = await createCurriculumAction(values);
        if (result.error) setError(result.error);
        else if (result.id) router.push(`/admin/curriculum/curricula/${result.id}`);
      })}
      noValidate
    >
      {error && <Alert tone="error">{error}</Alert>}

      <FormField label="Système éducatif" htmlFor="academicSystemId">
        <select id="academicSystemId" className={inputClass} {...register("academicSystemId")}>
          {systems.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Niveau" htmlFor="gradeId" error={errors.gradeId?.message}>
        <select id="gradeId" className={inputClass} {...register("gradeId")}>
          <option value="">Choisir…</option>
          {filteredGrades.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Matière" htmlFor="subjectId">
        <select id="subjectId" className={inputClass} {...register("subjectId")}>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Titre" htmlFor="title" error={errors.title?.message}>
        <input id="title" className={inputClass} {...register("title")} />
      </FormField>

      <FormField label="Description" htmlFor="description">
        <textarea id="description" rows={3} className={textareaClass} {...register("description")} />
      </FormField>

      <Button type="submit" disabled={isSubmitting} className="self-start">
        Créer le programme
      </Button>
    </form>
  );
}
