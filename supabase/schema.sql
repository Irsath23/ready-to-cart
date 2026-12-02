-- Ready to Cart shared demo state. Run once in Supabase SQL Editor.
-- Only authenticated workspace members can read or change the shared state.
create table if not exists public.workspace_members (
  workspace_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  primary key (workspace_id, user_id)
);

create table if not exists public.workspace_state (
  workspace_id uuid primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.workspace_state(workspace_id)
values ('11111111-1111-4111-8111-111111111111')
on conflict (workspace_id) do nothing;

alter table public.workspace_members enable row level security;
alter table public.workspace_state enable row level security;
grant select on public.workspace_members to authenticated;
grant select, update on public.workspace_state to authenticated;

drop policy if exists "Members can read workspace membership" on public.workspace_members;
create policy "Members can read workspace membership" on public.workspace_members
  for select to authenticated using (user_id=auth.uid());

drop policy if exists "Members can read shared app state" on public.workspace_state;
create policy "Members can read shared app state" on public.workspace_state
  for select to authenticated using (
    exists (select 1 from public.workspace_members m where m.workspace_id=workspace_state.workspace_id and m.user_id=auth.uid())
  );
drop policy if exists "Members can update shared app state" on public.workspace_state;
create policy "Members can update shared app state" on public.workspace_state
  for update to authenticated using (
    exists (select 1 from public.workspace_members m where m.workspace_id=workspace_state.workspace_id and m.user_id=auth.uid())
  ) with check (
    exists (select 1 from public.workspace_members m where m.workspace_id=workspace_state.workspace_id and m.user_id=auth.uid())
  );

-- Enable database change events for the live-sync listener.
alter publication supabase_realtime add table public.workspace_state;

-- After creating the first account in Authentication > Users, replace USER_UUID
-- with that account's UUID and run this insert to grant it workspace access.
-- insert into public.workspace_members(workspace_id,user_id,role)
-- values ('11111111-1111-4111-8111-111111111111','USER_UUID','owner');
