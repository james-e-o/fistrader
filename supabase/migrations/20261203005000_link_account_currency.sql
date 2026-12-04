create table if not exists public.currencies (
  id uuid primary key default gen_random_uuid(),
  code character(3) not null unique,
  name varchar(100) not null,
  symbol text not null,
  unicode text
);

create index if not exists idx_currencies_name
  on public.currencies using btree (name);

do $$
declare
  invalid_codes text;
begin
  select string_agg(invalid_currency.currency, ', ')
  into invalid_codes
  from (
    select distinct account.currency
    from public.trade_accounts as account
    where account.currency is not null
      and (
        length(trim(account.currency)) <> 3
        or not exists (
          select 1
          from public.currencies as currency
          where currency.code = upper(trim(account.currency))::character(3)
        )
      )
    order by account.currency
    limit 10
  ) as invalid_currency;

  if invalid_codes is not null then
    raise exception 'Cannot add the account currency foreign key. Normalize these trade_accounts.currency values and seed matching currencies first: %', invalid_codes;
  end if;
end
$$;

alter table public.trade_accounts
  alter column currency type character(3)
  using upper(trim(currency))::character(3);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.trade_accounts'::regclass
      and conname = 'trade_accounts_currency_fkey'
  ) then
    alter table public.trade_accounts
      add constraint trade_accounts_currency_fkey
      foreign key (currency)
      references public.currencies (code)
      on update cascade
      on delete restrict;
  end if;
end
$$;

drop index if exists public.idx_currencies_code;
