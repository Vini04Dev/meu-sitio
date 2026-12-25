import Dexie, { type EntityTable } from "dexie";

/** O plantio está fora das telas por enquanto; o campo fica para ele poder voltar. */
export type Tipo = "colheita" | "plantio";

export type Cultura = {
  id: string;
  nome: string;
  /** Fora da lista de escolha, mas ainda aparece nas anotações antigas. */
  oculta: boolean;
};

export type Lancamento = {
  id: string;
  tipo: Tipo;
  culturaId: string;
  quantidade: number;
  /** Por enquanto sempre "mudas". */
  unidade: string;
  /** Dia no fuso local, AAAA-MM-DD. */
  data: string;
  observacao: string;
  criadoEm: number;
  atualizadoEm: number;
};

const CULTURAS_INICIAIS = [
  "Alface americana",
  "Alface crespa",
  "Alface lisa",
  "Alface roxa",
  "Almeirão",
  "Cheiro-verde",
  "Chicória",
  "Coentro",
  "Couve",
  "Espinafre",
  "Rúcula",
  "Salsa",
];

/** crypto.randomUUID só existe em HTTPS; este também funciona testando pela rede local. */
export function novoId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
}

export const db = new Dexie("meu-sitio") as Dexie & {
  culturas: EntityTable<Cultura, "id">;
  lancamentos: EntityTable<Lancamento, "id">;
};

db.version(1).stores({
  culturas: "id",
  lancamentos: "id, data",
});

const mesmaLinha = (a: Lancamento, b: Lancamento) =>
  a.tipo === b.tipo && a.culturaId === b.culturaId && a.data === b.data && a.unidade === b.unidade;

/** Junta `novo` em `base`: soma a quantidade e guarda as duas observações. */
function somar(base: Lancamento, novo: Lancamento): Lancamento {
  return {
    ...base,
    quantidade: base.quantidade + novo.quantidade,
    observacao: [...new Set([base.observacao, novo.observacao])].filter(Boolean).join("; "),
    criadoEm: Math.min(base.criadoEm, novo.criadoEm),
    atualizadoEm: Math.max(base.atualizadoEm, novo.atualizadoEm),
  };
}

// Versão 3: tudo passa a ser contado em mudas inteiras, e as repetidas (mesmo produto e dia) são juntadas.
db.version(3).upgrade(async (tx) => {
  const tabela = tx.table<Lancamento, string>("lancamentos");
  const linhas: Lancamento[] = [];
  for (const antiga of await tabela.toArray()) {
    const l = { ...antiga, unidade: "mudas", quantidade: Math.max(1, Math.round(antiga.quantidade)) };
    const i = linhas.findIndex((x) => mesmaLinha(x, l));
    if (i < 0) linhas.push(l);
    else linhas[i] = somar(linhas[i], l);
  }
  await tabela.clear();
  await tabela.bulkAdd(linhas);
});

/**
 * Guarda uma anotação nova ou corrigida. Se já existe outra do mesmo produto, dia e
 * unidade, soma nela em vez de criar mais uma linha.
 */
export function guardar(l: Lancamento) {
  return db.transaction("rw", db.lancamentos, async () => {
    const anterior = await db.lancamentos.get(l.id);
    const igual = await db.lancamentos
      .where("data")
      .equals(l.data)
      .filter((x) => x.id !== l.id && mesmaLinha(x, l))
      .first();
    const final = igual ? somar(igual, l) : l;
    if (igual && anterior) await db.lancamentos.delete(l.id);
    await db.lancamentos.put(final);

    const desfazer = () =>
      db.transaction("rw", db.lancamentos, async () => {
        await db.lancamentos.delete(final.id);
        if (igual) await db.lancamentos.put(igual);
        if (anterior) await db.lancamentos.put(anterior);
      });
    return { final, somou: !!igual, corrigiu: !!anterior, desfazer };
  });
}

db.on("populate", (tx) => {
  void tx.table("culturas").bulkAdd(CULTURAS_INICIAIS.map((nome) => ({ id: novoId(), nome, oculta: false })));
});
