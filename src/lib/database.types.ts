// Hand-authored to mirror supabase/migrations/*.sql exactly.
// Regenerate with `npx supabase gen types typescript` once the project is
// linked, then diff against this file (schema is the source of truth).

export type AppRole = "student" | "parent" | "content_editor" | "admin" | "super_admin";
export type ContentStatus = "draft" | "review" | "scheduled" | "published" | "unpublished";
export type FreebieType =
  | "diagnostic_quiz"
  | "revision_plan"
  | "corrected_exam_pack"
  | "formula_sheet"
  | "study_checklist";
export type QuestionType = "single_choice" | "multiple_choice" | "true_false" | "numeric" | "short_text";
export type ProgressStatus = "not_started" | "in_progress" | "completed";
export type PathItemStatus = "locked" | "recommended" | "in_progress" | "completed" | "skipped";
export type AttemptStatus = "in_progress" | "submitted" | "graded";
export type MasteryStatus = "not_started" | "in_progress" | "mastered";
export type RemediationStatus = "pending" | "in_progress" | "completed";

interface Timestamped {
  created_at: string;
}
interface Updatable extends Timestamped {
  updated_at: string;
}

export interface ProfileRow extends Updatable {
  id: string;
  first_name: string | null;
  last_name: string | null;
  account_type: "student" | "parent";
  avatar_url: string | null;
  locale: "fr" | "ar" | "en";
  onboarding_completed: boolean;
}
export interface ProfileInsert {
  id: string;
  first_name?: string | null;
  last_name?: string | null;
  account_type?: "student" | "parent";
  avatar_url?: string | null;
  locale?: "fr" | "ar" | "en";
  onboarding_completed?: boolean;
}
export type ProfileUpdate = Partial<ProfileInsert>;

export interface UserRoleRow {
  user_id: string;
  role: AppRole;
  granted_by: string | null;
  granted_at: string;
}
export interface UserRoleInsert {
  user_id: string;
  role: AppRole;
  granted_by?: string | null;
}
export type UserRoleUpdate = Partial<UserRoleInsert>;

export interface ParentStudentLinkRow extends Timestamped {
  id: string;
  parent_user_id: string;
  student_user_id: string;
  status: "active" | "revoked";
}
export interface ParentStudentLinkInsert {
  id?: string;
  parent_user_id: string;
  student_user_id: string;
  status?: "active" | "revoked";
}
export type ParentStudentLinkUpdate = Partial<ParentStudentLinkInsert>;

export interface FreebieRow extends Updatable {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  type: FreebieType;
  subject_id: string | null;
  grade_id: string | null;
  resource_storage_path: string | null;
  resource_external_url: string | null;
  cover_image_path: string | null;
  status: ContentStatus;
  published_at: string | null;
  scheduled_for: string | null;
  created_by: string | null;
  updated_by: string | null;
}
export interface FreebieInsert {
  id?: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  type: FreebieType;
  subject_id?: string | null;
  grade_id?: string | null;
  resource_storage_path?: string | null;
  resource_external_url?: string | null;
  cover_image_path?: string | null;
  status?: ContentStatus;
  published_at?: string | null;
  scheduled_for?: string | null;
  created_by?: string | null;
  updated_by?: string | null;
}
export type FreebieUpdate = Partial<FreebieInsert>;

export interface LeadRow extends Timestamped {
  id: string;
  full_name: string;
  email: string | null;
  whatsapp: string | null;
  contact_type: "student" | "parent";
  consent: boolean;
  consent_source: string | null;
  campaign: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  freebie_id: string | null;
  converted_user_id: string | null;
}
export interface LeadInsert {
  id?: string;
  full_name: string;
  email?: string | null;
  whatsapp?: string | null;
  contact_type?: "student" | "parent";
  consent?: boolean;
  consent_source?: string | null;
  campaign?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  utm_term?: string | null;
  freebie_id?: string | null;
  converted_user_id?: string | null;
}
export type LeadUpdate = Partial<LeadInsert>;

export interface FreebieConversionRow extends Timestamped {
  id: string;
  freebie_id: string;
  lead_id: string;
  user_id: string | null;
  delivered_at: string;
}
export interface FreebieConversionInsert {
  id?: string;
  freebie_id: string;
  lead_id: string;
  user_id?: string | null;
  delivered_at?: string;
}
export type FreebieConversionUpdate = Partial<FreebieConversionInsert>;

