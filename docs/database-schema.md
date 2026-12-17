# MT5 Database Schema

This document records the proposed database shape for the current FIS Trader app. The core is MT5-only: manual-sync tables and manual-trade workflows are excluded. The account, synchronization, balance, and trade definitions below follow the schema supplied for the previous application, with the noted integrity and security adjustments.

The account-partnership migration implements the proposed relationship table and participant RLS. Review it against deployment policies before applying to production.

## Tables and ownership

| Table | Purpose |
| --- | --- |
| `trade_accounts` | One user's MT5 trading accounts |
| `connection_modes` | Database-managed MT5 connection-mode labels and availability |
| `fx_mt5_python_sync` | MT5 connection/sync metadata for an account |
| `mt_balance_history` | Deposit, withdrawal, and balance adjustment history |
| `mt_trade_history` | Trades synced from MT5 |
| `journals` | One private journal record per trade |
| `currencies` | Supported three-letter currencies |
| `account_partnerships` | A user-to-user invitation scoped to one trade account |

`public.asset_type` and `public.journaled` are existing enum types and must exist before applying the table definitions. The trade history triggers shown later are also database functions and should be retained or created as part of the migration.

## Currencies, account, and MT5 sync tables

`fx_manual_sync` and manual trade tables are intentionally omitted. `trade_platform` is retained for compatibility, but new records should use `MT5`.

The `connection_modes` table controls the modes offered by the account form:

| Column | Type | Purpose |
| --- | --- | --- |
| `key` | text, primary key | Stable mode key referenced by `trade_accounts.connection_mode` |
| `label` | text | User-facing mode label |
| `description` | text | User-facing description |
| `is_enabled` | boolean | Whether users can select this mode |
| `disabled_reason` | text | Reason displayed when the mode is disabled |
| `sort_order` | integer | Order in which modes are presented |

The seeded rows are `standard` (label `Standard sync`, enabled) and `live` (label `Live terminal`, disabled with reason `Coming soon`).

```sql
create table public.currencies (
  id uuid primary key default gen_random_uuid(),
  code character(3) not null unique,
  name varchar(100) not null,
  symbol text not null,
  unicode text
);

create index idx_currencies_name on public.currencies (name);

create table public.trade_accounts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  owner uuid references auth.users (id) on update cascade on delete cascade,
  account_name text,
  connection_mode text references public.connection_modes (key),
  connection_status text check (connection_status in (
    'pending', 'connecting', 'connected', 'disconnected', 'error'
  )),
  asset_class public.asset_type default 'Forex'::public.asset_type,
  synchronization text,
  broker text,
  currency character(3) references public.currencies (code)
    on update cascade on delete restrict,
  timezone text,
  public_visibility boolean default false,
  updated_at timestamptz,
  balance numeric,
  trade_mode numeric,
  leverage numeric,
  equity numeric,
  profit numeric,
  trade_allowed boolean,
  type text,
  trade_platform text default 'MT5',
  initial_balance numeric
);

create table public.fx_mt5_python_sync (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  trade_account uuid not null
    references public.trade_accounts (id) on update cascade on delete cascade,
  asset text,
  login bigint,
  server text,
  sync_status text,
  live_terminal_id text,
  last_sync_at timestamptz,
  password text,
  error text,
  linked boolean,
  broker text,
  currency text not null,
  trade_mode numeric,
  margin_mode numeric,
  owner_name text,
  currency_digits numeric,
  fifo_close boolean,
  equity numeric,
  profit numeric,
  leverage numeric,
  limit_orders numeric,
  credit numeric,
  balance numeric,
  margin_free numeric,
  margin_level numeric,
  assets numeric,
  liabilities numeric,
  margin numeric,
  commission_blocked numeric,
  updated_at timestamp without time zone,
  initial_balance numeric
);
```

Adjustments from the supplied DDL:

- `fx_mt5_python_sync.trade_account` is required and has no random UUID default. A sync row must reference its real account.
- `login` is `bigint` here rather than `integer`, so large MT5 login numbers are not truncated.
- `trade_accounts.currency` references the canonical three-character `currencies.code`; the account stores the code, not the display symbol.
- `trade_accounts.connection_mode` references `connection_modes.key`; availability is controlled by `connection_modes.is_enabled`, not by client-side constants.
- `trade_accounts.connection_status` is server-managed and is limited to `pending`, `connecting`, `connected`, `disconnected`, or `error`. Browser code must display it only and never write it.
- A database trigger rejects choosing a disabled mode with code `23514` and message `Connection mode "x" is not available.` The foreign key prevents referencing a missing mode. The MT5 Edge Function returns status `422` with code `CONNECTION_MODE_UNAVAILABLE` for a missing or disabled mode.
- `fx_mt5_python_sync.live_terminal_id` is reserved and must never be readable or writable from browser code. Browser queries must enumerate safe sync columns and must not use `select("*")` on this table.
- `password` is sensitive integration data. Never select it into browser-facing queries or expose it to partners; use a secure server-side/encrypted credential strategy.
- Do not add a manual-sync alternative to account or trade loading.
- The unique constraint on `currencies.code` already creates an index, so a second non-unique code index is unnecessary.

