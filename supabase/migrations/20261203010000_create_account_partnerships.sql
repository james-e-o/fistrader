create table if not exists public.account_partnerships (
  id uuid primary key default gen_random_uuid(),
  trade_account uuid not null
    references public.trade_accounts (id) on delete cascade,
  requester_id uuid not null
    references auth.users (id) on delete cascade,
  target_id uuid not null
    references auth.users (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined', 'expired', 'revoked')),
  can_chat boolean not null default false,
  can_refresh_data boolean not null default false,
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '48 hours'),
  ended_at timestamptz,
  ended_by uuid references auth.users (id) on delete set null,
  constraint account_partnerships_not_self check (requester_id <> target_id),
  constraint account_partnerships_end_state check (
    (
      status = 'revoked'
      and ended_at is not null
      and (
        ended_by is null
        or ended_by in (requester_id, target_id)
      )
    )
    or (
      status <> 'revoked'
      and ended_at is null
      and ended_by is null
    )
  )
);

alter table public.account_partnerships
  add column if not exists updated_at timestamptz default now(),
  add column if not exists expires_at timestamptz,
  add column if not exists ended_at timestamptz,
  add column if not exists ended_by uuid references auth.users (id) on delete set null;

update public.account_partnerships
set expires_at = coalesce(created_at, now()) + interval '48 hours',
    ended_at = case
      when status = 'revoked' then coalesce(ended_at, responded_at, updated_at, created_at, now())
      else ended_at
    end
where expires_at is null
   or (status = 'revoked' and ended_at is null);

alter table public.account_partnerships
  alter column expires_at set default (now() + interval '48 hours'),
  alter column expires_at set not null,
  alter column updated_at set default now();

alter table public.account_partnerships
  drop constraint if exists account_partnerships_status_check,
  drop constraint if exists account_partnerships_unique_account_pair,
  drop constraint if exists account_partnerships_no_self_request,
  drop constraint if exists account_partnerships_not_self,
  drop constraint if exists account_partnerships_end_state,
  add constraint account_partnerships_status_check
    check (status in ('pending', 'accepted', 'declined', 'expired', 'revoked')),
  add constraint account_partnerships_not_self
    check (requester_id <> target_id),
  add constraint account_partnerships_end_state check (
    (
      status = 'revoked'
      and ended_at is not null
      and (
        ended_by is null
        or ended_by in (requester_id, target_id)
      )
    )
    or (
      status <> 'revoked'
      and ended_at is null
      and ended_by is null
    )
  );

drop index if exists public.account_partnerships_one_active_pair;

create unique index if not exists account_partnerships_one_active_pair
  on public.account_partnerships (trade_account, requester_id, target_id)
  where status in ('pending', 'accepted');

create index if not exists idx_account_partnerships_requester
  on public.account_partnerships using btree (requester_id);

create index if not exists idx_account_partnerships_target
  on public.account_partnerships using btree (target_id);

create index if not exists account_partnerships_pending_expiry_idx
  on public.account_partnerships (expires_at)
  where status = 'pending';

alter table public.account_partnerships enable row level security;

revoke all on public.account_partnerships from public, anon, authenticated;
grant select on public.account_partnerships to authenticated;
grant insert (trade_account, requester_id, target_id, status)
  on public.account_partnerships to authenticated;
grant update (status, responded_at, ended_at, ended_by)
  on public.account_partnerships to authenticated;

drop policy if exists "Participants read account partnerships"
  on public.account_partnerships;
drop policy if exists "Account owners send partnership invitations"
  on public.account_partnerships;
drop policy if exists "Invited users respond to pending invitations"
  on public.account_partnerships;
drop policy if exists "Partners end accepted partnerships"
  on public.account_partnerships;

create policy "Participants read account partnerships"
on public.account_partnerships
for select
to authenticated
using (
  requester_id = (select auth.uid())
  or target_id = (select auth.uid())
);

create policy "Account owners send partnership invitations"
on public.account_partnerships
for insert
to authenticated
with check (
  requester_id = (select auth.uid())
  and target_id <> (select auth.uid())
  and status = 'pending'
  and responded_at is null
  and ended_at is null
  and ended_by is null
  and exists (
    select 1
    from public.trade_accounts as account
    where account.id = account_partnerships.trade_account
      and account.owner = (select auth.uid())
  )
);

