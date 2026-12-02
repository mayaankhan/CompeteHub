import { createContext, useState, useCallback, useEffect } from "react";
import * as authService from "../services/authService";

export const AuthContext = createContext(null);

const USER_KEY = "ch_user";
const TOKEN_KEY = "ch_token";

function loadSavedUser() {
  try {
    const saved = localStorage.getItem(USER_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSavedUser);

  const saveSession = (token, userData) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const { token, user: userData } = await authService.login(email, password);
    saveSession(token, userData);
    return userData;
  }, []);

  const register = useCallback(async (formData) => {
    const { token, user: userData } = await authService.register(formData);
    saveSession(token, userData);
    return userData;
  }, []);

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
