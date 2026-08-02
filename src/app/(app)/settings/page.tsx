import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/utils/supabase/server";
import { Card, CardHeader } from "@/components/ui/card";
import { SettingsForms } from "./settings-forms";

export const metadata: Metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: profile }: { data: { locale: "fr" | "ar" | "en" } | null } = await supabase
    .from("profiles")
    .select("locale")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <h1 className="font-heading text-2xl font-extrabold text-navy-500">Paramètres</h1>

      <Card>
        <CardHeader title="Profil" />
        <SettingsForms
          email={user.email ?? ""}
          firstName={user.profile?.firstName ?? ""}
          lastName={user.profile?.lastName ?? ""}
          locale={profile?.locale ?? "fr"}
        />
      </Card>
    </div>
  );
}
