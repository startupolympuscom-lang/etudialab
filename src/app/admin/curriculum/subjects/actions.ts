"use server";

import { revalidatePath } from "next/cache";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { createSubject } from "@/lib/admin/curriculum";
import { subjectFormSchema } from "@/lib/validations/admin-subject";

export async function createSubjectAction(input: unknown): Promise<{ error?: string }> {
  const user = await requireRole(STAFF_ROLES, "/admin/curriculum/subjects");
  const parsed = subjectFormSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const result = await createSubject(parsed.data);
  if (result.error) return result;
  await logAdminAction(user.id, "subject.create", "subject", null, null, parsed.data);
  revalidatePath("/admin/curriculum/subjects");
  return {};
}
