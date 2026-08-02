"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/button";

export function MobileNav({
  links,
  isAuthenticated,
}: {
  links: { href: string; label: string }[];
  isAuthenticated: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <Button variant="ghost" size="sm" aria-expanded={open} aria-controls="mobile-nav-panel" onClick={() => setOpen((v) => !v)}>
        <span className="sr-only">{open ? "Fermer le menu" : "Ouvrir le menu"}</span>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          {open ? (
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          )}
        </svg>
      </Button>

      {open && (
        <div id="mobile-nav-panel" className="absolute inset-x-0 top-16 border-b border-navy-100 bg-cloud-50 px-4 py-4 shadow-md">
          <nav className="flex flex-col gap-3" aria-label="Navigation mobile">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="focus-ring rounded py-1 text-sm font-semibold text-navy-500" onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            {isAuthenticated ? (
              <ButtonLink href="/dashboard" size="md">Tableau de bord</ButtonLink>
            ) : (
              <>
                <ButtonLink href="/login" variant="outline" size="md">Connexion</ButtonLink>
                <ButtonLink href="/signup" size="md">Créer un compte</ButtonLink>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
