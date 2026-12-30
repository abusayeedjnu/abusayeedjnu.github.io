-- Already applied to the Pjzone project. Kept for reference only.
-- Writes are limited to accounts listed in private.admins (private.is_admin()).
create table if not exists public.portfolio_content (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.portfolio_content enable row level security;
revoke all on public.portfolio_content from anon, authenticated;
grant select on public.portfolio_content to anon, authenticated;
grant insert, update on public.portfolio_content to authenticated;
create policy "portfolio public read" on public.portfolio_content for select to anon, authenticated using (true);
create policy "portfolio admin insert" on public.portfolio_content for insert to authenticated with check ((select private.is_admin()));
create policy "portfolio admin update" on public.portfolio_content for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
