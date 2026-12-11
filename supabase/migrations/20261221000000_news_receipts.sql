-- Account-level announcement receipts. Claims happen after the client mounts,
-- never during rendering or route prefetching. The unique key picks one winner
-- when several tabs/devices try to show the same release simultaneously.
create table if not exists public.news_receipts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  release_id text not null check (length(release_id) between 1 and 120),
  seen_at timestamptz not null default now(),
  primary key (user_id, release_id)
);

alter table public.news_receipts enable row level security;
revoke all on public.news_receipts from anon, authenticated;
grant select, insert on public.news_receipts to authenticated;

create policy "own news receipts: read" on public.news_receipts
  for select to authenticated using (user_id = auth.uid());
create policy "own news receipts: insert" on public.news_receipts
  for insert to authenticated with check (user_id = auth.uid());

create or replace function public.claim_news(p_release_id text)
returns boolean language plpgsql security invoker set search_path = public as $$
declare
  v_claimed text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  insert into public.news_receipts(user_id, release_id)
  values (auth.uid(), p_release_id)
  on conflict (user_id, release_id) do nothing
  returning release_id into v_claimed;
  return v_claimed is not null;
end;
$$;

revoke execute on function public.claim_news(text) from public, anon;
grant execute on function public.claim_news(text) to authenticated;
