import "server-only";
import { createClient } from "@/utils/supabase/server";
import { asWritePayload, type ModuleProgressInsert, type ModuleProgressUpdate } from "@/lib/database.types";

// NOTE: every function here follows the pattern documented in AGENTS.md —
// explicit inline annotation on each `data` destructure, explicit return
// type on the wrapping function, and joins done as separate queries + JS
// maps rather than PostgREST embedded selects (whose result shape isn't
// safely inferable given how `Relationships` is declared in database.types.ts).

async function getSubjectsByIds(ids: string[]): Promise<{ id: string; code: string; name: string; color: string | null }[]> {
  if (ids.length === 0) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("subjects").select("id, code, name, color").in("id", ids);
  return data ?? [];
}

async function getGradesByIds(ids: string[]): Promise<{ id: string; name: string }[]> {
  if (ids.length === 0) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("grades").select("id, name").in("id", ids);
  return data ?? [];
}

async function getObjectiveTitlesByIds(ids: string[]): Promise<{ id: string; title: string }[]> {
  if (ids.length === 0) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("learning_objectives").select("id, title").in("id", ids);
  return data ?? [];
}

async function getModuleTitlesByIds(ids: string[]): Promise<{ id: string; title: string }[]> {
  if (ids.length === 0) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("modules").select("id, title").in("id", ids);
  return data ?? [];
}

export interface LearningPathItemView {
  id: string;
  moduleId: string;
  moduleTitle: string;
  moduleSlug: string;
  unitTitle: string;
  sortOrder: number;
  status: "locked" | "recommended" | "in_progress" | "completed" | "skipped";
  recommendedReason: string | null;
}

export interface LearningPathView {
  id: string;
  curriculumId: string;
  curriculumTitle: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  subjectColor: string | null;
  gradeName: string;
  items: LearningPathItemView[];
}

export async function getActiveLearningPaths(userId: string): Promise<LearningPathView[]> {
  const supabase = await createClient();

  const { data: paths }: { data: { id: string; curriculum_id: string }[] | null } = await supabase
    .from("learning_paths")
    .select("id, curriculum_id")
    .eq("user_id", userId)
    .eq("status", "active");

  if (!paths || paths.length === 0) return [];

  const curriculumIds = paths.map((p) => p.curriculum_id);

  const { data: curricula }: {
    data: { id: string; title: string; subject_id: string; grade_id: string }[] | null;
  } = await supabase.from("curricula").select("id, title, subject_id, grade_id").in("id", curriculumIds);

  const subjectIds = (curricula ?? []).map((c) => c.subject_id);
  const gradeIds = (curricula ?? []).map((c) => c.grade_id);

  const [subjects, grades] = await Promise.all([getSubjectsByIds(subjectIds), getGradesByIds(gradeIds)]);

  const subjectById = new Map((subjects ?? []).map((s) => [s.id, s]));
  const gradeById = new Map((grades ?? []).map((g) => [g.id, g]));
  const curriculumById = new Map((curricula ?? []).map((c) => [c.id, c]));

  const pathIds = paths.map((p) => p.id);
  const { data: items }: {
    data: { id: string; learning_path_id: string; module_id: string; sort_order: number; status: string; recommended_reason: string | null }[] | null;
  } = await supabase
    .from("learning_path_items")
    .select("id, learning_path_id, module_id, sort_order, status, recommended_reason")
    .in("learning_path_id", pathIds)
    .order("sort_order");

  const moduleIds = (items ?? []).map((i) => i.module_id);
  const { data: modules }: { data: { id: string; title: string; slug: string; unit_id: string }[] | null } = await supabase
    .from("modules")
    .select("id, title, slug, unit_id")
    .in("id", moduleIds.length > 0 ? moduleIds : ["00000000-0000-0000-0000-000000000000"]);

  const unitIds = (modules ?? []).map((m) => m.unit_id);
  const { data: units }: { data: { id: string; title: string }[] | null } = await supabase
    .from("units")
    .select("id, title")
    .in("id", unitIds.length > 0 ? unitIds : ["00000000-0000-0000-0000-000000000000"]);

  const moduleById = new Map((modules ?? []).map((m) => [m.id, m]));
  const unitById = new Map((units ?? []).map((u) => [u.id, u]));

  return paths.map((path) => {
    const curriculum = curriculumById.get(path.curriculum_id);
    const subject = curriculum ? subjectById.get(curriculum.subject_id) : undefined;
    const grade = curriculum ? gradeById.get(curriculum.grade_id) : undefined;
    const pathItems = (items ?? [])
      .filter((i) => i.learning_path_id === path.id)
      .map((i) => {
        const moduleRow = moduleById.get(i.module_id);
        const unit = moduleRow ? unitById.get(moduleRow.unit_id) : undefined;
        return {
          id: i.id,
          moduleId: i.module_id,
          moduleTitle: moduleRow?.title ?? "Module",
          moduleSlug: moduleRow?.slug ?? "",
          unitTitle: unit?.title ?? "",
          sortOrder: i.sort_order,
          status: i.status as LearningPathItemView["status"],
          recommendedReason: i.recommended_reason,
        };
      });

    return {
      id: path.id,
      curriculumId: path.curriculum_id,
      curriculumTitle: curriculum?.title ?? "",
      subjectId: curriculum?.subject_id ?? "",
      subjectCode: subject?.code ?? "",
      subjectName: subject?.name ?? "",
      subjectColor: subject?.color ?? null,
      gradeName: grade?.name ?? "",
      items: pathItems,
    };
  });
}

