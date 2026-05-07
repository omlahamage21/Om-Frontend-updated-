import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { authService, type User } from '@/services/endpoints';

const AUTH_TOKEN_KEY = 'auth_token';
const USER_KEY = 'user';
const TOKEN_EXPIRY_KEY = 'token_expiry';

// Token expiry: 60 minutes (in milliseconds)
const TOKEN_EXPIRY_MS = 60 * 60 * 1000;

function readStoredAuth(): { token: string; user: User; expiresAt: number } | null {
  if (typeof window === 'undefined') return null;
  
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const savedUser = localStorage.getItem(USER_KEY);
  const expiryStr = localStorage.getItem(TOKEN_EXPIRY_KEY);
  
  if (!token || !savedUser || !expiryStr) return null;

  try {
    const expiresAt = parseInt(expiryStr, 10);
    // Check if token has expired
    if (Date.now() > expiresAt) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TOKEN_EXPIRY_KEY);
      return null;
    }

    const user = JSON.parse(savedUser) as User;
    if (user?.id != null && user?.email) {
      return { token, user, expiresAt };
    }
  } catch {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_EXPIRY_KEY);
  }
  
  return null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  updateUser: (user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isTokenExpired: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<{ token: string; user: User; expiresAt: number } | null>(readStoredAuth);
  const [isTokenExpired, setIsTokenExpired] = useState(false);
  const [hydratedOnce, setHydratedOnce] = useState(false);

  // Check token expiry periodically
  useEffect(() => {
    if (!auth) return;

    const checkExpiry = () => {
      if (Date.now() > auth.expiresAt) {
        setIsTokenExpired(true);
        logout();
      }
    };

    const interval = setInterval(checkExpiry, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [auth]);

  // Hydrate user from /profile so avatar loads immediately (no need to visit Profile page).
  useEffect(() => {
    if (!auth?.token || isTokenExpired || hydratedOnce) return;

    let cancelled = false;
    authService
      .getProfile()
      .then((res) => {
        if (cancelled) return;
        const full = res.data;
        if (full && full.id != null && full.email) {
          setAuth((prev) => {
            if (!prev) return prev;
            const merged = { ...prev.user, ...full };
            localStorage.setItem(USER_KEY, JSON.stringify(merged));
            return { ...prev, user: merged };
          });
        }
      })
      .catch(() => {
        // Non-blocking; fallback to stored user.
      })
      .finally(() => {
        if (!cancelled) setHydratedOnce(true);
      });

    return () => {
      cancelled = true;
    };
  }, [auth?.token, isTokenExpired, hydratedOnce]);

  const login = useCallback((newToken: string, newUser: User) => {
    const expiresAt = Date.now() + TOKEN_EXPIRY_MS;
    const newAuth = { token: newToken, user: newUser, expiresAt };
    
    setAuth(newAuth);
    setIsTokenExpired(false);
    setHydratedOnce(false);
    localStorage.setItem(AUTH_TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    localStorage.setItem(TOKEN_EXPIRY_KEY, expiresAt.toString());
  }, []);

  const updateUser = useCallback((newUser: User) => {
    setAuth((prev) => 
      prev ? { ...prev, user: newUser } : null
    );
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
  }, []);

  const logout = useCallback(() => {
    setAuth(null);
    setIsTokenExpired(false);
    setHydratedOnce(false);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_EXPIRY_KEY);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: auth?.user ?? null,
        token: auth?.token ?? null,
        login,
        updateUser,
        logout,
        isAuthenticated: !!auth?.token && !isTokenExpired,
        isTokenExpired,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
