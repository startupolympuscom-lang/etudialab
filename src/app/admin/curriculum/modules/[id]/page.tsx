import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { getModuleAdminDetail } from "@/lib/admin/curriculum";
import { Card } from "@/components/ui/card";
import { ModuleEditForm } from "./module-edit-form";
import { LessonEditor } from "./lesson-editor";

export const metadata: Metadata = { title: "Modifier le module" };

export default async function AdminModuleEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(STAFF_ROLES, "/admin/curriculum/curricula");
  const { id } = await params;
  const moduleDetail = await getModuleAdminDetail(id);
  if (!moduleDetail) notFound();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="font-heading text-2xl font-extrabold text-navy-500">{moduleDetail.title}</h1>

      <Card>
        <h2 className="mb-4 font-heading text-sm font-bold uppercase tracking-wide text-navy-400">Détails du module</h2>
        <ModuleEditForm
          moduleId={moduleDetail.id}
          defaultValues={{
            title: moduleDetail.title,
            description: moduleDetail.description ?? "",
            masteryThreshold: moduleDetail.masteryThreshold,
          }}
        />
      </Card>

      {moduleDetail.lessons.map((lesson) => (
        <Card key={lesson.id}>
          <h2 className="mb-4 font-heading text-sm font-bold uppercase tracking-wide text-navy-400">Leçon — {lesson.title}</h2>
          <LessonEditor moduleId={moduleDetail.id} lessonId={lesson.id} initialContent={lesson.contentMarkdown ?? ""} />
        </Card>
      ))}
    </div>
  );
}
