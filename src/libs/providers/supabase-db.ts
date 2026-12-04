import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../../database";
import { readEnv } from "../base/environment";

class SupabaseDb {
  private readonly poolSize = 10;
  private readonly idleTimeoutSeconds = 5;
  private readonly connectTimeoutSeconds = 5;
  public readonly db;

  public constructor(connectionString: string) {
    const url = new URL(connectionString);
    url.searchParams.delete("supa");
    const pg = postgres(url.href, {
      prepare: false,
      max: this.poolSize,
      idle_timeout: this.idleTimeoutSeconds,
      connect_timeout: this.connectTimeoutSeconds,
    });
    this.db = drizzle(pg, { schema });
  }
}

let instance: SupabaseDb | null = null;

export const getSupabaseDb = () => {
  instance ??= new SupabaseDb(readEnv("POSTGRES_URL"));
  return instance.db;
};
