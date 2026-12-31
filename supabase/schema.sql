-- MyPuppy database. Run once in Supabase > SQL Editor.

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  state jsonb,
  photos jsonb not null default '{}'::jsonb,
  puppy_name text,
  cur_day int not null default 1,
  last_active date,
  unlocked boolean not null default false,
  plan text,
  reminders boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.purchases (
  sale_id text primary key,
  email text not null,
  product text,
  refunded boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists purchases_email_idx on public.purchases (email);

alter table public.profiles enable row level security;
alter table public.purchases enable row level security;  -- no policies: only the payment function can touch it

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select using (auth.uid() = id);
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Users may change their own plan data, but never the "unlocked" flag.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (state, photos, puppy_name, cur_day, last_active, reminders, updated_at) on public.profiles to authenticated;
revoke all on public.purchases from anon, authenticated;

-- Create a profile row for every new account. If they already paid with this email, unlock straight away.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, unlocked)
  values (new.id, lower(new.email),
          exists (select 1 from public.purchases p where p.email = lower(new.email) and not p.refunded))
  on conflict (id) do nothing;
  return new;
end $$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Called by the app's "I've paid" button: unlock if a purchase exists for the signed-in email.
create or replace function public.claim_purchase() returns boolean
language plpgsql security definer set search_path = public as $$
declare ok boolean;
begin
  select exists (select 1 from public.purchases p where p.email = lower(auth.email()) and not p.refunded) into ok;
  if ok then update public.profiles set unlocked = true where id = auth.uid(); end if;
  return ok;
end $$;
revoke all on function public.claim_purchase() from public, anon;
grant execute on function public.claim_purchase() to authenticated;

-- Affiliate tracking (added later; safe to run again)
alter table public.profiles add column if not exists affiliate_id text;
alter table public.purchases add column if not exists affiliate text;
alter table public.purchases add column if not exists details jsonb;
grant update (affiliate_id) on public.profiles to authenticated;
create index if not exists profiles_affiliate_idx on public.profiles (affiliate_id);

-- ---------- Site analytics (applied 2026-12-05 as site_events_tracking) ----------
create table if not exists public.site_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event text not null check (event in ('view','click_trial','click_buy','signup', 'play')),
  path text check (char_length(path) <= 200),
  ref_host text check (char_length(ref_host) <= 100),
  src text check (char_length(src) <= 60),
  utm_source text check (char_length(utm_source) <= 60),
  utm_medium text check (char_length(utm_medium) <= 60),
  utm_campaign text check (char_length(utm_campaign) <= 80),
  aff text check (char_length(aff) <= 40),
  vid text check (char_length(vid) <= 40),
  sid text check (char_length(sid) <= 40),
  device text check (device in ('mobile','tablet','desktop')),
  lang text check (char_length(lang) <= 20)
);
alter table public.site_events enable row level security;
create policy "anyone can log site events" on public.site_events for insert to anon, authenticated with check (true);
revoke all on public.site_events from anon, authenticated;
grant insert (event,path,ref_host,src,utm_source,utm_medium,utm_campaign,aff,vid,sid,device,lang) on public.site_events to anon, authenticated;
create index if not exists site_events_created_idx on public.site_events (created_at);
create index if not exists site_events_src_idx on public.site_events (src);
alter table public.profiles add column if not exists source text check (char_length(source) <= 60);
grant update (source) on public.profiles to authenticated;
-- RLS written so auth.uid() runs once per query (applied as profiles_policies_initplan)
alter policy "read own profile" on public.profiles using ((select auth.uid()) = id);
alter policy "update own profile" on public.profiles using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
