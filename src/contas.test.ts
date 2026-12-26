import assert from "node:assert/strict";
import { test } from "node:test";
import { porCategoria, totais } from "./contas.ts";

const contas = [
  { tipo: "receita", centavos: 10010, categoria: "Mercado" },
  { tipo: "receita", centavos: 20, categoria: "Feira" },
  { tipo: "despesa", centavos: 5000, categoria: "Adubo" },
  { tipo: "despesa", centavos: 3000, categoria: "Combustível" },
  { tipo: "despesa", centavos: 2500, categoria: "Combustível" },
] as const;

test("totais separa o que entrou do que saiu", () => {
  assert.deepEqual(totais([...contas]), { entrou: 10030, saiu: 10500, sobrou: -470 });
  assert.deepEqual(totais([]), { entrou: 0, saiu: 0, sobrou: 0 });
});

test("porCategoria junta as repetidas e põe a maior primeiro", () => {
  assert.deepEqual(porCategoria([...contas], "despesa"), [
    ["Combustível", 5500],
    ["Adubo", 5000],
  ]);
});
