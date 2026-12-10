const observed = new WeakSet<object>();

export const observeChanges = <T extends object>(
  target: T,
  onChange: () => void,
): T => {
  const proxy = new Proxy(target, {
    get: (object, key, receiver) => {
      const value: unknown = Reflect.get(object, key, receiver);
      const isObject = typeof value === "object" && value !== null;
      if (!isObject || observed.has(value)) return value;
      return observeChanges(value, onChange);
    },
    set: (object, key, value) => {
      const isSet = Reflect.set(object, key, value);
      onChange();
      return isSet;
    },
  });
  observed.add(proxy);
  return proxy;
};
