import { createContext, useState, useCallback } from "react";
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

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