create policy "Invited users respond to pending invitations"
on public.account_partnerships
for update
to authenticated
using (
  target_id = (select auth.uid())
  and status = 'pending'
  and expires_at > now()
)
with check (
  target_id = (select auth.uid())
  and status in ('accepted', 'declined')
  and responded_at is not null
  and ended_at is null
  and ended_by is null
);

create policy "Partners end accepted partnerships"
on public.account_partnerships
for update
to authenticated
using (
  status = 'accepted'
  and (
    requester_id = (select auth.uid())
    or target_id = (select auth.uid())
  )
)
with check (
  status = 'revoked'
  and ended_by = (select auth.uid())
  and ended_at is not null
);

create or replace function public.set_account_partnership_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists account_partnerships_set_updated_at
  on public.account_partnerships;
create trigger account_partnerships_set_updated_at
before update on public.account_partnerships
for each row
execute function public.set_account_partnership_updated_at();

create or replace function public.expire_account_partnership_requests()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.account_partnerships
  set status = 'expired'
  where status = 'pending'
    and expires_at <= now();
$$;

revoke all on function public.expire_account_partnership_requests() from public, anon;
grant execute on function public.expire_account_partnership_requests() to authenticated;

drop policy if exists "Accepted partners read shared account summaries"
  on public.trade_accounts;
create policy "Accepted partners read shared account summaries"
on public.trade_accounts
for select
to authenticated
using (
  exists (
    select 1
    from public.account_partnerships as partnership
    where partnership.trade_account = trade_accounts.id
      and partnership.target_id = (select auth.uid())
      and partnership.status = 'accepted'
      and partnership.requester_id = trade_accounts.owner
  )
);

drop policy if exists "Accepted partners read shared MT5 trades"
  on public.mt_trade_history;
create policy "Accepted partners read shared MT5 trades"
on public.mt_trade_history
for select
to authenticated
using (
  exists (
    select 1
    from public.account_partnerships as partnership
    where partnership.trade_account = mt_trade_history.trade_account
      and partnership.target_id = (select auth.uid())
      and partnership.status = 'accepted'
      and exists (
        select 1
        from public.trade_accounts as account
        where account.id = partnership.trade_account
          and account.owner = partnership.requester_id
      )
  )
);

drop policy if exists "Accepted partners read shared balance history"
  on public.mt_balance_history;
create policy "Accepted partners read shared balance history"
on public.mt_balance_history
for select
to authenticated
using (
  exists (
    select 1
    from public.account_partnerships as partnership
    where partnership.trade_account = mt_balance_history.trade_account
      and partnership.target_id = (select auth.uid())
      and partnership.status = 'accepted'
      and exists (
        select 1
        from public.trade_accounts as account
        where account.id = partnership.trade_account
          and account.owner = partnership.requester_id
      )
  )
);

create or replace function public.lookup_partnership_target(p_username text)
returns table (id uuid, username text)
language sql
stable
security definer
set search_path = ''
as $$
  select profile.id, profile.username
  from public.users as profile
  where auth.uid() is not null
    and length(trim(p_username)) >= 3
    and lower(profile.username) = lower(trim(p_username))
    and profile.id <> (select auth.uid())
  limit 1;
$$;

revoke all on function public.lookup_partnership_target(text) from public, anon;
grant execute on function public.lookup_partnership_target(text) to authenticated;

create or replace function public.get_partnership_labels(p_partnership_ids uuid[])
returns table (
  partnership_id uuid,
  account_name text,
  asset_class text,
  partner_username text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    partnership.id,
    account.account_name,
    account.asset_class::text,
    partner.username
  from public.account_partnerships as partnership
  join public.trade_accounts as account
    on account.id = partnership.trade_account
  left join public.users as partner
    on partner.id = case
      when partnership.requester_id = (select auth.uid()) then partnership.target_id
      else partnership.requester_id
    end
  where partnership.id = any(p_partnership_ids)
    and account.owner = partnership.requester_id
    and (
      partnership.requester_id = (select auth.uid())
      or partnership.target_id = (select auth.uid())
    );
$$;

revoke all on function public.get_partnership_labels(uuid[]) from public, anon;
grant execute on function public.get_partnership_labels(uuid[]) to authenticated;
