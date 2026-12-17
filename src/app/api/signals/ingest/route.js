// export async function POST(req) {
//   if (req.headers.get("x-api-key") !== process.env.EA_API_KEY) {
//     console.log("[ingest] rejected: bad or missing API key");
//     return Response.json({ error: "unauthorized" }, { status: 401 });
//   }

//   let body;
//   try {
//     body = await req.json();
//   } catch {
//     console.log("[ingest] rejected: body is not valid JSON");
//     return Response.json({ error: "invalid json" }, { status: 400 });
//   }

//   console.log(
//     `[ingest] ${new Date().toISOString()} ${body?.event}`,
//     JSON.stringify(body, null, 2),
//   );

//   return Response.json({ ok: true });
// }



// src/app/api/signals/ingest/route.js
import { createHash } from "crypto"; // at the top of the file

import supabase from "@/lib/supabaseClient";

export async function POST(req) {
  const key = req.headers.get("x-api-key");
  if (!key || key !== process.env.EA_API_KEY) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  let b;
  try {
    b = await req.json();
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }

  if (b.event !== "OPEN" && b.event !== "CLOSE") {
    return Response.json({ error: "unknown event" }, { status: 400 });
  }

  console.log(`[ingest] ${new Date().toISOString()} ${b.event} ${b.signal_id}`);

  
const sent = process.env.DB_INGEST_KEY ?? "";
console.log("[debug] db key length:", sent.length,
  "sha256:", createHash("sha256").update(sent).digest("hex"));

  // The database function checks the EA key again and is the only way to write signals.
  const { data, error } = await supabase.rpc("ingest_signal", {
  p_key: process.env.DB_INGEST_KEY,   // was: key
  p_event: b.event,
  p_payload: b,
});

  if (error) {
    console.error("[ingest] db error:", error.message);
    const status = error.message === "unauthorized" ? 401 : 500;
    return Response.json({ error: error.message }, { status });
  }

  // data.signal is set only when a row was really created or closed, so retries don't re-notify.
  if (data?.signal) {
    if (b.event === "OPEN") await notifyNewSignal(data.signal);
    else await notifySignalClosed(data.signal);
  }

  return Response.json({ ok: true });
}

async function notifyNewSignal(signal) {
  console.log("[notify] new signal", signal.signal_id);
}

async function notifySignalClosed(signal) {
  console.log("[notify] signal closed", signal.signal_id, signal.status);
}