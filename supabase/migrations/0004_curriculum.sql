-- Curriculum hierarchy:
-- academic_systems -> grades -> branches -> subjects -> curricula -> units -> modules -> lessons -> learning_resources
-- learning_objectives (skills) attach to modules via module_objectives.

create table public.academic_systems (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  country text,
  created_at timestamptz not null default now()
);

-- Grades are data, not code, so admins can add/modify levels (e.g. Moroccan
-- levels: 3ème Collège, Tronc Commun, 1ère Bac, 2ème Bac) without a deploy.
create table public.grades (
  id uuid primary key default gen_random_uuid(),
  academic_system_id uuid not null references public.academic_systems (id) on delete cascade,
  code text not null,
  name text not null,
  name_ar text,
  name_en text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (academic_system_id, code)
);

create table public.branches (
  id uuid primary key default gen_random_uuid(),
  grade_id uuid not null references public.grades (id) on delete cascade,
  code text not null,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (grade_id, code)
);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  name_ar text,
  name_en text,
  icon text,
  color text,
  created_at timestamptz not null default now()
);

alter table public.freebies
  add constraint freebies_subject_fk foreign key (subject_id) references public.subjects (id) on delete set null,
  add constraint freebies_grade_fk foreign key (grade_id) references public.grades (id) on delete set null;

