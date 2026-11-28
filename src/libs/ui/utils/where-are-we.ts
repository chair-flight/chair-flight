const isClient = typeof window !== "undefined" && window !== null;

export const IS_RUNNING_ON_SERVER = !isClient;
export const IS_RUNNING_ON_CLIENT = isClient;
