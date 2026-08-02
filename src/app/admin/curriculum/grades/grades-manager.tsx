"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { inputClass } from "@/components/ui/form-field";
import type { AdminGradeRow, AcademicSystemOption } from "@/lib/admin/academics";
import { createGradeAction, updateGradeAction, deleteGradeAction } from "./actions";

interface RowForm {
  academicSystemId: string;
  code: string;
  name: string;
  nameAr: string;
  nameEn: string;
  sortOrder: number;
}

function emptyForm(defaultSystemId: string): RowForm {
  return { academicSystemId: defaultSystemId, code: "", name: "", nameAr: "", nameEn: "", sortOrder: 0 };
}

export function GradesManager({ grades, systems }: { grades: AdminGradeRow[]; systems: AcademicSystemOption[] }) {
  const router = useRouter();
  const defaultSystemId = systems[0]?.id ?? "";
  const [creating, setCreating] = useState<RowForm>(() => emptyForm(defaultSystemId));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<RowForm | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6">
      {error && <Alert tone="error">{error}</Alert>}

      <Card>
        <h2 className="mb-4 font-heading text-sm font-bold uppercase tracking-wide text-navy-400">Ajouter un niveau</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
          <select className={inputClass} value={creating.academicSystemId} onChange={(e) => setCreating((f) => ({ ...f, academicSystemId: e.target.value }))}>
            {systems.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <input placeholder="Code" className={inputClass} value={creating.code} onChange={(e) => setCreating((f) => ({ ...f, code: e.target.value }))} />
          <input placeholder="Nom (FR)" className={inputClass} value={creating.name} onChange={(e) => setCreating((f) => ({ ...f, name: e.target.value }))} />
          <input placeholder="Nom (AR)" className={inputClass} value={creating.nameAr} onChange={(e) => setCreating((f) => ({ ...f, nameAr: e.target.value }))} />
          <input placeholder="Nom (EN)" className={inputClass} value={creating.nameEn} onChange={(e) => setCreating((f) => ({ ...f, nameEn: e.target.value }))} />
          <input
            type="number"
            placeholder="Ordre"
            className={inputClass}
            value={creating.sortOrder}
            onChange={(e) => setCreating((f) => ({ ...f, sortOrder: Number(e.target.value) }))}
          />
        </div>
        <Button
          size="sm"
          className="mt-3"
          onClick={async () => {
            setError(null);
            const result = await createGradeAction(creating);
            if (result.error) setError(result.error);
            else {
              setCreating(emptyForm(defaultSystemId));
              router.refresh();
            }
          }}
        >
          Ajouter
        </Button>
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-navy-100 text-xs font-semibold uppercase tracking-wide text-navy-400">
            <tr>
              <th className="px-4 py-3">Système</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3">Ordre</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {grades.map((g) => {
              const isEditing = editingId === g.id;
              return (
                <tr key={g.id} className="border-b border-navy-50">
                  {isEditing && editForm ? (
                    <>
                      <td className="px-4 py-2">
                        <select className={inputClass} value={editForm.academicSystemId} onChange={(e) => setEditForm({ ...editForm, academicSystemId: e.target.value })}>
                          {systems.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-2">
                        <input className={inputClass} value={editForm.code} onChange={(e) => setEditForm({ ...editForm, code: e.target.value })} />
                      </td>
                      <td className="px-4 py-2">
                        <input className={inputClass} value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="number"
                          className={inputClass}
                          value={editForm.sortOrder}
                          onChange={(e) => setEditForm({ ...editForm, sortOrder: Number(e.target.value) })}
                        />
                      </td>
                      <td className="flex gap-2 px-4 py-2">
                        <Button
                          size="sm"
                          onClick={async () => {
                            setError(null);
                            const result = await updateGradeAction(g.id, editForm);
                            if (result.error) setError(result.error);
                            else {
                              setEditingId(null);
                              router.refresh();
                            }
                          }}
                        >
                          Enregistrer
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                          Annuler
                        </Button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-4 py-3 text-navy-400">{g.academicSystemName}</td>
                      <td className="px-4 py-3 text-navy-400">{g.code}</td>
                      <td className="px-4 py-3 font-medium text-navy-500">{g.name}</td>
                      <td className="px-4 py-3 text-navy-400">{g.sortOrder}</td>
                      <td className="flex gap-3 px-4 py-3">
                        <button
                          className="focus-ring rounded text-sm font-semibold text-violet-600"
                          onClick={() => {
                            setEditingId(g.id);
                            setEditForm({
                              academicSystemId: g.academicSystemId,
                              code: g.code,
                              name: g.name,
                              nameAr: g.nameAr ?? "",
                              nameEn: g.nameEn ?? "",
                              sortOrder: g.sortOrder,
                            });
                          }}
                        >
                          Modifier
                        </button>
                        <button
                          className="focus-ring rounded text-sm font-semibold text-coral-600"
                          onClick={async () => {
                            if (!confirm(`Supprimer le niveau « ${g.name} » ? Cette action est irréversible.`)) return;
                            setError(null);
                            const result = await deleteGradeAction(g.id);
                            if (result.error) setError(result.error);
                            else router.refresh();
                          }}
                        >
                          Supprimer
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
