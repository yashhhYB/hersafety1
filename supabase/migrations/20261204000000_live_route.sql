-- SafeWalk safe-route: store the planned route + destination with the live share,
-- so the family page can show where she should be and notice if she leaves the route.
-- Same privacy model: only the phone (with its secret) can write; family read by token.

alter table public.live_shares
  add column if not exists route jsonb,              -- [[lat, lon], ...] simplified, max 400 points
  add column if not exists dest_lat double precision check (dest_lat between -90 and 90),
  add column if not exists dest_lon double precision check (dest_lon between -180 and 180),
  add column if not exists dest_name text check (char_length(dest_name) <= 120),
  add column if not exists off_route boolean not null default false;

create or replace function public.set_live_route(p_token text, p_secret text, p_route jsonb, p_dest_lat double precision, p_dest_lon double precision, p_dest_name text default null)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_route is not null and (jsonb_typeof(p_route) <> 'array' or jsonb_array_length(p_route) > 400) then
    raise exception 'route must be an array of at most 400 points';
  end if;
  update public.live_shares
     set route = p_route, dest_lat = p_dest_lat, dest_lon = p_dest_lon, dest_name = left(p_dest_name, 120), updated_at = now()
   where token = p_token and secret = p_secret and active and expires_at > now();
  return found;
end $$;

create or replace function public.set_off_route(p_token text, p_secret text, p_off boolean)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update public.live_shares set off_route = p_off, updated_at = now()
   where token = p_token and secret = p_secret and active and expires_at > now();
  return found;
end $$;

-- Family page reader now also returns the route and destination (never the secret).
drop function if exists public.get_live_share(text);
create function public.get_live_share(p_token text)
returns table (kind text, lat double precision, lon double precision, accuracy_m real, eta_at timestamptz, active boolean, updated_at timestamptz, expires_at timestamptz,
               route jsonb, dest_lat double precision, dest_lon double precision, dest_name text, off_route boolean)
language sql security definer set search_path = public stable as $$
  select kind, lat, lon, accuracy_m, eta_at, (active and expires_at > now()), updated_at, expires_at,
         route, dest_lat, dest_lon, dest_name, off_route
    from public.live_shares where token = p_token;
$$;

revoke all on function public.set_live_route(text, text, jsonb, double precision, double precision, text) from public;
revoke all on function public.set_off_route(text, text, boolean) from public;
revoke all on function public.get_live_share(text) from public;
grant execute on function public.set_live_route(text, text, jsonb, double precision, double precision, text) to anon, authenticated;
grant execute on function public.set_off_route(text, text, boolean) to anon, authenticated;
grant execute on function public.get_live_share(text) to anon, authenticated;
