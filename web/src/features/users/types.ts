export type UserRole = "ADMIN" | "PESQUISADOR" | "COORDENADOR" | "PARTICIPANTE";
export type User = {
  id: string; // UUID retornado pela API; ids demo usam o prefixo demo-
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt?: string;
};
