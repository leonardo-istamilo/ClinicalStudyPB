import type { UserRole } from "../users/types";

// Reutilizamos o tipo de perfil do projeto para evitar duas listas diferentes.
// Na integracao com a API, o contrato de perfis sera confirmado com o backend.
export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type AuthSession =
  | { kind: "demo"; user: AuthUser }
  | { kind: "authenticated"; user: AuthUser };

export type AuthStatus = "anonymous" | AuthSession["kind"];

export type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  isDemo: boolean;
  isLoading: boolean;
  startDemoSession: (role: UserRole) => void;
  clearDemoSession: () => void;
  logout: () => void;
};
