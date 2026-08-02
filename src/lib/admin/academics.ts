import "server-only";
import { createClient } from "@/utils/supabase/server";
import { asWritePayload, type GradeInsert, type GradeUpdate } from "@/lib/database.types";

export interface AcademicSystemOption {
  id: string;
  name: string;
}

export async function listAcademicSystemOptions(): Promise<AcademicSystemOption[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("academic_systems").select("id, name").order("name");
  return data ?? [];
}

export interface AdminGradeRow {
  id: string;
  code: string;
  name: string;
  nameAr: string | null;
  nameEn: string | null;
  sortOrder: number;
  academicSystemId: string;
  academicSystemName: string;
}

export async function listGrades(): Promise<AdminGradeRow[]> {
  const supabase = await createClient();
  const { data }: {
    data: { id: string; code: string; name: string; name_ar: string | null; name_en: string | null; sort_order: number; academic_system_id: string }[] | null;
  } = await supabase
    .from("grades")
    .select("id, code, name, name_ar, name_en, sort_order, academic_system_id")
    .order("sort_order");

  const systems = await listAcademicSystemOptions();
  const systemById = new Map(systems.map((s) => [s.id, s.name]));

  return (data ?? []).map((g) => ({
    id: g.id,
    code: g.code,
    name: g.name,
    nameAr: g.name_ar,
    nameEn: g.name_en,
    sortOrder: g.sort_order,
    academicSystemId: g.academic_system_id,
    academicSystemName: systemById.get(g.academic_system_id) ?? "",
  }));
}

export interface GradeFormInput {
  academicSystemId: string;
  code: string;
  name: string;
  nameAr: string;
  nameEn: string;
  sortOrder: number;
}

export async function createGrade(input: GradeFormInput): Promise<{ error?: string }> {
  const supabase = await createClient();
  const payload: GradeInsert = {
    academic_system_id: input.academicSystemId,
    code: input.code,
    name: input.name,
    name_ar: input.nameAr || null,
    name_en: input.nameEn || null,
    sort_order: input.sortOrder,
  };
  const { error } = await supabase.from("grades").insert(asWritePayload(payload));
  if (error) return { error: error.message };
  return {};
}

export async function updateGrade(id: string, input: GradeFormInput): Promise<{ error?: string }> {
  const supabase = await createClient();
  const payload: GradeUpdate = {
    academic_system_id: input.academicSystemId,
    code: input.code,
    name: input.name,
    name_ar: input.nameAr || null,
    name_en: input.nameEn || null,
    sort_order: input.sortOrder,
  };
  const { error } = await supabase.from("grades").update(asWritePayload(payload)).eq("id", id);
  if (error) return { error: error.message };
  return {};
}

export async function deleteGrade(id: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.from("grades").delete().eq("id", id);
  if (error) return { error: error.message };
  return {};
}
