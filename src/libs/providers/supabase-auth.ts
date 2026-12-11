import { createServerClient } from "@supabase/ssr";
import {
  getCookies,
  setCookie,
  setResponseHeader,
} from "@tanstack/react-start/server";
import { readEnv } from "../base/environment";

export const getSupabaseAuth = () =>
  createServerClient(readEnv("SUPABASE_URL"), readEnv("SUPABASE_ANON_KEY"), {
    cookieOptions: {
      httpOnly: true,
      secure: !import.meta.env.DEV,
    },
    cookies: {
      getAll: () =>
        Object.entries(getCookies()).map(([name, value]) => ({
          name,
          value: value ?? "",
        })),
      setAll: (cookies, headers) => {
        for (const { name, value, options } of cookies) {
          setCookie(name, value, options);
        }
        for (const [name, value] of Object.entries(headers)) {
          setResponseHeader(name as "Cache-Control", value);
        }
      },
    },
  }).auth;
