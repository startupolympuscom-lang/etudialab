import "server-only";
import { createClient } from "@/utils/supabase/server";
import type { FreebieRow, FreebieType } from "@/lib/database.types";

// NOTE: every exported function here has an explicit return type. See the
// comment in src/lib/auth.ts for why that's required, not just style.

export type FreebieListItem = Pick<
  FreebieRow,
  "id" | "slug" | "title" | "subtitle" | "description" | "type" | "cover_image_path" | "subject_id" | "grade_id" | "published_at"
>;

export async function listPublishedFreebies(): Promise<FreebieListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("freebies")
    .select("id, slug, title, subtitle, description, type, cover_image_path, subject_id, grade_id, published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getFreebieBySlug(slug: string): Promise<FreebieRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("freebies").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
  if (error) throw error;
  return data;
}

export interface SubjectOption {
  id: string;
  code: string;
  name: string;
  icon: string | null;
  color: string | null;
}

export interface GradeOption {
  id: string;
  code: string;
  name: string;
  academic_system_id: string;
}

export async function listSubjects(): Promise<SubjectOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("subjects").select("id, code, name, icon, color").order("name");
  if (error) throw error;
  return data ?? [];
}

async function listGrades(): Promise<GradeOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("grades").select("id, code, name, academic_system_id").order("sort_order");
  if (error) throw error;
  return data ?? [];
}

export async function listSubjectsWithGrades(): Promise<{ subjects: SubjectOption[]; grades: GradeOption[] }> {
  const [subjects, grades] = await Promise.all([listSubjects(), listGrades()]);
  return { subjects, grades };
}

export interface AcademicSystemOption {
  id: string;
  code: string;
  name: string;
  country: string | null;
}

export async function listAcademicSystems(): Promise<AcademicSystemOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("academic_systems").select("id, code, name, country");
  if (error) throw error;
  return data ?? [];
}

export interface GradeSimpleOption {
  id: string;
  code: string;
  name: string;
}

export async function listGradesForSystem(academicSystemId: string): Promise<GradeSimpleOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("grades")
    .select("id, code, name")
    .eq("academic_system_id", academicSystemId)
    .order("sort_order");
  if (error) throw error;
  return data ?? [];
}

export interface BranchOption {
  id: string;
  code: string;
  name: string;
}

export async function listBranchesForGrade(gradeId: string): Promise<BranchOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("branches").select("id, code, name").eq("grade_id", gradeId).order("sort_order");
  if (error) throw error;
  return data ?? [];
}

export type { FreebieType };
