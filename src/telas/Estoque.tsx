import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import "../estoque.css";
import { type ItemEstoque, type Movimento, db } from "../db";
import { apagarDe } from "../desfazer";
import DialogoItem from "../DialogoItem";
import DialogoMovimento, { type TipoMovimento } from "../DialogoMovimento";
import { acabando, saldos, unidades } from "../estoque";
import { nomeDoDia } from "../formato";
import type { PropsTela, Tela } from "../tela";

const NOMES = { entrada: "Chegou", uso: "Usei", contagem: "Acerto" };

function Estoque({ avisar }: PropsTela) {
  const [movendo, setMovendo] = useState<{ item: ItemEstoque; tipo: TipoMovimento } | null>(null);
  const [arrumando, setArrumando] = useState<ItemEstoque | "novo" | null>(null);
  const itens = useLiveQuery(() => db.estoque.toArray());
  const movimentos = useLiveQuery(() => db.movimentos.toArray());
  if (!itens || !movimentos) return null;

  const saldo = saldos(movimentos);
  const visiveis = itens.filter((i) => !i.oculto).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  async function apagar(m: Movimento) {
    const desfazer = await apagarDe(db.movimentos, m);
    avisar({ texto: `Apagado: ${NOMES[m.tipo]} ${unidades(Math.abs(m.quantidade))}`, desfazer });
  }

  return (
    <div className="estoque resumo">
      {visiveis.map((item) => {
        const tem = saldo.get(item.id) ?? 0;
        const pouco = acabando(item, tem);
        const historico = movimentos.filter((m) => m.itemId === item.id).sort((a, b) => b.criadoEm - a.criadoEm);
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
            {historico.length > 0 && (
              <details>
                <summary>Ver histórico</summary>
                <ul className="estoque-historico">
                  {historico.slice(0, 30).map((m) => (
                    <li key={m.id}>
                      <span>
                        {NOMES[m.tipo]}: {m.quantidade > 0 ? "+" : "−"}
                        {Math.abs(m.quantidade).toLocaleString("pt-BR")} · {nomeDoDia(m.data)}
                      </span>
                      <button type="button" className="link" onClick={() => apagar(m)}>
                        Apagar
                      </button>
                    </li>
                  ))}
                </ul>
                {historico.length > 30 && <p className="dica">Mostrando os 30 últimos.</p>}
              </details>
            )}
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
