import "server-only";
import { createClient } from "@supabase/supabase-js";

// Server-only client using the service role key. RLS on every table denies
// anon/authenticated access, so all reads/writes for this app go through
// this client from server actions / route handlers — it must never be
// imported from a client component.
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set."
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
