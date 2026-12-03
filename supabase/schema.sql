-- Supabase Playground: run this script in Supabase SQL Editor.
create table if not exists public.test_messages (
  id uuid primary key default gen_random_uuid(),
  content text not null check (char_length(content) between 1 and 500),
  created_at timestamptz not null default now()
);
alter table public.test_messages enable row level security;
grant select, insert, delete on table public.test_messages to anon, authenticated;
drop policy if exists "Anyone can read test messages" on public.test_messages;
create policy "Anyone can read test messages" on public.test_messages for select to anon, authenticated using (true);
drop policy if exists "Anyone can add test messages" on public.test_messages;
create policy "Anyone can add test messages" on public.test_messages for insert to anon, authenticated with check (true);
drop policy if exists "Anyone can delete test messages" on public.test_messages;
create policy "Anyone can delete test messages" on public.test_messages for delete to anon, authenticated using (true);
