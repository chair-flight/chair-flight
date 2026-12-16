import { z } from "zod/mini";
import { testSchema } from "../tests/test.ts";
import type { Test } from "../tests/test.ts";

export type LocalStorageUserData = {
  version: number;
  theme: "light" | "dark" | null;
  tests: Test[];
};

export const LOCAL_STORAGE_USER_DATA_KEY =
  "chair-flight-public-user-local-data";
export const LOCAL_STORAGE_USER_DATA_VERSION = 1;

export const localStorageUserDataSchema = z.object({
  version: z.literal(LOCAL_STORAGE_USER_DATA_VERSION),
  theme: z.nullable(z.enum(["light", "dark"])),
  tests: z.array(testSchema),
}) satisfies z.ZodMiniType<LocalStorageUserData>;
