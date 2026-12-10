import { eq } from "drizzle-orm";
import { profiles } from "../../../database";
import { getSupabaseDb } from "../../providers/supabase-db";

export const updateAvatarUrl = async (
  userId: string,
  avatarUrl: string,
): Promise<void> => {
  await getSupabaseDb()
    .update(profiles)
    .set({ avatarUrl })
    .where(eq(profiles.id, userId));
};
