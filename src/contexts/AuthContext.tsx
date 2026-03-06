import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import type { User } from '@/services/endpoints';

const AUTH_TOKEN_KEY = 'auth_token';
const USER_KEY = 'user';

function readStoredAuth(): { token: string; user: User } | null {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const savedUser = localStorage.getItem(USER_KEY);
  if (!token || !savedUser) return null;
  try {
    const user = JSON.parse(savedUser) as User;
    if (user?.id != null && user?.email) return { token, user };
  } catch {
    localStorage.removeItem(USER_KEY);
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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<{ token: string; user: User } | null>(readStoredAuth);

  const login = useCallback((newToken: string, newUser: User) => {
    setAuth({ token: newToken, user: newUser });
    localStorage.setItem(AUTH_TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
  }, []);

  const updateUser = useCallback((newUser: User) => {
    setAuth((prev) => (prev ? { ...prev, user: newUser } : null));
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
  }, []);

  const logout = useCallback(() => {
    setAuth(null);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: auth?.user ?? null,
        token: auth?.token ?? null,
        login,
        updateUser,
        logout,
        isAuthenticated: !!auth?.token,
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
