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
