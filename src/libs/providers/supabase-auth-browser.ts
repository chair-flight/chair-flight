import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

let instance: SupabaseClient | null = null;

export const getSupabaseAuthBrowser = () => {
  instance ??= createClient(
    import.meta.env.SUPABASE_URL,
    import.meta.env.SUPABASE_ANON_KEY,
    { auth: { flowType: "pkce", detectSessionInUrl: false } },
  );
  return instance.auth;
};
