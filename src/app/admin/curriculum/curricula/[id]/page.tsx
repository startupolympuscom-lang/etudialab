import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { getCurriculumDetail } from "@/lib/admin/curriculum";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { contentStatusLabel } from "@/lib/labels";
import { CurriculumStatusControls, ModuleStatusToggle } from "./controls";

export const metadata: Metadata = { title: "Programme" };

export default async function CurriculumDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(STAFF_ROLES, "/admin/curriculum/curricula");
  const { id } = await params;
  const curriculum = await getCurriculumDetail(id);
  if (!curriculum) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-navy-500">{curriculum.title}</h1>
          <p className="mt-1 text-sm text-navy-400">
            {curriculum.subjectName} · {curriculum.gradeName}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge tone={curriculum.status === "published" ? "success" : "neutral"}>{contentStatusLabel(curriculum.status)}</Badge>
          <CurriculumStatusControls curriculumId={curriculum.id} status={curriculum.status} />
        </div>
      </div>

      {curriculum.units.length === 0 ? (
        <Card>
          <p className="text-sm text-navy-400">
            Aucune unité pour ce programme pour le moment. Les unités et modules se créent via le SQL Editor Supabase ou une
            future interface dédiée — voir supabase/seed/seed.sql pour un exemple complet.
          </p>
        </Card>
      ) : (
        curriculum.units.map((unit) => (
          <Card key={unit.id}>
            <h2 className="font-heading text-lg font-bold text-navy-500">{unit.title}</h2>
            <ul className="mt-4 flex flex-col gap-2">
              {unit.modules.map((m) => (
                <li key={m.id} className="flex items-center justify-between rounded-xl border border-navy-100 px-4 py-3">
                  <div>
                    <Link href={`/admin/curriculum/modules/${m.id}`} className="focus-ring rounded text-sm font-semibold text-navy-500 hover:text-violet-600">
                      {m.title}
                    </Link>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge tone={m.status === "published" ? "success" : "neutral"}>{contentStatusLabel(m.status)}</Badge>
                    <ModuleStatusToggle curriculumId={curriculum.id} moduleId={m.id} status={m.status} />
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        ))
      )}
    </div>
  );
}
