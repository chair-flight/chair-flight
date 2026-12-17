import {
  LOCAL_STORAGE_USER_DATA_KEY,
  LOCAL_STORAGE_USER_DATA_VERSION,
  localStorageUserDataSchema,
} from "../../schemas/user/local-storage-user-data";
import type { LocalStorageUserData } from "../../schemas/user/local-storage-user-data";

const EMPTY_LOCAL_STORAGE_USER_DATA: LocalStorageUserData = {
  version: LOCAL_STORAGE_USER_DATA_VERSION,
  theme: null,
  tests: [],
};

export const readLocalStorageUserData = (): {
  error: boolean;
  data: LocalStorageUserData;
} => {
  const storedValue = localStorage.getItem(LOCAL_STORAGE_USER_DATA_KEY);
  if (storedValue === null) {
    return { error: false, data: EMPTY_LOCAL_STORAGE_USER_DATA };
  }
  try {
    const parsedValue: unknown = JSON.parse(storedValue);
    const data = localStorageUserDataSchema.parse(parsedValue);
    return { error: false, data };
  } catch {
    localStorage.removeItem(LOCAL_STORAGE_USER_DATA_KEY);
    return { error: true, data: EMPTY_LOCAL_STORAGE_USER_DATA };
  }
};

export const writeLocalStorageUserData = (
  updateData: (data: LocalStorageUserData) => LocalStorageUserData,
): void => {
  const { data } = readLocalStorageUserData();
  const updatedData = updateData(data);
  const sanitizeddata = localStorageUserDataSchema.parse(updatedData);
  const serializedData = JSON.stringify(sanitizeddata);
  localStorage.setItem(LOCAL_STORAGE_USER_DATA_KEY, serializedData);
};
