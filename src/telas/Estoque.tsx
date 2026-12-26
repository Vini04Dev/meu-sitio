import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import "../estoque.css";
import { type ItemEstoque, db } from "../db";

import DialogoItem from "../DialogoItem";
import DialogoMovimento, { type TipoMovimento } from "../DialogoMovimento";
import { acabando, saldos, unidades } from "../estoque";

import type { PropsTela, Tela } from "../tela";

function Estoque({ avisar }: PropsTela) {
  const [movendo, setMovendo] = useState<{ item: ItemEstoque; tipo: TipoMovimento } | null>(null);
  const [arrumando, setArrumando] = useState<ItemEstoque | "novo" | null>(null);
  const itens = useLiveQuery(() => db.estoque.toArray());
  const movimentos = useLiveQuery(() => db.movimentos.toArray());
  if (!itens || !movimentos) return null;

  const saldo = saldos(movimentos);
  const visiveis = itens.filter((i) => !i.oculto).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  return (
    <div className="estoque resumo">
      {visiveis.map((item) => {
        const tem = saldo.get(item.id) ?? 0;
        const pouco = acabando(item, tem);

        return (
          <section key={item.id} className={pouco ? "estoque-item acabando" : "estoque-item"}>
            <div className="estoque-topo">
              <h2>{item.nome}</h2>
              <button
                type="button"
                className="link"
                aria-label={`Arrumar ${item.nome}`}
                onClick={() => setArrumando(item)}
              >
                Arrumar
              </button>
            </div>
            <p className="estoque-saldo">{unidades(tem)}</p>
            {pouco && <p className="estoque-aviso">Está acabando. Hora de comprar.</p>}
            <div className="acoes">
              <button type="button" className="secundario" onClick={() => setMovendo({ item, tipo: "entrada" })}>
                + Chegou
              </button>
              <button type="button" className="secundario" onClick={() => setMovendo({ item, tipo: "uso" })}>
                − Usei
              </button>
            </div>
            <button type="button" className="link" onClick={() => setMovendo({ item, tipo: "contagem" })}>
              Contei e está diferente
            </button>
          </section>
        );
      })}
      {visiveis.length === 0 && <p className="vazio">Nenhum item no estoque.</p>}
      <button type="button" className="secundario" onClick={() => setArrumando("novo")}>
        + Outro item
      </button>
      {movendo && (
        <DialogoMovimento
          {...movendo}
          saldo={saldo.get(movendo.item.id) ?? 0}
          avisar={avisar}
          onFechar={() => setMovendo(null)}
        />
      )}
      {arrumando && (
        <DialogoItem
          item={arrumando === "novo" ? null : arrumando}
          itens={itens}
          avisar={avisar}
          onFechar={() => setArrumando(null)}
        />
      )}
    </div>
  );
}

const tela: Tela = {
  id: "estoque",
  ordem: 2,
  menu: "Estoque",
  titulo: "Estoque",
  icone: <path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8" />,
  Conteudo: Estoque,
};

export default tela;
