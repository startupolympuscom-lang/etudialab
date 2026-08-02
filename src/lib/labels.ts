export const FREEBIE_TYPE_LABELS: Record<string, string> = {
  diagnostic_quiz: "Quiz de diagnostic",
  revision_plan: "Plan de révision",
  corrected_exam_pack: "Pack d'examens corrigés",
  formula_sheet: "Fiche formule",
  study_checklist: "Checklist de révision",
};

export function freebieTypeLabel(type: string): string {
  return FREEBIE_TYPE_LABELS[type] ?? type;
}

export const CONTENT_STATUS_LABELS: Record<string, string> = {
  draft: "Brouillon",
  review: "En relecture",
  scheduled: "Programmé",
  published: "Publié",
  unpublished: "Dépublié",
};

export function contentStatusLabel(status: string): string {
  return CONTENT_STATUS_LABELS[status] ?? status;
}

export const APP_ROLE_LABELS: Record<string, string> = {
  student: "Élève",
  parent: "Parent",
  content_editor: "Éditeur de contenu",
  admin: "Administrateur",
  super_admin: "Super administrateur",
};

export function appRoleLabel(role: string): string {
  return APP_ROLE_LABELS[role] ?? role;
}
