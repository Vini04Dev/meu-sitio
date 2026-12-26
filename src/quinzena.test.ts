import assert from "node:assert/strict";
import { test } from "node:test";
import { nomeDaQuinzena, quinzenaDe, vizinha } from "./quinzena.ts";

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
