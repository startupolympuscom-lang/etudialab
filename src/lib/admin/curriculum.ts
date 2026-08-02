import "server-only";
import { createClient } from "@/utils/supabase/server";
import {
  asWritePayload,
  type SubjectInsert,
  type CurriculumInsert,
  type CurriculumUpdate,
  type ModuleUpdate,
  type LessonUpdate,
  type ContentStatus,
} from "@/lib/database.types";

async function getNamesByIds(table: "subjects" | "grades", ids: string[]): Promise<{ id: string; name: string }[]> {
  if (ids.length === 0) return [];
  const supabase = await createClient();
  const { data } = await supabase.from(table).select("id, name").in("id", ids);
  return data ?? [];
}

export interface AdminSubjectRow {
  id: string;
  code: string;
  name: string;
}

export async function listSubjectsAdmin(): Promise<AdminSubjectRow[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("subjects").select("id, code, name").order("name");
  return data ?? [];
}

export async function createSubject(input: { code: string; name: string }): Promise<{ error?: string }> {
  const supabase = await createClient();
  const payload: SubjectInsert = { code: input.code, name: input.name };
  const { error } = await supabase.from("subjects").insert(asWritePayload(payload));
  if (error) return { error: error.message };
  return {};
}

export interface AdminCurriculumRow {
  id: string;
  title: string;
  status: ContentStatus;
  subjectName: string;
  gradeName: string;
  updatedAt: string;
}

export async function listCurricula(): Promise<AdminCurriculumRow[]> {
  const supabase = await createClient();
  const { data }: {
    data: { id: string; title: string; status: ContentStatus; subject_id: string; grade_id: string; updated_at: string }[] | null;
  } = await supabase.from("curricula").select("id, title, status, subject_id, grade_id, updated_at").order("updated_at", { ascending: false });

  const subjectIds = (data ?? []).map((c) => c.subject_id);
  const gradeIds = (data ?? []).map((c) => c.grade_id);
  const [subjects, grades] = await Promise.all([getNamesByIds("subjects", subjectIds), getNamesByIds("grades", gradeIds)]);
  const subjectById = new Map(subjects.map((s) => [s.id, s.name]));
  const gradeById = new Map(grades.map((g) => [g.id, g.name]));

  return (data ?? []).map((c) => ({
    id: c.id,
    title: c.title,
    status: c.status,
    subjectName: subjectById.get(c.subject_id) ?? "",
    gradeName: gradeById.get(c.grade_id) ?? "",
    updatedAt: c.updated_at,
  }));
}

export interface CurriculumFormInput {
  subjectId: string;
  gradeId: string;
  academicSystemId: string;
  title: string;
  description: string;
}

export async function createCurriculum(input: CurriculumFormInput): Promise<{ id?: string; error?: string }> {
  const supabase = await createClient();
  const payload: CurriculumInsert = {
    subject_id: input.subjectId,
    grade_id: input.gradeId,
    academic_system_id: input.academicSystemId,
    title: input.title,
    description: input.description || null,
  };
  const { data, error } = await supabase.from("curricula").insert(asWritePayload(payload)).select("id").single();
  const row = data as { id: string } | null;
  if (error || !row) return { error: error?.message ?? "Création impossible." };
  return { id: row.id };
}

export async function setCurriculumStatus(id: string, status: ContentStatus): Promise<{ error?: string }> {
  const supabase = await createClient();
  const payload: CurriculumUpdate = { status };
  const { error } = await supabase.from("curricula").update(asWritePayload(payload)).eq("id", id);
  if (error) return { error: error.message };
  return {};
}

export interface CurriculumDetail {
  id: string;
  title: string;
  status: ContentStatus;
  subjectName: string;
  gradeName: string;
  units: {
    id: string;
    title: string;
    modules: { id: string; title: string; slug: string; status: ContentStatus; sortOrder: number }[];
  }[];
}

async function getSubjectName(id: string): Promise<string> {
  const supabase = await createClient();
  const { data }: { data: { name: string } | null } = await supabase.from("subjects").select("name").eq("id", id).maybeSingle();
  return data?.name ?? "";
}

async function getGradeName(id: string): Promise<string> {
  const supabase = await createClient();
  const { data }: { data: { name: string } | null } = await supabase.from("grades").select("name").eq("id", id).maybeSingle();
  return data?.name ?? "";
}

