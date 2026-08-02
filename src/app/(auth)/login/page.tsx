import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <div>
      <h1 className="font-heading text-2xl font-extrabold text-navy-500">Content de te revoir</h1>
      <p className="mt-2 text-sm text-navy-400">Connecte-toi pour continuer ton parcours.</p>
      <div className="mt-6">
        <LoginForm next={next} />
      </div>
      <p className="mt-6 text-center text-sm text-navy-400">
        Pas encore de compte ?{" "}
        <Link href="/signup" className="focus-ring rounded font-semibold text-violet-600">
          Créer un compte
        </Link>
      </p>
    </div>
  );
}
