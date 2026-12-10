import { z } from "zod/mini";
import { Toaster } from "../components/base/toaster";
import { createLocalStorageAdapter } from "../user-state-core/create-local-storage-adapter";
import { createState } from "../user-state-core/create-state";
import { testSchema } from "./user-state-tests";
import type { UserTestTab } from "./user-state-tests";

const userStateSchema = z.object({ tests: z.array(testSchema) });

const EMPTY_USER_STATE: z.infer<typeof userStateSchema> = { tests: [] };

export const userState = createState(
  EMPTY_USER_STATE,
  createLocalStorageAdapter({
    key: "chair-flight-public-user-local-data",
    fallback: EMPTY_USER_STATE,
    parse: (value) => userStateSchema.safeParse(value).data,
    onReset: () =>
      Toaster.error(
        "Due to a version upgrade your previous local user data had to be erased.",
      ),
  }),
);

export const userSession = createState<{
  currentTab: UserTestTab | undefined;
  focusedOptionIndex: number | undefined;
  revealedQuestionIds: string[];
}>({
  currentTab: undefined,
  focusedOptionIndex: undefined,
  revealedQuestionIds: [],
});
