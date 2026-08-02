"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { logInAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { FormField, inputClass } from "@/components/ui/form-field";

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginInput) => {
    setServerError(null);
    const result = await logInAction(values);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    router.replace(next && next.startsWith("/") ? next : "/dashboard");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      {serverError && <Alert tone="error">{serverError}</Alert>}

      <FormField label="Adresse e-mail" htmlFor="email" error={errors.email?.message} required>
        <input id="email" type="email" autoComplete="email" className={inputClass} {...register("email")} />
      </FormField>

      <FormField label="Mot de passe" htmlFor="password" error={errors.password?.message} required>
        <input id="password" type="password" autoComplete="current-password" className={inputClass} {...register("password")} />
      </FormField>

      <div className="flex justify-end">
        <Link href="/forgot-password" className="focus-ring rounded text-xs font-semibold text-violet-600">
          Mot de passe oublié ?
        </Link>
      </div>

      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-2">
        {isSubmitting ? "Connexion…" : "Se connecter"}
      </Button>
    </form>
  );
}
