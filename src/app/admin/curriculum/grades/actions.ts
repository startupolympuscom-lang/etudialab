"use server";

import { revalidatePath } from "next/cache";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { createGrade, updateGrade, deleteGrade } from "@/lib/admin/academics";
import { gradeFormSchema } from "@/lib/validations/admin-academics";

export interface GradeActionResult {
  error?: string;
}

export async function createGradeAction(input: unknown): Promise<GradeActionResult> {
  const user = await requireRole(STAFF_ROLES, "/admin/curriculum/grades");
  const parsed = gradeFormSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const result = await createGrade(parsed.data);
  if (result.error) return result;
  await logAdminAction(user.id, "grade.create", "grade", null, null, parsed.data);
  revalidatePath("/admin/curriculum/grades");
  return {};
}

export async function updateGradeAction(id: string, input: unknown): Promise<GradeActionResult> {
  const user = await requireRole(STAFF_ROLES, "/admin/curriculum/grades");
  const parsed = gradeFormSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const result = await updateGrade(id, parsed.data);
  if (result.error) return result;
  await logAdminAction(user.id, "grade.update", "grade", id, null, parsed.data);
  revalidatePath("/admin/curriculum/grades");
  return {};
}

export async function deleteGradeAction(id: string): Promise<GradeActionResult> {
  const user = await requireRole(STAFF_ROLES, "/admin/curriculum/grades");
  const result = await deleteGrade(id);
  if (result.error) return result;
  await logAdminAction(user.id, "grade.delete", "grade", id);
  revalidatePath("/admin/curriculum/grades");
  return {};
}
