import type { Recebimento } from "./db";

/** Primeiro e último dia, em AAAA-MM-DD. */
export type Quinzena = { de: string; ate: string };

const dois = (n: number) => String(n).padStart(2, "0");

/** Do dia 1 ao 15, ou do 16 ao fim do mês. */
export function quinzenaDe(data: string): Quinzena {
  const [ano, mes, dia] = data.split("-").map(Number);
  const inicio = `${ano}-${dois(mes)}-`;
  if (dia <= 15) return { de: `${inicio}01`, ate: `${inicio}15` };
  return { de: `${inicio}16`, ate: `${inicio}${new Date(ano, mes, 0).getDate()}` };
}

export function vizinha(q: Quinzena, passo: 1 | -1): Quinzena {
  const d = new Date(`${passo === 1 ? q.ate : q.de}T12:00:00`);
  d.setDate(d.getDate() + passo);
  return quinzenaDe(`${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`);
}

export function nomeDaQuinzena(q: Quinzena, anoAtual = new Date().getFullYear()) {
  const d = new Date(`${q.de}T12:00:00`);
  const mes = d.toLocaleDateString("pt-BR", { month: "long" });
  const ano = d.getFullYear() === anoAtual ? "" : ` de ${d.getFullYear()}`;
  return `${Number(q.de.slice(8))} a ${Number(q.ate.slice(8))} de ${mes}${ano}`;
}

type Valor = Pick<Recebimento, "centavos" | "data" | "recebido">;

export function somas(lista: Valor[]) {
  const somar = (recebido: boolean) => lista.reduce((s, r) => (r.recebido === recebido ? s + r.centavos : s), 0);
  return { falta: somar(false), recebido: somar(true) };
}

export const daQuinzena = <T extends Valor>(lista: T[], q: Quinzena) =>
  lista.filter((r) => r.data >= q.de && r.data <= q.ate);

/** Passou do dia combinado e o dinheiro não veio. */
export const atrasado = (r: Valor, hoje: string) => !r.recebido && r.data < hoje;

/** O que falta receber em cada uma das próximas `quantas` quinzenas. */
export function proximas(lista: Valor[], q: Quinzena, quantas: number) {
  const saida: { quinzena: Quinzena; falta: number }[] = [];
  for (let i = 0, atual = q; i < quantas; i++) {
    atual = vizinha(atual, 1);
    saida.push({ quinzena: atual, falta: somas(daQuinzena(lista, atual)).falta });
  }
  return saida;
}
