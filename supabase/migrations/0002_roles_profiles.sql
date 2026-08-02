-- Roles, profiles, and parent-student linking.
-- Authorization is never trusted from client state: role membership lives in
-- `public.user_roles`, is only ever written by trusted server code / triggers,
-- and is enforced through RLS + SECURITY DEFINER helper functions below.

create type app_role as enum ('student', 'parent', 'content_editor', 'admin', 'super_admin');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text,
  last_name text,
  account_type text not null default 'student' check (account_type in ('student', 'parent')),
  avatar_url text,
  locale text not null default 'fr' check (locale in ('fr', 'ar', 'en')),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role app_role not null,
  granted_by uuid references auth.users (id),
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

create index user_roles_user_id_idx on public.user_roles (user_id);

-- Parent accounts only ever see students they are explicitly linked to.
create table public.parent_student_links (
  id uuid primary key default gen_random_uuid(),
  parent_user_id uuid not null references auth.users (id) on delete cascade,
  student_user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'revoked')),
  created_at timestamptz not null default now(),
  unique (parent_user_id, student_user_id)
);

create index parent_student_links_parent_idx on public.parent_student_links (parent_user_id);
create index parent_student_links_student_idx on public.parent_student_links (student_user_id);

-- ---------------------------------------------------------------------------
-- Helper functions (SECURITY DEFINER so RLS on user_roles itself can't recurse)
-- ---------------------------------------------------------------------------

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  );
$$;

create or replace function public.is_content_editor_or_above(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id
      and role in ('content_editor', 'admin', 'super_admin')
  );
$$;

create or replace function public.is_admin(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id
      and role in ('admin', 'super_admin')
  );
$$;

create or replace function public.is_super_admin(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = 'super_admin'
  );
$$;

create or replace function public.is_parent_of(_parent_id uuid, _student_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.parent_student_links
    where parent_user_id = _parent_id
      and student_user_id = _student_id
      and status = 'active'
  );
$$;

-- ---------------------------------------------------------------------------
-- New-user provisioning: create a profile row and a default role automatically.
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  _account_type text := coalesce(new.raw_user_meta_data ->> 'account_type', 'student');
begin
  if _account_type not in ('student', 'parent') then
    _account_type := 'student';
  end if;

  insert into public.profiles (id, first_name, last_name, account_type)
  values (
    new.id,
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'last_name',
    _account_type
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, _account_type::app_role)
  on conflict do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.parent_student_links enable row level security;

create policy "profiles: read own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles: read linked student" on public.profiles
  for select using (public.is_parent_of(auth.uid(), id));

create policy "profiles: staff read all" on public.profiles
  for select using (public.is_admin(auth.uid()));

create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "profiles: admin update any" on public.profiles
  for update using (public.is_admin(auth.uid()));

create policy "user_roles: read own" on public.user_roles
  for select using (auth.uid() = user_id);

create policy "user_roles: admin read all" on public.user_roles
  for select using (public.is_admin(auth.uid()));

-- Only super admins may grant or revoke privileged roles.
create policy "user_roles: super_admin manage" on public.user_roles
  for all using (public.is_super_admin(auth.uid()))
  with check (public.is_super_admin(auth.uid()));

create policy "parent_links: parent reads own links" on public.parent_student_links
  for select using (auth.uid() = parent_user_id);

create policy "parent_links: student reads own links" on public.parent_student_links
  for select using (auth.uid() = student_user_id);

create policy "parent_links: admin manage" on public.parent_student_links
  for all using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));
