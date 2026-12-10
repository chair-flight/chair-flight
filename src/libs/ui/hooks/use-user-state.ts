import { userSession, userState } from "../user-state/user-state";
import { createUserStateApi } from "../user-state/user-state-api";

export const useUserState = <T>(
  select: (api: ReturnType<typeof createUserStateApi>) => T,
): T => {
  const { tests } = userState.use((state) => state);
  const session = userSession.use((state) => state);
  return select(createUserStateApi(tests, session));
};
