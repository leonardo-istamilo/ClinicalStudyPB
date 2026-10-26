import type { User } from '../types'

// Dados fictícios iguais aos do protótipo da Task #3313.
// Serão substituídos pelas respostas da API na Task #3278.
export const mockUsers: User[] = [
  { id: 1, name: 'Mariana Costa', email: 'mariana@exemplo.com', role: 'ADMIN', active: true },
  { id: 2, name: 'Carlos Almeida', email: 'carlos@exemplo.com', role: 'PESQUISADOR', active: true },
  { id: 3, name: 'Ana Beatriz Silva', email: 'ana@exemplo.com', role: 'COORDENADOR', active: true },
  { id: 4, name: 'Pedro Oliveira', email: 'pedro@exemplo.com', role: 'PARTICIPANTE', active: true },
  { id: 5, name: 'Juliana Martins', email: 'juliana@exemplo.com', role: 'PESQUISADOR', active: false },
  { id: 6, name: 'Roberto Santos', email: 'roberto@exemplo.com', role: 'PARTICIPANTE', active: true },
]