## MT5 connection modes

- The account form and account list load modes from `public.connection_modes`, ordered by `sort_order`. Disabled modes remain visible with their `disabled_reason`, but cannot be selected. The default is the first enabled mode.
- The account-creation Edge Function validates that the requested mode exists and is enabled before connecting. The database trigger independently enforces the same rule.
- To enable Live terminal mode:

  ```sql
  update public.connection_modes
  set is_enabled = true
  where key = 'live';
  ```

- To disable a mode and set its displayed reason:

  ```sql
  update public.connection_modes
  set is_enabled = false,
      disabled_reason = 'Coming soon'
  where key = 'live';
  ```

- The investor password is submitted to the existing Edge Functions only after confirmation. It is kept in page memory only for the connection/history sequence, never written to browser storage, and must never be selected into other browser-facing queries.

## Balance and trade history tables

```sql
create table public.mt_balance_history (
  id uuid primary key default gen_random_uuid(),
  trade_account uuid not null
    references public.trade_accounts (id) on delete cascade,
  mt5_sync_id uuid references public.fx_mt5_python_sync (id) on update cascade,
  ticket bigint not null,
  amount numeric(12, 2) not null,
  type text not null check (type in ('DEPOSIT', 'WITHDRAWAL', 'ADJUSTMENT')),
  comment text,
  created_at timestamp without time zone not null,
  inserted_at timestamp without time zone default now(),
  unique (trade_account, ticket)
);

create table public.mt_trade_history (
  id uuid primary key default gen_random_uuid(),
  trade_account uuid not null
    references public.trade_accounts (id) on delete cascade,
  mt5_sync_id uuid references public.fx_mt5_python_sync (id) on update cascade,
  position_id bigint not null,
  symbol text not null,
  type text not null check (type in ('BUY', 'SELL')),
  volume numeric(10, 2) not null,
  open_price numeric(12, 5),
  close_price numeric(12, 5),
  profit numeric(12, 2) default 0,
  commission numeric(12, 2) default 0,
  swap numeric(12, 2) default 0,
  open_time timestamp without time zone not null,
  close_time timestamp without time zone,
  status text not null check (status in ('OPEN', 'CLOSED')),
  magic bigint,
  comment text,
  created_at timestamp without time zone default now(),
  sl numeric,
  tp numeric,
  journal_status public.journaled not null default 'NOT JOURNALED',
  unique (trade_account, position_id)
);
```

The trade-history triggers supplied with the existing schema should continue to set the initial `journal_status` and prevent updates to historical MT5 data. Journal creation must not alter the imported trade facts. The journal migration also reuses the supplied `public.mark_trade_as_journaled()` function after an entry is inserted.

## Journal table

This retains the useful journal fields from the supplied DDL, links each record to its trade and account, and keeps ownership explicit. `trade_id` is unique, so one MT5 trade has at most one journal entry.

```sql
create table public.journals (
  id uuid primary key default gen_random_uuid(),
  trade_id uuid not null unique
    references public.mt_trade_history (id) on delete cascade,
  trade_account uuid not null
    references public.trade_accounts (id) on delete cascade,
  user_id uuid not null
    references auth.users (id) on delete cascade,
  bias text,
  setup_type text,
  entry_plan text,
  stop_loss_plan text,
  emotional_state text,
  execution_notes text,
  planned_rr text,
  actual_rr text,
  followed_rules text,
  mistake_type text,
  confidence integer check (confidence between 1 and 10),
  lessons_learned text,
  what_went_well text,
  what_went_wrong text,
  emotional_control text,
  risk_management_rating integer check (risk_management_rating between 1 and 10),
  execution_quality text,
  market_condition text,
  overall_trade_rating integer check (overall_trade_rating between 1 and 10),
  trade_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  trade_title text
);

create index idx_journals_user_id on public.journals (user_id);
```

The supplied DDL also added a non-unique `trade_id` index even though `unique (trade_id)` already creates an index. That duplicate index is omitted.

Because separate foreign keys do not guarantee that `trade_account` is the account owning `trade_id`, journal inserts must also validate the pair. The migration includes a server-side trigger for this check, plus a check that `user_id` owns the selected account. Keep row-level security enabled:

- Select/update/delete only when `user_id = auth.uid()`.
- Insert only when `user_id = auth.uid()` and the account owner is the same user.
- Do not grant partners access to private journal notes by default.
- Keep account ownership checks even though both IDs are passed by the UI.

