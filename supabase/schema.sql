-- Supabase SQL Editor에서 실행하세요.
-- `school.ac.kr`은 실제 학교 이메일 도메인으로 바꾸면 됩니다.

create extension if not exists pgcrypto;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  description text not null check (char_length(description) between 1 and 1000),
  service_url text not null check (service_url ~* '^https?://'),
  owner_id uuid not null references auth.users(id) on delete cascade,
  owner_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create index if not exists projects_created_at_idx on public.projects (created_at desc);
create index if not exists projects_owner_id_idx on public.projects (owner_id);

grant usage on schema public to anon, authenticated;
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;

alter table public.projects enable row level security;

drop policy if exists "Anyone can view projects" on public.projects;
create policy "Anyone can view projects"
on public.projects
for select
using (true);

drop policy if exists "School users can create own projects" on public.projects;
create policy "School users can create own projects"
on public.projects
for insert
to authenticated
with check (
  owner_id = auth.uid()
  and lower(coalesce(auth.jwt() ->> 'email', '')) like '%@school.ac.kr'
  and lower(coalesce(owner_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
);

drop policy if exists "Owners can update own projects" on public.projects;
create policy "Owners can update own projects"
on public.projects
for update
to authenticated
using (owner_id = auth.uid())
with check (
  owner_id = auth.uid()
  and lower(coalesce(auth.jwt() ->> 'email', '')) like '%@school.ac.kr'
  and lower(coalesce(owner_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
);

drop policy if exists "Owners can delete own projects" on public.projects;
create policy "Owners can delete own projects"
on public.projects
for delete
to authenticated
using (owner_id = auth.uid());

create or replace function public.set_project_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_project_updated_at on public.projects;
create trigger set_project_updated_at
before update on public.projects
for each row
execute function public.set_project_updated_at();
