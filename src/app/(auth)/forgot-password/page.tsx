import type { Metadata } from "next";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function ForgotPasswordPage() {
  return (
    <div>
      <h1 className="font-heading text-2xl font-extrabold text-navy-500">Mot de passe oublié</h1>
      <p className="mt-2 text-sm text-navy-400">
        Indique ton adresse e-mail, nous t&apos;enverrons un lien pour réinitialiser ton mot de passe.
      </p>
      <div className="mt-6">
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
