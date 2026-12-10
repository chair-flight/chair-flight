import { getCookies, setResponseHeader } from "@tanstack/react-start/server";
import { getRandomId } from "../../libs/base/random";
import { hasAuthUser } from "../../libs/data/auth/has-auth-user";
import { getProfile } from "../../libs/data/user-profile/get-profile";
import { insertProfile } from "../../libs/data/user-profile/insert-profile";
import { updateAvatarUrl } from "../../libs/data/user-profile/update-avatar-url";
import { getRequestAuth } from "./get-request-auth";
import { setSignedInMarker } from "./set-signed-in-marker";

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

const findSessionUser = async () => {
  const { data } = await getRequestAuth().getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const email = claims.email ?? null;
  const metadata = (claims.user_metadata ?? {}) as UserMetadata;
  const avatarUrl = metadata.avatar_url ?? metadata.picture ?? null;
  const profile = await getProfile(claims.sub);
  const isAvatarChanged = !!avatarUrl && avatarUrl !== profile?.avatarUrl;
  if (profile && isAvatarChanged) {
    await updateAvatarUrl(claims.sub, avatarUrl);
  }
  if (profile) {
    return { ...profile, avatarUrl: avatarUrl ?? profile.avatarUrl, email };
  }
  // A token outlives a deleted account, so only live users get a profile.
  if (!(await hasAuthUser(claims.sub))) return null;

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
    (await insertProfile(claims.sub, username, avatarUrl)) ??
    (await getProfile(claims.sub)) ??
    (await insertProfile(claims.sub, `${username}_${suffix}`, avatarUrl));
  const createdProfile = created ?? (await getProfile(claims.sub));
  return createdProfile && { ...createdProfile, email };
};

export const readCurrentUser = async () => {
  const cookies = Object.keys(getCookies());
  const hasSession = cookies.some((name) => name.startsWith("sb-"));
  const user = hasSession ? await findSessionUser().catch(() => null) : null;
  if (user) {
    setResponseHeader("Cache-Control", "private, no-store");
    setSignedInMarker(true);
  } else if (cookies.includes("chair-flight-signed-in")) {
    setSignedInMarker(false);
  }
  return user;
};