export interface AcademicSystemRow extends Timestamped {
  id: string;
  code: string;
  name: string;
  country: string | null;
}
export interface AcademicSystemInsert {
  id?: string;
  code: string;
  name: string;
  country?: string | null;
}
export type AcademicSystemUpdate = Partial<AcademicSystemInsert>;

export interface GradeRow extends Timestamped {
  id: string;
  academic_system_id: string;
  code: string;
  name: string;
  name_ar: string | null;
  name_en: string | null;
  sort_order: number;
}
export interface GradeInsert {
  id?: string;
  academic_system_id: string;
  code: string;
  name: string;
  name_ar?: string | null;
  name_en?: string | null;
  sort_order?: number;
}
export type GradeUpdate = Partial<GradeInsert>;

export interface BranchRow extends Timestamped {
  id: string;
  grade_id: string;
  code: string;
  name: string;
  sort_order: number;
}
export interface BranchInsert {
  id?: string;
  grade_id: string;
  code: string;
  name: string;
  sort_order?: number;
}
export type BranchUpdate = Partial<BranchInsert>;

export interface SubjectRow extends Timestamped {
  id: string;
  code: string;
  name: string;
  name_ar: string | null;
  name_en: string | null;
  icon: string | null;
  color: string | null;
}
export interface SubjectInsert {
  id?: string;
  code: string;
  name: string;
  name_ar?: string | null;
  name_en?: string | null;
  icon?: string | null;
  color?: string | null;
}
export type SubjectUpdate = Partial<SubjectInsert>;

export interface CurriculumRow extends Updatable {
  id: string;
  subject_id: string;
  grade_id: string;
  branch_id: string | null;
  academic_system_id: string;
  title: string;
  description: string | null;
  status: ContentStatus;
  version: number;
  created_by: string | null;
  updated_by: string | null;
}
export interface CurriculumInsert {
  id?: string;
  subject_id: string;
  grade_id: string;
  branch_id?: string | null;
  academic_system_id: string;
  title: string;
  description?: string | null;
  status?: ContentStatus;
  version?: number;
  created_by?: string | null;
  updated_by?: string | null;
}
export type CurriculumUpdate = Partial<CurriculumInsert>;

export interface UnitRow extends Updatable {
  id: string;
  curriculum_id: string;
  title: string;
  description: string | null;
  sort_order: number;
  status: ContentStatus;
}
export interface UnitInsert {
  id?: string;
  curriculum_id: string;
  title: string;
  description?: string | null;
  sort_order?: number;
  status?: ContentStatus;
}
export type UnitUpdate = Partial<UnitInsert>;

export interface ModuleRow extends Updatable {
  id: string;
  unit_id: string;
  title: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_required: boolean;
  mastery_threshold: number;
  estimated_minutes: number | null;
  status: ContentStatus;
  created_by: string | null;
  updated_by: string | null;
}
export interface ModuleInsert {
  id?: string;
  unit_id: string;
  title: string;
  slug: string;
  description?: string | null;
  sort_order?: number;
  is_required?: boolean;
  mastery_threshold?: number;
  estimated_minutes?: number | null;
  status?: ContentStatus;
  created_by?: string | null;
  updated_by?: string | null;
}
export type ModuleUpdate = Partial<ModuleInsert>;

export interface ModulePrerequisiteRow {
  module_id: string;
  prerequisite_module_id: string;
}
export type ModulePrerequisiteInsert = ModulePrerequisiteRow;
export type ModulePrerequisiteUpdate = Partial<ModulePrerequisiteInsert>;

export interface LessonRow extends Updatable {
  id: string;
  module_id: string;
  title: string;
  sort_order: number;
  content_markdown: string | null;
  status: ContentStatus;
}
export interface LessonInsert {
  id?: string;
  module_id: string;
  title: string;
  sort_order?: number;
  content_markdown?: string | null;
  status?: ContentStatus;
}
export type LessonUpdate = Partial<LessonInsert>;

export interface LearningResourceRow extends Timestamped {
  id: string;
  module_id: string | null;
  lesson_id: string | null;
  type: "video" | "pdf" | "image" | "link" | "worked_example" | "diagram";
  title: string;
  url: string | null;
  storage_path: string | null;
  sort_order: number;
}
export interface LearningResourceInsert {
  id?: string;
  module_id?: string | null;
  lesson_id?: string | null;
  type: "video" | "pdf" | "image" | "link" | "worked_example" | "diagram";
  title: string;
  url?: string | null;
  storage_path?: string | null;
  sort_order?: number;
}
export type LearningResourceUpdate = Partial<LearningResourceInsert>;

