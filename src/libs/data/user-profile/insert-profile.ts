import { profiles } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

export const insertProfile = async (
  userId: string,
  username: string,
): Promise<Pick<
  typeof profiles.$inferSelect,
  "id" | "username" | "role" | "createdAt"
> | null> => {
  const [profile] = await getSupabaseDb()
    .insert(profiles)
    .values({ id: userId, username })
    .onConflictDoNothing()
    .returning({
      id: profiles.id,
      username: profiles.username,
      role: profiles.role,
      createdAt: profiles.createdAt,
    });
  return profile ?? null;
};
