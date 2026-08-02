"use server";

import { revalidatePath } from "next/cache";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { createFreebie, updateFreebie, setFreebieStatus } from "@/lib/admin/freebies";
import { freebieFormSchema } from "@/lib/validations/admin-freebie";

export interface FreebieActionResult {
  error?: string;
  id?: string;
}

export async function createFreebieAction(input: unknown): Promise<FreebieActionResult> {
  const user = await requireRole(STAFF_ROLES, "/admin/freebies");
  const parsed = freebieFormSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const result = await createFreebie(user.id, parsed.data);
  if (result.error) return { error: result.error };
  await logAdminAction(user.id, "freebie.create", "freebie", result.id ?? null, null, parsed.data);
  revalidatePath("/admin/freebies");
  return { id: result.id };
}

export async function updateFreebieAction(id: string, input: unknown): Promise<FreebieActionResult> {
  const user = await requireRole(STAFF_ROLES, "/admin/freebies");
  const parsed = freebieFormSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const result = await updateFreebie(user.id, id, parsed.data);
  if (result.error) return { error: result.error };
  await logAdminAction(user.id, "freebie.update", "freebie", id, null, parsed.data);
  revalidatePath("/admin/freebies");
  revalidatePath(`/admin/freebies/${id}`);
  return { id };
}

export async function setFreebieStatusAction(id: string, status: "published" | "unpublished" | "draft"): Promise<FreebieActionResult> {
  const user = await requireRole(STAFF_ROLES, "/admin/freebies");
  const result = await setFreebieStatus(user.id, id, status);
  if (result.error) return { error: result.error };
  await logAdminAction(user.id, `freebie.${status}`, "freebie", id);
  revalidatePath("/admin/freebies");
  return { id };
}
