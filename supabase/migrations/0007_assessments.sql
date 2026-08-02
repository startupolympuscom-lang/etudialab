-- Assessment engine: assessments, questions, choices, attempts, answers.
-- Correct answers / explanations must never be selectable by a student
-- through the public read policy while an attempt is in progress — the
-- server only ever sends correct-answer data to the client after
-- submission, via a server-only query (see src/lib/assessments).

create type question_type as enum ('single_choice', 'multiple_choice', 'true_false', 'numeric', 'short_text');

create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  title text not null,
  type text not null default 'mastery' check (type in ('mastery', 'diagnostic', 'practice')),
  mastery_threshold numeric(4, 3) not null default 0.80 check (mastery_threshold > 0 and mastery_threshold <= 1),
  max_attempts int, -- null = unlimited
  time_limit_minutes int,
  shuffle_questions boolean not null default true,
  status content_status not null default 'draft',
  created_by uuid references auth.users (id),
  updated_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index assessments_module_idx on public.assessments (module_id);
create trigger assessments_set_updated_at before update on public.assessments
  for each row execute function public.set_updated_at();

create table public.assessment_questions (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  objective_id uuid references public.learning_objectives (id) on delete set null,
  type question_type not null,
  prompt text not null,
  explanation text, -- shown only after submission
  method_steps text, -- step-by-step correct method, shown after submission
  reference_note text, -- pointer to lesson/section/formula
  reference_lesson_id uuid references public.lessons (id) on delete set null,
  sort_order int not null default 0,
  points numeric(6, 2) not null default 1,
  numeric_answer numeric,
  numeric_tolerance numeric default 0,
  short_text_answer text, -- reference answer for manual review
  requires_manual_review boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index assessment_questions_assessment_idx on public.assessment_questions (assessment_id, sort_order);
create trigger assessment_questions_set_updated_at before update on public.assessment_questions
  for each row execute function public.set_updated_at();

create table public.question_choices (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.assessment_questions (id) on delete cascade,
  label text not null,
  is_correct boolean not null default false,
  sort_order int not null default 0
);

create index question_choices_question_idx on public.question_choices (question_id, sort_order);

create table public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  attempt_number int not null default 1,
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted', 'graded')),
  score numeric(5, 2),
  mastery_achieved boolean,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  graded_at timestamptz,
  time_spent_seconds int,
  created_at timestamptz not null default now()
);

create index assessment_attempts_user_idx on public.assessment_attempts (user_id, assessment_id);

create table public.attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.assessment_attempts (id) on delete cascade,
  question_id uuid not null references public.assessment_questions (id) on delete cascade,
  selected_choice_ids uuid[] not null default '{}',
  numeric_response numeric,
  text_response text,
  is_correct boolean,
  needs_manual_review boolean not null default false,
  points_awarded numeric(6, 2) not null default 0,
  answered_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);

create index attempt_answers_attempt_idx on public.attempt_answers (attempt_id);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.assessments enable row level security;
alter table public.assessment_questions enable row level security;
alter table public.question_choices enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.attempt_answers enable row level security;

create policy "assessments: read published module" on public.assessments for select using (
  status = 'published' and exists (select 1 from public.modules m where m.id = module_id and m.status = 'published')
);
create policy "assessments: staff read all" on public.assessments for select using (public.is_content_editor_or_above(auth.uid()));
create policy "assessments: staff manage" on public.assessments for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

-- Students may read question prompts/choices for a published assessment, but
-- application code (server actions) is responsible for stripping is_correct /
-- explanation / method_steps before an attempt is submitted. Staff read all.
create policy "assessment_questions: read published" on public.assessment_questions for select using (
  exists (select 1 from public.assessments a where a.id = assessment_id and a.status = 'published')
);
create policy "assessment_questions: staff manage" on public.assessment_questions for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "question_choices: read published" on public.question_choices for select using (
  exists (
    select 1 from public.assessment_questions q join public.assessments a on a.id = q.assessment_id
    where q.id = question_id and a.status = 'published'
  )
);
create policy "question_choices: staff manage" on public.question_choices for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "assessment_attempts: own manage" on public.assessment_attempts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "assessment_attempts: parent reads linked student" on public.assessment_attempts for select using (public.is_parent_of(auth.uid(), user_id));
create policy "assessment_attempts: staff read" on public.assessment_attempts for select using (public.is_admin(auth.uid()));
create policy "assessment_attempts: staff grade" on public.assessment_attempts for update using (public.is_admin(auth.uid()));

create policy "attempt_answers: own manage" on public.attempt_answers for all using (
  exists (select 1 from public.assessment_attempts at where at.id = attempt_id and at.user_id = auth.uid())
) with check (
  exists (select 1 from public.assessment_attempts at where at.id = attempt_id and at.user_id = auth.uid())
);
create policy "attempt_answers: parent reads linked student" on public.attempt_answers for select using (
  exists (select 1 from public.assessment_attempts at where at.id = attempt_id and public.is_parent_of(auth.uid(), at.user_id))
);
create policy "attempt_answers: staff read" on public.attempt_answers for select using (public.is_admin(auth.uid()));
create policy "attempt_answers: staff grade" on public.attempt_answers for update using (public.is_admin(auth.uid()));