async function getUnitsForCurriculum(curriculumId: string): Promise<{ id: string; title: string; sort_order: number }[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("units").select("id, title, sort_order").eq("curriculum_id", curriculumId).order("sort_order");
  return data ?? [];
}

async function getModulesForUnits(
  unitIds: string[]
): Promise<{ id: string; title: string; slug: string; status: ContentStatus; sort_order: number; unit_id: string }[]> {
  if (unitIds.length === 0) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("modules")
    .select("id, title, slug, status, sort_order, unit_id")
    .in("unit_id", unitIds)
    .order("sort_order");
  return data ?? [];
}

export async function getCurriculumDetail(id: string): Promise<CurriculumDetail | null> {
  const supabase = await createClient();
  const { data: curriculum }: {
    data: { id: string; title: string; status: ContentStatus; subject_id: string; grade_id: string } | null;
  } = await supabase.from("curricula").select("id, title, status, subject_id, grade_id").eq("id", id).maybeSingle();
  if (!curriculum) return null;

  const [subjectName, gradeName, units] = await Promise.all([
    getSubjectName(curriculum.subject_id),
    getGradeName(curriculum.grade_id),
    getUnitsForCurriculum(id),
  ]);

  const unitIds = units.map((u) => u.id);
  const modules = await getModulesForUnits(unitIds);

  return {
    id: curriculum.id,
    title: curriculum.title,
    status: curriculum.status,
    subjectName,
    gradeName,
    units: units.map((u) => ({
      id: u.id,
      title: u.title,
      modules: modules
        .filter((m) => m.unit_id === u.id)
        .map((m) => ({ id: m.id, title: m.title, slug: m.slug, status: m.status, sortOrder: m.sort_order })),
    })),
  };
}

export async function setModuleStatus(id: string, status: ContentStatus): Promise<{ error?: string }> {
  const supabase = await createClient();
  const payload: ModuleUpdate = { status };
  const { error } = await supabase.from("modules").update(asWritePayload(payload)).eq("id", id);
  if (error) return { error: error.message };
  return {};
}

export interface ModuleAdminDetail {
  id: string;
  title: string;
  description: string | null;
  status: ContentStatus;
  masteryThreshold: number;
  curriculumId: string;
  lessons: { id: string; title: string; contentMarkdown: string | null; status: ContentStatus }[];
}

export async function getModuleAdminDetail(id: string): Promise<ModuleAdminDetail | null> {
  const supabase = await createClient();
  const { data: moduleRow }: {
    data: { id: string; title: string; description: string | null; status: ContentStatus; mastery_threshold: number; unit_id: string } | null;
  } = await supabase.from("modules").select("id, title, description, status, mastery_threshold, unit_id").eq("id", id).maybeSingle();
  if (!moduleRow) return null;

  const { data: unit }: { data: { curriculum_id: string } | null } = await supabase
    .from("units")
    .select("curriculum_id")
    .eq("id", moduleRow.unit_id)
    .maybeSingle();

  const { data: lessons }: { data: { id: string; title: string; content_markdown: string | null; status: ContentStatus }[] | null } =
    await supabase.from("lessons").select("id, title, content_markdown, status").eq("module_id", id).order("sort_order");

  return {
    id: moduleRow.id,
    title: moduleRow.title,
    description: moduleRow.description,
    status: moduleRow.status,
    masteryThreshold: moduleRow.mastery_threshold,
    curriculumId: unit?.curriculum_id ?? "",
    lessons: (lessons ?? []).map((l) => ({ id: l.id, title: l.title, contentMarkdown: l.content_markdown, status: l.status })),
  };
}

export async function updateLessonContent(id: string, contentMarkdown: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const payload: LessonUpdate = { content_markdown: contentMarkdown };
  const { error } = await supabase.from("lessons").update(asWritePayload(payload)).eq("id", id);
  if (error) return { error: error.message };
  return {};
}

export async function updateModuleFields(
  id: string,
  input: { title: string; description: string; masteryThreshold: number }
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const payload: ModuleUpdate = { title: input.title, description: input.description || null, mastery_threshold: input.masteryThreshold };
  const { error } = await supabase.from("modules").update(asWritePayload(payload)).eq("id", id);
  if (error) return { error: error.message };
  return {};
}
