import { useLiveQuery } from "dexie-react-hooks";

import "../estoque.css";
import { db } from "../db";

import { saldos, unidades } from "../estoque";

import type { Tela } from "../tela";

function Estoque() {
  const itens = useLiveQuery(() => db.estoque.toArray());
  const movimentos = useLiveQuery(() => db.movimentos.toArray());
  if (!itens || !movimentos) return null;

  const saldo = saldos(movimentos);
  const visiveis = itens.filter((i) => !i.oculto).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  return (
    <div className="estoque resumo">
      {visiveis.map((item) => {
        const tem = saldo.get(item.id) ?? 0;

        return (
          <section key={item.id} className="estoque-item">
            <h2>{item.nome}</h2>
            <p className="estoque-saldo">{unidades(tem)}</p>
          </section>
        );
      })}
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
