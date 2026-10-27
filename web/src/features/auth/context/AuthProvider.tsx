import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { UserRole } from "../../users/types";
import { demoUsers } from "../data/demoUsers";
import { fetchCurrentUser, loginWithApi } from "../services/authApi";
import type {
  AuthContextValue,
  AuthSession,
  AuthStatus,
  AuthUser,
} from "../types";
import { AuthContext } from "./AuthContext";

export function AuthProvider({ children }: { children: ReactNode }) {
  // JWT fica somente em memória; recarregar a página encerra a sessão.
  // Persistência com cookies HttpOnly requer suporte explícito do backend.
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthUser> => {
      setIsLoading(true);
      try {
        const response = await loginWithApi(
          email.trim().toLowerCase(),
          password,
        );
        if (
          !response.token ||
          response.type !== "Bearer" ||
          !response.user?.id
        ) {
          throw new Error("Resposta de autenticação inválida.");
        }
        // Confere o token e o usuário diretamente em um endpoint protegido.
        const user = await fetchCurrentUser(response.token);
        setSession({
          kind: "authenticated",
          user,
          token: response.token,
          expiresAt: response.expiresAt,
        });
        return user;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const startDemoSession = useCallback((role: UserRole) => {
    if (!import.meta.env.DEV) return;
    setSession({ kind: "demo", user: demoUsers[role] });
  }, []);
  const clearDemoSession = useCallback(() => {
    setSession((current) => (current?.kind === "demo" ? null : current));
  }, []);
  const logout = useCallback(() => setSession(null), []);

  const value = useMemo<AuthContextValue>(() => {
    const status: AuthStatus = session?.kind ?? "anonymous";
    return {
      user: session?.user ?? null,
      status,
      token: session?.kind === "authenticated" ? session.token : null,
      isAuthenticated: status === "authenticated",
      isDemo: status === "demo",
      isLoading,
      login,
      startDemoSession,
      clearDemoSession,
      logout,
    };
  }, [session, isLoading, login, startDemoSession, clearDemoSession, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