The journal list should query `journals` for the authenticated `user_id`, not preload the whole account/trade context. Only the new-entry flow needs account choices and that account's trades.

## Account partnerships

Partnerships are account-scoped, not a general user-to-user friendship. The owner of a specific account sends an invitation; the target accepts or declines. The supplied previous page uses these columns, but the following table is a proposed definition because its DDL was not supplied:

```sql
create table public.account_partnerships (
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
  expires_at timestamptz not null default now() + interval '48 hours',
  ended_at timestamptz,
  ended_by uuid references auth.users (id) on delete set null,
  check (requester_id <> target_id),
  check (
    (
      status = 'revoked'
      and ended_at is not null
      and (ended_by is null or ended_by in (requester_id, target_id))
    )
    or (status <> 'revoked' and ended_at is null and ended_by is null)
  )
);

create unique index account_partnerships_one_active_pair
  on public.account_partnerships (trade_account, requester_id, target_id)
  where status in ('pending', 'accepted');

create index account_partnerships_requester_id_idx
  on public.account_partnerships (requester_id);

create index account_partnerships_target_id_idx
  on public.account_partnerships (target_id);
```

The relationship key is the account plus requester plus target. Multiple partners may be attached to one account, and the same two users may form separate partnerships for different accounts. Only one pending or accepted row is allowed per pair/account; a decline or expiry leaves history and allows a new invitation. A pending invite expires 48 hours after creation. The expiry RPC lazily marks stale requests as expired before the list loads or a new invitation is sent, freeing the pair for re-invitation without requiring a scheduled-job extension.

The account owner can revoke an accepted partnership, and the invited partner can leave it. Both transitions set `status = 'revoked'`, with `ended_by` and `ended_at` recording who ended access. Existing revoked rows from the older schema have no actor field, so the migration backfills `ended_at` while leaving `ended_by` unknown. The migration allows the account owner to create an invitation only for their own account, and only the invited `target_id` to accept or decline it. Both parties can read their relationship row. Reading another user's account metrics, trades, or balance history requires an `accepted` partnership for that exact `trade_account`; sync credentials and journal notes remain private.

The invitation flow resolves an exact username through `public.lookup_partnership_target()` and returns only the target's ID and username. The list uses `public.get_partnership_labels()` to return account and partner labels only for rows involving the caller. Both functions are security-definer RPCs with explicit participant/authenticated checks. Use the existing `public.users` profile records; the older page's `profiles` table name does not match the current app. The current invite form leaves `can_chat` and `can_refresh_data` false; those capabilities need separate user-facing controls and authorization before they are enabled.

## Routes

Keep account management separate from the account creation form:

- `/dashboard/accounts` — lists accounts and links to account creation.
- `/dashboard/accounts/new` — collects account details and connection mode.
- `/dashboard/accounts/[accountId]` — shows one account's connection details, trade history, and balance history.

`AccountDataProvider` lives under `src/components/context/` and wraps the dashboard. It supplies owned accounts and their MT5 trades and balances to account details, journal creation, and partnership invitation forms. Its browser query explicitly excludes sync passwords and live-terminal identifiers. The journal list still queries journal rows separately instead of loading trade history for that view.

Keep the partnership collection beside accounts and journals:

- `/dashboard/partnerships` — lists accounts shared by you, accounts shared with you, and pending invitations.
- `/dashboard/partnerships/new` — select one of your accounts and invite a user.

The collection has separate views for shared-by-you, shared-with-you, received invitations, and sent invitations. A recipient can accept or decline a pending invitation.

The `trade_account` foreign key connects a partnership to its account. Account pages may link to the collection, but partnerships should not be nested as the only way to find them. If a separate detail page is added later, use a partnership ID rather than an account ID because one account can have multiple partners.

## Deployment notes

1. Confirm the existing enum types and account/trade tables are present.
2. Ensure `public.mark_trade_as_journaled()` exists, then apply the journal migration after the MT5 account and trade-history schema.
3. Seed `currencies` with the supported ISO codes, then apply the currency foreign-key migration. It fails with the existing invalid account currency values if they do not have matching currency rows.
4. Apply the account-partnership migration after the account/trade tables; it expands the old status set, replaces the permanent unique pair constraint with one active row per pair, and adds expiry/revocation fields.
5. Apply `20261204000000_add_mt5_connection_modes.sql` after `trade_accounts` and `fx_mt5_python_sync` exist.
6. Apply `connection_modes_migration.sql` after the earlier account-mode migration. Do not deploy it until the exact migration SQL is available and reviewed.
7. Review the `account_partnerships` table and its RLS before enabling invitations.
8. Do not drop legacy tables until production queries and foreign keys have been checked. The new app should simply stop using manual-sync tables.
