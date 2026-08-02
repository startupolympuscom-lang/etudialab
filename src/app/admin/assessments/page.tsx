import type { Metadata } from "next";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { listAssessmentsAdmin } from "@/lib/admin/assessments";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { contentStatusLabel } from "@/lib/labels";
import { AssessmentStatusToggle } from "./status-toggle";

export const metadata: Metadata = { title: "Évaluations" };

export default async function AdminAssessmentsPage() {
  await requireRole(STAFF_ROLES, "/admin/assessments");
  const assessments = await listAssessmentsAdmin();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-navy-500">Évaluations</h1>
        <p className="mt-1 text-sm text-navy-400">
          La création de questions se fait aujourd&apos;hui via le SQL Editor Supabase (voir supabase/seed/seed.sql pour un
          exemple complet couvrant tous les types de questions). Cette page permet de publier/dépublier les évaluations
          existantes.
        </p>
      </div>

      {assessments.length === 0 ? (
        <EmptyState title="Aucune évaluation" />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-navy-100 text-xs font-semibold uppercase tracking-wide text-navy-400">
              <tr>
                <th className="px-4 py-3">Titre</th>
                <th className="px-4 py-3">Module</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Questions</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {assessments.map((a) => (
                <tr key={a.id} className="border-b border-navy-50">
                  <td className="px-4 py-3 font-medium text-navy-500">{a.title}</td>
                  <td className="px-4 py-3 text-navy-400">{a.moduleTitle}</td>
                  <td className="px-4 py-3 text-navy-400">{a.type}</td>
                  <td className="px-4 py-3 text-navy-400">{a.questionCount}</td>
                  <td className="px-4 py-3">
                    <Badge tone={a.status === "published" ? "success" : "neutral"}>{contentStatusLabel(a.status)}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <AssessmentStatusToggle id={a.id} status={a.status} />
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
