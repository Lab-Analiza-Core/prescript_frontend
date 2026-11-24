import assert from "node:assert/strict";
import test from "node:test";

import {
  bannerPath,
  cartLineKey,
  cartPayload,
  describeAttributes,
  formatPoints,
  getStatus,
  maxQuantity,
  newIdempotencyKey,
  pointsMissing,
  rewardPrice,
} from "./loyaltyUtils.js";

test("los estados desconocidos no rompen la pantalla", () => {
  assert.equal(getStatus("assigned").label, "En camino");
  assert.deepEqual(getStatus("otro"), { label: "otro", tone: "muted" });
});

test("los puntos llegan como texto decimal y se muestran con el formato del país", () => {
  assert.equal(formatPoints("1000.00", "es-HN"), "1,000");
  assert.equal(formatPoints("150.50", "es-HN"), "150.5");
  assert.equal(formatPoints(null), "0");
});

test("el precio vigente es el de la promoción si existe", () => {
  assert.equal(rewardPrice({ points: "800.00", promo_points: null }), 800);
  assert.equal(rewardPrice({ points: "800.00", promo_points: "600.00" }), 600);
});

test("faltan puntos solo cuando el precio supera el proyectado", () => {
  assert.equal(pointsMissing(800, "200.00"), 600);
  assert.equal(pointsMissing(150, "200.00"), 0);
});

test("la cantidad máxima respeta existencias y el máximo por solicitud", () => {
  assert.equal(maxQuantity({ available: 12, max_per_request: 2 }), 2);
  assert.equal(maxQuantity({ available: 1, max_per_request: 3 }), 1);
  assert.equal(maxQuantity({ available: 5, max_per_request: null }), 5);
  assert.equal(maxQuantity({ available: 0, max_per_request: 2 }), 0);
});

test("la línea del carrito depende del premio y de sus atributos, no de su orden", () => {
  assert.equal(cartLineKey(10, { Talla: "M", Color: "Azul" }), cartLineKey(10, { Color: "Azul", Talla: "M" }));
  assert.notEqual(cartLineKey(10, { Talla: "M" }), cartLineKey(10, { Talla: "S" }));
});

test("el carrito se manda a la API solo con lo que pide el contrato", () => {
  const items = [{ attributes: { Talla: "M" }, image_url: "x", key: "10|Talla=M", name: "Camisa", price: 300, quantity: 2, reward_id: 10 }];
  assert.deepEqual(cartPayload(items), [{ attributes: { Talla: "M" }, quantity: 2, reward_id: 10 }]);
  assert.equal(describeAttributes({ Talla: "M", Color: "Azul" }), "Talla: M · Color: Azul");
});

test("los banners enlazan al premio, la categoría o el catálogo", () => {
  assert.equal(bannerPath({ link_type: "reward", link_id: 4 }), "/app/canje/premio/4");
  assert.equal(bannerPath({ link_type: "category", link_id: 2 }), "/app/canje/catalogo?categoria=2");
  assert.equal(bannerPath({ link_type: "promotion", link_id: 9 }), "/app/canje/catalogo");
  assert.equal(bannerPath({ link_type: "none" }), null);
});

test("cada intento de confirmación tiene su propia llave", () => {
  assert.notEqual(newIdempotencyKey(), newIdempotencyKey());
});