export interface ModuleProgressView {
  moduleId: string;
  status: "not_started" | "in_progress" | "completed";
  timeSpentSeconds: number;
  lastActivityAt: string | null;
  completedAt: string | null;
}

export async function getModuleProgressMap(userId: string): Promise<Map<string, ModuleProgressView>> {
  const supabase = await createClient();
  const { data }: {
    data: { module_id: string; status: string; time_spent_seconds: number; last_activity_at: string | null; completed_at: string | null }[] | null;
  } = await supabase
    .from("module_progress")
    .select("module_id, status, time_spent_seconds, last_activity_at, completed_at")
    .eq("user_id", userId);

  const map = new Map<string, ModuleProgressView>();
  for (const row of data ?? []) {
    map.set(row.module_id, {
      moduleId: row.module_id,
      status: row.status as ModuleProgressView["status"],
      timeSpentSeconds: row.time_spent_seconds,
      lastActivityAt: row.last_activity_at,
      completedAt: row.completed_at,
    });
  }
  return map;
}

export interface SkillMasteryView {
  objectiveId: string;
  objectiveTitle: string;
  subjectId: string;
  subjectName: string;
  masteryLevel: number;
  status: "not_started" | "in_progress" | "mastered";
}

export async function getSkillMastery(userId: string): Promise<SkillMasteryView[]> {
  const supabase = await createClient();
  const { data }: { data: { objective_id: string; mastery_level: number; status: string }[] | null } = await supabase
    .from("skill_mastery")
    .select("objective_id, mastery_level, status")
    .eq("user_id", userId);

  if (!data || data.length === 0) return [];

  const objectiveIds = data.map((d) => d.objective_id);
  const { data: objectives }: { data: { id: string; title: string; subject_id: string }[] | null } = await supabase
    .from("learning_objectives")
    .select("id, title, subject_id")
    .in("id", objectiveIds);

  const subjectIds = (objectives ?? []).map((o) => o.subject_id);
  const { data: subjects }: { data: { id: string; name: string }[] | null } = await supabase
    .from("subjects")
    .select("id, name")
    .in("id", subjectIds.length > 0 ? subjectIds : ["00000000-0000-0000-0000-000000000000"]);

  const objectiveById = new Map((objectives ?? []).map((o) => [o.id, o]));
  const subjectById = new Map((subjects ?? []).map((s) => [s.id, s]));

  return data.map((row) => {
    const objective = objectiveById.get(row.objective_id);
    const subject = objective ? subjectById.get(objective.subject_id) : undefined;
    return {
      objectiveId: row.objective_id,
      objectiveTitle: objective?.title ?? "",
      subjectId: objective?.subject_id ?? "",
      subjectName: subject?.name ?? "",
      masteryLevel: row.mastery_level,
      status: row.status as SkillMasteryView["status"],
    };
  });
}

export interface PendingRemediationView {
  id: string;
  objectiveTitle: string;
  moduleTitle: string | null;
  moduleId: string | null;
  practiceSetId: string | null;
}

export async function getPendingRemediation(userId: string): Promise<PendingRemediationView[]> {
  const supabase = await createClient();
  const { data }: {
    data: { id: string; objective_id: string; module_id: string | null; practice_set_id: string | null }[] | null;
  } = await supabase
    .from("remediation_recommendations")
    .select("id, objective_id, module_id, practice_set_id")
    .eq("user_id", userId)
    .eq("status", "pending");

  if (!data || data.length === 0) return [];

  const objectiveIds = data.map((d) => d.objective_id);
  const moduleIds = data.map((d) => d.module_id).filter((v): v is string => !!v);

  const [objectives, modules] = await Promise.all([getObjectiveTitlesByIds(objectiveIds), getModuleTitlesByIds(moduleIds)]);

  const objectiveById = new Map(objectives.map((o) => [o.id, o]));
  const moduleById = new Map(modules.map((m) => [m.id, m]));

  return data.map((row) => ({
    id: row.id,
    objectiveTitle: objectiveById.get(row.objective_id)?.title ?? "",
    moduleTitle: row.module_id ? moduleById.get(row.module_id)?.title ?? null : null,
    moduleId: row.module_id,
    practiceSetId: row.practice_set_id,
  }));
}

