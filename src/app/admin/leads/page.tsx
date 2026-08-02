import type { Metadata } from "next";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { listLeads } from "@/lib/admin/leads";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Prospects" };

export default async function AdminLeadsPage() {
  await requireRole(ADMIN_ROLES, "/admin/leads");
  const leads = await listLeads();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-navy-500">Prospects & conversions</h1>
        <p className="mt-1 text-sm text-navy-400">{leads.length} prospects captés via les ressources gratuites.</p>
      </div>

      {leads.length === 0 ? (
        <EmptyState title="Aucun prospect pour le moment" description="Les prospects apparaîtront ici dès qu'un visiteur téléchargera une ressource gratuite." />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-navy-100 text-xs font-semibold uppercase tracking-wide text-navy-400">
              <tr>
                <th className="px-4 py-3">Nom</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Ressource</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} className="border-b border-navy-50">
                  <td className="px-4 py-3 font-medium text-navy-500">{lead.fullName}</td>
                  <td className="px-4 py-3 text-navy-400">{lead.email || lead.whatsapp}</td>
                  <td className="px-4 py-3 text-navy-400">{lead.contactType === "student" ? "Élève" : "Parent"}</td>
                  <td className="px-4 py-3 text-navy-400">{lead.freebieTitle ?? "—"}</td>
                  <td className="px-4 py-3 text-navy-400">{lead.utmSource ?? lead.campaign ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Badge tone={lead.converted ? "cyan" : "neutral"}>{lead.converted ? "Converti" : "Prospect"}</Badge>
                  </td>
                  <td className="px-4 py-3 text-navy-400">{new Date(lead.createdAt).toLocaleDateString("fr-FR")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
