import { getRequest, setResponseHeaders } from "@tanstack/react-start/server";

export const cacheUntilNextBuild = <T>(data: T) => {
  const isImmutable =
    import.meta.env.PROD &&
    new URL(getRequest().url).pathname.startsWith("/_serverFn/");

  setResponseHeaders(
    new Headers(
      isImmutable
        ? {
            "Cache-Control": "public, max-age=31536000, immutable",
            "CDN-Cache-Control": "max-age=31536000",
          }
        : {
            "Cache-Control": "public, max-age=300",
            "CDN-Cache-Control": "max-age=3600, stale-while-revalidate=600",
          },
    ),
  );

  return data;
};
