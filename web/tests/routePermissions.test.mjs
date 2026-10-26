import test from "node:test";
import assert from "node:assert/strict";
import { routePermissions, canAccessRole, getVisibleNavigationItems, navigationItems } from "../src/features/auth/access.ts";

// Node >=22: executar com --experimental-strip-types para ler .ts sem instalar libs extras.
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

// Task #3298: checa a exibicao dos menus e o alinhamento com as rotas.
test("ADMIN visualiza os dois menus", () => {
  assert.deepEqual(getVisibleNavigationItems("ADMIN").map((item) => item.to), ["/users", "/studies"]);
});
test("COORDENADOR visualiza somente Estudos", () => {
  assert.deepEqual(getVisibleNavigationItems("COORDENADOR").map((item) => item.to), ["/studies"]);
});
test("PESQUISADOR visualiza somente Estudos", () => {
  assert.deepEqual(getVisibleNavigationItems("PESQUISADOR").map((item) => item.to), ["/studies"]);
});
test("PARTICIPANTE nao visualiza menus administrativos", () => {
  assert.deepEqual(getVisibleNavigationItems("PARTICIPANTE"), []);
});
test("sessao ausente nao visualiza menus administrativos", () => {
  assert.deepEqual(getVisibleNavigationItems(null), []);
  assert.deepEqual(getVisibleNavigationItems(undefined), []);
});
test("todos os itens de menu usam as mesmas permissoes da rota", () => {
  for (const item of navigationItems) {
    const resource = item.to === "/users" ? "users" : "studies";
    assert.equal(item.allowedRoles, routePermissions[resource]);
  }
});
