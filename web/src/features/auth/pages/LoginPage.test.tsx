import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LoginPage } from './LoginPage'

// O LoginPage agora usa a autenticação real (useAuth) e o tratador de erros da API.
// Nos testes de componente os dois são substituídos por versões controladas.
const { authState, loginMock, handleApiErrorMock } = vi.hoisted(() => {
  const loginMock = vi.fn()
  return {
    loginMock,
    handleApiErrorMock: vi.fn(),
    authState: { login: loginMock, isLoading: false },
  }
})

vi.mock('../context/AuthContext', () => ({ useAuth: () => authState }))
vi.mock('../hooks/useApiErrorHandler', () => ({
  useApiErrorHandler: () => handleApiErrorMock,
}))

type Entry = string | { pathname: string; state?: unknown }

function renderLogin(entry: Entry = '/login') {
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/studies" element={<p>Página de estudos</p>} />
        <Route path="/users" element={<p>Página de usuários</p>} />
        <Route path="/403" element={<p>Acesso negado</p>} />
      </Routes>
    </MemoryRouter>,
  )
  return {
    user: userEvent.setup(),
    emailInput: screen.getByLabelText('E-mail'),
    passwordInput: screen.getByLabelText('Senha'),
    submitButton: screen.getByRole('button', { name: /entrar no sistema|autenticando/i }),
  }
}

describe('LoginPage', () => {
  beforeEach(() => {
    loginMock.mockReset()
    handleApiErrorMock.mockReset()
    authState.isLoading = false
  })

  it('renderiza o formulário de login (smoke test)', () => {
    const { emailInput, passwordInput, submitButton } = renderLogin()

    expect(emailInput).toBeInTheDocument()
    expect(passwordInput).toBeInTheDocument()
    expect(submitButton).toBeInTheDocument()
  })

  it('mostra erro quando e-mail e senha estão vazios', async () => {
    const { user, submitButton } = renderLogin()

    await user.click(submitButton)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Preencha o e-mail e a senha para continuar.',
    )
    expect(loginMock).not.toHaveBeenCalled()
  })

  it('mostra erro quando o e-mail é inválido', async () => {
    const { user, emailInput, passwordInput, submitButton } = renderLogin()

    await user.type(emailInput, 'email-invalido')
    await user.type(passwordInput, 'senha123')
    await user.click(submitButton)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Informe um endereço de e-mail válido.',
    )
    expect(loginMock).not.toHaveBeenCalled()
  })

  it('com e-mail e senha válidos chama o login e leva PESQUISADOR para estudos', async () => {
    loginMock.mockResolvedValue({ role: 'PESQUISADOR' })
    const { user, emailInput, passwordInput, submitButton } = renderLogin()

    await user.type(emailInput, '  pesquisador@exemplo.com ')
    await user.type(passwordInput, 'senha123')
    await user.click(submitButton)

    expect(loginMock).toHaveBeenCalledWith('pesquisador@exemplo.com', 'senha123')
    expect(await screen.findByText('Página de estudos')).toBeInTheDocument()
  })

  it('leva ADMIN para a página de usuários', async () => {
    loginMock.mockResolvedValue({ role: 'ADMIN' })
    const { user, emailInput, passwordInput, submitButton } = renderLogin()

    await user.type(emailInput, 'admin@exemplo.com')
    await user.type(passwordInput, 'senha123')
    await user.click(submitButton)

    expect(await screen.findByText('Página de usuários')).toBeInTheDocument()
  })

  it('leva PARTICIPANTE para a página de acesso negado', async () => {
    loginMock.mockResolvedValue({ role: 'PARTICIPANTE' })
    const { user, emailInput, passwordInput, submitButton } = renderLogin()

    await user.type(emailInput, 'participante@exemplo.com')
    await user.type(passwordInput, 'senha123')
    await user.click(submitButton)

    expect(await screen.findByText('Acesso negado')).toBeInTheDocument()
  })

  it('mostra a mensagem de erro quando o login falha', async () => {
    loginMock.mockRejectedValue(new Error('401'))
    handleApiErrorMock.mockReturnValue('E-mail ou senha incorretos.')
    const { user, emailInput, passwordInput, submitButton } = renderLogin()

    await user.type(emailInput, 'admin@exemplo.com')
    await user.type(passwordInput, 'errada')
    await user.click(submitButton)

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos.')
    expect(screen.queryByText('Página de usuários')).not.toBeInTheDocument()
  })

  it('avisa quando a sessão expirou', () => {
    renderLogin({ pathname: '/login', state: { authFailure: 'expired' } })

    expect(screen.getByRole('alert')).toHaveTextContent('Sua sessão expirou')
  })

  it('desabilita o botão enquanto autentica', () => {
    authState.isLoading = true
    const { submitButton } = renderLogin()

    expect(submitButton).toBeDisabled()
    expect(submitButton).toHaveTextContent('Autenticando...')
  })

  it('alterna a visibilidade da senha', async () => {
    const { user, passwordInput } = renderLogin()

    expect(passwordInput).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }))

    expect(passwordInput).toHaveAttribute('type', 'text')
  })
})
