-- Apply once before enabling email invitations. No client role can read grants.
create table if not exists public.lesson_invitations (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  tutor_id uuid not null references public.tutors(id) on delete cascade,
  email text not null,
  token_hash text unique not null,
  session_hash text unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);
alter table public.lesson_invitations enable row level security;
revoke all on public.lesson_invitations from anon, authenticated;
grant select, insert, update, delete on public.lesson_invitations to service_role;
create index if not exists lesson_invitations_tutor_created
  on public.lesson_invitations(tutor_id, created_at);
create index if not exists lesson_invitations_lesson
  on public.lesson_invitations(lesson_id);
