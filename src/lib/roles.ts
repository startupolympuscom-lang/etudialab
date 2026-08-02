import type { AppRole } from "@/lib/database.types";

// Pure role logic — deliberately has no "server-only" import so it can be
// unit tested and used from either server or client contexts. Authorization
// decisions always resolve roles from the database (see lib/auth.ts); this
// module never trusts client-supplied role data.

export const STAFF_ROLES: AppRole[] = ["content_editor", "admin", "super_admin"];
export const ADMIN_ROLES: AppRole[] = ["admin", "super_admin"];
export const PRIVILEGED_ROLES: AppRole[] = ["admin", "super_admin"];

export function hasAnyRole(userRoles: AppRole[] | null | undefined, allowed: AppRole[]): boolean {
  if (!userRoles) return false;
  return userRoles.some((r) => allowed.includes(r));
}