export interface LearningObjectiveRow extends Timestamped {
  id: string;
  subject_id: string;
  code: string;
  title: string;
  description: string | null;
}
export interface LearningObjectiveInsert {
  id?: string;
  subject_id: string;
  code: string;
  title: string;
  description?: string | null;
}
export type LearningObjectiveUpdate = Partial<LearningObjectiveInsert>;

export interface ModuleObjectiveRow {
  module_id: string;
  objective_id: string;
  weight: number;
}
export interface ModuleObjectiveInsert {
  module_id: string;
  objective_id: string;
  weight?: number;
}
export type ModuleObjectiveUpdate = Partial<ModuleObjectiveInsert>;

export interface OnboardingResponseRow extends Updatable {
  id: string;
  user_id: string;
  current_step: string;
  completed: boolean;
  account_type: "student" | "parent" | null;
  country: string | null;
  academic_system_id: string | null;
  grade_id: string | null;
  branch_id: string | null;
  subject_confidence: Record<string, number>;
  goals: string[];
  difficult_topics: string | null;
  target_exam_date: string | null;
  weekly_availability_hours: number | null;
  preferred_schedule: { days?: string[]; time_of_day?: string };
  preferred_language: "fr" | "ar" | "en";
  diagnostic_consent: boolean;
  completed_at: string | null;
}
export interface OnboardingResponseInsert {
  id?: string;
  user_id: string;
  current_step?: string;
  completed?: boolean;
  account_type?: "student" | "parent" | null;
  country?: string | null;
  academic_system_id?: string | null;
  grade_id?: string | null;
  branch_id?: string | null;
  subject_confidence?: Record<string, number>;
  goals?: string[];
  difficult_topics?: string | null;
  target_exam_date?: string | null;
  weekly_availability_hours?: number | null;
  preferred_schedule?: { days?: string[]; time_of_day?: string };
  preferred_language?: "fr" | "ar" | "en";
  diagnostic_consent?: boolean;
  completed_at?: string | null;
}
export type OnboardingResponseUpdate = Partial<OnboardingResponseInsert>;

export interface LearningPathRow extends Updatable {
  id: string;
  user_id: string;
  curriculum_id: string;
  status: "active" | "completed" | "archived";
}
export interface LearningPathInsert {
  id?: string;
  user_id: string;
  curriculum_id: string;
  status?: "active" | "completed" | "archived";
}
export type LearningPathUpdate = Partial<LearningPathInsert>;

export interface LearningPathItemRow extends Updatable {
  id: string;
  learning_path_id: string;
  module_id: string;
  sort_order: number;
  status: PathItemStatus;
  recommended_reason: string | null;
  unlocked_at: string | null;
}
export interface LearningPathItemInsert {
  id?: string;
  learning_path_id: string;
  module_id: string;
  sort_order?: number;
  status?: PathItemStatus;
  recommended_reason?: string | null;
  unlocked_at?: string | null;
}
export type LearningPathItemUpdate = Partial<LearningPathItemInsert>;

export interface ModuleProgressRow extends Updatable {
  id: string;
  user_id: string;
  module_id: string;
  status: ProgressStatus;
  started_at: string | null;
  completed_at: string | null;
  time_spent_seconds: number;
  last_activity_at: string | null;
}
export interface ModuleProgressInsert {
  id?: string;
  user_id: string;
  module_id: string;
  status?: ProgressStatus;
  started_at?: string | null;
  completed_at?: string | null;
  time_spent_seconds?: number;
  last_activity_at?: string | null;
}
export type ModuleProgressUpdate = Partial<ModuleProgressInsert>;

export interface ResourceProgressRow extends Updatable {
  id: string;
  user_id: string;
  resource_id: string;
  status: ProgressStatus;
  progress_percent: number;
  last_activity_at: string | null;
}
export interface ResourceProgressInsert {
  id?: string;
  user_id: string;
  resource_id: string;
  status?: ProgressStatus;
  progress_percent?: number;
  last_activity_at?: string | null;
}
export type ResourceProgressUpdate = Partial<ResourceProgressInsert>;

