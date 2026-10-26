import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ApiHttpError, getErrorMessage, getLoginErrorMessage } from "../../../shared/api/apiErrors";
import { useAuth } from "../context/AuthContext";

type RequestContext = "protected" | "login";

/**
 * Trata um erro HTTP recebido por uma página dentro do RouterProvider.
 * Retorna uma mensagem para erros que não exigem navegação.
 */
export function useApiErrorHandler() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  return useCallback(
    (error: unknown, context: RequestContext = "protected"): string | null => {
      if (error instanceof ApiHttpError) {
        if (error.status === 401) {
          if (context === "login") return getLoginErrorMessage(error);
          // Mesma ordem do logout da Task #3290: navegar antes de limpar a sessão.
          navigate("/login", { replace: true, flushSync: true, state: { authFailure: "expired" } });
          logout();
          return null;
        }
        if (error.status === 403) {
          // Falta de permissão NÃO invalida o usuário autenticado.
          navigate("/403", { replace: true, state: { deniedByApi: true } });
          return null;
        }
      }
      return getErrorMessage(error);
    },
    [navigate, logout],
  );
}
