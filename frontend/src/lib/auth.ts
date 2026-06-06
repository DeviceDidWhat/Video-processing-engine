/**
 * auth.ts
 * React context + hook for authentication state.
 *
 * Strategy:
 *  - accessToken lives in memory only (set via api.ts setAccessToken).
 *  - Lightweight user info (id, email, username, role) is persisted to
 *    localStorage so the UI can rehydrate without a full round-trip.
 *  - On mount, AuthProvider attempts a silent /refresh-token call to restore
 *    the in-memory token if the httpOnly cookie is still valid.
 */

import { createContext, useContext } from "react";
import { api, setAccessToken } from "./api";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: "user" | "admin";
}

export interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    username: string,
    email: string,
    password: string
  ) => Promise<void>;
  logout: () => Promise<void>;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------
export const AuthContext = createContext<AuthState | null>(null);

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// localStorage helpers
// ---------------------------------------------------------------------------
const USER_KEY = "sf_user";

export function persistUser(user: AuthUser | null) {
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_KEY);
  }
}

export function loadPersistedUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// API call wrappers
// ---------------------------------------------------------------------------
interface AuthResponse {
  accessToken: string;
  user: AuthUser;
  message?: string;
}

export async function apiLogin(email: string, password: string) {
  return api.post<AuthResponse>("/api/auth/login", { email, password });
}

export async function apiRegister(
  username: string,
  email: string,
  password: string
) {
  return api.post<AuthResponse>("/api/auth/register", {
    username,
    email,
    password,
  });
}

export async function apiLogout() {
  return api.post<{ message: string }>("/api/auth/logout");
}

export async function apiRefresh(): Promise<AuthResponse | null> {
  try {
    const res = await fetch("http://localhost:5000/api/auth/refresh-token", {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) return null;
    return res.json() as Promise<AuthResponse>;
  } catch {
    return null;
  }
}
