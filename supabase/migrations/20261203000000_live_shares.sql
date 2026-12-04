-- HerSafety: live location sharing for SOS and SafeWalk.
-- Privacy design:
--  * No accounts needed. The phone gets a random public `token` (for the family's link)
--    and a separate random `secret` (only the phone knows it) to update or stop the share.
--  * The table has RLS ON and NO policies, so nobody can read or list rows directly.
--    Everything goes through the 4 functions below.
--  * Shares expire after 6 hours and old rows are deleted.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.live_shares (
  id          uuid primary key default gen_random_uuid(),
  token       text not null unique default encode(extensions.gen_random_bytes(9), 'hex'),
  secret      text not null default encode(extensions.gen_random_bytes(18), 'hex'),
  kind        text not null default 'sos' check (kind in ('sos', 'safewalk')),
  lat         double precision check (lat between -90 and 90),
  lon         double precision check (lon between -180 and 180),
  accuracy_m  real,
  eta_at      timestamptz,
  active      boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '6 hours'
);

alter table public.live_shares enable row level security;
revoke all on table public.live_shares from anon, authenticated;

-- Start a share. Returns the public token and the private secret.
create or replace function public.start_live_share(p_kind text, p_lat double precision, p_lon double precision, p_eta_minutes int default null)
returns table (token text, secret text)
language plpgsql security definer set search_path = public, extensions as $$
begin
  delete from public.live_shares where expires_at < now() - interval '1 day';
  return query
    insert into public.live_shares (kind, lat, lon, eta_at)
    values (coalesce(p_kind, 'sos'), p_lat, p_lon,
            case when p_eta_minutes is null then null else now() + make_interval(mins => p_eta_minutes) end)
    returning live_shares.token, live_shares.secret;
end $$;

-- Move the dot. Only works with the secret, only while active and not expired.
create or replace function public.update_live_share(p_token text, p_secret text, p_lat double precision, p_lon double precision, p_accuracy real default null)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update public.live_shares
     set lat = p_lat, lon = p_lon, accuracy_m = p_accuracy, updated_at = now()
   where token = p_token and secret = p_secret and active and expires_at > now();
  return found;
end $$;

-- "I'm safe" — stops the share.
create or replace function public.stop_live_share(p_token text, p_secret text)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update public.live_shares set active = false, updated_at = now()
   where token = p_token and secret = p_secret;
  return found;
end $$;

-- What the family's link page reads. Never returns the secret.
create or replace function public.get_live_share(p_token text)
returns table (kind text, lat double precision, lon double precision, accuracy_m real, eta_at timestamptz, active boolean, updated_at timestamptz, expires_at timestamptz)
language sql security definer set search_path = public stable as $$
  select kind, lat, lon, accuracy_m, eta_at, (active and expires_at > now()), updated_at, expires_at
    from public.live_shares where token = p_token;
$$;

revoke all on function public.start_live_share(text, double precision, double precision, int) from public;
revoke all on function public.update_live_share(text, text, double precision, double precision, real) from public;
revoke all on function public.stop_live_share(text, text) from public;
revoke all on function public.get_live_share(text) from public;
grant execute on function public.start_live_share(text, double precision, double precision, int) to anon, authenticated;
grant execute on function public.update_live_share(text, text, double precision, double precision, real) to anon, authenticated;
grant execute on function public.stop_live_share(text, text) to anon, authenticated;
grant execute on function public.get_live_share(text) to anon, authenticated;
