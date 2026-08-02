-- EtudiaLab schema: extensions and shared helper functions.
create extension if not exists "pgcrypto";

-- Shared enums used across content tables.
create type content_status as enum ('draft', 'review', 'scheduled', 'published', 'unpublished');

-- Generic updated_at trigger.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
