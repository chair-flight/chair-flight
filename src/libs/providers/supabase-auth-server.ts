import { createClient } from "@supabase/supabase-js";
import { readEnv } from "../base/environment";

class SupabaseAuthServer {
  private readonly client;

  public constructor(url: string, key: string) {
    this.client = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }

  public async readClaims(accessToken: string) {
    const { data, error } = await this.client.auth.getClaims(accessToken);
    if (error || !data) return null;
    return data.claims;
  }
}

let instance: SupabaseAuthServer | null = null;

export const getSupabaseAuthServer = () => {
  instance ??= new SupabaseAuthServer(
    readEnv("SUPABASE_URL"),
    readEnv("SUPABASE_ANON_KEY"),
  );
  return instance;
};
