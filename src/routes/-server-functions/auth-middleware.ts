import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { getRandomId } from "../../libs/base/random";
import { getSupabaseAuthBrowser } from "../../libs/providers/supabase-auth-browser";
import { getSupabaseAuthServer } from "../../libs/providers/supabase-auth-server";
import { getSupabaseCommunity } from "../../libs/providers/supabase-db-community";

type UserMetadata = Partial<
  Record<
    | "user_name"
    | "preferred_username"
    | "full_name"
    | "name"
    | "avatar_url"
    | "picture",
    string
  >
>;

const readAccessToken = async (): Promise<string | undefined> => {
  try {
    const { data } = await getSupabaseAuthBrowser().getSession();
    return data.session?.access_token;
  } catch {
    return undefined;
  }
};

const readUser = async () => {
  const header = getRequestHeader("authorization") ?? "";
  const token = header.match(/^Bearer (.+)$/)?.[1];
  if (!token) return null;
  const claims = await getSupabaseAuthServer().readClaims(token);
  if (!claims?.sub) return null;

  const community = getSupabaseCommunity();
  const email = claims.email ?? null;
  const metadata = (claims.user_metadata ?? {}) as UserMetadata;
  const avatarUrl = metadata.avatar_url ?? metadata.picture ?? null;
  const profile = await community.readProfile(claims.sub);
  const isAvatarChanged = !!avatarUrl && avatarUrl !== profile?.avatarUrl;
  if (profile && isAvatarChanged) {
    await community.updateAvatarUrl(claims.sub, avatarUrl);
  }
  if (profile) {
    return { ...profile, avatarUrl: avatarUrl ?? profile.avatarUrl, email };
  }
  // A token outlives a deleted account, so only live users get a profile.
  if (!(await community.hasAuthUser(claims.sub))) return null;

  const name =
    metadata.user_name ??
    metadata.preferred_username ??
    metadata.full_name ??
    metadata.name ??
    claims.email?.split("@")[0] ??
    "";
  const cleanName = name
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 20);
  const username = cleanName.length >= 3 ? cleanName : "pilot";
  const suffix = getRandomId().slice(0, 4).toLowerCase();
  const created =
    (await community.insertProfile(claims.sub, username, avatarUrl)) ??
    (await community.readProfile(claims.sub)) ??
    (await community.insertProfile(
      claims.sub,
      `${username}_${suffix}`,
      avatarUrl,
    ));
  const createdProfile = created ?? (await community.readProfile(claims.sub));
  return createdProfile && { ...createdProfile, email };
};

export const authMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    const token = await readAccessToken();
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  })
  .server(async ({ next }) => {
    return next({ context: { user: await readUser() } });
  });
