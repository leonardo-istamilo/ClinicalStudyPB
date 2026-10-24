// Modelo temporário para os dados da listagem.
// Os nomes/códigos dos perfis deverão ser confirmados com o backend.
export type UserRole =
  | 'ADMIN'
  | 'PESQUISADOR'
  | 'COORDENADOR'
  | 'PARTICIPANTE'

export type User = {
  id: number
  name: string
  email: string
  role: UserRole
  active: boolean
}
