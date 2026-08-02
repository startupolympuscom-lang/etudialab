"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { requestPasswordResetAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { FormField, inputClass } from "@/components/ui/form-field";

type Input = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Input>({ resolver: zodResolver(forgotPasswordSchema) });

  if (sent) {
    return <Alert tone="success">Si un compte existe avec cette adresse, un e-mail vient d&apos;être envoyé.</Alert>;
  }

  const onSubmit = async (values: Input) => {
    setServerError(null);
    const result = await requestPasswordResetAction(values);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    setSent(true);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      {serverError && <Alert tone="error">{serverError}</Alert>}
      <FormField label="Adresse e-mail" htmlFor="email" error={errors.email?.message} required>
        <input id="email" type="email" autoComplete="email" className={inputClass} {...register("email")} />
      </FormField>
      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-2">
        {isSubmitting ? "Envoi…" : "Envoyer le lien"}
      </Button>
    </form>
  );
}
