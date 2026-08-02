import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import type { AppRole } from "@/lib/database.types";

export interface CurrentUser {
  id: string;
  email: string | null;
  roles: AppRole[];
  profile: {
    firstName: string | null;
    lastName: string | null;
    accountType: "student" | "parent";
    onboardingCompleted: boolean;
  } | null;
}

interface RoleRow {
  role: AppRole;
}

interface ProfileSummary {
  first_name: string | null;
  last_name: string | null;
  account_type: "student" | "parent";
  onboarding_completed: boolean;
}

// NOTE: each of these has an explicit return type annotation on purpose.
// Without it, TypeScript's inference over the Supabase query builder's deep
// conditional types collapses to `never` once a function's result crosses a
// module/function boundary or a scope touches more than one table — a known
// sharp edge with the current supabase-js + TS combination pinned here.
async function getUserRoleRows(userId: string): Promise<RoleRow[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  return data ?? [];
}

async function getProfileSummary(userId: string): Promise<ProfileSummary | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("first_name, last_name, account_type, onboarding_completed")
    .eq("id", userId)
    .maybeSingle();
  return data;
}

/**
 * Resolves the signed-in user and their roles/profile straight from the
 * database (never from client-supplied state) — this is the single source of
 * truth every server-rendered page and Server Action should use for authz.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [roleRows, profile] = await Promise.all([getUserRoleRows(user.id), getProfileSummary(user.id)]);

  return {
    id: user.id,
    email: user.email ?? null,
    roles: (roleRows ?? []).map((r) => r.role),
    profile: profile
      ? {
          firstName: profile.first_name,
          lastName: profile.last_name,
          accountType: profile.account_type,
          onboardingCompleted: profile.onboarding_completed,
        }
      : null,
  };
}

export function hasAnyRole(user: CurrentUser | null, roles: AppRole[]): boolean {
  if (!user) return false;
  return user.roles.some((r) => roles.includes(r));
}

export const STAFF_ROLES: AppRole[] = ["content_editor", "admin", "super_admin"];
export const ADMIN_ROLES: AppRole[] = ["admin", "super_admin"];

/**
 * Server-only route guard. Redirects rather than throwing so pages stay
 * simple; this is a defense-in-depth UX layer on top of RLS, which is the
 * real security boundary enforced by Postgres regardless of this check.
 */
export async function requireUser(nextPath?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ""}`);
  }
  return user;
}

export async function requireRole(roles: AppRole[], nextPath?: string): Promise<CurrentUser> {
  const user = await requireUser(nextPath);
  if (!hasAnyRole(user, roles)) {
    redirect("/dashboard");
  }
  return user;
}
