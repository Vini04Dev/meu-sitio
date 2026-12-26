import type { Table } from "dexie";

/** Guarda e devolve como voltar atrás. */
export async function guardarEm<T extends { id: string }>(tabela: Table<T, string, any>, novo: T) {
  const antes = await tabela.get(novo.id);
  await tabela.put(novo);
  return async () => {
    if (antes) await tabela.put(antes);
    else await tabela.delete(novo.id);
  };
}

/** Apaga e devolve como voltar atrás. */
export async function apagarDe<T extends { id: string }>(tabela: Table<T, string, any>, linha: T) {
  await tabela.delete(linha.id);
  return async () => {
    await tabela.put(linha);
  };
}
