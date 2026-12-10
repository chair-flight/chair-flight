import { profiles } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

export const insertProfile = async (
  userId: string,
  username: string,
  avatarUrl: string | null,
): Promise<Pick<
  typeof profiles.$inferSelect,
  "id" | "username" | "role" | "avatarUrl" | "createdAt"
> | null> => {
  const [profile] = await getSupabaseDb()
    .insert(profiles)
    .values({ id: userId, username, avatarUrl })
    .onConflictDoNothing()
    .returning({
      id: profiles.id,
      username: profiles.username,
      role: profiles.role,
      avatarUrl: profiles.avatarUrl,
      createdAt: profiles.createdAt,
    });
  return profile ?? null;
};
