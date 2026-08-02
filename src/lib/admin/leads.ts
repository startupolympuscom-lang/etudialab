import "server-only";
import { createClient } from "@/utils/supabase/server";

export interface LeadRowView {
  id: string;
  fullName: string;
  email: string | null;
  whatsapp: string | null;
  contactType: string;
  freebieTitle: string | null;
  campaign: string | null;
  utmSource: string | null;
  converted: boolean;
  createdAt: string;
}

export async function listLeads(limit = 200): Promise<LeadRowView[]> {
  const supabase = await createClient();
  const { data }: {
    data: {
      id: string;
      full_name: string;
      email: string | null;
      whatsapp: string | null;
      contact_type: string;
      freebie_id: string | null;
      campaign: string | null;
      utm_source: string | null;
      converted_user_id: string | null;
      created_at: string;
    }[] | null;
  } = await supabase
    .from("leads")
    .select("id, full_name, email, whatsapp, contact_type, freebie_id, campaign, utm_source, converted_user_id, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  const freebieIds = Array.from(new Set((data ?? []).map((d) => d.freebie_id).filter((v): v is string => !!v)));
  const { data: freebies }: { data: { id: string; title: string }[] | null } = await supabase
    .from("freebies")
    .select("id, title")
    .in("id", freebieIds.length > 0 ? freebieIds : ["00000000-0000-0000-0000-000000000000"]);
  const freebieById = new Map((freebies ?? []).map((f) => [f.id, f.title]));

  return (data ?? []).map((row) => ({
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    whatsapp: row.whatsapp,
    contactType: row.contact_type,
    freebieTitle: row.freebie_id ? freebieById.get(row.freebie_id) ?? null : null,
    campaign: row.campaign,
    utmSource: row.utm_source,
    converted: !!row.converted_user_id,
    createdAt: row.created_at,
  }));
}
