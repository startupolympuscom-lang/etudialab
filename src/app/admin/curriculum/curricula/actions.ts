"use server";

import { revalidatePath } from "next/cache";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { createCurriculum, setCurriculumStatus, setModuleStatus, updateModuleFields, updateLessonContent } from "@/lib/admin/curriculum";
import { curriculumFormSchema, moduleFormSchema } from "@/lib/validations/admin-curriculum";
import type { ContentStatus } from "@/lib/database.types";

export interface CurriculumActionResult {
  error?: string;
  id?: string;
}

export async function createCurriculumAction(input: unknown): Promise<CurriculumActionResult> {
  const user = await requireRole(STAFF_ROLES, "/admin/curriculum/curricula");
  const parsed = curriculumFormSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const result = await createCurriculum(parsed.data);
  if (result.error) return result;
  await logAdminAction(user.id, "curriculum.create", "curriculum", result.id ?? null, null, parsed.data);
  revalidatePath("/admin/curriculum/curricula");
  return { id: result.id };
}

export async function setCurriculumStatusAction(id: string, status: ContentStatus): Promise<CurriculumActionResult> {
  const user = await requireRole(STAFF_ROLES, "/admin/curriculum/curricula");
  const result = await setCurriculumStatus(id, status);
  if (result.error) return result;
  await logAdminAction(user.id, `curriculum.${status}`, "curriculum", id);
  revalidatePath("/admin/curriculum/curricula");
  revalidatePath(`/admin/curriculum/curricula/${id}`);
  return {};
}

export async function setModuleStatusAction(curriculumId: string, moduleId: string, status: ContentStatus): Promise<CurriculumActionResult> {
  const user = await requireRole(STAFF_ROLES, "/admin/curriculum/curricula");
  const result = await setModuleStatus(moduleId, status);
  if (result.error) return result;
  await logAdminAction(user.id, `module.${status}`, "module", moduleId);
  revalidatePath(`/admin/curriculum/curricula/${curriculumId}`);
  return {};
}

export async function updateModuleFieldsAction(moduleId: string, input: unknown): Promise<CurriculumActionResult> {
  const user = await requireRole(STAFF_ROLES, "/admin/curriculum/curricula");
  const parsed = moduleFormSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const result = await updateModuleFields(moduleId, parsed.data);
  if (result.error) return result;
  await logAdminAction(user.id, "module.update", "module", moduleId, null, parsed.data);
  revalidatePath(`/admin/curriculum/modules/${moduleId}`);
  return {};
}

export async function updateLessonContentAction(moduleId: string, lessonId: string, content: string): Promise<CurriculumActionResult> {
  const user = await requireRole(STAFF_ROLES, "/admin/curriculum/curricula");
  const result = await updateLessonContent(lessonId, content);
  if (result.error) return result;
  await logAdminAction(user.id, "lesson.update", "lesson", lessonId);
  revalidatePath(`/admin/curriculum/modules/${moduleId}`);
  return {};
}
