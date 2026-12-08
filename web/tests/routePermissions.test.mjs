import test from "node:test";
import assert from "node:assert/strict";
import {
  routePermissions,
  canAccessRole,
  getVisibleNavigationItems,
  navigationItems,
} from "../src/features/auth/access.ts";

// Node >= 22: rodar pelo script npm test da pasta web.
for (const role of ["ADMIN", "COORDENADOR", "PESQUISADOR", "PARTICIPANTE"]) {
  test(`acesso a usuarios para ${role}`, () => {
    assert.equal(canAccessRole(role, routePermissions.users), role === "ADMIN");
  });

  test(`acesso a estudos para ${role}`, () => {
    assert.equal(
      canAccessRole(role, routePermissions.studies),
      role === "ADMIN" || role === "COORDENADOR" || role === "PESQUISADOR",
    );
  });
}

test("nenhum perfil permite acesso restrito", () => {
  assert.equal(canAccessRole(null, routePermissions.users), false);
  assert.equal(canAccessRole(undefined, routePermissions.studies), false);
});

// Task #3613: acrescenta o novo menu Candidatos às expectativas.
test("ADMIN visualiza Usuarios e Estudos, sem candidatos RF08", () => {
  assert.deepEqual(
    getVisibleNavigationItems("ADMIN").map((item) => item.to),
    ['/dashboard', "/users", "/studies", "/reports"],
  );
});

test("COORDENADOR visualiza Candidatos e Estudos", () => {
  assert.deepEqual(
    getVisibleNavigationItems("COORDENADOR").map((item) => item.to),
    ['/dashboard', "/candidates", "/studies", "/reports"],
  );
});

test("PESQUISADOR visualiza Candidatos e Estudos", () => {
  assert.deepEqual(
    getVisibleNavigationItems("PESQUISADOR").map((item) => item.to),
    ['/dashboard', "/candidates", "/studies", "/reports"],
  );
});

test("PARTICIPANTE nao visualiza menus administrativos", () => {
  assert.deepEqual(getVisibleNavigationItems("PARTICIPANTE"), []);
});

test("sessao ausente nao visualiza menus administrativos", () => {
  assert.deepEqual(getVisibleNavigationItems(null), []);
  assert.deepEqual(getVisibleNavigationItems(undefined), []);
});

test("todos os itens de menu usam as mesmas permissoes das rotas", () => {
  const permissionsByPath = {
    "/users": routePermissions.users,
    "/candidates": routePermissions.candidatesRead,
    "/studies": routePermissions.studies,
    "/reports": routePermissions.reportsRead,
    "/dashboard": routePermissions.dashboardRead,
  };

  for (const item of navigationItems) {
    const expectedPermissions = permissionsByPath[item.to];
    assert.ok(expectedPermissions, `Menu sem permissao mapeada: ${item.to}`);
    assert.strictEqual(item.allowedRoles, expectedPermissions);
  }
});

// Task #3606: PATCH de estado é diferente de POST/PUT de estudos.
test("RF07 permite mudar estado apenas a PESQUISADOR e COORDENADOR", () => {
  for (const role of ["ADMIN", "COORDENADOR", "PESQUISADOR", "PARTICIPANTE"]) {
    assert.equal(
      canAccessRole(role, routePermissions.studiesStatusWrite),
      role === "COORDENADOR" || role === "PESQUISADOR",
    );
    assert.equal(
      canAccessRole(role, routePermissions.studiesWrite),
      role === "ADMIN" || role === "PESQUISADOR",
    );
  }
});

// RF08 — CandidateController: cadastro apenas COORDENADOR; leitura COORDENADOR ou PESQUISADOR.
test("RF08 alinha listagem e cadastro de candidatos ao backend", () => {
  for (const role of ["ADMIN", "COORDENADOR", "PESQUISADOR", "PARTICIPANTE"]) {
    assert.equal(canAccessRole(role, routePermissions.candidatesRead), role === "COORDENADOR" || role === "PESQUISADOR");
    assert.equal(canAccessRole(role, routePermissions.candidatesWrite), role === "COORDENADOR");
  }
});

// RF12 / Task #3840: coordenador agenda; pesquisador apenas consulta.
for (const role of ["ADMIN", "COORDENADOR", "PESQUISADOR", "PARTICIPANTE"]) {
  test(`agendamento de visitas (RF12) para ${role}`, () => {
    assert.equal(
      canAccessRole(role, routePermissions.schedulingRead),
      role === "COORDENADOR" || role === "PESQUISADOR",
    );
    assert.equal(canAccessRole(role, routePermissions.schedulingWrite), role === "COORDENADOR");
  });
}

// RF16 / Task #3853: coordenador registra a retirada; pesquisador apenas consulta.
for (const role of ["ADMIN", "COORDENADOR", "PESQUISADOR", "PARTICIPANTE"]) {
  test(`registro de retirada (RF16) para ${role}`, () => {
    assert.equal(
      canAccessRole(role, routePermissions.withdrawalRead),
      role === "COORDENADOR" || role === "PESQUISADOR",
    );
    assert.equal(canAccessRole(role, routePermissions.withdrawalWrite), role === "COORDENADOR");
  });
}