export interface UpcomingAssessmentView {
  id: string;
  title: string;
  moduleId: string;
  moduleTitle: string;
}

export async function getUpcomingAssessments(userId: string, moduleIds: string[]): Promise<UpcomingAssessmentView[]> {
  if (moduleIds.length === 0) return [];
  const supabase = await createClient();
  const { data }: { data: { id: string; title: string; module_id: string }[] | null } = await supabase
    .from("assessments")
    .select("id, title, module_id")
    .in("module_id", moduleIds)
    .eq("status", "published")
    .eq("type", "mastery");

  const { data: modules }: { data: { id: string; title: string }[] | null } = await supabase
    .from("modules")
    .select("id, title")
    .in("id", moduleIds);
  const moduleById = new Map((modules ?? []).map((m) => [m.id, m]));

  return (data ?? []).map((a) => ({
    id: a.id,
    title: a.title,
    moduleId: a.module_id,
    moduleTitle: moduleById.get(a.module_id)?.title ?? "",
  }));
}

export async function markModuleStarted(userId: string, moduleId: string): Promise<void> {
  const supabase = await createClient();
  const { data: existing }: { data: { id: string; status: string } | null } = await supabase
    .from("module_progress")
    .select("id, status")
    .eq("user_id", userId)
    .eq("module_id", moduleId)
    .maybeSingle();

  const nowIso = new Date().toISOString();

  if (!existing) {
    const payload: ModuleProgressInsert = {
      user_id: userId,
      module_id: moduleId,
      status: "in_progress",
      started_at: nowIso,
      last_activity_at: nowIso,
    };
    await supabase.from("module_progress").insert(asWritePayload(payload));
    return;
  }

  if (existing.status === "not_started") {
    const payload: ModuleProgressUpdate = { status: "in_progress", started_at: nowIso, last_activity_at: nowIso };
    await supabase.from("module_progress").update(asWritePayload(payload)).eq("id", existing.id);
  } else {
    const payload: ModuleProgressUpdate = { last_activity_at: nowIso };
    await supabase.from("module_progress").update(asWritePayload(payload)).eq("id", existing.id);
  }
}

export async function markModuleCompleted(userId: string, moduleId: string): Promise<void> {
  const supabase = await createClient();
  const nowIso = new Date().toISOString();
  const { data: existing }: { data: { id: string } | null } = await supabase
    .from("module_progress")
    .select("id")
    .eq("user_id", userId)
    .eq("module_id", moduleId)
    .maybeSingle();

  if (!existing) {
    const payload: ModuleProgressInsert = {
      user_id: userId,
      module_id: moduleId,
      status: "completed",
      started_at: nowIso,
      completed_at: nowIso,
      last_activity_at: nowIso,
    };
    await supabase.from("module_progress").insert(asWritePayload(payload));
    return;
  }

  const payload: ModuleProgressUpdate = { status: "completed", completed_at: nowIso, last_activity_at: nowIso };
  await supabase.from("module_progress").update(asWritePayload(payload)).eq("id", existing.id);
}

async function findLearningPathItemForModule(userId: string, moduleId: string): Promise<{ id: string; status: string } | null> {
  const supabase = await createClient();
  const { data: paths }: { data: { id: string }[] | null } = await supabase
    .from("learning_paths")
    .select("id")
    .eq("user_id", userId);
  const pathIds = (paths ?? []).map((p) => p.id);
  if (pathIds.length === 0) return null;

  const { data: item }: { data: { id: string; status: string } | null } = await supabase
    .from("learning_path_items")
    .select("id, status")
    .in("learning_path_id", pathIds)
    .eq("module_id", moduleId)
    .maybeSingle();
  return item;
}

/** Advances a locked/recommended path item to in_progress once the student opens the module. Never downgrades a completed item. */
export async function markLearningPathItemStarted(userId: string, moduleId: string): Promise<void> {
  const item = await findLearningPathItemForModule(userId, moduleId);
  if (!item || item.status === "completed" || item.status === "in_progress") return;
  const supabase = await createClient();
  const payload: { status: "in_progress" } = { status: "in_progress" };
  await supabase.from("learning_path_items").update(asWritePayload(payload)).eq("id", item.id);
}
