import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { UserRole } from "../../users/types";
import { demoUsers } from "../data/demoUsers";
import type { AuthContextValue, AuthSession, AuthStatus } from "../types";
import { AuthContext } from "./AuthContext";

export function AuthProvider({ children }: { children: ReactNode }) {
  // Temporario e somente em memoria: nao armazena senha ou token.
  // A Task #3278 fara a conexao com um servico real de autenticacao.
  const [session, setSession] = useState<AuthSession | null>(null);

  const startDemoSession = useCallback((role: UserRole) => {
    // Nao e possivel criar uma sessao demonstrativa no build de producao.
    if (!import.meta.env.DEV) return;
    setSession({ kind: "demo", user: demoUsers[role] });
  }, []);

  const clearDemoSession = useCallback(() => {
    setSession((current) => (current?.kind === "demo" ? null : current));
  }, []);

  const logout = useCallback(() => {
    // Limpa qualquer tipo de sessão (demo ou autenticada).
    // Quando houver API real, chame aqui o endpoint de logout
    // e remova o token/cookie antes do setSession(null).
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const status: AuthStatus = session?.kind ?? "anonymous";
    return {
      user: session?.user ?? null,
      status,
      isAuthenticated: session?.kind === "authenticated",
      isDemo: session?.kind === "demo",
      isLoading: false, // Nao existe verificacao de API nesta task.
      startDemoSession,
      clearDemoSession,
      logout,
    };
  }, [session, startDemoSession, clearDemoSession, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
