import type { StateStorage } from "./create-state";

export const createLocalStorageAdapter = <T>({
  key,
  fallback,
  parse,
  onReset,
}: {
  key: string;
  fallback: T;
  parse: (value: unknown) => T | undefined;
  onReset: () => void;
}): StateStorage<T> => {
  const cache = { text: null as string | null, value: fallback };

  const parseText = (text: string): T | undefined => {
    try {
      return parse(JSON.parse(text));
    } catch {
      return undefined;
    }
  };

  return {
    read: () => {
      try {
        const text = window.localStorage.getItem(key);
        if (text === cache.text) return cache.value;
        const value = text === null ? fallback : parseText(text);
        if (value === undefined) {
          const resetText = JSON.stringify(fallback);
          window.localStorage.setItem(key, resetText);
          cache.text = resetText;
          cache.value = fallback;
          // Reads happen during render, where other components can't update.
          queueMicrotask(onReset);
          return fallback;
        }
        cache.text = text;
        cache.value = value;
        return value;
      } catch {
        return fallback;
      }
    },
    write: (value) => {
      window.localStorage.setItem(key, JSON.stringify(value));
    },
    subscribe: (listener) => {
      const onStorage = (event: StorageEvent) => {
        if (event.key === key || event.key === null) listener();
      };
      window.addEventListener("storage", onStorage);
      return () => window.removeEventListener("storage", onStorage);
    },
  };
};
