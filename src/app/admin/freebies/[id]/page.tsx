import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { getFreebieForAdmin } from "@/lib/admin/freebies";
import { Card } from "@/components/ui/card";
import { FreebieForm } from "../freebie-form";

export const metadata: Metadata = { title: "Modifier la ressource" };

export default async function EditFreebiePage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(STAFF_ROLES, "/admin/freebies");
  const { id } = await params;
  const freebie = await getFreebieForAdmin(id);
  if (!freebie) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 font-heading text-2xl font-extrabold text-navy-500">{freebie.title}</h1>
      <Card>
        <FreebieForm
          freebieId={freebie.id}
          status={freebie.status}
          defaultValues={{
            slug: freebie.slug,
            title: freebie.title,
            subtitle: freebie.subtitle ?? "",
            description: freebie.description ?? "",
            type: freebie.type,
            resourceExternalUrl: freebie.resourceExternalUrl ?? "",
          }}
        />
      </Card>
    </div>
  );
}