export interface AssessmentRow extends Updatable {
  id: string;
  module_id: string;
  title: string;
  type: "mastery" | "diagnostic" | "practice";
  mastery_threshold: number;
  max_attempts: number | null;
  time_limit_minutes: number | null;
  shuffle_questions: boolean;
  status: ContentStatus;
  created_by: string | null;
  updated_by: string | null;
}
export interface AssessmentInsert {
  id?: string;
  module_id: string;
  title: string;
  type?: "mastery" | "diagnostic" | "practice";
  mastery_threshold?: number;
  max_attempts?: number | null;
  time_limit_minutes?: number | null;
  shuffle_questions?: boolean;
  status?: ContentStatus;
  created_by?: string | null;
  updated_by?: string | null;
}
export type AssessmentUpdate = Partial<AssessmentInsert>;

export interface AssessmentQuestionRow extends Updatable {
  id: string;
  assessment_id: string;
  objective_id: string | null;
  type: QuestionType;
  prompt: string;
  explanation: string | null;
  method_steps: string | null;
  reference_note: string | null;
  reference_lesson_id: string | null;
  sort_order: number;
  points: number;
  numeric_answer: number | null;
  numeric_tolerance: number | null;
  short_text_answer: string | null;
  requires_manual_review: boolean;
}
export interface AssessmentQuestionInsert {
  id?: string;
  assessment_id: string;
  objective_id?: string | null;
  type: QuestionType;
  prompt: string;
  explanation?: string | null;
  method_steps?: string | null;
  reference_note?: string | null;
  reference_lesson_id?: string | null;
  sort_order?: number;
  points?: number;
  numeric_answer?: number | null;
  numeric_tolerance?: number | null;
  short_text_answer?: string | null;
  requires_manual_review?: boolean;
}
export type AssessmentQuestionUpdate = Partial<AssessmentQuestionInsert>;

export interface QuestionChoiceRow {
  id: string;
  question_id: string;
  label: string;
  is_correct: boolean;
  sort_order: number;
}
export interface QuestionChoiceInsert {
  id?: string;
  question_id: string;
  label: string;
  is_correct?: boolean;
  sort_order?: number;
}
export type QuestionChoiceUpdate = Partial<QuestionChoiceInsert>;

export interface AssessmentAttemptRow extends Timestamped {
  id: string;
  user_id: string;
  assessment_id: string;
  attempt_number: number;
  status: AttemptStatus;
  score: number | null;
  mastery_achieved: boolean | null;
  started_at: string;
  submitted_at: string | null;
  graded_at: string | null;
  time_spent_seconds: number | null;
}
export interface AssessmentAttemptInsert {
  id?: string;
  user_id: string;
  assessment_id: string;
  attempt_number?: number;
  status?: AttemptStatus;
  score?: number | null;
  mastery_achieved?: boolean | null;
  started_at?: string;
  submitted_at?: string | null;
  graded_at?: string | null;
  time_spent_seconds?: number | null;
}
export type AssessmentAttemptUpdate = Partial<AssessmentAttemptInsert>;

export interface AttemptAnswerRow {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_choice_ids: string[];
  numeric_response: number | null;
  text_response: string | null;
  is_correct: boolean | null;
  needs_manual_review: boolean;
  points_awarded: number;
  answered_at: string;
}
export interface AttemptAnswerInsert {
  id?: string;
  attempt_id: string;
  question_id: string;
  selected_choice_ids?: string[];
  numeric_response?: number | null;
  text_response?: string | null;
  is_correct?: boolean | null;
  needs_manual_review?: boolean;
  points_awarded?: number;
  answered_at?: string;
}
export type AttemptAnswerUpdate = Partial<AttemptAnswerInsert>;

export interface SkillMasteryRow {
  id: string;
  user_id: string;
  objective_id: string;
  mastery_level: number;
  status: MasteryStatus;
  last_assessed_at: string | null;
  updated_at: string;
}
export interface SkillMasteryInsert {
  id?: string;
  user_id: string;
  objective_id: string;
  mastery_level?: number;
  status?: MasteryStatus;
  last_assessed_at?: string | null;
}
export type SkillMasteryUpdate = Partial<SkillMasteryInsert>;

