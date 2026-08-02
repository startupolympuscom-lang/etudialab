-- Resumable student onboarding.

create table public.onboarding_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  current_step text not null default 'profile',
  completed boolean not null default false,
  account_type text check (account_type in ('student', 'parent')),
  country text,
  academic_system_id uuid references public.academic_systems (id),
  grade_id uuid references public.grades (id),
  branch_id uuid references public.branches (id),
  subject_confidence jsonb not null default '{}'::jsonb, -- { "<subject_id>": 1-5 }
  goals text[] not null default '{}',
  difficult_topics text,
  target_exam_date date,
  weekly_availability_hours numeric(4, 1),
  preferred_schedule jsonb not null default '{}'::jsonb, -- { days: [], time_of_day: '' }
  preferred_language text not null default 'fr' check (preferred_language in ('fr', 'ar', 'en')),
  diagnostic_consent boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger onboarding_responses_set_updated_at before update on public.onboarding_responses
  for each row execute function public.set_updated_at();

alter table public.onboarding_responses enable row level security;

create policy "onboarding: own read/write" on public.onboarding_responses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "onboarding: parent reads linked student" on public.onboarding_responses
  for select using (public.is_parent_of(auth.uid(), user_id));

create policy "onboarding: staff read all" on public.onboarding_responses
  for select using (public.is_admin(auth.uid()));
