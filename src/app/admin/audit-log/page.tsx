import type { Metadata } from "next";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { listAuditLogs } from "@/lib/admin/audit";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Journal d'audit" };

export default async function AdminAuditLogPage() {
  await requireRole(ADMIN_ROLES, "/admin/audit-log");
  const logs = await listAuditLogs(300);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-extrabold text-navy-500">Journal d&apos;audit</h1>
      {logs.length === 0 ? (
        <EmptyState title="Aucune action enregistrée" description="Les actions administratives sensibles apparaîtront ici." />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-navy-100 text-xs font-semibold uppercase tracking-wide text-navy-400">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Acteur</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Entité</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-navy-50">
                  <td className="px-4 py-3 text-navy-400">{new Date(log.createdAt).toLocaleString("fr-FR")}</td>
                  <td className="px-4 py-3 font-medium text-navy-500">{log.actorName}</td>
                  <td className="px-4 py-3 text-navy-400">{log.action}</td>
                  <td className="px-4 py-3 text-navy-400">{log.entityType}</td>
                  <td className="px-4 py-3 font-mono text-xs text-navy-400">{log.entityId?.slice(0, 8) ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
