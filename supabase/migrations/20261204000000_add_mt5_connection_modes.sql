alter table public.trade_accounts
  add column if not exists connection_mode text not null default 'standard',
  add column if not exists connection_status text not null default 'not_connected';

alter table public.fx_mt5_python_sync
  add column if not exists live_terminal_id text;

update public.trade_accounts as account
set connection_status = 'connected'
where account.connection_status = 'not_connected'
  and exists (
    select 1
    from public.fx_mt5_python_sync as sync
    where sync.trade_account = account.id
      and sync.linked is true
  );

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.trade_accounts'::regclass
      and conname = 'trade_accounts_connection_mode_check'
  ) then
    alter table public.trade_accounts
      add constraint trade_accounts_connection_mode_check
      check (connection_mode in ('standard', 'live'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.trade_accounts'::regclass
      and conname = 'trade_accounts_connection_status_check'
  ) then
    alter table public.trade_accounts
      add constraint trade_accounts_connection_status_check
      check (
        connection_status in (
          'not_connected',
          'connecting',
          'provisioning',
          'connected',
          'failed',
          'disconnected'
        )
      );
  end if;
end
$$;
