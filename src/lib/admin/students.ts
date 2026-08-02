import "server-only";
import { createClient } from "@/utils/supabase/server";

export interface AdminStudentRow {
  id: string;
  firstName: string | null;
  lastName: string | null;
  onboardingCompleted: boolean;
  modulesCompleted: number;
  lastActivityAt: string | null;
}

async function getStudentProfiles(): Promise<
  { id: string; first_name: string | null; last_name: string | null; onboarding_completed: boolean }[]
> {
  const supabase = await createClient();
  const { data: studentRoles }: { data: { user_id: string }[] | null } = await supabase.from("user_roles").select("user_id").eq("role", "student");
  const studentIds = (studentRoles ?? []).map((r) => r.user_id);
  if (studentIds.length === 0) return [];

  const { data }: { data: { id: string; first_name: string | null; last_name: string | null; onboarding_completed: boolean }[] | null } =
    await supabase.from("profiles").select("id, first_name, last_name, onboarding_completed").in("id", studentIds);
  return data ?? [];
}

async function getModuleProgressSummary(userIds: string[]): Promise<Map<string, { completed: number; lastActivity: string | null }>> {
  if (userIds.length === 0) return new Map();
  const supabase = await createClient();
  const { data }: { data: { user_id: string; status: string; last_activity_at: string | null }[] | null } = await supabase
    .from("module_progress")
    .select("user_id, status, last_activity_at")
    .in("user_id", userIds);

  const map = new Map<string, { completed: number; lastActivity: string | null }>();
  for (const row of data ?? []) {
    const entry = map.get(row.user_id) ?? { completed: 0, lastActivity: null };
    if (row.status === "completed") entry.completed += 1;
    if (row.last_activity_at && (!entry.lastActivity || row.last_activity_at > entry.lastActivity)) entry.lastActivity = row.last_activity_at;
    map.set(row.user_id, entry);
  }
  return map;
}

export async function listStudentsOverview(): Promise<AdminStudentRow[]> {
  const profiles = await getStudentProfiles();
  const progress = await getModuleProgressSummary(profiles.map((p) => p.id));

  return profiles.map((p) => ({
    id: p.id,
    firstName: p.first_name,
    lastName: p.last_name,
    onboardingCompleted: p.onboarding_completed,
    modulesCompleted: progress.get(p.id)?.completed ?? 0,
    lastActivityAt: progress.get(p.id)?.lastActivity ?? null,
  }));
}
