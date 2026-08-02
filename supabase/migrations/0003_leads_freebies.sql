-- Freebie lead-conversion flow.

create type freebie_type as enum (
  'diagnostic_quiz', 'revision_plan', 'corrected_exam_pack', 'formula_sheet', 'study_checklist'
);

create table public.freebies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  description text,
  type freebie_type not null,
  subject_id uuid, -- FK added once subjects exists (0004)
  grade_id uuid,   -- FK added once grades exists (0004)
  resource_storage_path text,
  resource_external_url text,
  cover_image_path text,
  status content_status not null default 'draft',
  published_at timestamptz,
  scheduled_for timestamptz,
  created_by uuid references auth.users (id),
  updated_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index freebies_status_idx on public.freebies (status);
create trigger freebies_set_updated_at before update on public.freebies
  for each row execute function public.set_updated_at();

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text,
  whatsapp text,
  contact_type text not null default 'student' check (contact_type in ('student', 'parent')),
  consent boolean not null default true,
  consent_source text,
  campaign text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  freebie_id uuid references public.freebies (id) on delete set null,
  converted_user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint leads_contact_present check (email is not null or whatsapp is not null)
);

create index leads_email_idx on public.leads (lower(email));
create index leads_freebie_idx on public.leads (freebie_id);
create index leads_converted_user_idx on public.leads (converted_user_id);

create table public.freebie_conversions (
  id uuid primary key default gen_random_uuid(),
  freebie_id uuid not null references public.freebies (id) on delete cascade,
  lead_id uuid not null references public.leads (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  delivered_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index freebie_conversions_freebie_idx on public.freebie_conversions (freebie_id);
create index freebie_conversions_user_idx on public.freebie_conversions (user_id);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.freebies enable row level security;
alter table public.leads enable row level security;
alter table public.freebie_conversions enable row level security;

create policy "freebies: public reads published" on public.freebies
  for select using (status = 'published');

create policy "freebies: staff manage" on public.freebies
  for all using (public.is_content_editor_or_above(auth.uid()))
  with check (public.is_content_editor_or_above(auth.uid()));

-- Anonymous visitors may submit a lead (insert only, no read-back of others' leads).
create policy "leads: public insert" on public.leads
  for insert to anon, authenticated
  with check (true);

create policy "leads: user reads own converted lead" on public.leads
  for select using (auth.uid() = converted_user_id);

create policy "leads: admin manage" on public.leads
  for all using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

create policy "freebie_conversions: public insert" on public.freebie_conversions
  for insert to anon, authenticated
  with check (true);

create policy "freebie_conversions: user reads own" on public.freebie_conversions
  for select using (auth.uid() = user_id);

create policy "freebie_conversions: admin manage" on public.freebie_conversions
  for all using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));
