import { useLoaderData, useRouter } from "@tanstack/react-router";

export const useCurrentUser = () => {
  const router = useRouter();
  const user = useLoaderData({ from: "__root__" }) ?? null;
  return { user, reload: () => router.invalidate() };
};
