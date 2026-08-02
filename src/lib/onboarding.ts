import "server-only";
import { createClient } from "@/utils/supabase/server";
import { asWritePayload, type OnboardingResponseInsert, type OnboardingResponseRow } from "@/lib/database.types";

// NOTE: explicit return types + asWritePayload() throughout — required
// pattern, see AGENTS.md.

export async function getOnboardingState(userId: string): Promise<OnboardingResponseRow | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("onboarding_responses").select("*").eq("user_id", userId).maybeSingle();
  return data;
}

export async function saveOnboardingStep(
  userId: string,
  currentStep: string,
  patch: Partial<Omit<OnboardingResponseInsert, "user_id">>
): Promise<void> {
  const supabase = await createClient();
  const payload: OnboardingResponseInsert = { user_id: userId, current_step: currentStep, ...patch };
  const { error } = await supabase
    .from("onboarding_responses")
    .upsert(asWritePayload(payload), { onConflict: "user_id" });
  if (error) throw error;
}

interface CurriculumMatch {
  id: string;
  subject_id: string;
}

async function findMatchingCurricula(
  academicSystemId: string,
  gradeId: string,
  branchId: string | null,
  subjectIds: string[]
): Promise<CurriculumMatch[]> {
  if (subjectIds.length === 0) return [];
  const supabase = await createClient();
  const { data }: { data: { id: string; subject_id: string; branch_id: string | null }[] | null } = await supabase
    .from("curricula")
    .select("id, subject_id, branch_id")
    .eq("academic_system_id", academicSystemId)
    .eq("grade_id", gradeId)
    .eq("status", "published")
    .in("subject_id", subjectIds);

  return (data ?? [])
    .filter((c) => c.branch_id === null || c.branch_id === branchId)
    .map((c) => ({ id: c.id, subject_id: c.subject_id }));
}

interface OrderedModule {
  id: string;
  unit_sort: number;
  module_sort: number;
}

async function getOrderedModuleIds(curriculumId: string): Promise<string[]> {
  const supabase = await createClient();
  const { data: units }: { data: { id: string; sort_order: number }[] | null } = await supabase
    .from("units")
    .select("id, sort_order")
    .eq("curriculum_id", curriculumId)
    .eq("status", "published")
    .order("sort_order");

  if (!units || units.length === 0) return [];

  const unitIds = units.map((u) => u.id);
  const sortByUnit = new Map(units.map((u) => [u.id, u.sort_order]));

  const supabase2 = await createClient();
  const { data: modules }: { data: { id: string; unit_id: string; sort_order: number }[] | null } = await supabase2
    .from("modules")
    .select("id, unit_id, sort_order")
    .in("unit_id", unitIds)
    .eq("status", "published");

  const ordered: OrderedModule[] = (modules ?? []).map((m) => ({
    id: m.id,
    unit_sort: sortByUnit.get(m.unit_id) ?? 0,
    module_sort: m.sort_order,
  }));
  ordered.sort((a, b) => a.unit_sort - b.unit_sort || a.module_sort - b.module_sort);
  return ordered.map((m) => m.id);
}

async function ensureLearningPath(userId: string, curriculumId: string): Promise<string> {
  const supabase = await createClient();
  const { data: existing }: { data: { id: string } | null } = await supabase
    .from("learning_paths")
    .select("id")
    .eq("user_id", userId)
    .eq("curriculum_id", curriculumId)
    .maybeSingle();
  if (existing) return existing.id;

  const payload = { user_id: userId, curriculum_id: curriculumId, status: "active" as const };
  const { data: created, error } = await supabase
    .from("learning_paths")
    .insert(asWritePayload(payload))
    .select("id")
    .single();
  const createdRow = created as { id: string } | null;
  if (error || !createdRow) throw error ?? new Error("Failed to create learning path");
  return createdRow.id;
}

async function seedLearningPathItems(learningPathId: string, moduleIds: string[]): Promise<void> {
  if (moduleIds.length === 0) return;
  const supabase = await createClient();
  const { data: existingItems }: { data: { module_id: string }[] | null } = await supabase
    .from("learning_path_items")
    .select("module_id")
    .eq("learning_path_id", learningPathId);
  const existingModuleIds = new Set((existingItems ?? []).map((i) => i.module_id));

  const rows = moduleIds
    .filter((id) => !existingModuleIds.has(id))
    .map((moduleId, index) => ({
      learning_path_id: learningPathId,
      module_id: moduleId,
      sort_order: index * 10,
      status: index === 0 && existingModuleIds.size === 0 ? ("recommended" as const) : ("locked" as const),
      recommended_reason:
        index === 0 && existingModuleIds.size === 0
          ? "Premier module recommandé pour ton niveau et ta filière."
          : null,
      unlocked_at: index === 0 && existingModuleIds.size === 0 ? new Date().toISOString() : null,
    }));

  if (rows.length === 0) return;
  const { error } = await supabase.from("learning_path_items").insert(asWritePayload(rows));
  if (error) throw error;
}

/**
 * Deterministic rule-based matching: for each subject the student selected,
 * find the published curriculum for their academic system/grade/branch, then
 * build (or extend) a learning path with the first module recommended and
 * the rest locked behind it. Architecture leaves room to swap this for an
 * AI-assisted recommender later without changing the schema.
 */
export async function buildLearningPathsFromOnboarding(userId: string): Promise<void> {
  const state = await getOnboardingState(userId);
  if (!state || !state.academic_system_id || !state.grade_id) return;

  const subjectIds = Object.keys(state.subject_confidence ?? {});
  const curricula = await findMatchingCurricula(state.academic_system_id, state.grade_id, state.branch_id, subjectIds);

  for (const curriculum of curricula) {
    const moduleIds = await getOrderedModuleIds(curriculum.id);
    const pathId = await ensureLearningPath(userId, curriculum.id);
    await seedLearningPathItems(pathId, moduleIds);
  }
}

export async function completeOnboarding(userId: string): Promise<void> {
  const supabase = await createClient();

  const completePayload: OnboardingResponseInsert = {
    user_id: userId,
    completed: true,
    completed_at: new Date().toISOString(),
    current_step: "review",
  };
  const { error: onboardingErr } = await supabase
    .from("onboarding_responses")
    .upsert(asWritePayload(completePayload), { onConflict: "user_id" });
  if (onboardingErr) throw onboardingErr;

  await buildLearningPathsFromOnboarding(userId);

  const profilePayload = { onboarding_completed: true };
  const { error: profileErr } = await supabase.from("profiles").update(asWritePayload(profilePayload)).eq("id", userId);
  if (profileErr) throw profileErr;
}
