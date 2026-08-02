import type { Metadata } from "next";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { listUsersWithRoles } from "@/lib/admin/users";
import { Card } from "@/components/ui/card";
import { RoleManagerRow } from "./role-manager-row";

export const metadata: Metadata = { title: "Utilisateurs & rôles" };

export default async function AdminUsersPage() {
  const currentUser = await requireRole(ADMIN_ROLES, "/admin/users");
  const users = await listUsersWithRoles();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-navy-500">Utilisateurs & rôles</h1>
        <p className="mt-1 text-sm text-navy-400">
          {currentUser.roles.includes("super_admin")
            ? "En tant que super administrateur, tu peux accorder ou révoquer tous les rôles."
            : "Tu peux gérer le rôle éditeur de contenu. Seul un super administrateur peut gérer les rôles administrateur."}
        </p>
      </div>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-navy-100 text-xs font-semibold uppercase tracking-wide text-navy-400">
            <tr>
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Rôles</th>
              <th className="px-4 py-3">Inscrit le</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <RoleManagerRow key={u.id} user={u} canManagePrivileged={currentUser.roles.includes("super_admin")} />
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
