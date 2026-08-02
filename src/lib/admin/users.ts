import "server-only";
import { createClient } from "@/utils/supabase/server";
import { asWritePayload, type AppRole } from "@/lib/database.types";

export interface AdminUserRow {
  id: string;
  firstName: string | null;
  lastName: string | null;
  accountType: "student" | "parent";
  roles: AppRole[];
  createdAt: string;
}

async function getAllProfiles(): Promise<
  { id: string; first_name: string | null; last_name: string | null; account_type: "student" | "parent"; created_at: string }[]
> {
  const supabase = await createClient();
  const { data }: {
    data: { id: string; first_name: string | null; last_name: string | null; account_type: "student" | "parent"; created_at: string }[] | null;
  } = await supabase.from("profiles").select("id, first_name, last_name, account_type, created_at").order("created_at", { ascending: false });
  return data ?? [];
}

async function getAllUserRoles(): Promise<{ user_id: string; role: AppRole }[]> {
  const supabase = await createClient();
  const { data }: { data: { user_id: string; role: AppRole }[] | null } = await supabase.from("user_roles").select("user_id, role");
  return data ?? [];
}

export async function listUsersWithRoles(limit = 200): Promise<AdminUserRow[]> {
  const [profiles, roleRows] = await Promise.all([getAllProfiles(), getAllUserRoles()]);
  const rolesByUser = new Map<string, AppRole[]>();
  for (const r of roleRows) {
    const list = rolesByUser.get(r.user_id) ?? [];
    list.push(r.role);
    rolesByUser.set(r.user_id, list);
  }
  return profiles.slice(0, limit).map((p) => ({
    id: p.id,
    firstName: p.first_name,
    lastName: p.last_name,
    accountType: p.account_type,
    roles: rolesByUser.get(p.id) ?? [],
    createdAt: p.created_at,
  }));
}

export async function grantRole(grantedBy: string, userId: string, role: AppRole): Promise<{ error?: string }> {
  const supabase = await createClient();
  const payload = { user_id: userId, role, granted_by: grantedBy };
  const { error } = await supabase.from("user_roles").upsert(asWritePayload(payload), { onConflict: "user_id,role" });
  if (error) return { error: error.message };
  return {};
}

export async function revokeRole(userId: string, role: AppRole): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", role);
  if (error) return { error: error.message };
  return {};
}
