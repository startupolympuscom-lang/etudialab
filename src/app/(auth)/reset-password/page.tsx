import type { Metadata } from "next";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = { title: "Réinitialiser le mot de passe" };

export default function ResetPasswordPage() {
  return (
    <div>
      <h1 className="font-heading text-2xl font-extrabold text-navy-500">Choisis un nouveau mot de passe</h1>
      <p className="mt-2 text-sm text-navy-400">Ton nouveau mot de passe doit contenir au moins 8 caractères.</p>
      <div className="mt-6">
        <ResetPasswordForm />
      </div>
    </div>
  );
}
