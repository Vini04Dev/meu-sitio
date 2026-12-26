import assert from "node:assert/strict";
import { test } from "node:test";
import { atrasado, daQuinzena, nomeDaQuinzena, proximas, quinzenaDe, somas, vizinha } from "./quinzena.ts";

test("quinzenaDe corta no dia 15 e vai até o fim do mês", () => {
  assert.deepEqual(quinzenaDe("2026-12-15"), { de: "2026-12-01", ate: "2026-12-15" });
  assert.deepEqual(quinzenaDe("2026-12-16"), { de: "2026-12-16", ate: "2026-12-31" });
  assert.equal(quinzenaDe("2027-02-20").ate, "2027-02-28");
  assert.equal(quinzenaDe("2028-02-20").ate, "2028-02-29");
});

test("vizinha anda para os dois lados e vira o ano", () => {
  const fim = quinzenaDe("2026-12-26");
  assert.deepEqual(vizinha(fim, 1), { de: "2027-01-01", ate: "2027-01-15" });
  assert.deepEqual(vizinha(vizinha(fim, 1), -1), fim);
});

test("nomeDaQuinzena só mostra o ano quando não é o atual", () => {
  assert.equal(nomeDaQuinzena(quinzenaDe("2026-12-26"), 2026), "16 a 31 de dezembro");
  assert.equal(nomeDaQuinzena(quinzenaDe("2027-01-02"), 2026), "1 a 15 de janeiro de 2027");
});

const lista = [
  { centavos: 10000, data: "2026-12-10", recebido: false },
  { centavos: 20000, data: "2026-12-16", recebido: true },
  { centavos: 5050, data: "2026-12-31", recebido: false },
  { centavos: 7000, data: "2027-01-15", recebido: false },
];

test("soma separado o que falta e o que já veio na quinzena", () => {
  const q = quinzenaDe("2026-12-26");
  assert.deepEqual(somas(daQuinzena(lista, q)), { falta: 5050, recebido: 20000 });
});

test("atrasado é só o que passou do dia sem ser pago", () => {
  assert.deepEqual(
    lista.map((r) => atrasado(r, "2026-12-31")),
    [true, false, false, false],
  );
});

test("proximas soma o que falta em cada quinzena seguinte", () => {
  assert.deepEqual(
    proximas(lista, quinzenaDe("2026-12-01"), 3).map((p) => p.falta),
    [5050, 7000, 0],
  );
});
