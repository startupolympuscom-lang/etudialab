"use server";

import { revalidatePath } from "next/cache";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { grantRole, revokeRole } from "@/lib/admin/users";
import type { AppRole } from "@/lib/database.types";

export interface UserRoleActionResult {
  error?: string;
}

const PRIVILEGED_ROLES: AppRole[] = ["admin", "super_admin"];

export async function grantRoleAction(userId: string, role: AppRole): Promise<UserRoleActionResult> {
  const user = await requireRole(ADMIN_ROLES, "/admin/users");
  if (PRIVILEGED_ROLES.includes(role) && !user.roles.includes("super_admin")) {
    return { error: "Seul un super administrateur peut accorder ce rôle." };
  }
  const result = await grantRole(user.id, userId, role);
  if (result.error) return result;
  await logAdminAction(user.id, "role.grant", "user_roles", userId, null, { role });
  revalidatePath("/admin/users");
  return {};
}

export async function revokeRoleAction(userId: string, role: AppRole): Promise<UserRoleActionResult> {
  const user = await requireRole(ADMIN_ROLES, "/admin/users");
  if (PRIVILEGED_ROLES.includes(role) && !user.roles.includes("super_admin")) {
    return { error: "Seul un super administrateur peut révoquer ce rôle." };
  }
  const result = await revokeRole(userId, role);
  if (result.error) return result;
  await logAdminAction(user.id, "role.revoke", "user_roles", userId, { role }, null);
  revalidatePath("/admin/users");
  return {};
}
