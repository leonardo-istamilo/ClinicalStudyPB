import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { UserRole } from "../../users/types";
import { canAccessRole } from "../access";
import { useAuth } from "../context/AuthContext";

type ProtectedRouteProps = {
  children: ReactNode;
  allowedRoles?: readonly UserRole[];
};

/**
 * Protege a navegacao da interface. Nao substitui verificacoes do backend.
 * Sessoes demonstrativas so liberam navegacao enquanto o Vite estiver em DEV.
 */
export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { status, user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <main
        role="status"
        className="grid min-h-screen place-items-center bg-slate-50 p-6"
      >
        <p className="text-sm font-medium text-slate-600">
          Verificando sessao...
        </p>
      </main>
    );
  }

  const hasSession =
    status === "authenticated" || (import.meta.env.DEV && status === "demo");

  if (!hasSession || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  if (allowedRoles && !canAccessRole(user.role, allowedRoles)) {
    return <Navigate to="/403" replace />;
  }

  return <>{children}</>;
}
