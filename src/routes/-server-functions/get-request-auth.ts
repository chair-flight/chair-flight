import {
  getCookies,
  setCookie,
  setResponseHeader,
} from "@tanstack/react-start/server";
import { getSupabaseAuthServer } from "../../libs/providers/supabase-auth-server";

export const getRequestAuth = () =>
  getSupabaseAuthServer({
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
  });
