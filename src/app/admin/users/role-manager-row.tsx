"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { inputClass } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { grantRoleAction, revokeRoleAction } from "./actions";
import { appRoleLabel } from "@/lib/labels";
import type { AppRole } from "@/lib/database.types";
import type { AdminUserRow } from "@/lib/admin/users";

const ALL_ROLES: AppRole[] = ["student", "parent", "content_editor", "admin", "super_admin"];

export function RoleManagerRow({ user, canManagePrivileged }: { user: AdminUserRow; canManagePrivileged: boolean }) {
  const router = useRouter();
  const [pendingRole, setPendingRole] = useState<AppRole | "">("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const assignableRoles = ALL_ROLES.filter((r) => !user.roles.includes(r));

  return (
    <tr className="border-b border-navy-50 align-top">
      <td className="px-4 py-3 font-medium text-navy-500">
        {user.firstName} {user.lastName}
      </td>
      <td className="px-4 py-3 text-navy-400">{user.accountType === "student" ? "Élève" : "Parent"}</td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {user.roles.map((role) => (
            <span key={role} className="inline-flex items-center gap-1">
              <Badge tone={role === "super_admin" || role === "admin" ? "coral" : "violet"}>{appRoleLabel(role)}</Badge>
              {(role !== "student" && role !== "parent") && (
                <button
                  type="button"
                  className="text-xs text-navy-400 hover:text-coral-600"
                  disabled={isPending}
                  onClick={() => {
                    if (!confirm(`Retirer le rôle « ${appRoleLabel(role)} » ?`)) return;
                    startTransition(async () => {
                      const result = await revokeRoleAction(user.id, role);
                      if (result.error) setError(result.error);
                      else router.refresh();
                    });
                  }}
                >
                  ✕
                </button>
              )}
            </span>
          ))}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <select className={`${inputClass} h-8 py-0 text-xs`} value={pendingRole} onChange={(e) => setPendingRole(e.target.value as AppRole)}>
            <option value="">Ajouter un rôle…</option>
            {assignableRoles.map((r) => (
              <option key={r} value={r} disabled={!canManagePrivileged && (r === "admin" || r === "super_admin")}>
                {appRoleLabel(r)}
              </option>
            ))}
          </select>
          <Button
            size="sm"
            variant="outline"
            disabled={!pendingRole || isPending}
            onClick={() => {
              if (!pendingRole) return;
              startTransition(async () => {
                const result = await grantRoleAction(user.id, pendingRole);
                if (result.error) setError(result.error);
                else {
                  setPendingRole("");
                  router.refresh();
                }
              });
            }}
          >
            Ajouter
          </Button>
        </div>
        {error && <p className="mt-1 text-xs font-medium text-coral-600">{error}</p>}
      </td>
      <td className="px-4 py-3 text-navy-400">{new Date(user.createdAt).toLocaleDateString("fr-FR")}</td>
    </tr>
  );
}
