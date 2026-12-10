import { deleteCookie, setCookie } from "@tanstack/react-start/server";

export const setSignedInMarker = (signedIn: boolean): void => {
  if (!signedIn) {
    deleteCookie("chair-flight-signed-in");
    return;
  }
  setCookie("chair-flight-signed-in", "1", {
    path: "/",
    sameSite: "lax",
    httpOnly: true,
    secure: !import.meta.env.DEV,
    maxAge: 400 * 24 * 60 * 60,
  });
};
