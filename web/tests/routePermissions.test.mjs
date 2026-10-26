import test from "node:test";
import assert from "node:assert/strict";
import { routePermissions, canAccessRole } from "../src/features/auth/access.ts";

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
