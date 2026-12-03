import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const SESSION_KEY = 'clinicalstudypb.auth-session';

export interface StoredAuthSession {
  token: string;
  type: 'Bearer';
  expiresAt: string;
}

export class AuthStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthStorageError';
  }
}

function isStoredAuthSession(value: unknown): value is StoredAuthSession {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const session = value as Record<string, unknown>;
  return (
    typeof session.token === 'string' &&
    session.token.length > 0 &&
    session.type === 'Bearer' &&
    typeof session.expiresAt === 'string' &&
    Number.isFinite(Date.parse(session.expiresAt))
  );
}

function getWebStorage(): Storage {
  if (typeof window === 'undefined') {
    throw new AuthStorageError('O armazenamento da sessão não está disponível.');
  }

  try {
    return window.sessionStorage;
  } catch {
    throw new AuthStorageError('Não foi possível acessar o armazenamento da sessão.');
  }
}

async function getStoredValue(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return getWebStorage().getItem(SESSION_KEY);
    }

    return await SecureStore.getItemAsync(SESSION_KEY);
  } catch (error) {
    if (error instanceof AuthStorageError) {
      throw error;
    }

    throw new AuthStorageError('Não foi possível ler a sessão salva.');
  }
}

export async function readAuthSession(): Promise<StoredAuthSession | null> {
  const value = await getStoredValue();
  if (value === null) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    await clearAuthSession();
    throw new AuthStorageError('A sessão salva estava inválida e foi removida. Entre novamente.');
  }

  if (!isStoredAuthSession(parsed)) {
    await clearAuthSession();
    throw new AuthStorageError('A sessão salva estava inválida e foi removida. Entre novamente.');
  }

  return parsed;
}

export async function saveAuthSession(
  session: StoredAuthSession
): Promise<void> {
  const value = JSON.stringify(session);

  try {
    if (Platform.OS === 'web') {
      getWebStorage().setItem(SESSION_KEY, value);
      return;
    }

    await SecureStore.setItemAsync(SESSION_KEY, value);
  } catch (error) {
    if (error instanceof AuthStorageError) {
      throw error;
    }

    throw new AuthStorageError('Não foi possível salvar a sessão com segurança.');
  }
}

export async function clearAuthSession(): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      getWebStorage().removeItem(SESSION_KEY);
      return;
    }

    await SecureStore.deleteItemAsync(SESSION_KEY);
  } catch (error) {
    if (error instanceof AuthStorageError) {
      throw error;
    }

    throw new AuthStorageError('Não foi possível remover a sessão salva.');
  }
}

export function isAuthSessionExpired(
  expiresAt: string,
  now: number = Date.now()
): boolean {
  const expiration = Date.parse(expiresAt);
  return !Number.isFinite(expiration) || expiration <= now;
}
