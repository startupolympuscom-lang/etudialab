import "server-only";
import { createClient } from "@/utils/supabase/server";
import { asWritePayload, type ContentStatus } from "@/lib/database.types";

export interface AdminAssessmentRow {
  id: string;
  title: string;
  type: string;
  status: ContentStatus;
  moduleTitle: string;
  questionCount: number;
}

async function getModuleTitles(ids: string[]): Promise<{ id: string; title: string }[]> {
  if (ids.length === 0) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("modules").select("id, title").in("id", ids);
  return data ?? [];
}

async function getQuestionCounts(assessmentIds: string[]): Promise<Map<string, number>> {
  if (assessmentIds.length === 0) return new Map();
  const supabase = await createClient();
  const { data }: { data: { assessment_id: string }[] | null } = await supabase
    .from("assessment_questions")
    .select("assessment_id")
    .in("assessment_id", assessmentIds);
  const counts = new Map<string, number>();
  for (const row of data ?? []) counts.set(row.assessment_id, (counts.get(row.assessment_id) ?? 0) + 1);
  return counts;
}

export async function listAssessmentsAdmin(): Promise<AdminAssessmentRow[]> {
  const supabase = await createClient();
  const { data }: { data: { id: string; title: string; type: string; status: ContentStatus; module_id: string }[] | null } = await supabase
    .from("assessments")
    .select("id, title, type, status, module_id")
    .order("title");

  const moduleIds = Array.from(new Set((data ?? []).map((a) => a.module_id)));
  const assessmentIds = (data ?? []).map((a) => a.id);
  const [modules, counts] = await Promise.all([getModuleTitles(moduleIds), getQuestionCounts(assessmentIds)]);
  const moduleById = new Map(modules.map((m) => [m.id, m.title]));

  return (data ?? []).map((a) => ({
    id: a.id,
    title: a.title,
    type: a.type,
    status: a.status,
    moduleTitle: moduleById.get(a.module_id) ?? "",
    questionCount: counts.get(a.id) ?? 0,
  }));
}

export async function setAssessmentStatus(id: string, status: ContentStatus): Promise<{ error?: string }> {
  const supabase = await createClient();
  const payload = { status };
  const { error } = await supabase.from("assessments").update(asWritePayload(payload)).eq("id", id);
  if (error) return { error: error.message };
  return {};
}
