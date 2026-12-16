import assert from "node:assert/strict";
import test from "node:test";

import { applyTheme, brandMarkAccent, contrastRatio } from "./theme.js";

test("el trazo del logo usa el color del tema cuando se ve sobre el principal", () => {
  assert.equal(brandMarkAccent({ brand_mark_accent: "#f58a8d", primary: "#0D4F7C" }), "#F58A8D");
});

test("el trazo del logo se ajusta solo si el principal del tema no lo deja ver", () => {
  const primary = "#9A5A2E";
  const accent = brandMarkAccent({ brand_mark_accent: "#F0B48A", primary });
  assert.notEqual(accent, "#F0B48A");
  assert.ok(contrastRatio(accent, primary) >= 3);
});

test("sin colores del tema queda el valor de index.css", () => {
  assert.equal(brandMarkAccent(undefined), null);
  assert.equal(brandMarkAccent({ primary: "#0D4F7C" }), null);
});

test("el tema de fabrica guardado en el navegador no tapa los colores de index.css", () => {
  const props = new Map();
  const style = { setProperty: (name, value) => props.set(name, value), removeProperty: (name) => props.delete(name) };
  globalThis.document = {
    documentElement: { style },
    getElementById: () => null,
    querySelector: () => null,
  };
  try {
    applyTheme({ source: "system", colors: { primary: "#0F6B64", surface: "#FFFEFA" }, font: "" });
    assert.equal(props.has("--primary"), false);
    applyTheme({ source: "organization", colors: { primary: "#6B2F8F", surface: "#FFFFFF" }, font: "" });
    assert.equal(props.get("--primary"), "#6B2F8F");
  } finally {
    delete globalThis.document;
  }
});