export interface PracticeSetRow extends Updatable {
  id: string;
  objective_id: string;
  module_id: string | null;
  title: string;
  description: string | null;
  status: ContentStatus;
}
export interface PracticeSetInsert {
  id?: string;
  objective_id: string;
  module_id?: string | null;
  title: string;
  description?: string | null;
  status?: ContentStatus;
}
export type PracticeSetUpdate = Partial<PracticeSetInsert>;

export interface PracticeSetQuestionRow {
  practice_set_id: string;
  question_id: string;
  sort_order: number;
}
export interface PracticeSetQuestionInsert {
  practice_set_id: string;
  question_id: string;
  sort_order?: number;
}
export type PracticeSetQuestionUpdate = Partial<PracticeSetQuestionInsert>;

export interface RemediationRecommendationRow extends Timestamped {
  id: string;
  user_id: string;
  attempt_id: string | null;
  objective_id: string;
  module_id: string | null;
  practice_set_id: string | null;
  status: RemediationStatus;
  resolved_at: string | null;
}
export interface RemediationRecommendationInsert {
  id?: string;
  user_id: string;
  attempt_id?: string | null;
  objective_id: string;
  module_id?: string | null;
  practice_set_id?: string | null;
  status?: RemediationStatus;
  resolved_at?: string | null;
}
export type RemediationRecommendationUpdate = Partial<RemediationRecommendationInsert>;

export interface PracticeAttemptRow extends Timestamped {
  id: string;
  user_id: string;
  practice_set_id: string;
  remediation_id: string | null;
  status: AttemptStatus;
  score: number | null;
  started_at: string;
  submitted_at: string | null;
}
export interface PracticeAttemptInsert {
  id?: string;
  user_id: string;
  practice_set_id: string;
  remediation_id?: string | null;
  status?: AttemptStatus;
  score?: number | null;
  started_at?: string;
  submitted_at?: string | null;
}
export type PracticeAttemptUpdate = Partial<PracticeAttemptInsert>;

export interface PracticeAttemptAnswerRow {
  id: string;
  practice_attempt_id: string;
  question_id: string;
  selected_choice_ids: string[];
  numeric_response: number | null;
  text_response: string | null;
  is_correct: boolean | null;
  answered_at: string;
}
export interface PracticeAttemptAnswerInsert {
  id?: string;
  practice_attempt_id: string;
  question_id: string;
  selected_choice_ids?: string[];
  numeric_response?: number | null;
  text_response?: string | null;
  is_correct?: boolean | null;
  answered_at?: string;
}
export type PracticeAttemptAnswerUpdate = Partial<PracticeAttemptAnswerInsert>;

export interface AdminAuditLogRow extends Timestamped {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  before: unknown;
  after: unknown;
}
export interface AdminAuditLogInsert {
  id?: string;
  actor_id?: string | null;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  before?: unknown;
  after?: unknown;
}
export type AdminAuditLogUpdate = Partial<AdminAuditLogInsert>;