create table public.curricula (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  grade_id uuid not null references public.grades (id) on delete cascade,
  branch_id uuid references public.branches (id) on delete set null,
  academic_system_id uuid not null references public.academic_systems (id) on delete cascade,
  title text not null,
  description text,
  status content_status not null default 'draft',
  version int not null default 1,
  created_by uuid references auth.users (id),
  updated_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index curricula_lookup_idx on public.curricula (subject_id, grade_id, branch_id, status);
create trigger curricula_set_updated_at before update on public.curricula
  for each row execute function public.set_updated_at();

create table public.units (
  id uuid primary key default gen_random_uuid(),
  curriculum_id uuid not null references public.curricula (id) on delete cascade,
  title text not null,
  description text,
  sort_order int not null default 0,
  status content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index units_curriculum_idx on public.units (curriculum_id, sort_order);
create trigger units_set_updated_at before update on public.units
  for each row execute function public.set_updated_at();

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units (id) on delete cascade,
  title text not null,
  slug text not null,
  description text,
  sort_order int not null default 0,
  is_required boolean not null default true,
  mastery_threshold numeric(4, 3) not null default 0.80 check (mastery_threshold > 0 and mastery_threshold <= 1),
  estimated_minutes int,
  status content_status not null default 'draft',
  created_by uuid references auth.users (id),
  updated_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (unit_id, slug)
);

create index modules_unit_idx on public.modules (unit_id, sort_order);
create trigger modules_set_updated_at before update on public.modules
  for each row execute function public.set_updated_at();

create table public.module_prerequisites (
  module_id uuid not null references public.modules (id) on delete cascade,
  prerequisite_module_id uuid not null references public.modules (id) on delete cascade,
  primary key (module_id, prerequisite_module_id),
  check (module_id <> prerequisite_module_id)
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  title text not null,
  sort_order int not null default 0,
  content_markdown text,
  status content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index lessons_module_idx on public.lessons (module_id, sort_order);
create trigger lessons_set_updated_at before update on public.lessons
  for each row execute function public.set_updated_at();

create table public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  module_id uuid references public.modules (id) on delete cascade,
  lesson_id uuid references public.lessons (id) on delete cascade,
  type text not null check (type in ('video', 'pdf', 'image', 'link', 'worked_example', 'diagram')),
  title text not null,
  url text,
  storage_path text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  check (module_id is not null or lesson_id is not null)
);

create index learning_resources_module_idx on public.learning_resources (module_id);
create index learning_resources_lesson_idx on public.learning_resources (lesson_id);

create table public.learning_objectives (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  code text not null,
  title text not null,
  description text,
  created_at timestamptz not null default now(),
  unique (subject_id, code)
);

create table public.module_objectives (
  module_id uuid not null references public.modules (id) on delete cascade,
  objective_id uuid not null references public.learning_objectives (id) on delete cascade,
  weight numeric(4, 3) not null default 1,
  primary key (module_id, objective_id)
);

-- ---------------------------------------------------------------------------
-- RLS: curriculum content
-- Public/students may only read published content. Content editors and above
-- can manage everything. Ordering and grade/branch reference tables are
-- public-readable (they carry no sensitive data and drive onboarding UI).
-- ---------------------------------------------------------------------------

alter table public.academic_systems enable row level security;
alter table public.grades enable row level security;
alter table public.branches enable row level security;
alter table public.subjects enable row level security;
alter table public.curricula enable row level security;
alter table public.units enable row level security;
alter table public.modules enable row level security;
alter table public.module_prerequisites enable row level security;
alter table public.lessons enable row level security;
alter table public.learning_resources enable row level security;
alter table public.learning_objectives enable row level security;
alter table public.module_objectives enable row level security;

create policy "academic_systems: public read" on public.academic_systems for select using (true);
create policy "academic_systems: staff manage" on public.academic_systems for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "grades: public read" on public.grades for select using (true);
create policy "grades: staff manage" on public.grades for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "branches: public read" on public.branches for select using (true);
create policy "branches: staff manage" on public.branches for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "subjects: public read" on public.subjects for select using (true);
create policy "subjects: staff manage" on public.subjects for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "curricula: public read published" on public.curricula for select using (status = 'published');
create policy "curricula: staff read all" on public.curricula for select using (public.is_content_editor_or_above(auth.uid()));
create policy "curricula: staff manage" on public.curricula for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "units: read via published curriculum" on public.units for select using (
  exists (select 1 from public.curricula c where c.id = curriculum_id and c.status = 'published')
);
create policy "units: staff read all" on public.units for select using (public.is_content_editor_or_above(auth.uid()));
create policy "units: staff manage" on public.units for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "modules: read published" on public.modules for select using (
  status = 'published' and exists (
    select 1 from public.units u join public.curricula c on c.id = u.curriculum_id
    where u.id = unit_id and c.status = 'published'
  )
);
create policy "modules: staff read all" on public.modules for select using (public.is_content_editor_or_above(auth.uid()));
create policy "modules: staff manage" on public.modules for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "module_prerequisites: read with module" on public.module_prerequisites for select using (
  exists (select 1 from public.modules m where m.id = module_id and m.status = 'published')
);
create policy "module_prerequisites: staff read all" on public.module_prerequisites for select using (public.is_content_editor_or_above(auth.uid()));
create policy "module_prerequisites: staff manage" on public.module_prerequisites for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "lessons: read published" on public.lessons for select using (
  status = 'published' and exists (select 1 from public.modules m where m.id = module_id and m.status = 'published')
);
create policy "lessons: staff read all" on public.lessons for select using (public.is_content_editor_or_above(auth.uid()));
create policy "lessons: staff manage" on public.lessons for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "learning_resources: read published" on public.learning_resources for select using (
  (module_id is not null and exists (select 1 from public.modules m where m.id = module_id and m.status = 'published'))
  or (lesson_id is not null and exists (select 1 from public.lessons l where l.id = lesson_id and l.status = 'published'))
);
create policy "learning_resources: staff read all" on public.learning_resources for select using (public.is_content_editor_or_above(auth.uid()));
create policy "learning_resources: staff manage" on public.learning_resources for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "learning_objectives: public read" on public.learning_objectives for select using (true);
create policy "learning_objectives: staff manage" on public.learning_objectives for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));

create policy "module_objectives: public read" on public.module_objectives for select using (true);
create policy "module_objectives: staff manage" on public.module_objectives for all
  using (public.is_content_editor_or_above(auth.uid())) with check (public.is_content_editor_or_above(auth.uid()));
