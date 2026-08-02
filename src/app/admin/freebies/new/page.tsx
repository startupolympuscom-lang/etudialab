import type { Metadata } from "next";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { FreebieForm } from "../freebie-form";

export const metadata: Metadata = { title: "Nouvelle ressource" };

export default async function NewFreebiePage() {
  await requireRole(STAFF_ROLES, "/admin/freebies/new");
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 font-heading text-2xl font-extrabold text-navy-500">Nouvelle ressource gratuite</h1>
      <Card>
        <FreebieForm />
      </Card>
    </div>
  );
}
