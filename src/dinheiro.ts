/** Valores sempre em centavos inteiros, para a soma nunca perder dinheiro no arredondamento. */
export const reais = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\u00a0/g, " ");

/** Lê o campo como maquininha de cartão: "1234" vale R$ 12,34. */
export const lerCentavos = (texto: string) => Math.min(Number(texto.replace(/\D/g, "")), 99_999_999);
