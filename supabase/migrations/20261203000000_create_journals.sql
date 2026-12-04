create table public.journals (
  id uuid not null default gen_random_uuid(),
  trade_id uuid not null,
  trade_account uuid not null,
  user_id uuid not null,
  bias text null,
  setup_type text null,
  entry_plan text null,
  stop_loss_plan text null,
  emotional_state text null,
  execution_notes text null,
  planned_rr text null,
  actual_rr text null,
  followed_rules text null,
  mistake_type text null,
  confidence integer null,
  lessons_learned text null,
  what_went_well text null,
  what_went_wrong text null,
  emotional_control text null,
  risk_management_rating integer null,
  execution_quality text null,
  market_condition text null,
  overall_trade_rating integer null,
  trade_notes text null,
  created_at timestamptz null default now(),
  updated_at timestamptz null default now(),
  trade_title text null,
  constraint journals_pkey primary key (id),
  constraint journals_trade_id_key unique (trade_id),
  constraint journals_user_id_fkey foreign key (user_id)
    references auth.users (id) on delete cascade,
  constraint journals_trade_account_fkey foreign key (trade_account)
    references public.trade_accounts (id) on delete cascade,
  constraint journals_trade_id_fkey foreign key (trade_id)
    references public.mt_trade_history (id) on delete cascade,
  constraint journals_confidence_check check (
    confidence is null or confidence between 1 and 10
  ),
  constraint journals_risk_management_rating_check check (
    risk_management_rating is null or risk_management_rating between 1 and 10
  ),
  constraint journals_overall_trade_rating_check check (
    overall_trade_rating is null or overall_trade_rating between 1 and 10
  )
);

create index idx_journals_user_id on public.journals using btree (user_id);

create or replace function public.validate_journal_trade_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.mt_trade_history as trade
    where trade.id = new.trade_id
      and trade.trade_account = new.trade_account
  ) then
    raise exception 'The selected trade does not belong to the selected account.'
      using errcode = '23503';
  end if;

  if not exists (
    select 1
    from public.trade_accounts as account
    where account.id = new.trade_account
      and account.owner = new.user_id
  ) then
    raise exception 'The selected account does not belong to the journal owner.'
      using errcode = '23503';
  end if;

  return new;
end;
$$;

create trigger journals_validate_trade_account
before insert or update of trade_id, trade_account, user_id
on public.journals
for each row
execute function public.validate_journal_trade_account();

alter table public.journals enable row level security;

grant select, insert, update, delete on public.journals to authenticated;

create policy "Users manage their own journals"
on public.journals
for all
to authenticated
using (user_id = (select auth.uid()))
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.trade_accounts as account
    where account.id = journals.trade_account
      and account.owner = (select auth.uid())
  )
);

create trigger on_journal_insert
after insert on public.journals
for each row
execute function public.mark_trade_as_journaled();
