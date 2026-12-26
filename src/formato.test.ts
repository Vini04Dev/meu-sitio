import assert from "node:assert/strict";
import { test } from "node:test";
import { diaLocal, mesLocal, mudas, nomeDoDia, nomeDoPeriodo } from "./formato.ts";

test("diaLocal usa o dia do celular, mesmo tarde da noite", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date(2026, 11, 26, 23, 30) });
  assert.equal(diaLocal(), "2026-12-26");
  assert.equal(diaLocal(1), "2026-12-25");
  assert.equal(diaLocal(26), "2026-11-30");
});

test("mesLocal vira o ano e respeita o tamanho do mês", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date(2027, 0, 31, 12) });
  assert.deepEqual(mesLocal(0), ["2027-01-01", "2027-01-31"]);
  assert.deepEqual(mesLocal(1), ["2026-12-01", "2026-12-31"]);
});

test("nomes de dia e período", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date(2026, 11, 26, 12) });
  assert.equal(nomeDoDia("2026-12-26"), "Hoje");
  assert.equal(nomeDoDia("2026-12-25"), "Ontem");
  assert.equal(nomeDoPeriodo("2026-12-20", "2026-12-26"), "20/12 a 26/12");
  assert.equal(nomeDoPeriodo("2025-12-20", "2026-01-02"), "20/12/2025 a 02/01/2026");
});

test("mudas no singular e no plural", () => {
  assert.equal(mudas(1), "1 muda");
  assert.equal(mudas(1250), "1.250 mudas");
});
