-- Skill mastery tracking and the corrective-learning (remediation) loop.

create table public.skill_mastery (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  objective_id uuid not null references public.learning_objectives (id) on delete cascade,
  mastery_level numeric(4, 3) not null default 0 check (mastery_level >= 0 and mastery_level <= 1),
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'mastered')),
  last_assessed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, objective_id)
);

create index skill_mastery_user_idx on public.skill_mastery (user_id);
create trigger skill_mastery_set_updated_at before update on public.skill_mastery
  for each row execute function public.set_updated_at();

create table public.practice_sets (
  id uuid primary key default gen_random_uuid(),
  objective_id uuid not null references public.learning_objectives (id) on delete cascade,
  module_id uuid references public.modules (id) on delete set null,
  title text not null,
  description text,
  status content_status not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger practice_sets_set_updated_at before update on public.practice_sets
  for each row execute function public.set_updated_at();

create table public.practice_set_questions (
  practice_set_id uuid not null references public.practice_sets (id) on delete cascade,
  question_id uuid not null references public.assessment_questions (id) on delete cascade,
  sort_order int not null default 0,
  primary key (practice_set_id, question_id)
);

create table public.remediation_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  attempt_id uuid references public.assessment_attempts (id) on delete cascade,
  objective_id uuid not null references public.learning_objectives (id) on delete cascade,
  module_id uuid references public.modules (id) on delete set null,
  practice_set_id uuid references public.practice_sets (id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index remediation_user_idx on public.remediation_recommendations (user_id, status);

create table public.practice_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  practice_set_id uuid not null references public.practice_sets (id) on delete cascade,
  remediation_id uuid references public.remediation_recommendations (id) on delete set null,
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted', 'graded')),
  score numeric(5, 2),
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  created_at timestamptz not null default now()
);

create index practice_attempts_user_idx on public.practice_attempts (user_id);

create table public.practice_attempt_answers (
  id uuid primary key default gen_random_uuid(),
  practice_attempt_id uuid not null references public.practice_attempts (id) on delete cascade,
  question_id uuid not null references public.assessment_questions (id) on delete cascade,
  selected_choice_ids uuid[] not null default '{}',
  numeric_response numeric,
  text_response text,
  is_correct boolean,
  answered_at timestamptz not null default now(),
  unique (practice_attempt_id, question_id)
);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.skill_mastery enable row level security;
alter table public.practice_sets enable row level security;
alter table public.practice_set_questions enable row level security;
alter table public.remediation_recommendations enable row level security;
alter table public.practice_attempts enable row level security;
alter table public.practice_attempt_answers enable row level security;

create policy "skill_mastery: own read" on public.skill_mastery for select using (auth.uid() = user_id);
create policy "skill_mastery: parent reads linked student" on public.skill_mastery for select using (public.is_parent_of(auth.uid(), user_id));
create policy "skill_mastery: own upsert" on public.skill_mastery for insert with check (auth.uid() = user_id);
create policy "skill_mastery: own update" on public.skill_mastery for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "skill_mastery: staff read" on public.skill_mastery for select using (public.is_admin(auth.uid()));

create policy "practice_sets: read published" on public.practice_sets for select using (status = 'published');
create policy "practice_sets: staff manage" on public.practice_sets for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "practice_set_questions: read with set" on public.practice_set_questions for select using (
  exists (select 1 from public.practice_sets ps where ps.id = practice_set_id and ps.status = 'published')
);
create policy "practice_set_questions: staff manage" on public.practice_set_questions for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "remediation: own read" on public.remediation_recommendations for select using (auth.uid() = user_id);
create policy "remediation: parent reads linked student" on public.remediation_recommendations for select using (public.is_parent_of(auth.uid(), user_id));
create policy "remediation: own update" on public.remediation_recommendations for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "remediation: staff manage" on public.remediation_recommendations for all
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
-- Server-side logic (running as the authenticated user) creates recommendations
-- right after grading, so students may insert their own rows too.
create policy "remediation: own insert" on public.remediation_recommendations for insert with check (auth.uid() = user_id);

create policy "practice_attempts: own manage" on public.practice_attempts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "practice_attempts: parent reads linked student" on public.practice_attempts for select using (public.is_parent_of(auth.uid(), user_id));
create policy "practice_attempts: staff read" on public.practice_attempts for select using (public.is_admin(auth.uid()));

create policy "practice_attempt_answers: own manage" on public.practice_attempt_answers for all using (
  exists (select 1 from public.practice_attempts pa where pa.id = practice_attempt_id and pa.user_id = auth.uid())
) with check (
  exists (select 1 from public.practice_attempts pa where pa.id = practice_attempt_id and pa.user_id = auth.uid())
);
create policy "practice_attempt_answers: staff read" on public.practice_attempt_answers for select using (public.is_admin(auth.uid()));
