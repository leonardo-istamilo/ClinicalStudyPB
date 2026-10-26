// Erros HTTP tipados, independentes do backend e de bibliotecas externas.
export type ApiErrorKind =
  | "unauthorized"
  | "forbidden"
  | "validation"
  | "server"
  | "other";

export function getApiErrorKind(status: number): ApiErrorKind {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 400 || status === 409 || status === 422) return "validation";
  if (status >= 500) return "server";
  return "other";
}

export class ApiHttpError extends Error {
  readonly status: number;
  readonly kind: ApiErrorKind;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiHttpError";
    this.status = status;
    this.kind = getApiErrorKind(status);
  }
}

function readServerMessage(body: unknown): string | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const message = (body as Record<string, unknown>).message;
  return typeof message === "string" && message.trim() ? message.trim() : null;
}

/** Converte um Response HTTP de erro em um erro tipado. */
export async function apiErrorFromResponse(response: Response): Promise<ApiHttpError> {
  if (response.ok) {
    throw new Error("apiErrorFromResponse recebeu uma resposta bem-sucedida.");
  }

  // Evita falhas quando o servidor devolve HTML ou corpo vazio.
  const payload: unknown = await response.json().catch(() => null);

  // Nunca exibimos erros internos do servidor, tokens ou detalhes sensíveis.
  const safeDefault = getApiErrorKind(response.status);
  const message =
    safeDefault === "validation"
      ? (readServerMessage(payload) ?? "Verifique os dados informados.")
      : safeDefault === "unauthorized"
        ? "A requisição não foi autenticada. Entre novamente."
        : safeDefault === "forbidden"
          ? "Você não tem permissão para realizar esta operação."
          : safeDefault === "server"
            ? "O servidor apresentou um problema. Tente novamente mais tarde."
            : "Não foi possível concluir a solicitação.";

  return new ApiHttpError(response.status, message);
}

/** Chamado após o fetch: fetch NÃO lança erro automaticamente em HTTP 401/403. */
export async function assertApiResponse(response: Response): Promise<Response> {
  if (!response.ok) throw await apiErrorFromResponse(response);
  return response;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiHttpError) return error.message;
  return "Não foi possível concluir a solicitação. Verifique sua conexão e tente novamente.";
}

/** No POST de login, 401 significa credenciais rejeitadas, não sessão expirada. */
export function getLoginErrorMessage(error: unknown): string {
  if (error instanceof ApiHttpError && error.status === 401) {
    return "E-mail ou senha inválidos.";
  }
  return getErrorMessage(error);
}
