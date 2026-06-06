/**
 * route-guard.ts
 * Shared route guard helpers for TanStack Router.
 *
 * Usage inside a route definition:
 *   beforeLoad: requireAuth,
 */

import { redirect } from "@tanstack/react-router";
import { loadPersistedUser } from "./auth";

/**
 * Checks if a user session exists in localStorage.
 * If not, throws a redirect to /login preserving the current path.
 *
 * NOTE: This is a lightweight check — it only verifies persisted user data.
 * The real access token validation happens server-side or on the first API call.
 * The AuthProvider will silently refresh the token on mount.
 */
export function requireAuth({ location }: { location: { href: string } }) {
  const user = loadPersistedUser();
  if (!user) {
    throw redirect({
      to: "/login",
      search: { redirect: location.href },
    });
  }
}
