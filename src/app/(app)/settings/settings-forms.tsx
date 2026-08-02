"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSettingsSchema, type ProfileSettingsInput } from "@/lib/validations/settings";
import { resetPasswordSchema } from "@/lib/validations/auth";
import { z } from "zod";
import { updateProfileSettingsAction, updateSettingsPasswordAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { FormField, inputClass } from "@/components/ui/form-field";

type PasswordInput = z.infer<typeof resetPasswordSchema>;

export function SettingsForms({
  email,
  firstName,
  lastName,
  locale,
}: {
  email: string;
  firstName: string;
  lastName: string;
  locale: "fr" | "ar" | "en";
}) {
  const [profileMsg, setProfileMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [passwordMsg, setPasswordMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const profileForm = useForm<ProfileSettingsInput>({
    resolver: zodResolver(profileSettingsSchema),
    defaultValues: { firstName, lastName, locale },
  });
  const passwordForm = useForm<PasswordInput>({ resolver: zodResolver(resetPasswordSchema) });

  return (
    <div className="flex flex-col gap-8">
      <form
        className="flex flex-col gap-4"
        onSubmit={profileForm.handleSubmit(async (values) => {
          setProfileMsg(null);
          const result = await updateProfileSettingsAction(values);
          setProfileMsg(result.error ? { tone: "error", text: result.error } : { tone: "success", text: "Profil mis à jour." });
        })}
        noValidate
      >
        {profileMsg && <Alert tone={profileMsg.tone}>{profileMsg.text}</Alert>}
        <FormField label="Adresse e-mail" htmlFor="email">
          <input id="email" className={inputClass} value={email} disabled />
        </FormField>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Prénom" htmlFor="firstName" error={profileForm.formState.errors.firstName?.message}>
            <input id="firstName" className={inputClass} {...profileForm.register("firstName")} />
          </FormField>
          <FormField label="Nom" htmlFor="lastName" error={profileForm.formState.errors.lastName?.message}>
            <input id="lastName" className={inputClass} {...profileForm.register("lastName")} />
          </FormField>
        </div>
        <FormField label="Langue préférée" htmlFor="locale">
          <select id="locale" className={inputClass} {...profileForm.register("locale")}>
            <option value="fr">Français</option>
            <option value="ar">العربية</option>
            <option value="en">English</option>
          </select>
        </FormField>
        <Button type="submit" disabled={profileForm.formState.isSubmitting} className="self-start">
          Enregistrer
        </Button>
      </form>

      <form
        className="flex flex-col gap-4 border-t border-navy-100 pt-6"
        onSubmit={passwordForm.handleSubmit(async (values) => {
          setPasswordMsg(null);
          const result = await updateSettingsPasswordAction(values);
          setPasswordMsg(result.error ? { tone: "error", text: result.error } : { tone: "success", text: "Mot de passe mis à jour." });
          if (!result.error) passwordForm.reset();
        })}
        noValidate
      >
        <h3 className="font-heading text-sm font-bold text-navy-500">Changer de mot de passe</h3>
        {passwordMsg && <Alert tone={passwordMsg.tone}>{passwordMsg.text}</Alert>}
        <FormField label="Nouveau mot de passe" htmlFor="password" error={passwordForm.formState.errors.password?.message}>
          <input id="password" type="password" className={inputClass} {...passwordForm.register("password")} />
        </FormField>
        <FormField label="Confirmer" htmlFor="confirmPassword" error={passwordForm.formState.errors.confirmPassword?.message}>
          <input id="confirmPassword" type="password" className={inputClass} {...passwordForm.register("confirmPassword")} />
        </FormField>
        <Button type="submit" variant="outline" disabled={passwordForm.formState.isSubmitting} className="self-start">
          Mettre à jour
        </Button>
      </form>
    </div>
  );
}
