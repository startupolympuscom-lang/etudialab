import "server-only";
import { createClient } from "@/utils/supabase/server";
import { asWritePayload, type FreebieInsert, type FreebieUpdate, type FreebieType, type ContentStatus } from "@/lib/database.types";

export interface AdminFreebieRow {
  id: string;
  slug: string;
  title: string;
  type: FreebieType;
  status: ContentStatus;
  updatedAt: string;
}

export async function listAllFreebies(): Promise<AdminFreebieRow[]> {
  const supabase = await createClient();
  const { data }: { data: { id: string; slug: string; title: string; type: FreebieType; status: ContentStatus; updated_at: string }[] | null } =
    await supabase.from("freebies").select("id, slug, title, type, status, updated_at").order("updated_at", { ascending: false });
  return (data ?? []).map((f) => ({ id: f.id, slug: f.slug, title: f.title, type: f.type, status: f.status, updatedAt: f.updated_at }));
}

export interface AdminFreebieDetail {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  type: FreebieType;
  status: ContentStatus;
  resourceExternalUrl: string | null;
  subjectId: string | null;
  gradeId: string | null;
}

export async function getFreebieForAdmin(id: string): Promise<AdminFreebieDetail | null> {
  const supabase = await createClient();
  const { data }: {
    data: {
      id: string;
      slug: string;
      title: string;
      subtitle: string | null;
      description: string | null;
      type: FreebieType;
      status: ContentStatus;
      resource_external_url: string | null;
      subject_id: string | null;
      grade_id: string | null;
    } | null;
  } = await supabase
    .from("freebies")
    .select("id, slug, title, subtitle, description, type, status, resource_external_url, subject_id, grade_id")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    subtitle: data.subtitle,
    description: data.description,
    type: data.type,
    status: data.status,
    resourceExternalUrl: data.resource_external_url,
    subjectId: data.subject_id,
    gradeId: data.grade_id,
  };
}

export interface FreebieFormInput {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  type: FreebieType;
  resourceExternalUrl: string;
}

export async function createFreebie(actorId: string, input: FreebieFormInput): Promise<{ id?: string; error?: string }> {
  const supabase = await createClient();
  const payload: FreebieInsert = {
    slug: input.slug,
    title: input.title,
    subtitle: input.subtitle || null,
    description: input.description || null,
    type: input.type,
    resource_external_url: input.resourceExternalUrl || null,
    status: "draft",
    created_by: actorId,
    updated_by: actorId,
  };
  const { data, error } = await supabase.from("freebies").insert(asWritePayload(payload)).select("id").single();
  const row = data as { id: string } | null;
  if (error || !row) return { error: error?.message ?? "Création impossible." };
  return { id: row.id };
}

export async function updateFreebie(actorId: string, id: string, input: FreebieFormInput): Promise<{ error?: string }> {
  const supabase = await createClient();
  const payload: FreebieUpdate = {
    slug: input.slug,
    title: input.title,
    subtitle: input.subtitle || null,
    description: input.description || null,
    type: input.type,
    resource_external_url: input.resourceExternalUrl || null,
    updated_by: actorId,
  };
  const { error } = await supabase.from("freebies").update(asWritePayload(payload)).eq("id", id);
  if (error) return { error: error.message };
  return {};
}

export async function setFreebieStatus(actorId: string, id: string, status: "published" | "unpublished" | "draft"): Promise<{ error?: string }> {
  const supabase = await createClient();
  const payload: FreebieUpdate = {
    status,
    updated_by: actorId,
    published_at: status === "published" ? new Date().toISOString() : undefined,
  };
  const { error } = await supabase.from("freebies").update(asWritePayload(payload)).eq("id", id);
  if (error) return { error: error.message };
  return {};
}
