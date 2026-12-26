import assert from "node:assert/strict";
import { test } from "node:test";
import { acabando, acerto, saldos, unidades } from "./estoque.ts";

const movimentos = [
  { itemId: "gominhas", quantidade: 500 },
  { itemId: "gominhas", quantidade: -120 },
  { itemId: "embalagens", quantidade: 100 },
];

test("saldos soma as entradas e desconta o uso de cada item", () => {
  const s = saldos(movimentos);
  assert.equal(s.get("gominhas"), 380);
  assert.equal(s.get("embalagens"), 100);
  assert.equal(s.get("outro"), undefined);
});

test("unidades no singular e no plural", () => {
  assert.equal(unidades(1), "1 unidade");
  assert.equal(unidades(0), "0 unidades");
  assert.equal(unidades(1500), "1.500 unidades");
});

test("acabando avisa no limite, e nunca quando não há limite", () => {
  assert.equal(acabando({ minimo: 100 }, 101), false);
  assert.equal(acabando({ minimo: 100 }, 100), true);
  assert.equal(acabando({ minimo: 0 }, 0), false);
});

test("acerto leva o saldo exatamente ao que foi contado", () => {
  assert.equal(380 + acerto(350, 380), 350);
  assert.equal(-20 + acerto(0, -20), 0);
});
