export type ApiErrorKind =
  | 'unauthorized'
  | 'forbidden'
  | 'validation'
  | 'server'
  | 'other';

export function getApiErrorKind(status: number): ApiErrorKind {
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 400 || status === 409 || status === 422) {
    return 'validation';
  }
  if (status >= 500) return 'server';
  return 'other';
}

export class ApiHttpError extends Error {
  readonly kind: ApiErrorKind;

  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiHttpError';
    this.kind = getApiErrorKind(status);
  }
}

export class ApiNetworkError extends Error {
  constructor() {
    super('Não foi possível conectar à API. Verifique sua conexão e tente novamente.');
    this.name = 'ApiNetworkError';
  }
}

function readServerMessage(body: unknown): string | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return null;
  }

  const message = (body as Record<string, unknown>).message;
  return typeof message === 'string' && message.trim()
    ? message.trim()
    : null;
}

export async function apiErrorFromResponse(
  response: Response
): Promise<ApiHttpError> {
  if (response.ok) {
    throw new Error('apiErrorFromResponse recebeu uma resposta bem-sucedida.');
  }

  const payload: unknown = await response.json().catch(() => null);
  const kind = getApiErrorKind(response.status);
  const message =
    kind === 'validation'
      ? readServerMessage(payload) ?? 'Verifique os dados informados.'
      : kind === 'unauthorized'
        ? 'A requisição não foi autenticada. Entre novamente.'
        : kind === 'forbidden'
          ? 'Você não tem permissão para realizar esta operação.'
          : kind === 'server'
            ? 'O servidor apresentou um problema. Tente novamente mais tarde.'
            : 'Não foi possível concluir a solicitação.';

  return new ApiHttpError(response.status, message);
}

export async function assertApiResponse(
  response: Response
): Promise<Response> {
  if (!response.ok) {
    throw await apiErrorFromResponse(response);
  }

  return response;
}
