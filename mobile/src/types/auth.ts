export type ParticipantRole =
  | 'ADMIN'
  | 'PESQUISADOR'
  | 'COORDENADOR'
  | 'PARTICIPANTE';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: ParticipantRole;
  active: boolean;
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  type: string;
  expiresAt: string;
  user: AuthUser;
}
