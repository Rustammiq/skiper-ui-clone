alter table profiles enable row level security;
alter table teams enable row level security;
alter table team_members enable row level security;
alter table customers enable row level security;
alter table quotes enable row level security;
alter table invoices enable row level security;

create or replace function is_team_member(target_team uuid)
returns boolean language sql security definer set search_path = public as $$
  select exists(select 1 from team_members where team_id = target_team and user_id = auth.uid());
$$;

create policy "profiles_owner_select" on profiles for select using (id = auth.uid());
create policy "profiles_owner_update" on profiles for update using (id = auth.uid());
create policy "teams_member_select" on teams for select using (is_team_member(id));
create policy "team_members_self_select" on team_members for select using (user_id = auth.uid());
create policy "customers_member_all" on customers for all using (is_team_member(team_id));
create policy "quotes_member_all" on quotes for all using (is_team_member(team_id));
create policy "invoices_member_all" on invoices for all using (is_team_member(team_id));
