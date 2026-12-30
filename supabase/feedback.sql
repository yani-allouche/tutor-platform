begin;

create table if not exists public.lesson_feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  source text not null check (source in ('demo', 'guest', 'workspace')),
  choice text not null check (choice in ('ready', 'setup', 'materials', 'collaboration', 'saving', 'other'))
);

alter table public.lesson_feedback enable row level security;
revoke all on table public.lesson_feedback from public, anon, authenticated, service_role;
grant insert (source, choice) on table public.lesson_feedback to service_role;

commit;
