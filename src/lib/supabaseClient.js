// src/lib/supabaseClient.js
// Browser client. It stores the session in COOKIES (not localStorage), which is
// what lets proxy.js and the server layout see the same logged-in user.
import { createBrowserClient } from "@supabase/ssr";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);

export default supabase;