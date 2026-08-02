"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/utils/supabase/server";
import { asWritePayload, type ProfileUpdate } from "@/lib/database.types";
import { profileSettingsSchema } from "@/lib/validations/settings";
import { resetPasswordSchema } from "@/lib/validations/auth";

export interface SettingsActionResult {
  error?: string;
  success?: boolean;
}

export async function updateProfileSettingsAction(input: unknown): Promise<SettingsActionResult> {
  const user = await requireUser();
  const parsed = profileSettingsSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const payload: ProfileUpdate = { first_name: parsed.data.firstName, last_name: parsed.data.lastName, locale: parsed.data.locale };
  const { error } = await supabase.from("profiles").update(asWritePayload(payload)).eq("id", user.id);
  if (error) return { error: error.message };

  revalidatePath("/settings");
  return { success: true };
}

export async function updateSettingsPasswordAction(input: unknown): Promise<SettingsActionResult> {
  await requireUser();
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };
  return { success: true };
}
