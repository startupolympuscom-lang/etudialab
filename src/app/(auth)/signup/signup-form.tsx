"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signupSchema, type SignupInput } from "@/lib/validations/auth";
import { signUpAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { FormField, inputClass } from "@/components/ui/form-field";
import { Mascot } from "@/components/ui/mascot";

export function SignupForm({ defaultEmail }: { defaultEmail?: string }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { accountType: "student", email: defaultEmail ?? "" },
  });

  const onSubmit = async (values: SignupInput) => {
    setServerError(null);
    const result = await signUpAction(values);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    setSubmitted(values.email);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-navy-100 bg-white p-8 text-center">
        <Mascot mood="mastery" size={56} />
        <div>
          <h2 className="font-heading text-lg font-bold text-navy-500">Vérifie ta boîte mail</h2>
          <p className="mt-1 text-sm text-navy-400">
            Un e-mail de confirmation a été envoyé à <strong>{submitted}</strong>. Clique sur le lien pour activer
            ton compte et commencer ton parcours.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      {serverError && <Alert tone="error">{serverError}</Alert>}

      <div className="grid grid-cols-2 gap-4">
        <FormField label="Prénom" htmlFor="firstName" error={errors.firstName?.message} required>
          <input id="firstName" autoComplete="given-name" className={inputClass} {...register("firstName")} />
        </FormField>
        <FormField label="Nom" htmlFor="lastName" error={errors.lastName?.message} required>
          <input id="lastName" autoComplete="family-name" className={inputClass} {...register("lastName")} />
        </FormField>
      </div>

      <FormField label="Je suis" htmlFor="accountType" required>
        <select id="accountType" className={inputClass} {...register("accountType")}>
          <option value="student">Élève</option>
          <option value="parent">Parent</option>
        </select>
      </FormField>

      <FormField label="Adresse e-mail" htmlFor="email" error={errors.email?.message} required>
        <input id="email" type="email" autoComplete="email" className={inputClass} {...register("email")} />
      </FormField>

      <FormField label="Mot de passe" htmlFor="password" error={errors.password?.message} required hint="8 caractères minimum">
        <input id="password" type="password" autoComplete="new-password" className={inputClass} {...register("password")} />
      </FormField>

      <FormField label="Confirmer le mot de passe" htmlFor="confirmPassword" error={errors.confirmPassword?.message} required>
        <input id="confirmPassword" type="password" autoComplete="new-password" className={inputClass} {...register("confirmPassword")} />
      </FormField>

      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-2">
        {isSubmitting ? "Création du compte…" : "Créer mon compte"}
      </Button>
    </form>
  );
}
