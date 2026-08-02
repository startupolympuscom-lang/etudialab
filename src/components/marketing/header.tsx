import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { ButtonLink } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { MobileNav } from "./mobile-nav";

const NAV_LINKS = [
  { href: "/how-it-works", label: "Comment ça marche" },
  { href: "/subjects", label: "Matières" },
  { href: "/freebies", label: "Ressources gratuites" },
  { href: "/pricing", label: "Tarifs" },
  { href: "/faq", label: "FAQ" },
];

export async function MarketingHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-cloud-50/90 backdrop-blur relative">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="focus-ring rounded-lg">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigation principale">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="focus-ring rounded text-sm font-semibold text-navy-500 hover:text-violet-600">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <ButtonLink href="/dashboard" variant="primary" size="md">
              Tableau de bord
            </ButtonLink>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" size="md">
                Connexion
              </ButtonLink>
              <ButtonLink href="/signup" variant="primary" size="md">
                Créer un compte
              </ButtonLink>
            </>
          )}
        </div>

        <MobileNav links={NAV_LINKS} isAuthenticated={!!user} />
      </div>
    </header>
  );
}
