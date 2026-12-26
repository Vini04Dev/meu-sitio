import type { Conta, TipoConta } from "./db";

export const CATEGORIAS: Record<TipoConta, string[]> = {
  receita: ["Mercado", "Feira", "Venda direta", "Outros"],
  despesa: ["Sementes e mudas", "Adubo", "Embalagem", "Combustível", "Água e luz", "Ajudante", "Outros"],
};

type Valor = Pick<Conta, "tipo" | "centavos" | "categoria">;

export function totais(contas: Valor[]) {
  const somar = (tipo: TipoConta) => contas.reduce((s, c) => (c.tipo === tipo ? s + c.centavos : s), 0);
  const entrou = somar("receita");
  const saiu = somar("despesa");
  return { entrou, saiu, sobrou: entrou - saiu };
}

/** Total de cada categoria, da maior para a menor. */
export function porCategoria(contas: Valor[], tipo: TipoConta): [string, number][] {
  const mapa = new Map<string, number>();
  for (const c of contas) if (c.tipo === tipo) mapa.set(c.categoria, (mapa.get(c.categoria) ?? 0) + c.centavos);
  return [...mapa].sort((a, b) => b[1] - a[1]);
}
