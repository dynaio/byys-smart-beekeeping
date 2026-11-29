// AuthProvider — Firebase-backed. No mock auth, no localStorage auth.
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "firebase/auth";
import { onAuthChange, signOut as fbSignOut, reloadCurrentUser } from "@/lib/firebase/auth";
import { getUserProfile } from "@/lib/firebase/repositories/users";
import type { UserProfile } from "@/types";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  status: AuthStatus;
  // Convenience derived values
  isAuthenticated: boolean;
  isEmailVerified: boolean;
  isAdmin: boolean;
  isBeekeeper: boolean;
  isActive: boolean;
  isPending: boolean;
  isSuspended: boolean;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  // Subscribe to auth state changes.
  useEffect(() => {
    let mounted = true;
    const unsub = onAuthChange(async (u) => {
      if (!mounted) return;
      if (u) {
        setUser(u);
        try {
          const p = await getUserProfile(u.uid);
          if (!mounted) return;
          setProfile(p);
        } catch (err) {
          console.error("[BYYS] Failed to load user profile:", err);
          if (mounted) setProfile(null);
        }
        setStatus("authenticated");
      } else {
        setUser(null);
        setProfile(null);
        setStatus("unauthenticated");
      }
    });
    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  const refresh = async () => {
    if (!user) return;
    await reloadCurrentUser();
    const p = await getUserProfile(user.uid);
    setProfile(p);
  };

  const signOut = async () => {
    await fbSignOut();
    // The auth state listener will reset state.
  };

  const value = useMemo<AuthContextValue>(() => {
    const isAuthenticated = status === "authenticated" && !!user;
    const isEmailVerified = !!user?.emailVerified;
    const role = profile?.role;
    const userStatus = profile?.status;
    return {
      user,
      profile,
      status,
      isAuthenticated,
      isEmailVerified,
      isAdmin: isAuthenticated && role === "admin" && userStatus === "active",
      isBeekeeper: isAuthenticated && role === "beekeeper",
      isActive: isAuthenticated && userStatus === "active",
      isPending: isAuthenticated && userStatus === "pending",
      isSuspended: isAuthenticated && userStatus === "suspended",
      signOut,
      refresh,
    };
  }, [user, profile, status]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function useCurrentUser() {
  return useAuth().profile;
}

export function useUserRole() {
  return useAuth().profile?.role ?? null;
}

export function useAdmin() {
  return useAuth().isAdmin;
}

export function useBeekeeper() {
  const auth = useAuth();
  return auth.isBeekeeper && auth.isActive;
}