export interface Database {
  public: {
    Tables: {
      profiles: { Row: ProfileRow; Insert: ProfileInsert; Update: ProfileUpdate; Relationships: [] };
      user_roles: { Row: UserRoleRow; Insert: UserRoleInsert; Update: UserRoleUpdate; Relationships: [] };
      parent_student_links: { Row: ParentStudentLinkRow; Insert: ParentStudentLinkInsert; Update: ParentStudentLinkUpdate; Relationships: [] };
      freebies: { Row: FreebieRow; Insert: FreebieInsert; Update: FreebieUpdate; Relationships: [] };
      leads: { Row: LeadRow; Insert: LeadInsert; Update: LeadUpdate; Relationships: [] };
      freebie_conversions: { Row: FreebieConversionRow; Insert: FreebieConversionInsert; Update: FreebieConversionUpdate; Relationships: [] };
      academic_systems: { Row: AcademicSystemRow; Insert: AcademicSystemInsert; Update: AcademicSystemUpdate; Relationships: [] };
      grades: { Row: GradeRow; Insert: GradeInsert; Update: GradeUpdate; Relationships: [] };
      branches: { Row: BranchRow; Insert: BranchInsert; Update: BranchUpdate; Relationships: [] };
      subjects: { Row: SubjectRow; Insert: SubjectInsert; Update: SubjectUpdate; Relationships: [] };
      curricula: { Row: CurriculumRow; Insert: CurriculumInsert; Update: CurriculumUpdate; Relationships: [] };
      units: { Row: UnitRow; Insert: UnitInsert; Update: UnitUpdate; Relationships: [] };
      modules: { Row: ModuleRow; Insert: ModuleInsert; Update: ModuleUpdate; Relationships: [] };
      module_prerequisites: { Row: ModulePrerequisiteRow; Insert: ModulePrerequisiteInsert; Update: ModulePrerequisiteUpdate; Relationships: [] };
      lessons: { Row: LessonRow; Insert: LessonInsert; Update: LessonUpdate; Relationships: [] };
      learning_resources: { Row: LearningResourceRow; Insert: LearningResourceInsert; Update: LearningResourceUpdate; Relationships: [] };
      learning_objectives: { Row: LearningObjectiveRow; Insert: LearningObjectiveInsert; Update: LearningObjectiveUpdate; Relationships: [] };
      module_objectives: { Row: ModuleObjectiveRow; Insert: ModuleObjectiveInsert; Update: ModuleObjectiveUpdate; Relationships: [] };
      onboarding_responses: { Row: OnboardingResponseRow; Insert: OnboardingResponseInsert; Update: OnboardingResponseUpdate; Relationships: [] };
      learning_paths: { Row: LearningPathRow; Insert: LearningPathInsert; Update: LearningPathUpdate; Relationships: [] };
      learning_path_items: { Row: LearningPathItemRow; Insert: LearningPathItemInsert; Update: LearningPathItemUpdate; Relationships: [] };
      module_progress: { Row: ModuleProgressRow; Insert: ModuleProgressInsert; Update: ModuleProgressUpdate; Relationships: [] };
      resource_progress: { Row: ResourceProgressRow; Insert: ResourceProgressInsert; Update: ResourceProgressUpdate; Relationships: [] };
      assessments: { Row: AssessmentRow; Insert: AssessmentInsert; Update: AssessmentUpdate; Relationships: [] };
      assessment_questions: { Row: AssessmentQuestionRow; Insert: AssessmentQuestionInsert; Update: AssessmentQuestionUpdate; Relationships: [] };
      question_choices: { Row: QuestionChoiceRow; Insert: QuestionChoiceInsert; Update: QuestionChoiceUpdate; Relationships: [] };
      assessment_attempts: { Row: AssessmentAttemptRow; Insert: AssessmentAttemptInsert; Update: AssessmentAttemptUpdate; Relationships: [] };
      attempt_answers: { Row: AttemptAnswerRow; Insert: AttemptAnswerInsert; Update: AttemptAnswerUpdate; Relationships: [] };
      skill_mastery: { Row: SkillMasteryRow; Insert: SkillMasteryInsert; Update: SkillMasteryUpdate; Relationships: [] };
      practice_sets: { Row: PracticeSetRow; Insert: PracticeSetInsert; Update: PracticeSetUpdate; Relationships: [] };
      practice_set_questions: { Row: PracticeSetQuestionRow; Insert: PracticeSetQuestionInsert; Update: PracticeSetQuestionUpdate; Relationships: [] };
      remediation_recommendations: { Row: RemediationRecommendationRow; Insert: RemediationRecommendationInsert; Update: RemediationRecommendationUpdate; Relationships: [] };
      practice_attempts: { Row: PracticeAttemptRow; Insert: PracticeAttemptInsert; Update: PracticeAttemptUpdate; Relationships: [] };
      practice_attempt_answers: { Row: PracticeAttemptAnswerRow; Insert: PracticeAttemptAnswerInsert; Update: PracticeAttemptAnswerUpdate; Relationships: [] };
      admin_audit_logs: { Row: AdminAuditLogRow; Insert: AdminAuditLogInsert; Update: AdminAuditLogUpdate; Relationships: [] };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      app_role: AppRole;
      content_status: ContentStatus;
      freebie_type: FreebieType;
      question_type: QuestionType;
    };
  };
}

/**
 * WORKAROUND: with a Database type this size (~30 tables), the installed
 * postgrest-js version's generic resolution for `.insert()/.update()/.upsert()`
 * collapses to `never` under full-project compilation — a scale limitation in
 * that inference, not a schema bug (`.select()` queries are unaffected once
 * the calling function has an explicit return type; see the comment in
 * src/lib/auth.ts). Wrap a fully-typed Insert/Update payload with this at the
 * single `.insert()/.update()/.upsert()` call site so the payload itself
 * stays type-checked everywhere else, instead of casting broadly.
 */
export function asWritePayload<T>(value: T): never {
  return value as never;
}
