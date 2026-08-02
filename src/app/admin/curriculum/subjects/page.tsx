import type { Metadata } from "next";
import { requireRole, STAFF_ROLES } from "@/lib/auth";
import { listSubjectsAdmin } from "@/lib/admin/curriculum";
import { Card } from "@/components/ui/card";
import { SubjectForm } from "./subject-form";

export const metadata: Metadata = { title: "Matières" };

export default async function AdminSubjectsPage() {
  await requireRole(STAFF_ROLES, "/admin/curriculum/subjects");
  const subjects = await listSubjectsAdmin();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-extrabold text-navy-500">Matières</h1>
      <Card>
        <SubjectForm />
      </Card>
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-navy-100 text-xs font-semibold uppercase tracking-wide text-navy-400">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Nom</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((s) => (
              <tr key={s.id} className="border-b border-navy-50">
                <td className="px-4 py-3 text-navy-400">{s.code}</td>
                <td className="px-4 py-3 font-medium text-navy-500">{s.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
