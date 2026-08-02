import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Créer un compte" };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams;
  return (
    <div>
      <h1 className="font-heading text-2xl font-extrabold text-navy-500">Crée ton compte EtudiaLab</h1>
      <p className="mt-2 text-sm text-navy-400">
        Étudie, pratique et prouve ta maîtrise avec un parcours pensé pour toi.
      </p>
      <div className="mt-6">
        <SignupForm defaultEmail={email} />
      </div>
      <p className="mt-6 text-center text-sm text-navy-400">
        Déjà un compte ?{" "}
        <Link href="/login" className="focus-ring rounded font-semibold text-violet-600">
          Se connecter
        </Link>
      </p>
    </div>
  );
}
