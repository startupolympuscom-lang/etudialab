import type { Metadata } from "next";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { listStudentsOverview } from "@/lib/admin/students";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Élèves & progression" };

export default async function AdminStudentsPage() {
  await requireRole(ADMIN_ROLES, "/admin/students");
  const students = await listStudentsOverview();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-extrabold text-navy-500">Élèves & progression</h1>

      {students.length === 0 ? (
        <EmptyState title="Aucun élève inscrit pour le moment" />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-navy-100 text-xs font-semibold uppercase tracking-wide text-navy-400">
              <tr>
                <th className="px-4 py-3">Nom</th>
                <th className="px-4 py-3">Onboarding</th>
                <th className="px-4 py-3">Modules terminés</th>
                <th className="px-4 py-3">Dernière activité</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-b border-navy-50">
                  <td className="px-4 py-3 font-medium text-navy-500">
                    {s.firstName} {s.lastName}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={s.onboardingCompleted ? "success" : "neutral"}>{s.onboardingCompleted ? "Terminé" : "En cours"}</Badge>
                  </td>
                  <td className="px-4 py-3 text-navy-400">{s.modulesCompleted}</td>
                  <td className="px-4 py-3 text-navy-400">
                    {s.lastActivityAt ? new Date(s.lastActivityAt).toLocaleDateString("fr-FR") : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
