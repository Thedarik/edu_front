import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api } from "../api/client";

const TOKEN_KEY = "edu_admin_token";
const USERNAME_KEY = "edu_admin_username";

interface AuthContextValue {
  token: string | null;
  username: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [username, setUsername] = useState<string | null>(() =>
    localStorage.getItem(USERNAME_KEY),
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function verifySession() {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      if (!storedToken) {
        if (!cancelled) setIsLoading(false);
        return;
      }

      try {
        const admin = await api.getMe(storedToken);
        if (!cancelled) {
          setToken(storedToken);
          setUsername(admin.username);
          localStorage.setItem(USERNAME_KEY, admin.username);
        }
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USERNAME_KEY);
        if (!cancelled) {
          setToken(null);
          setUsername(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    verifySession();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (loginUsername: string, password: string) => {
    const response = await api.login(loginUsername, password);
    localStorage.setItem(TOKEN_KEY, response.access_token);
    localStorage.setItem(USERNAME_KEY, response.username);
    setToken(response.access_token);
    setUsername(response.username);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    setToken(null);
    setUsername(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      username,
      isAuthenticated: Boolean(token),
      isLoading,
      login,
      logout,
    }),
    [token, username, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}
