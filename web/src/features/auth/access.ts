import type { UserRole } from "../users/types";

// Permissoes de interface baseadas no contrato atual do backend.
// O Spring Security continua sendo responsavel pela autorizacao real.
export const routePermissions = {
  users: ["ADMIN"],
  studies: ["ADMIN", "COORDENADOR", "PESQUISADOR"],
  studiesWrite: ["ADMIN", "PESQUISADOR"]
} as const satisfies Record<string, readonly UserRole[]>;

export function canAccessRole(
  role: UserRole | null | undefined,
  allowedRoles: readonly UserRole[],
): boolean {
  return role != null && allowedRoles.includes(role);
}

// Os menus reutilizam EXATAMENTE as permissoes das rotas protegidas.
// Se surgirem novas telas, adicionar uma entrada somente apos definir suas permissoes.
export const navigationItems = [
  {
    to: "/users",
    label: "Gerenciar usuários",
    crumb: "Usuários",
    allowedRoles: routePermissions.users,
  },
  {
    to: "/studies",
    label: "Estudos clínicos",
    crumb: "Estudos",
    allowedRoles: routePermissions.studies,
  },
] as const;

export function getVisibleNavigationItems(role: UserRole | null | undefined) {
  return navigationItems.filter((item) =>
    canAccessRole(role, item.allowedRoles),
  );
}
