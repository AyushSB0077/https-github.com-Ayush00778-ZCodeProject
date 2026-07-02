"use client";
import * as React from "react";
import { useStore } from "@/lib/store/engine";
import type { Role, User } from "@/lib/types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  /** Sign in as one of the seeded demo users (simulates Google Login). */
  signInWithRole: (role: Role) => void;
  signInWithEmail: (email: string) => User | null;
  signOut: () => void;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = "aerobay-auth-userid";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const users = useStore((s) => s.users);
  const currentUser = useStore((s) => s.currentUser);
  const login = useStore((s) => s.login);
  const logout = useStore((s) => s.logout);
  const [loading, setLoading] = React.useState(true);

  // Restore session from localStorage on first mount.
  React.useEffect(() => {
    try {
      const id = window.localStorage.getItem(STORAGE_KEY);
      if (id) {
        const u = users.find((x) => x.id === id);
        if (u) login(u);
      }
    } catch {
      /* ignore */
    }
    setLoading(false);
  }, [users, login]);

  const persist = React.useCallback(
    (u: User) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, u.id);
      } catch {
        /* ignore */
      }
      login(u);
    },
    [login]
  );

  const signInWithRole = React.useCallback(
    (role: Role) => {
      const u = users.find((x) => x.role === role);
      if (u) persist(u);
    },
    [users, persist]
  );

  const signInWithEmail = React.useCallback(
    (email: string) => {
      const u = users.find((x) => x.email.toLowerCase() === email.toLowerCase());
      if (u) persist(u);
      return u ?? null;
    },
    [users, persist]
  );

  const signOut = React.useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    logout();
  }, [logout]);

  const value = React.useMemo(
    () => ({ user: currentUser, loading, signInWithRole, signInWithEmail, signOut }),
    [currentUser, loading, signInWithRole, signInWithEmail, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Admin",
  principal: "Principal",
  coordinator: "School Coordinator",
  trainer: "STEAM Trainer",
};
