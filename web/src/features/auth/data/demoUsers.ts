import type { UserRole } from "../../users/types";
import type { AuthUser } from "../types";

// Somente pessoas e enderecos ficticios. Nao ha credenciais nem tokens.
export const demoUsers: Record<UserRole, AuthUser> = {
  ADMIN: {
    id: "demo-admin",
    name: "Mariana Costa",
    email: "admin@clinicalstudypb.test",
    role: "ADMIN",
  },
  COORDENADOR: {
    id: "demo-coordenador",
    name: "Ana Beatriz Silva",
    email: "coordenador@clinicalstudypb.test",
    role: "COORDENADOR",
  },
  PESQUISADOR: {
    id: "demo-pesquisador",
    name: "Carlos Almeida",
    email: "pesquisador@clinicalstudypb.test",
    role: "PESQUISADOR",
  },
  PARTICIPANTE: {
    id: "demo-participante",
    name: "Pedro Oliveira",
    email: "participante@clinicalstudypb.test",
    role: "PARTICIPANTE",
  },
};
