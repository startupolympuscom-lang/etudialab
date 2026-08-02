import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import type { CurrentUser } from "@/lib/auth";
import { LogoutButton } from "./logout-button";

const NAV_LINKS = [
  { href: "/dashboard", label: "Tableau de bord" },
  { href: "/path", label: "Mon parcours" },
  { href: "/progress", label: "Progrès" },
];

export function AppHeader({ user }: { user: CurrentUser }) {
  const initials = [user.profile?.firstName?.[0], user.profile?.lastName?.[0]].filter(Boolean).join("").toUpperCase() || "?";

  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-cloud-50/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/dashboard" className="focus-ring rounded-lg">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Navigation">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="focus-ring rounded text-sm font-semibold text-navy-500 hover:text-violet-600">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/settings" className="focus-ring flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
            {initials}
          </Link>
          <LogoutButton />
        </div>
      </div>
      <nav className="flex items-center gap-4 overflow-x-auto border-t border-navy-100 px-4 py-2 md:hidden" aria-label="Navigation mobile">
        {NAV_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="focus-ring whitespace-nowrap rounded text-xs font-semibold text-navy-500">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
