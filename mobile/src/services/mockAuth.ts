
export class AuthenticationError extends Error {
  constructor(
    public readonly type: 'invalid_credentials' | 'network'
  ) {
    super(
      type === 'network'
        ? 'Não foi possível conectar ao servidor. Tente novamente.'
        : 'E-mail ou senha incorretos.'
    );

    this.name = 'AuthenticationError';
  }
}

export async function mockLogin(
  email: string,
  password: string
): Promise<void> {
  // Simula o tempo de resposta de uma API.
  await new Promise<void>(resolve => {
    setTimeout(resolve, 500);
  });

  // Simulação de falha de conexão.
  if (email.toLowerCase() === 'rede@exemplo.com') {
    throw new AuthenticationError('network');
  }

  // Credenciais fictícias exclusivas para desenvolvimento.
  if (
    email.toLowerCase() !== 'participante@exemplo.com' ||
    password !== 'senha123'
  ) {
    throw new AuthenticationError('invalid_credentials');
  }

  // Sucesso simulado: não há token nem sessão real.
}
