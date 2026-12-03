import * as SecureStore from 'expo-secure-store';

import {
  clearAuthSession,
  readAuthSession,
  saveAuthSession,
} from '../src/services/authStorage';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const mockedGetItem =
  SecureStore.getItemAsync as jest.MockedFunction<
    typeof SecureStore.getItemAsync
  >;
const mockedSetItem =
  SecureStore.setItemAsync as jest.MockedFunction<
    typeof SecureStore.setItemAsync
  >;
const mockedDeleteItem =
  SecureStore.deleteItemAsync as jest.MockedFunction<
    typeof SecureStore.deleteItemAsync
  >;

const storedSession = {
  token: 'secure-jwt-token',
  type: 'Bearer' as const,
  expiresAt: '2026-12-03T12:00:00Z',
};

describe('authStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('persiste a sessão pelo Expo SecureStore', async () => {
    mockedSetItem.mockResolvedValue(undefined);

    await saveAuthSession(storedSession);

    expect(mockedSetItem).toHaveBeenCalledWith(
      'clinicalstudypb.auth-session',
      JSON.stringify(storedSession)
    );
  });

  it('lê e valida a sessão persistida no SecureStore', async () => {
    mockedGetItem.mockResolvedValue(JSON.stringify(storedSession));

    await expect(readAuthSession()).resolves.toEqual(storedSession);
    expect(mockedGetItem).toHaveBeenCalledWith(
      'clinicalstudypb.auth-session'
    );
  });

  it('remove dados inválidos antes de informar o erro', async () => {
    mockedGetItem.mockResolvedValue('{invalid-json');
    mockedDeleteItem.mockResolvedValue(undefined);

    await expect(readAuthSession()).rejects.toThrow(
      'A sessão salva estava inválida e foi removida. Entre novamente.'
    );
    expect(mockedDeleteItem).toHaveBeenCalledWith(
      'clinicalstudypb.auth-session'
    );
  });

  it('remove a sessão persistida ao fazer logout', async () => {
    mockedDeleteItem.mockResolvedValue(undefined);

    await clearAuthSession();

    expect(mockedDeleteItem).toHaveBeenCalledWith(
      'clinicalstudypb.auth-session'
    );
  });
});
