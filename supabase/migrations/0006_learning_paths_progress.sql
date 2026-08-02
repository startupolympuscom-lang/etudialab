-- Personalized learning paths and progress tracking.
-- Content completion (module_progress) is deliberately separate from
-- demonstrated understanding (skill_mastery, in 0008) — opening a page never
-- unlocks mastery by itself.

create table public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  curriculum_id uuid not null references public.curricula (id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, curriculum_id)
);

create trigger learning_paths_set_updated_at before update on public.learning_paths
  for each row execute function public.set_updated_at();

create table public.learning_path_items (
  id uuid primary key default gen_random_uuid(),
  learning_path_id uuid not null references public.learning_paths (id) on delete cascade,
  module_id uuid not null references public.modules (id) on delete cascade,
  sort_order int not null default 0,
  status text not null default 'locked' check (status in ('locked', 'recommended', 'in_progress', 'completed', 'skipped')),
  recommended_reason text,
  unlocked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (learning_path_id, module_id)
);

create index learning_path_items_path_idx on public.learning_path_items (learning_path_id, sort_order);
create trigger learning_path_items_set_updated_at before update on public.learning_path_items
  for each row execute function public.set_updated_at();

create table public.module_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  module_id uuid not null references public.modules (id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  started_at timestamptz,
  completed_at timestamptz,
  time_spent_seconds int not null default 0,
  last_activity_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, module_id)
);

create index module_progress_user_idx on public.module_progress (user_id);
create trigger module_progress_set_updated_at before update on public.module_progress
  for each row execute function public.set_updated_at();

create table public.resource_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  resource_id uuid not null references public.learning_resources (id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  progress_percent numeric(5, 2) not null default 0,
  last_activity_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, resource_id)
);

create index resource_progress_user_idx on public.resource_progress (user_id);
create trigger resource_progress_set_updated_at before update on public.resource_progress
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.learning_paths enable row level security;
alter table public.learning_path_items enable row level security;
alter table public.module_progress enable row level security;
alter table public.resource_progress enable row level security;

create policy "learning_paths: own read" on public.learning_paths for select using (auth.uid() = user_id);
create policy "learning_paths: parent reads linked student" on public.learning_paths for select using (public.is_parent_of(auth.uid(), user_id));
create policy "learning_paths: own write" on public.learning_paths for insert with check (auth.uid() = user_id);
create policy "learning_paths: own update" on public.learning_paths for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "learning_paths: staff manage" on public.learning_paths for all
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "learning_path_items: owner read" on public.learning_path_items for select using (
  exists (select 1 from public.learning_paths lp where lp.id = learning_path_id and lp.user_id = auth.uid())
);
create policy "learning_path_items: parent reads linked student" on public.learning_path_items for select using (
  exists (select 1 from public.learning_paths lp where lp.id = learning_path_id and public.is_parent_of(auth.uid(), lp.user_id))
);
create policy "learning_path_items: owner write" on public.learning_path_items for insert with check (
  exists (select 1 from public.learning_paths lp where lp.id = learning_path_id and lp.user_id = auth.uid())
);
create policy "learning_path_items: owner update" on public.learning_path_items for update using (
  exists (select 1 from public.learning_paths lp where lp.id = learning_path_id and lp.user_id = auth.uid())
);
create policy "learning_path_items: staff manage" on public.learning_path_items for all
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "module_progress: own manage" on public.module_progress for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "module_progress: parent reads linked student" on public.module_progress for select using (public.is_parent_of(auth.uid(), user_id));
create policy "module_progress: staff read" on public.module_progress for select using (public.is_admin(auth.uid()));

create policy "resource_progress: own manage" on public.resource_progress for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "resource_progress: parent reads linked student" on public.resource_progress for select using (public.is_parent_of(auth.uid(), user_id));
create policy "resource_progress: staff read" on public.resource_progress for select using (public.is_admin(auth.uid()));
