import type { Metadata } from "next";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { listSubjectsAdmin } from "@/lib/admin/curriculum";
import { listAcademicSystemOptions, listGrades } from "@/lib/admin/academics";
import { Card } from "@/components/ui/card";
import { NewCurriculumForm } from "./new-curriculum-form";

export const metadata: Metadata = { title: "Nouveau programme" };

export default async function NewCurriculumPage() {
  await requireRole(STAFF_ROLES, "/admin/curriculum/curricula/new");
  const [subjects, systems, grades] = await Promise.all([listSubjectsAdmin(), listAcademicSystemOptions(), listGrades()]);

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 font-heading text-2xl font-extrabold text-navy-500">Nouveau programme</h1>
      <Card>
        <NewCurriculumForm
          subjects={subjects}
          systems={systems}
          grades={grades.map((g) => ({ id: g.id, name: g.name, academicSystemId: g.academicSystemId }))}
        />
      </Card>
    </div>
  );
}
