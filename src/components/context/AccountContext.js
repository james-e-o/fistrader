"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import supabase from "@/lib/supabaseClient";

const AccountContext = createContext(null);
const STORAGE_KEY = "selected-trading-account";

const emptyAccountData = {
  accounts: [],
  trades: [],
  balances: [],
  loading: true,
  loaded: false,
  error: null,
  userId: null,
};

function transformAccounts(rows) {
  return (rows ?? []).map((account) => {
    const mt5Sync = account.fx_mt5_python_sync?.[0] ?? null;
    const trades = (account.mt_trade_history ?? []).map((trade) => ({
      ...trade,
      account_id: account.id,
      openTime: trade.open_time,
      closeTime: trade.close_time,
    }));
    const balances = (account.mt_balance_history ?? []).map((balance) => ({
      ...balance,
      account_id: account.id,
    }));
    const name = account.account_name || mt5Sync?.owner_name || `Account ${account.id.slice(0, 8)}`;

    return {
      ...account,
      name,
      displayName: name,
      accountNumber: mt5Sync?.login == null ? "" : String(mt5Sync.login),
      server: mt5Sync?.server ?? "",
      connectionMode: account.connection_mode ?? "",
      connectionStatus: account.connection_status ?? "pending",
      balance: Number(account.balance ?? mt5Sync?.balance ?? 0),
      equity: Number(account.equity ?? mt5Sync?.equity ?? 0),
      profit: Number(account.profit ?? mt5Sync?.profit ?? 0),
      leverage: Number(account.leverage ?? mt5Sync?.leverage ?? 0),
      trades,
      balances,
    };
  });
}

export function AccountDataProvider({ children }) {
  const [accountData, setAccountData] = useState(emptyAccountData);
  const [connectionModes, setConnectionModes] = useState([]);
  const [connectionModesLoading, setConnectionModesLoading] = useState(true);
  const [connectionModesError, setConnectionModesError] = useState(null);
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const loadedRef = useRef(false);
  const connectionModesLoadedRef = useRef(false);
  const connectionModesRef = useRef([]);
  const restoredSelectionRef = useRef(false);

  const fetchAccountData = useCallback(async (force = false) => {
    if (loadedRef.current && !force) return;
    loadedRef.current = true;
    setAccountData((current) => ({ ...current, loading: true, error: null }));

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Your session could not be verified. Please sign in again.");
      }

      const { data, error } = await supabase
        .from("trade_accounts")
        .select(`
          *,
          fx_mt5_python_sync (
            id, trade_account, asset, login, server, sync_status, last_sync_at,
            linked, broker, currency, trade_mode, margin_mode, owner_name,
            currency_digits, fifo_close, equity, profit, leverage, limit_orders,
            credit, balance, margin_free, margin_level, assets, liabilities,
            margin, commission_blocked, updated_at, initial_balance
          ),
          mt_trade_history (
            id, trade_account, mt5_sync_id, position_id, symbol, type, volume,
            open_price, close_price, profit, commission, swap, open_time,
            close_time, status, magic, comment, created_at, sl, tp, journal_status
          ),
          mt_balance_history (
            id, trade_account, mt5_sync_id, ticket, amount, type, comment,
            created_at, inserted_at
          )
        `)
        .eq("owner", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const accounts = transformAccounts(data);
      setAccountData({
        accounts,
        trades: accounts.flatMap((account) => account.trades),
        balances: accounts.flatMap((account) => account.balances),
        loading: false,
        loaded: true,
        error: null,
        userId: user.id,
      });
      return accounts;
    } catch (loadError) {
      setAccountData((current) => ({
        ...current,
        loading: false,
        loaded: true,
        error: loadError.message ?? "Account data could not be loaded.",
      }));
      return null;
    }
  }, []);

  const refreshAccountData = useCallback(() => fetchAccountData(true), [fetchAccountData]);

  const fetchConnectionModes = useCallback(async (force = false) => {
    if (connectionModesLoadedRef.current && !force) return connectionModesRef.current;
    connectionModesLoadedRef.current = true;
    setConnectionModesLoading(true);
    setConnectionModesError(null);

    try {
      const { data, error } = await supabase
        .from("connection_modes")
        .select("key, label, description, is_enabled, disabled_reason")
        .order("sort_order");

      if (error) throw error;

      const modes = data ?? [];
      connectionModesRef.current = modes;
      setConnectionModes(modes);
      setConnectionModesLoading(false);
      return modes;
    } catch (loadError) {
      connectionModesRef.current = [];
      setConnectionModes([]);
      setConnectionModesError(loadError.message ?? "Connection modes could not be loaded.");
      setConnectionModesLoading(false);
      return null;
    }
  }, []);

  const refreshConnectionModes = useCallback(
    () => fetchConnectionModes(true),
    [fetchConnectionModes],
  );

  useEffect(() => {
    fetchAccountData();
    fetchConnectionModes();
  }, [fetchAccountData, fetchConnectionModes]);

  useEffect(() => {
    if (typeof window === "undefined" || accountData.loading || restoredSelectionRef.current) return;
    restoredSelectionRef.current = true;

    if (selectedAccountId && accountData.accounts.some((account) => account.id === selectedAccountId)) {
      return;
    }

    const storedId = window.localStorage.getItem(STORAGE_KEY);
    const storedAccount = accountData.accounts.find((account) => account.id === storedId);
    const nextAccountId = storedAccount?.id ?? accountData.accounts[0]?.id ?? null;
    setSelectedAccountId(nextAccountId);

    if (nextAccountId) {
      window.localStorage.setItem(STORAGE_KEY, nextAccountId);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, [accountData.accounts, accountData.loading, selectedAccountId]);

  useEffect(() => {
    if (!restoredSelectionRef.current) return;
    if (selectedAccountId && accountData.accounts.some((account) => account.id === selectedAccountId)) return;
    setSelectedAccountId(accountData.accounts[0]?.id ?? null);
  }, [accountData.accounts, selectedAccountId]);

  useEffect(() => {
    if (typeof window !== "undefined" && selectedAccountId) {
      window.localStorage.setItem(STORAGE_KEY, selectedAccountId);
    }
  }, [selectedAccountId]);

  const selectedAccount = useMemo(
    () => accountData.accounts.find((account) => account.id === selectedAccountId) ?? null,
    [accountData.accounts, selectedAccountId],
  );
  const value = useMemo(() => ({
    accountData,
    setAccountData,
    ...accountData,
    connectionModes,
    connectionModesLoading,
    connectionModesError,
    selectedAccountId,
    setSelectedAccountId,
    selectedAccount,
    fetchAccountData,
    refreshAccountData,
    fetchConnectionModes,
    refreshConnectionModes,
  }), [
    accountData,
    connectionModes,
    connectionModesLoading,
    connectionModesError,
    selectedAccountId,
    selectedAccount,
    fetchAccountData,
    refreshAccountData,
    fetchConnectionModes,
    refreshConnectionModes,
  ]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccountData() {
  const context = useContext(AccountContext);
  if (!context) {
    throw new Error("useAccountData must be used within an AccountDataProvider.");
  }
  return context;
}
