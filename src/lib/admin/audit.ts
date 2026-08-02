import "server-only";
import { createClient } from "@/utils/supabase/server";
import { asWritePayload, type AdminAuditLogInsert } from "@/lib/database.types";

export async function logAdminAction(
  actorId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  before: unknown = null,
  after: unknown = null
): Promise<void> {
  const supabase = await createClient();
  const payload: AdminAuditLogInsert = { actor_id: actorId, action, entity_type: entityType, entity_id: entityId, before, after };
  await supabase.from("admin_audit_logs").insert(asWritePayload(payload));
}

export interface AuditLogView {
  id: string;
  actorId: string | null;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
}

export async function listAuditLogs(limit = 100): Promise<AuditLogView[]> {
  const supabase = await createClient();
  const { data }: {
    data: { id: string; actor_id: string | null; action: string; entity_type: string; entity_id: string | null; created_at: string }[] | null;
  } = await supabase
    .from("admin_audit_logs")
    .select("id, actor_id, action, entity_type, entity_id, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  const actorIds = Array.from(new Set((data ?? []).map((d) => d.actor_id).filter((v): v is string => !!v)));
  const { data: profiles }: { data: { id: string; first_name: string | null; last_name: string | null }[] | null } = await supabase
    .from("profiles")
    .select("id, first_name, last_name")
    .in("id", actorIds.length > 0 ? actorIds : ["00000000-0000-0000-0000-000000000000"]);
  const profileById = new Map((profiles ?? []).map((p) => [p.id, p]));

  return (data ?? []).map((row) => {
    const actor = row.actor_id ? profileById.get(row.actor_id) : undefined;
    return {
      id: row.id,
      actorId: row.actor_id,
      actorName: actor ? `${actor.first_name ?? ""} ${actor.last_name ?? ""}`.trim() || "Utilisateur" : "Système",
      action: row.action,
      entityType: row.entity_type,
      entityId: row.entity_id,
      createdAt: row.created_at,
    };
  });
}
