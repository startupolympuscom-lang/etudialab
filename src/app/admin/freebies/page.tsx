import type { Metadata } from "next";
import Link from "next/link";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { listAllFreebies } from "@/lib/admin/freebies";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { contentStatusLabel, freebieTypeLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "Ressources gratuites" };

const STATUS_TONE: Record<string, "success" | "neutral" | "warning"> = {
  published: "success",
  draft: "neutral",
  review: "warning",
  scheduled: "warning",
  unpublished: "neutral",
};

export default async function AdminFreebiesPage() {
  await requireRole(STAFF_ROLES, "/admin/freebies");
  const freebies = await listAllFreebies();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-navy-500">Ressources gratuites</h1>
          <p className="mt-1 text-sm text-navy-400">Créer, publier et suivre les freebies utilisés dans le tunnel de conversion.</p>
        </div>
        <ButtonLink href="/admin/freebies/new">Nouvelle ressource</ButtonLink>
      </div>

      {freebies.length === 0 ? (
        <EmptyState title="Aucune ressource" description="Crée ta première ressource gratuite pour démarrer le tunnel de conversion." />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-navy-100 text-xs font-semibold uppercase tracking-wide text-navy-400">
              <tr>
                <th className="px-4 py-3">Titre</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Mis à jour</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {freebies.map((f) => (
                <tr key={f.id} className="border-b border-navy-50">
                  <td className="px-4 py-3 font-medium text-navy-500">{f.title}</td>
                  <td className="px-4 py-3 text-navy-400">{freebieTypeLabel(f.type)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={STATUS_TONE[f.status] ?? "neutral"}>{contentStatusLabel(f.status)}</Badge>
                  </td>
                  <td className="px-4 py-3 text-navy-400">{new Date(f.updatedAt).toLocaleDateString("fr-FR")}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/freebies/${f.id}`} className="focus-ring rounded text-sm font-semibold text-violet-600">
                      Modifier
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
