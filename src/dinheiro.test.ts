import assert from "node:assert/strict";
import { test } from "node:test";
import { lerCentavos, reais } from "./dinheiro.ts";

test("reais escreve no formato brasileiro", () => {
  assert.equal(reais(123456), "R$ 1.234,56");
  assert.equal(reais(5), "R$ 0,05");
  assert.equal(reais(-990), "-R$ 9,90");
});

test("lerCentavos lê o que está no campo e segue digitando", () => {
  assert.equal(lerCentavos("R$ 12,34"), 1234);
  assert.equal(lerCentavos("R$ 12,345"), 12345);
  assert.equal(lerCentavos(""), 0);
  assert.equal(lerCentavos("999999999999"), 99_999_999);
});
