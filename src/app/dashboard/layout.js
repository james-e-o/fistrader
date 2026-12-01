// src/app/dashboard/layout.js  (Server Component)
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import DashboardLayoutClient from "./dashboardLayoutClient";

// The layout itself is a plain synchronous shell. Everything that depends on the
// signed-in user (cookies, Supabase, the clock) happens inside DashboardAuthGate,
// which sits under <Suspense> and renders at request time.
export default function DashboardLayout({ children }) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-330 px-8.5 pt-7 pb-15 text-[var(--muted)] max-[700px]:px-4.25 max-[700px]:pt-5.75 max-[700px]:pb-11.25">
          Loading your workspace…
        </main>
      }
    >
      <DashboardAuthGate>{children}</DashboardAuthGate>
    </Suspense>
  );
}

async function DashboardAuthGate({ children }) {
  // Opt this subtree out of prerendering. Supabase reads the clock internally
  // (token expiry checks), which Next.js refuses to do during prerender.
  // Because `children` is rendered below this point, the page and everything in
  // it also runs at request time.
  await connection();

  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  // proxy.js already redirects signed-out visitors before rendering starts, so
  // this is only a fallback. Inside <Suspense> it is delivered as a client-side
  // redirect because the loading shell has already been streamed.
  if (userError || !user) {
    redirect("/login");
  }

  // The server client carries the user's session, so RLS (users_select_own)
  // returns only this user's own row.
  const { data: row, error: profileError } = await supabase
    .from("users")
    .select("username, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Dashboard profile load failed.", profileError);
  }

  // Same shape as the `user` object from AuthProvider (id, email, name, username).
  //
  // Never redirect to /login when a session exists: the login page sends signed-in
  // users straight back to /dashboard, which would create a redirect loop.
  // A missing row or empty username is passed through and handled in the UI.
  const username = row?.username ?? "";
  const profile = {
    id: user.id,
    email: user.email ?? "",
    username,
    name: row?.full_name || username || user.email?.split("@")[0] || "Trader",
  };

  return <DashboardLayoutClient profile={profile}>{children}</DashboardLayoutClient>;
}