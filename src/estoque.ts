import type { ItemEstoque, Movimento } from "./db";

/** Quanto tem de cada item: a soma de tudo que entrou e saiu. */
export function saldos(movimentos: Pick<Movimento, "itemId" | "quantidade">[]) {
  const mapa = new Map<string, number>();
  for (const m of movimentos) mapa.set(m.itemId, (mapa.get(m.itemId) ?? 0) + m.quantidade);
  return mapa;
}

export const unidades = (n: number) => `${n.toLocaleString("pt-BR")} ${Math.abs(n) === 1 ? "unidade" : "unidades"}`;

export const acabando = (item: Pick<ItemEstoque, "minimo">, saldo: number) => item.minimo > 0 && saldo <= item.minimo;

/** Quanto falta somar (ou tirar) para o saldo virar o que ela contou. */
export const acerto = (contado: number, saldo: number) => contado - saldo;
