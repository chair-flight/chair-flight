import { useEffect, useMemo, useSyncExternalStore } from "react";
import { z } from "zod/mini";
import { testSchema } from "../../libs/core/schemas/test";
import { Toaster } from "../../libs/ui/components/base/toaster";
import { IS_RUNNING_ON_SERVER } from "../../libs/ui/utils/where-are-we";
import type { Test } from "../../libs/core/schemas/test";

const MAX_TESTS = 10;
const STORAGE_KEY = "chair-flight-public-user-local-data";
const LISTENERS = new Set<() => void>();

const publicUserLocalDataSchema = z.object({
  tests: z.array(testSchema),
});

type PublicUserLocalData = z.infer<typeof publicUserLocalDataSchema>;

const EMPTY_DATA: PublicUserLocalData = { tests: [] };

const subscribeToPublicUserLocalData = (listener: () => void) => {
  const onStorage = ({ key }: StorageEvent) => {
    if (key === null || key === STORAGE_KEY) listener();
  };
  LISTENERS.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    LISTENERS.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

const getServerSnapshot = () => null;

const readStoredText = () => {
  if (IS_RUNNING_ON_SERVER) return null;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const parseStoredData = (text: string | null): PublicUserLocalData | null => {
  if (text === null) return EMPTY_DATA;
  try {
    const data: unknown = JSON.parse(text);
    return publicUserLocalDataSchema.safeParse(data).data ?? null;
  } catch {
    return null;
  }
};

const writePublicUserLocalData = (data: PublicUserLocalData) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  for (const listener of LISTENERS) listener();
};

const getPublicUserLocalData = (): PublicUserLocalData => {
  const data = parseStoredData(readStoredText());
  if (data) return data;
  try {
    writePublicUserLocalData(EMPTY_DATA);
  } catch {
    return EMPTY_DATA;
  }
  Toaster.error(
    "Due to a version upgrade your previous local user data had to be erased.",
  );
  return EMPTY_DATA;
};

const addNewTest = (test: Test) => {
  const data = getPublicUserLocalData();
  const tests = [...data.tests, test].slice(-MAX_TESTS);
  writePublicUserLocalData({ ...data, tests });
};

const updateTest = (test: Test) => {
  const data = getPublicUserLocalData();
  const exists = data.tests.some((t) => t.id === test.id);
  if (!exists) return addNewTest(test);
  const tests = data.tests.map((t) => (t.id === test.id ? test : t));
  writePublicUserLocalData({ ...data, tests });
};

const setters = { addNewTest, updateTest };

const usePublicUserLocalData = () => {
  const text = useSyncExternalStore(
    subscribeToPublicUserLocalData,
    readStoredText,
    getServerSnapshot,
  );
  const data = useMemo(() => parseStoredData(text), [text]);

  useEffect(() => {
    if (data || text === null) return;
    getPublicUserLocalData();
  }, [data, text]);

  return [data ?? EMPTY_DATA, setters] as const;
};

export { getPublicUserLocalData, usePublicUserLocalData };
