import {
  API_ENDPOINTS,
  getApiBaseUrl,
} from '../src/services/apiConfig';

describe('apiConfig', () => {
  const originalUrl = process.env.EXPO_PUBLIC_API_URL;

  afterEach(() => {
    if (originalUrl === undefined) {
      delete process.env.EXPO_PUBLIC_API_URL;
    } else {
      process.env.EXPO_PUBLIC_API_URL = originalUrl;
    }
  });

  it('usa a URL padrão do backend local', () => {
    delete process.env.EXPO_PUBLIC_API_URL;

    expect(getApiBaseUrl()).toBe('http://localhost:8080');
  });

  it('remove barras finais da URL configurada', () => {
    process.env.EXPO_PUBLIC_API_URL =
      'http://192.168.1.10:8080///';

    expect(getApiBaseUrl()).toBe('http://192.168.1.10:8080');
  });

  it('registra os endpoints de autenticação e do participante', () => {
    expect(API_ENDPOINTS.login).toBe('/api/auth/login');
    expect(API_ENDPOINTS.me).toBe('/api/auth/me');
    expect(API_ENDPOINTS.myStudies).toBe('/api/me/studies');
    expect(API_ENDPOINTS.myVisits).toBe('/api/me/visits');
  });
});
