import type { Metadata } from "next";
import Link from "next/link";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { listCurricula } from "@/lib/admin/curriculum";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { contentStatusLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Programmes" };

export default async function AdminCurriculaPage() {
  await requireRole(STAFF_ROLES, "/admin/curriculum/curricula");
  const curricula = await listCurricula();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-extrabold text-navy-500">Programmes</h1>
        <ButtonLink href="/admin/curriculum/curricula/new">Nouveau programme</ButtonLink>
      </div>

      {curricula.length === 0 ? (
        <EmptyState title="Aucun programme" description="Crée un programme pour commencer à structurer le contenu pédagogique." />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-navy-100 text-xs font-semibold uppercase tracking-wide text-navy-400">
              <tr>
                <th className="px-4 py-3">Titre</th>
                <th className="px-4 py-3">Matière</th>
                <th className="px-4 py-3">Niveau</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {curricula.map((c) => (
                <tr key={c.id} className="border-b border-navy-50">
                  <td className="px-4 py-3 font-medium text-navy-500">{c.title}</td>
                  <td className="px-4 py-3 text-navy-400">{c.subjectName}</td>
                  <td className="px-4 py-3 text-navy-400">{c.gradeName}</td>
                  <td className="px-4 py-3">
                    <Badge tone={c.status === "published" ? "success" : "neutral"}>{contentStatusLabel(c.status)}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/curriculum/curricula/${c.id}`} className="focus-ring rounded text-sm font-semibold text-violet-600">
                      Ouvrir
                    </Link>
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
