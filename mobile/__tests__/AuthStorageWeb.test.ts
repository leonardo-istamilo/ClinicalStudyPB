const webSessionStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
};

jest.mock('react-native', () => ({
  Platform: { OS: 'web' },
}));

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

import {
  clearAuthSession,
  readAuthSession,
  saveAuthSession,
} from '../src/services/authStorage';

describe('authStorage no Expo Web', () => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');

  beforeAll(() => {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: { sessionStorage: webSessionStorage },
    });
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    if (originalWindow) {
      Object.defineProperty(globalThis, 'window', originalWindow);
    } else {
      Reflect.deleteProperty(globalThis, 'window');
    }
  });

  it('salva e lê a sessão usando sessionStorage', async () => {
    const storedSession = {
      token: 'web-jwt-token',
      type: 'Bearer' as const,
      expiresAt: '2026-12-03T12:00:00Z',
    };
    webSessionStorage.getItem.mockReturnValue(
      JSON.stringify(storedSession)
    );

    await saveAuthSession(storedSession);

    expect(webSessionStorage.setItem).toHaveBeenCalledWith(
      'clinicalstudypb.auth-session',
      JSON.stringify(storedSession)
    );
    await expect(readAuthSession()).resolves.toEqual(storedSession);
    expect(webSessionStorage.getItem).toHaveBeenCalledWith(
      'clinicalstudypb.auth-session'
    );
  });

  it('remove a sessão do sessionStorage', async () => {
    await clearAuthSession();

    expect(webSessionStorage.removeItem).toHaveBeenCalledWith(
      'clinicalstudypb.auth-session'
    );
  });
});
