-- Run in the project's SQL editor. Default deny until a specific owner's user ID is allowed.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table if not exists private.life_owners (user_id uuid primary key references auth.users(id) on delete cascade);
create or replace function public.is_life_owner() returns boolean language sql stable security definer set search_path = '' as $$ select exists(select 1 from private.life_owners where user_id=(select auth.uid())); $$;
revoke all on function public.is_life_owner() from public, anon;
grant execute on function public.is_life_owner() to authenticated;
create table if not exists public.life_records (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (length(id) between 1 and 100),
  kind text not null check (kind in ('water','workout','task','settings','plan')),
  date date not null,
  value jsonb not null check (jsonb_typeof(value)='object' and octet_length(value::text) <= 16384),
  updated_at timestamptz not null default now(),
  primary key(user_id,id)
);
create index if not exists life_records_user_date_idx on public.life_records(user_id,date desc);
alter table public.life_records enable row level security;
revoke all on table public.life_records from anon;
grant select,insert,update,delete on table public.life_records to authenticated;
create policy "Owner reads own records" on public.life_records for select to authenticated using ((select public.is_life_owner()) and user_id=(select auth.uid()));
create policy "Owner writes own records" on public.life_records for insert to authenticated with check ((select public.is_life_owner()) and user_id=(select auth.uid()));
create policy "Owner updates own records" on public.life_records for update to authenticated using ((select public.is_life_owner()) and user_id=(select auth.uid())) with check ((select public.is_life_owner()) and user_id=(select auth.uid()));
create policy "Owner deletes own records" on public.life_records for delete to authenticated using ((select public.is_life_owner()) and user_id=(select auth.uid()));
-- After the owner's first OAuth login, identify their UUID in Authentication > Users,
-- verify their Google account, then use the SQL editor to insert that UUID:
-- insert into private.life_owners(user_id) values ('OWNER_USER_UUID');
-- Never put that UUID, user email, or service-role credentials in the public repository.
