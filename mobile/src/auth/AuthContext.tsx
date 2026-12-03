import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import {
  ApiHttpError,
  ApiNetworkError,
} from '../services/apiErrors';
import { subscribeToUnauthorized } from '../services/apiClient';
import {
  getCurrentUser,
  login,
} from '../services/authApi';
import {
  clearAuthSession,
  isAuthSessionExpired,
  readAuthSession,
  saveAuthSession,
  type StoredAuthSession,
} from '../services/authStorage';
import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
} from '../types/auth';

export interface AuthSession extends StoredAuthSession {
  user: AuthUser;
}

interface AuthContextValue {
  session: AuthSession | null;
  isLoading: boolean;
  sessionError: string | null;
  signIn: (request: LoginRequest) => Promise<LoginResponse>;
  signOut: () => Promise<void>;
  clearSessionError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getSessionErrorMessage(error: unknown): string {
  if (error instanceof ApiHttpError && error.status === 401) {
    return 'Sua sessão expirou. Entre novamente.';
  }
  if (error instanceof ApiNetworkError) {
    return 'Não foi possível validar sua sessão. Verifique a conexão e entre novamente.';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Não foi possível restaurar sua sessão. Entre novamente.';
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) return;
    let invalidated = false;

    return subscribeToUnauthorized(token => {
      // A late response for a previous token must not terminate a new login.
      if (token !== session.token || invalidated) return;
      invalidated = true;
      setSession(null);
      setSessionError('Sua sessão expirou. Entre novamente.');
      void clearAuthSession().catch(error => {
        setSessionError(getSessionErrorMessage(error));
      });
    });
  }, [session]);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const stored = await readAuthSession();
        if (!active) return;

        if (!stored) {
          setIsLoading(false);
          return;
        }

        if (isAuthSessionExpired(stored.expiresAt)) {
          await clearAuthSession();
          if (active) {
            setSessionError('Sua sessão expirou. Entre novamente.');
          }
          return;
        }

        const user = await getCurrentUser(stored.token);
        if (!active) return;

        if (user.role !== 'PARTICIPANTE' || !user.active) {
          await clearAuthSession();
          if (active) {
            setSessionError('Esta conta não pode acessar o portal do participante.');
          }
          return;
        }

        setSession({ ...stored, user });
      } catch (error) {
        if (!active) return;

        if (error instanceof ApiHttpError && error.status === 401) {
          try {
            await clearAuthSession();
          } catch (storageError) {
            if (active) setSessionError(getSessionErrorMessage(storageError));
            return;
          }
        }

        setSessionError(getSessionErrorMessage(error));
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void restoreSession();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!session) return undefined;

    const delay = Math.max(0, Date.parse(session.expiresAt) - Date.now());
    const timeout = setTimeout(() => {
      setSession(null);
      setSessionError('Sua sessão expirou. Entre novamente.');
      void clearAuthSession().catch(error => {
        setSessionError(getSessionErrorMessage(error));
      });
    }, delay);

    return () => clearTimeout(timeout);
  }, [session]);

  const signIn = useCallback(async (request: LoginRequest) => {
    setSessionError(null);
    const response = await login(request);

    if (response.user.role !== 'PARTICIPANTE' || !response.user.active) {
      throw new Error('Esta conta não pode acessar o portal do participante.');
    }
    if (isAuthSessionExpired(response.expiresAt)) {
      throw new Error('A API retornou um token expirado. Tente entrar novamente.');
    }

    const stored: StoredAuthSession = {
      token: response.token,
      type: 'Bearer',
      expiresAt: response.expiresAt,
    };
    await saveAuthSession(stored);
    setSession({ ...stored, user: response.user });
    return response;
  }, []);

  const signOut = useCallback(async () => {
    await clearAuthSession();
    setSession(null);
    setSessionError(null);
  }, []);

  const clearSessionError = useCallback(() => {
    setSessionError(null);
  }, []);

  const value = useMemo(
    () => ({
      session,
      isLoading,
      sessionError,
      signIn,
      signOut,
      clearSessionError,
    }),
    [session, isLoading, sessionError, signIn, signOut, clearSessionError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }
  return context;
}
