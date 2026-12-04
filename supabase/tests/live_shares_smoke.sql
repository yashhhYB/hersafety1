-- Run this in Supabase (SQL editor, or Kiro → Supabase MCP execute_sql) AFTER the migration.
-- It acts as the public "anon" role, exactly like the app and the family's link page.
-- Success = the final line says "ALL LIVE-SHARE CHECKS PASSED". Nothing is left behind (rolled back).
begin;
set local role anon;
do $$
declare tok text; sec text; ok boolean; r record;
begin
  begin
    perform * from public.live_shares;
    raise exception 'LEAK: the public can read the table';
  exception when insufficient_privilege then null;
  end;
  select token, secret into tok, sec from public.start_live_share('safewalk', 18.52, 73.85, 15);
  if length(tok) <> 18 or length(sec) <> 36 then raise exception 'bad token/secret'; end if;
  if public.update_live_share(tok, 'wrong', 1, 1) then raise exception 'wrong secret was accepted'; end if;
  if not public.update_live_share(tok, sec, 18.53, 73.86, 12) then raise exception 'update failed'; end if;
  select * into r from public.get_live_share(tok);
  if r.lat <> 18.53 or r.kind <> 'safewalk' or not r.active then raise exception 'read mismatch'; end if;
  if not public.stop_live_share(tok, sec) then raise exception 'stop failed'; end if;
  select * into r from public.get_live_share(tok);
  if r.active then raise exception 'still active after stop'; end if;
  if public.update_live_share(tok, sec, 1, 1) then raise exception 'update after stop accepted'; end if;
  raise notice 'ALL LIVE-SHARE CHECKS PASSED';
end $$;
rollback;
