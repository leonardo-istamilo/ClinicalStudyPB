import type { UserRole } from "../users/types";

export type AuthUser = { id: string; name: string; email: string; role: UserRole };
export type AuthSession =
  | { kind: "demo"; user: AuthUser }
  | { kind: "authenticated"; user: AuthUser; token: string; expiresAt: string };
export type AuthStatus = "anonymous" | AuthSession["kind"];
export type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  token: string | null;
  isAuthenticated: boolean;
  isDemo: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  startDemoSession: (role: UserRole) => void;
  clearDemoSession: () => void;
  logout: () => void;
};
