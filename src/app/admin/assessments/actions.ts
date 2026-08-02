"use server";

import { revalidatePath } from "next/cache";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { setAssessmentStatus } from "@/lib/admin/assessments";
import type { ContentStatus } from "@/lib/database.types";

export async function setAssessmentStatusAction(id: string, status: ContentStatus): Promise<{ error?: string }> {
  const user = await requireRole(STAFF_ROLES, "/admin/assessments");
  const result = await setAssessmentStatus(id, status);
  if (result.error) return result;
  await logAdminAction(user.id, `assessment.${status}`, "assessment", id);
  revalidatePath("/admin/assessments");
  return {};
}
