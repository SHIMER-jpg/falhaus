import "server-only";
import { createClient } from "@supabase/supabase-js";

// Service-role client. Bypasses RLS and can manage auth.users. Never expose to the browser.
export function createSupabaseAdminClient() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false },
    },
  );
}
