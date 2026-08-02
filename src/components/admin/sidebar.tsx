import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import type { AppRole } from "@/lib/database.types";

const NAV: { href: string; label: string; roles: AppRole[] }[] = [
  { href: "/admin", label: "Vue d'ensemble", roles: ["content_editor", "admin", "super_admin"] },
  { href: "/admin/leads", label: "Prospects", roles: ["admin", "super_admin"] },
  { href: "/admin/freebies", label: "Ressources gratuites", roles: ["content_editor", "admin", "super_admin"] },
  { href: "/admin/curriculum", label: "Programme pédagogique", roles: ["content_editor", "admin", "super_admin"] },
  { href: "/admin/assessments", label: "Évaluations", roles: ["content_editor", "admin", "super_admin"] },
  { href: "/admin/students", label: "Élèves & progression", roles: ["admin", "super_admin"] },
  { href: "/admin/users", label: "Utilisateurs & rôles", roles: ["admin", "super_admin"] },
  { href: "/admin/audit-log", label: "Journal d'audit", roles: ["admin", "super_admin"] },
];

export function AdminSidebar({ roles }: { roles: AppRole[] }) {
  const visible = NAV.filter((item) => item.roles.some((r) => roles.includes(r)));

  return (
    <aside className="hidden w-64 flex-shrink-0 border-r border-navy-100 bg-white px-4 py-6 lg:block">
      <Link href="/admin" className="focus-ring block rounded-lg px-2">
        <Logo />
      </Link>
      <p className="mt-1 px-2 text-xs font-semibold uppercase tracking-wide text-navy-400">Administration</p>
      <nav className="mt-6 flex flex-col gap-1">
        {visible.map((item) => (
          <Link key={item.href} href={item.href} className="focus-ring rounded-lg px-3 py-2 text-sm font-semibold text-navy-500 hover:bg-cloud-100">
            {item.label}
          </Link>
        ))}
      </nav>
      <Link href="/dashboard" className="focus-ring mt-8 block rounded-lg px-3 py-2 text-xs font-semibold text-navy-400 hover:bg-cloud-100">
        ← Retour à l&apos;application
      </Link>
    </aside>
  );
}
