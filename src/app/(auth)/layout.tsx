import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { RailDivider } from "@/components/ui/rails";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-cloud-50">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="focus-ring rounded-lg">
          <Logo />
        </Link>
        <RailDivider className="hidden sm:flex" />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
