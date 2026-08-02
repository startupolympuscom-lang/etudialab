import type { Metadata } from "next";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Programme pédagogique" };

const SECTIONS = [
  { href: "/admin/curriculum/grades", title: "Niveaux scolaires", description: "Ajoute ou modifie les niveaux (3ème Collège, Tronc Commun, Bac…)." },
  { href: "/admin/curriculum/subjects", title: "Matières", description: "Gère la liste des matières disponibles." },
  { href: "/admin/curriculum/curricula", title: "Programmes", description: "Crée et publie les programmes (matière × niveau × filière)." },
];

export default async function AdminCurriculumIndexPage() {
  await requireRole(STAFF_ROLES, "/admin/curriculum");
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-extrabold text-navy-500">Programme pédagogique</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {SECTIONS.map((s) => (
          <Card key={s.href}>
            <h2 className="font-heading text-lg font-bold text-navy-500">{s.title}</h2>
            <p className="mt-2 text-sm text-navy-400">{s.description}</p>
            <ButtonLink href={s.href} variant="outline" size="sm" className="mt-4">
              Gérer
            </ButtonLink>
          </Card>
        ))}
      </div>
    </div>
  );
}
