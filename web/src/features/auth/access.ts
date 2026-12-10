import type { UserRole } from "../users/types";

// Permissoes de interface baseadas no contrato atual do backend.
// O Spring Security continua sendo responsavel pela autorizacao real.
export const routePermissions = {
  users: ["ADMIN"],
  studies: ["ADMIN", "COORDENADOR", "PESQUISADOR"],
  studiesWrite: ["ADMIN", "PESQUISADOR"],
  // RF05: leitura para PESQUISADOR e COORDENADOR; escrita só para PESQUISADOR.
  criteriaRead: ["PESQUISADOR", "COORDENADOR"],
  criteriaWrite: ["PESQUISADOR"],
  // RF06 (suposição até o backend definir): leitura para PESQUISADOR e COORDENADOR; escrita só para PESQUISADOR.
  visitsRead: ["PESQUISADOR", "COORDENADOR"],
  visitsWrite: ["PESQUISADOR"],
  // RF07: a transição de estado é separada da edição de dados do estudo.
  studiesStatusWrite: ["PESQUISADOR", "COORDENADOR"],
  // RF08: contrato real do CandidateController.
  candidatesRead: ["COORDENADOR", "PESQUISADOR"],
  candidatesWrite: ["COORDENADOR"],
  // RF09: perfis confirmados no EligibilityEvaluationController.
  eligibilityRead: ["PESQUISADOR", "COORDENADOR"],
  eligibilityWrite: ["COORDENADOR"],
  // RF10: POST exclusivo do COORDENADOR; GET para COORDENADOR e PESQUISADOR.
  consentRead: ["COORDENADOR", "PESQUISADOR"],
  consentWrite: ["COORDENADOR"],
  // RF11: GET para COORDENADOR e PESQUISADOR, POST exclusivo do COORDENADOR.
  inclusionRead: ["COORDENADOR", "PESQUISADOR"],
  inclusionWrite: ["COORDENADOR"],
  // RF11 / #3638: a prévia LOCAL continua separada no modo DEV.
  inclusionPreviewWrite: ["COORDENADOR"],
  // RF12 (matriz do README): COORDENADOR cria/consulta; PESQUISADOR apenas consulta.
  schedulingRead: ["COORDENADOR", "PESQUISADOR"],
  schedulingWrite: ["COORDENADOR"],
  // RF14: leitura para PESQUISADOR e COORDENADOR; registro só para PESQUISADOR.
  resultsRead: ["PESQUISADOR", "COORDENADOR"],
  resultsWrite: ["PESQUISADOR"],
  // RF15: consulta do histórico para PESQUISADOR e COORDENADOR.
  historyRead: ["PESQUISADOR", "COORDENADOR"],
  // RF16 (matriz do README): COORDENADOR registra a retirada; PESQUISADOR apenas consulta.
  withdrawalRead: ["COORDENADOR", "PESQUISADOR"],
  withdrawalWrite: ["COORDENADOR"],
  // RF21: painel de acompanhamento (o controller também aceita ADMIN).
  dashboardRead: ["PESQUISADOR", "COORDENADOR", "ADMIN"],
  // RF22: relatório de recrutamento e acompanhamento (o controller também aceita ADMIN).
  reportsRead: ["PESQUISADOR", "COORDENADOR", "ADMIN"],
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
    to: "/dashboard",
    label: "Painel",
    crumb: "Painel",
    allowedRoles: routePermissions.dashboardRead,
  },
  {
    to: "/users",
    label: "Gerenciar usuários",
    crumb: "Usuários",
    allowedRoles: routePermissions.users,
  },
  {
    to: "/candidates",
    label: "Candidatos",
    crumb: "Candidatos",
    allowedRoles: routePermissions.candidatesRead,
  },
  {
    to: "/studies",
    label: "Estudos clínicos",
    crumb: "Estudos",
    allowedRoles: routePermissions.studies,
  },
  {
    to: "/reports",
    label: "Relatórios",
    crumb: "Relatórios",
    allowedRoles: routePermissions.reportsRead,
  },
] as const;

export function getVisibleNavigationItems(role: UserRole | null | undefined) {
  return navigationItems.filter((item) =>
    canAccessRole(role, item.allowedRoles),
  );
}
