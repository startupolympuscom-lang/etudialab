import type { Metadata } from "next";
import { getCurrentUser, hasAnyRole, ADMIN_ROLES } from "@/lib/auth";
import { getContentOverview, getOperationalOverview } from "@/lib/admin/overview";
import { listAuditLogs } from "@/lib/admin/audit";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Administration" };

export default async function AdminOverviewPage() {
  const user = await getCurrentUser();
  const isAdmin = hasAnyRole(user, ADMIN_ROLES);

  const [content, operational, auditLogs] = await Promise.all([
    getContentOverview(),
    isAdmin ? getOperationalOverview() : Promise.resolve(null),
    isAdmin ? listAuditLogs(10) : Promise.resolve([]),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <h1 className="font-heading text-2xl font-extrabold text-navy-500">Vue d&apos;ensemble</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Ressources publiées" value={content.publishedFreebies} />
        <StatCard label="Ressources en brouillon" value={content.draftFreebies} />
        <StatCard label="Modules publiés" value={content.publishedModules} />
        <StatCard label="Programmes publiés" value={content.publishedCurricula} />
        {operational && (
          <>
            <StatCard label="Prospects captés" value={operational.totalLeads} />
            <StatCard label="Élèves inscrits" value={operational.totalStudents} />
            <StatCard label="Membres de l'équipe" value={operational.totalStaff} />
          </>
        )}
      </div>

      {isAdmin && (
        <Card>
          <h2 className="font-heading text-lg font-bold text-navy-500">Activité récente</h2>
          {auditLogs.length === 0 ? (
            <p className="mt-3 text-sm text-navy-400">Aucune action administrative récente.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {auditLogs.map((log) => (
                <li key={log.id} className="flex items-center justify-between text-sm">
                  <span className="text-navy-500">
                    <strong>{log.actorName}</strong> · {log.action} · {log.entityType}
                  </span>
                  <span className="text-xs text-navy-400">{new Date(log.createdAt).toLocaleString("fr-FR")}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">{label}</p>
      <p className="mt-2 font-heading text-3xl font-extrabold text-navy-500">{value}</p>
    </Card>
  );
}
