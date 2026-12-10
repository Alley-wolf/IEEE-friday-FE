// FRIDAY's write endpoint.
//
// The laptop pushes sensor readings here. It authenticates with a token that can do
// exactly one thing: upsert row 1 of friday_live. The service_role key never leaves
// Supabase -- this function reads it from its own environment -- so the laptop never
// holds a key that could touch anything else in the project.
//
// verify_jwt is off on purpose: this function does its own authentication below.
//
// NOTE: this repository is public. The TOKEN below is a PLACEHOLDER. The deployed
// function holds the real value, which also lives in backend/cloud.local.ps1 on the
// laptop and is gitignored. If you redeploy from this file, put the real token back
// first, or set a new one here and in cloud.local.ps1 together.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const TOKEN = "SET-ME-SEE-cloud.local.ps1";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

// Constant-time compare so the token can't be probed a character at a time.
function sameToken(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  const given = req.headers.get("x-friday-token") ?? "";
  if (!sameToken(given, TOKEN)) return json({ error: "bad token" }, 401);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "body is not JSON" }, 400);
  }

  // Only these two columns may be written, and only row 1.
  const row: Record<string, unknown> = { id: 1 };
  if (body.live !== undefined) row.live = body.live;
  if (body.history !== undefined) row.history = body.history;
  if (Object.keys(row).length === 1) {
    return json({ error: "send live and/or history" }, 400);
  }

  const db = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );

  const { error } = await db
    .from("friday_live")
    .upsert(row, { onConflict: "id" });

  if (error) return json({ error: error.message }, 500);
  return json({ ok: true, wrote: Object.keys(row).filter((k) => k !== "id") });
});
