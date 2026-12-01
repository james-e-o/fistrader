"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import supabase from "@/lib/supabaseClient";

const AuthContext = createContext(null);

// Reads the signed-in user's own row from public.users.
// RLS (users_select_own) guarantees this can only ever return that user's row.
async function loadProfile(userId) {
  const { data, error } = await supabase
    .from("users")
    .select("username, full_name")
    .eq("id", userId)
    .maybeSingle();
  if (error) {
    console.error("Could not load the user profile.", error);
    return null;
  }
  return data;
}

// Combines Supabase's auth user (identity) with the public.users row (app data)
// into the small object the pages use.
function mapUser(authUser, profile) {
  if (!authUser) return null;

  const username = profile?.username || "";
  const name = profile?.full_name || username || authUser.email?.split("@")[0] || "Trader";

  return {
    id: authUser.id,
    email: authUser.email || "",
    name,
    username,
  };
}

export function AuthProvider({ children }) {
  // The raw Supabase auth user (null = signed out)
  const [authUser, setAuthUser] = useState(null);
  // The public.users row, tagged with whose row it is so a stale one is never shown
  const [profile, setProfile] = useState({ userId: null, data: null });
  // True until Supabase has told us whether a saved session exists
  const [sessionLoading, setSessionLoading] = useState(true);

  // 1. Restore the saved session on load, then listen for later changes
  useEffect(() => {
    let active = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      // Only store the user here. Do NOT call other Supabase methods inside this
      // callback: it can deadlock the auth client. The profile loads in the effect below.
      setAuthUser(session?.user ?? null);
      setSessionLoading(false);
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        console.error("Could not restore the Supabase session.", error);
        setAuthUser(null);
      } else {
        setAuthUser(data.session?.user ?? null);
      }
      setSessionLoading(false);
    }).catch((error) => {
      if (!active) return;
      console.error("Could not restore the Supabase session.", error);
      setAuthUser(null);
      setSessionLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // 2. Whenever a different person is signed in, load their row from public.users.
  // Depends on the id only, so token refreshes do not trigger another fetch.
  const authUserId = authUser?.id;
  useEffect(() => {
    if (!authUserId) return;
    let cancelled = false;

    loadProfile(authUserId).then((data) => {
      if (!cancelled) setProfile({ userId: authUserId, data });
    });

    return () => {
      cancelled = true;
    };
  }, [authUserId]);

  // Call after the app changes the user's own row (e.g. a future "edit profile" page)
  const refreshProfile = useCallback(async () => {
    if (!authUserId) return;
    const data = await loadProfile(authUserId);
    setProfile({ userId: authUserId, data });
  }, [authUserId]);

  // Stay in "loading" until the username has arrived, so pages never flash
  // an email-derived name first.
  const profileLoading = Boolean(authUser) && profile.userId !== authUser.id;
  const loading = sessionLoading || profileLoading;

  const user = useMemo(
    () => mapUser(authUser, profile.userId === authUser?.id ? profile.data : null),
    [authUser, profile]
  );

  const login = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw error;
    setAuthUser(data.user);
    return data;
  }, []);

  const signup = useCallback(async ({ username, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login?confirmed=${encodeURIComponent(normalizedEmail)}`,
        // One-time hint read by the database trigger. After signup the source of
        // truth is public.users.username, not this metadata.
        data: { username },
      },
    });
    if (error) throw error;
    if (data.session) setAuthUser(data.user);
    return data;
  }, []);

  const requestPasswordReset = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (password) => {
    const { data, error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    setAuthUser(data.user);
    return data;
  }, []);

  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setAuthUser(null);
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    login,
    signup,
    requestPasswordReset,
    updatePassword,
    refreshProfile,
    logout,
  }), [user, loading, login, signup, requestPasswordReset, updatePassword, refreshProfile, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}