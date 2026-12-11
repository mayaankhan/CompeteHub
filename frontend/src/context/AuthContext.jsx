import { useState, useCallback, useEffect } from "react";
import { AuthContext } from "./authContextValue";
import * as authService from "../services/authService";
import { normalizeUser } from "../utils/normalizeBackend";

const USER_KEY = "ch_user";
const TOKEN_KEY = "ch_token";

function loadSavedSession() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const saved = localStorage.getItem(USER_KEY);
    if (!token || !saved) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      return null;
    }
    return normalizeUser(JSON.parse(saved));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSavedSession);

  const saveSession = useCallback((token, userData) => {
    const normalized = normalizeUser(userData);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(normalized));
    setUser(normalized);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  // Re-verify persisted session against GET /api/auth/me on mount so
  // refreshes keep valid logins up to date and purge invalid tokens.
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;

    let cancelled = false;
    authService
      .getMe()
      .then((freshUser) => {
        if (cancelled || !freshUser) return;
        const normalized = normalizeUser(freshUser);
        localStorage.setItem(USER_KEY, JSON.stringify(normalized));
        setUser(normalized);
      })
      .catch((err) => {
        if (!cancelled && err?.status === 401) {
          clearSession();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const login = useCallback(
    async (email, password) => {
      const { token, user: userData } = await authService.login(email, password);
      saveSession(token, userData);
      return normalizeUser(userData);
    },
    [saveSession],
  );

  const register = useCallback(
    async (formData) => {
      const { token, user: userData } = await authService.register(formData);
      saveSession(token, userData);
      return normalizeUser(userData);
    },
    [saveSession],
  );

  // If the backend says our token is no longer valid, log out.
  // ProtectedRoute then sends the user to /login automatically.
  useEffect(() => {
    window.addEventListener("ch:unauthorized", clearSession);
    return () => window.removeEventListener("ch:unauthorized", clearSession);
  }, [clearSession]);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout: clearSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
