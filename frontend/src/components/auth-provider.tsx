/**
 * auth-provider.tsx
 * Provides AuthContext to the entire app tree.
 *
 * On mount it silently calls /refresh-token (using the httpOnly cookie) to
 * restore an in-memory access token without asking the user to log in again.
 */

import { useState, useEffect, useCallback, type ReactNode } from "react";
import {
  AuthContext,
  type AuthUser,
  persistUser,
  loadPersistedUser,
  apiLogin,
  apiRegister,
  apiLogout,
  apiRefresh,
} from "@/lib/auth";
import { setAccessToken } from "@/lib/api";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  // Start with the persisted user so the UI doesn't flash "not logged in"
  const [user, setUser] = useState<AuthUser | null>(loadPersistedUser);
  const [isLoading, setIsLoading] = useState(true); // true until refresh attempt done

  // ------------------------------------------------------------------
  // On mount: attempt a silent token refresh
  // ------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const data = await apiRefresh();
      if (cancelled) return;

      if (data?.accessToken && data?.user) {
        setAccessToken(data.accessToken);
        setUser(data.user);
        persistUser(data.user);
      } else {
        // Refresh failed → clear any stale user data
        setAccessToken(null);
        setUser(null);
        persistUser(null);
      }
      setIsLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // ------------------------------------------------------------------
  // login
  // ------------------------------------------------------------------
  const login = useCallback(async (email: string, password: string) => {
    const data = await apiLogin(email, password);
    setAccessToken(data.accessToken);
    setUser(data.user);
    persistUser(data.user);
  }, []);

  // ------------------------------------------------------------------
  // register
  // ------------------------------------------------------------------
  const register = useCallback(
    async (username: string, email: string, password: string) => {
      const data = await apiRegister(username, email, password);
      setAccessToken(data.accessToken);
      setUser(data.user);
      persistUser(data.user);
    },
    []
  );

  // ------------------------------------------------------------------
  // logout
  // ------------------------------------------------------------------
  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      // Even if the server call fails, clear client state
    }
    setAccessToken(null);
    setUser(null);
    persistUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
