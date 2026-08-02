import "server-only";
import { createClient } from "@/utils/supabase/server";

// Same pattern as learning.ts — see AGENTS.md.

export interface ModuleDetail {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  estimatedMinutes: number | null;
  masteryThreshold: number;
  unitId: string;
  unitTitle: string;
  curriculumId: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  subjectColor: string | null;
}

export async function getModuleBySlugForSubject(subjectCode: string, moduleSlug: string): Promise<ModuleDetail | null> {
  const supabase = await createClient();

  const { data: subject }: { data: { id: string; code: string; name: string; color: string | null } | null } = await supabase
    .from("subjects")
    .select("id, code, name, color")
    .eq("code", subjectCode)
    .maybeSingle();
  if (!subject) return null;

  const { data: curricula }: { data: { id: string }[] | null } = await supabase
    .from("curricula")
    .select("id")
    .eq("subject_id", subject.id)
    .eq("status", "published");
  const curriculumIds = (curricula ?? []).map((c) => c.id);
  if (curriculumIds.length === 0) return null;

  const { data: units }: { data: { id: string; title: string; curriculum_id: string }[] | null } = await supabase
    .from("units")
    .select("id, title, curriculum_id")
    .in("curriculum_id", curriculumIds);
  const unitIds = (units ?? []).map((u) => u.id);
  if (unitIds.length === 0) return null;

  const { data: moduleRow }: {
    data: {
      id: string;
      title: string;
      slug: string;
      description: string | null;
      estimated_minutes: number | null;
      mastery_threshold: number;
      unit_id: string;
    } | null;
  } = await supabase
    .from("modules")
    .select("id, title, slug, description, estimated_minutes, mastery_threshold, unit_id")
    .in("unit_id", unitIds)
    .eq("slug", moduleSlug)
    .eq("status", "published")
    .maybeSingle();
  if (!moduleRow) return null;

  const unit = (units ?? []).find((u) => u.id === moduleRow.unit_id);

  return {
    id: moduleRow.id,
    title: moduleRow.title,
    slug: moduleRow.slug,
    description: moduleRow.description,
    estimatedMinutes: moduleRow.estimated_minutes,
    masteryThreshold: moduleRow.mastery_threshold,
    unitId: moduleRow.unit_id,
    unitTitle: unit?.title ?? "",
    curriculumId: unit?.curriculum_id ?? "",
    subjectId: subject.id,
    subjectCode: subject.code,
    subjectName: subject.name,
    subjectColor: subject.color,
  };
}

export interface LessonView {
  id: string;
  title: string;
  sortOrder: number;
  contentMarkdown: string | null;
}

export async function getLessonsForModule(moduleId: string): Promise<LessonView[]> {
  const supabase = await createClient();
  const { data }: { data: { id: string; title: string; sort_order: number; content_markdown: string | null }[] | null } =
    await supabase
      .from("lessons")
      .select("id, title, sort_order, content_markdown")
      .eq("module_id", moduleId)
      .eq("status", "published")
      .order("sort_order");
  return (data ?? []).map((l) => ({ id: l.id, title: l.title, sortOrder: l.sort_order, contentMarkdown: l.content_markdown }));
}

export interface ResourceView {
  id: string;
  type: string;
  title: string;
  url: string | null;
  storagePath: string | null;
}

export async function getResourcesForModule(moduleId: string): Promise<ResourceView[]> {
  const supabase = await createClient();
  const { data }: { data: { id: string; type: string; title: string; url: string | null; storage_path: string | null }[] | null } =
    await supabase.from("learning_resources").select("id, type, title, url, storage_path").eq("module_id", moduleId).order("sort_order");
  return (data ?? []).map((r) => ({ id: r.id, type: r.type, title: r.title, url: r.url, storagePath: r.storage_path }));
}

export interface ModuleObjectiveView {
  id: string;
  title: string;
  description: string | null;
}

export async function getObjectivesForModule(moduleId: string): Promise<ModuleObjectiveView[]> {
  const supabase = await createClient();
  const { data: links }: { data: { objective_id: string }[] | null } = await supabase
    .from("module_objectives")
    .select("objective_id")
    .eq("module_id", moduleId);
  const objectiveIds = (links ?? []).map((l) => l.objective_id);
  if (objectiveIds.length === 0) return [];

  const { data }: { data: { id: string; title: string; description: string | null }[] | null } = await supabase
    .from("learning_objectives")
    .select("id, title, description")
    .in("id", objectiveIds);
  return data ?? [];
}

export interface ModuleAssessmentView {
  id: string;
  title: string;
  masteryThreshold: number;
  maxAttempts: number | null;
  timeLimitMinutes: number | null;
}

export async function getMasteryAssessmentForModule(moduleId: string): Promise<ModuleAssessmentView | null> {
  const supabase = await createClient();
  const { data }: {
    data: { id: string; title: string; mastery_threshold: number; max_attempts: number | null; time_limit_minutes: number | null } | null;
  } = await supabase
    .from("assessments")
    .select("id, title, mastery_threshold, max_attempts, time_limit_minutes")
    .eq("module_id", moduleId)
    .eq("type", "mastery")
    .eq("status", "published")
    .maybeSingle();
  if (!data) return null;
  return {
    id: data.id,
    title: data.title,
    masteryThreshold: data.mastery_threshold,
    maxAttempts: data.max_attempts,
    timeLimitMinutes: data.time_limit_minutes,
  };
}

export async function getSubjectByCode(code: string): Promise<{ id: string; name: string; color: string | null } | null> {
  const supabase = await createClient();
  const { data }: { data: { id: string; name: string; color: string | null } | null } = await supabase
    .from("subjects")
    .select("id, name, color")
    .eq("code", code)
    .maybeSingle();
  return data;
}

export interface CurriculumUnitView {
  unitId: string;
  unitTitle: string;
  unitSortOrder: number;
  modules: { id: string; title: string; slug: string; sortOrder: number; isRequired: boolean }[];
}

export async function getCurriculumOutlineForSubject(subjectId: string): Promise<CurriculumUnitView[]> {
  const supabase = await createClient();
  const { data: curricula }: { data: { id: string }[] | null } = await supabase
    .from("curricula")
    .select("id")
    .eq("subject_id", subjectId)
    .eq("status", "published");
  const curriculumIds = (curricula ?? []).map((c) => c.id);
  if (curriculumIds.length === 0) return [];

  const { data: units }: { data: { id: string; title: string; sort_order: number }[] | null } = await supabase
    .from("units")
    .select("id, title, sort_order")
    .in("curriculum_id", curriculumIds)
    .eq("status", "published")
    .order("sort_order");
  const unitIds = (units ?? []).map((u) => u.id);
  if (unitIds.length === 0) return [];

  const { data: modules }: {
    data: { id: string; title: string; slug: string; sort_order: number; is_required: boolean; unit_id: string }[] | null;
  } = await supabase
    .from("modules")
    .select("id, title, slug, sort_order, is_required, unit_id")
    .in("unit_id", unitIds)
    .eq("status", "published")
    .order("sort_order");

  return (units ?? []).map((unit) => ({
    unitId: unit.id,
    unitTitle: unit.title,
    unitSortOrder: unit.sort_order,
    modules: (modules ?? [])
      .filter((m) => m.unit_id === unit.id)
      .map((m) => ({ id: m.id, title: m.title, slug: m.slug, sortOrder: m.sort_order, isRequired: m.is_required })),
  }));
}
