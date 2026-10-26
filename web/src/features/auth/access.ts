import type { UserRole } from "../users/types";

// Permissoes de interface baseadas no contrato atual do backend.
// O Spring Security continua sendo responsavel pela autorizacao real.
export const routePermissions = {
  users: ["ADMIN"],
  studies: ["ADMIN", "COORDENADOR", "PESQUISADOR"],
} as const satisfies Record<string, readonly UserRole[]>;

export function canAccessRole(
  role: UserRole | null | undefined,
  allowedRoles: readonly UserRole[],
): boolean {
  return role != null && allowedRoles.includes(role);
}
