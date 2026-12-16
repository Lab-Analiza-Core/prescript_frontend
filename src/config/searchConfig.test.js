import assert from "node:assert/strict";
import test from "node:test";

import { canAccessRoute } from "./accessConfig.js";
import { getSearchProfile, SEARCH_GROUPS, SEARCH_PROFILES } from "./searchConfig.js";

test("cada rol solo busca lo que puede abrir desde su menu", () => {
  Object.entries(SEARCH_PROFILES).forEach(([role, profile]) => {
    profile.groups.forEach((group) => {
      assert.ok(SEARCH_GROUPS[group], `${role}: grupo desconocido ${group}`);
      assert.ok(canAccessRoute(role, SEARCH_GROUPS[group].routeKey), `${role} no puede abrir ${group}`);
    });
  });
});

test("recetas solo para el medico y premios solo para la secretaria", () => {
  assert.deepEqual(getSearchProfile("DOCTOR").groups, ["patients", "appointments", "prescriptions"]);
  assert.deepEqual(getSearchProfile("SECRETARY").groups, ["patients", "appointments", "rewards"]);
  ["nurse", "manager", "ADMIN_HN"].forEach((role) => assert.deepEqual(getSearchProfile(role).groups, ["patients"]));
});

test("paciente y administrador de organizacion no tienen buscador", () => {
  assert.equal(getSearchProfile("PATIENT"), null);
  assert.equal(getSearchProfile("ORG_ADMIN"), null);
  assert.equal(getSearchProfile(undefined), null);
});
