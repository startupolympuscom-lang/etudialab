"use server";

import { createClient } from "@/utils/supabase/server";
import { asWritePayload, type LeadUpdate } from "@/lib/database.types";
import {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  magicLinkSchema,
} from "@/lib/validations/auth";

export interface ActionResult {
  error?: string;
  success?: boolean;
}

function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}

/** Links a pre-existing lead (from the freebie flow) to a freshly created account, without duplicating it. */
async function linkLeadToUser(email: string, userId: string): Promise<void> {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return; // optional in local dev without the service key
  try {
    const { createAdminClient } = await import("@/utils/supabase/admin");
    const admin = createAdminClient();
    const payload: LeadUpdate = { converted_user_id: userId };
    await admin.from("leads").update(asWritePayload(payload)).is("converted_user_id", null).ilike("email", email);
  } catch {
    // Non-fatal: lead linking is a nice-to-have, never block account creation on it.
  }
}

export async function signUpAction(input: unknown): Promise<ActionResult> {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Formulaire invalide" };
  }
  const { firstName, lastName, accountType, email, password } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { first_name: firstName, last_name: lastName, account_type: accountType },
      emailRedirectTo: `${siteUrl()}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    if (/already registered/i.test(error.message)) {
      return { error: "Un compte existe déjà avec cette adresse e-mail." };
    }
    return { error: error.message };
  }

  if (data.user) {
    await linkLeadToUser(email, data.user.id);
  }

  return { success: true };
}

export async function logInAction(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Formulaire invalide" };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (/invalid login credentials/i.test(error.message)) {
      return { error: "E-mail ou mot de passe incorrect." };
    }
    if (/email not confirmed/i.test(error.message)) {
      return { error: "Merci de confirmer ton adresse e-mail avant de te connecter." };
    }
    return { error: error.message };
  }
  return { success: true };
}

export async function logOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
}

export async function sendMagicLinkAction(input: unknown): Promise<ActionResult> {
  const parsed = magicLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Formulaire invalide" };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: { emailRedirectTo: `${siteUrl()}/auth/callback?next=/dashboard` },
  });
  if (error) return { error: error.message };
  return { success: true };
}

export async function requestPasswordResetAction(input: unknown): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Formulaire invalide" };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl()}/auth/callback?next=/reset-password`,
  });
  if (error) return { error: error.message };
  return { success: true };
}

export async function updatePasswordAction(input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Formulaire invalide" };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };
  return { success: true };
}

export async function resendConfirmationAction(email: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${siteUrl()}/auth/callback?next=/onboarding` },
  });
  if (error) return { error: error.message };
  return { success: true };
}
