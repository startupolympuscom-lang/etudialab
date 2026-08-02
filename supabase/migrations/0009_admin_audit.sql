-- Admin audit log for privileged/destructive actions.

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id) on delete set null,
  action text not null, -- e.g. 'role.grant', 'freebie.publish', 'module.delete'
  entity_type text not null,
  entity_id uuid,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);

create index admin_audit_logs_entity_idx on public.admin_audit_logs (entity_type, entity_id);
create index admin_audit_logs_actor_idx on public.admin_audit_logs (actor_id, created_at desc);

alter table public.admin_audit_logs enable row level security;

create policy "admin_audit_logs: admin read" on public.admin_audit_logs for select using (public.is_admin(auth.uid()));
-- Inserted by trusted server-side code acting as the authenticated admin user.
create policy "admin_audit_logs: admin insert" on public.admin_audit_logs for insert
  with check (public.is_admin(auth.uid()) and actor_id = auth.uid());
