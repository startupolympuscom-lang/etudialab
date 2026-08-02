import "server-only";
import { createClient } from "@/utils/supabase/server";

async function countRows(table: "leads" | "freebies" | "modules" | "curricula" | "user_roles", filters?: Record<string, string>): Promise<number> {
  const supabase = await createClient();
  let query = supabase.from(table).select("*", { count: "exact", head: true });
  if (filters) {
    for (const [key, value] of Object.entries(filters)) query = query.eq(key, value);
  }
  const { count } = await query;
  return count ?? 0;
}

export interface AdminOverview {
  publishedFreebies: number;
  draftFreebies: number;
  publishedModules: number;
  publishedCurricula: number;
}

export async function getContentOverview(): Promise<AdminOverview> {
  const [publishedFreebies, draftFreebies, publishedModules, publishedCurricula] = await Promise.all([
    countRows("freebies", { status: "published" }),
    countRows("freebies", { status: "draft" }),
    countRows("modules", { status: "published" }),
    countRows("curricula", { status: "published" }),
  ]);
  return { publishedFreebies, draftFreebies, publishedModules, publishedCurricula };
}

export interface AdminOperationalOverview {
  totalLeads: number;
  totalStudents: number;
  totalStaff: number;
}

export async function getOperationalOverview(): Promise<AdminOperationalOverview> {
  const supabase = await createClient();
  const [{ count: totalLeads }, { count: totalStudents }, { count: totalStaff }] = await Promise.all([
    supabase.from("leads").select("*", { count: "exact", head: true }),
    supabase.from("user_roles").select("*", { count: "exact", head: true }).eq("role", "student"),
    supabase.from("user_roles").select("*", { count: "exact", head: true }).in("role", ["content_editor", "admin", "super_admin"]),
  ]);
  return { totalLeads: totalLeads ?? 0, totalStudents: totalStudents ?? 0, totalStaff: totalStaff ?? 0 };
}
