import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { Logo } from "@/components/ui/logo";

// Deliberately minimal — assessment/practice pages should minimize distraction.
export default async function AssessmentLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (!user.profile?.onboardingCompleted) redirect("/onboarding");

  return (
    <div className="flex min-h-screen flex-col bg-cloud-50">
      <header className="flex items-center justify-between border-b border-navy-100 px-4 py-4 sm:px-6">
        <Logo />
        <Link href="/dashboard" className="focus-ring rounded text-sm font-semibold text-navy-400 hover:text-navy-500">
          Quitter
        </Link>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
