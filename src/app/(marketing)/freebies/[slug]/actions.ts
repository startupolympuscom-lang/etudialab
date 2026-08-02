"use server";

import { createClient } from "@/utils/supabase/server";
import { asWritePayload, type FreebieConversionInsert, type LeadInsert } from "@/lib/database.types";
import { leadCaptureSchema } from "@/lib/validations/lead";

export interface UtmParams {
  campaign?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
}

export interface SubmitLeadResult {
  error?: string;
  fieldErrors?: Record<string, string>;
  resourceUrl?: string;
  description?: string | null;
}

interface FreebieForDelivery {
  id: string;
  resource_storage_path: string | null;
  resource_external_url: string | null;
  description: string | null;
}

// NOTE: each Supabase-touching helper below has an explicit return type.
// Without it, inference across this many distinct tables collapses to
// `never` — see the comment in src/lib/auth.ts for the full explanation.

async function getFreebieForDelivery(slug: string): Promise<FreebieForDelivery | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("freebies")
    .select("id, resource_storage_path, resource_external_url, description")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data;
}

async function getCurrentUserId(): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

interface InsertLeadInput {
  fullName: string;
  email: string | null;
  whatsapp: string | null;
  contactType: "student" | "parent";
  consent: boolean;
  consentSource: string;
  freebieId: string;
  utm: UtmParams;
  userId: string | null;
}

async function insertLead(input: InsertLeadInput): Promise<{ id: string } | null> {
  const supabase = await createClient();
  const payload: LeadInsert = {
    full_name: input.fullName,
    email: input.email,
    whatsapp: input.whatsapp,
    contact_type: input.contactType,
    consent: input.consent,
    consent_source: input.consentSource,
    campaign: input.utm.campaign || null,
    utm_source: input.utm.utm_source || null,
    utm_medium: input.utm.utm_medium || null,
    utm_campaign: input.utm.utm_campaign || null,
    utm_content: input.utm.utm_content || null,
    utm_term: input.utm.utm_term || null,
    freebie_id: input.freebieId,
    converted_user_id: input.userId,
  };
  const { data } = await supabase.from("leads").insert(asWritePayload(payload)).select("id").single();
  return data;
}

async function insertFreebieConversion(freebieId: string, leadId: string, userId: string | null): Promise<boolean> {
  const supabase = await createClient();
  const payload: FreebieConversionInsert = { freebie_id: freebieId, lead_id: leadId, user_id: userId };
  const { error } = await supabase.from("freebie_conversions").insert(asWritePayload(payload));
  return !error;
}

async function getPublicResourceUrl(storagePath: string): Promise<string> {
  const supabase = await createClient();
  const { data } = supabase.storage.from("media").getPublicUrl(storagePath);
  return data.publicUrl;
}

export async function submitLeadAction(
  freebieSlug: string,
  input: unknown,
  utm: UtmParams
): Promise<SubmitLeadResult> {
  const parsed = leadCaptureSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString() ?? "form";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { error: "Merci de corriger les champs indiqués.", fieldErrors };
  }

  const freebie = await getFreebieForDelivery(freebieSlug);
  if (!freebie) {
    return { error: "Cette ressource n'est plus disponible." };
  }

  const userId = await getCurrentUserId();
  const { fullName, email, whatsapp, contactType, consent } = parsed.data;

  const lead = await insertLead({
    fullName,
    email: email || null,
    whatsapp: whatsapp || null,
    contactType,
    consent,
    consentSource: `freebie_landing:${freebieSlug}`,
    freebieId: freebie.id,
    utm,
    userId,
  });

  if (!lead) {
    return { error: "Une erreur est survenue. Merci de réessayer." };
  }

  const conversionOk = await insertFreebieConversion(freebie.id, lead.id, userId);
  if (!conversionOk) {
    return { error: "Une erreur est survenue lors de la livraison de la ressource." };
  }

  let resourceUrl: string | undefined;
  if (freebie.resource_external_url) {
    resourceUrl = freebie.resource_external_url;
  } else if (freebie.resource_storage_path) {
    resourceUrl = await getPublicResourceUrl(freebie.resource_storage_path);
  }

  return { resourceUrl, description: freebie.description };
}
