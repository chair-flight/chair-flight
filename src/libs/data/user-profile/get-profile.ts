import { eq } from "drizzle-orm";
import { profiles } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

export const getProfile = async (
  userId: string,
): Promise<Pick<
  typeof profiles.$inferSelect,
  "id" | "username" | "role" | "avatarUrl" | "createdAt"
> | null> => {
  const [profile] = await getSupabaseDb()
    .select({
      id: profiles.id,
      username: profiles.username,
      role: profiles.role,
      avatarUrl: profiles.avatarUrl,
      createdAt: profiles.createdAt,
    })
    .from(profiles)
    .where(eq(profiles.id, userId));
  return profile ?? null;
};
