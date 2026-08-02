import type { Metadata } from "next";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { listGrades, listAcademicSystemOptions } from "@/lib/admin/academics";
import { GradesManager } from "./grades-manager";

export const metadata: Metadata = { title: "Niveaux scolaires" };

export default async function AdminGradesPage() {
  await requireRole(STAFF_ROLES, "/admin/curriculum/grades");
  const [grades, systems] = await Promise.all([listGrades(), listAcademicSystemOptions()]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-navy-500">Niveaux scolaires</h1>
        <p className="mt-1 text-sm text-navy-400">
          Ajoute ou modifie les niveaux (ex : 3ème Collège, Tronc Commun, 1ère Bac, 2ème Bac) sans déploiement de code.
        </p>
      </div>
      <GradesManager grades={grades} systems={systems} />
    </div>
  );
}
