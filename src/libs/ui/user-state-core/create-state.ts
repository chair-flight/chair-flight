import { useSyncExternalStore } from "react";

export type StateStorage<T> = {
  read: () => T;
  write: (value: T) => void;
  subscribe: (listener: () => void) => () => void;
};

export const createState = <T>(initial: T, storage?: StateStorage<T>) => {
  const state = { value: initial };
  const listeners = new Set<() => void>();

  const read = () => (storage ? storage.read() : state.value);

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const unsubscribeFromStorage = storage?.subscribe(listener);
    return () => {
      listeners.delete(listener);
      unsubscribeFromStorage?.();
    };
  };

  return {
    get: read,
    set: (value: T) => {
      state.value = value;
      storage?.write(value);
      for (const listener of listeners) listener();
    },
    use: <S>(select: (value: T) => S): S =>
      useSyncExternalStore(
        subscribe,
        () => select(read()),
        () => select(initial),
      ),
  };
};
