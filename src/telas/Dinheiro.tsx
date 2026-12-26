import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import "../contas.css";
import { porCategoria, totais } from "../contas";
import { type Conta, type TipoConta, db } from "../db";
import DialogoConta from "../DialogoConta";
import { reais } from "../dinheiro";
import FiltroDeDatas, { type Escolha, ehUmDia, intervalo } from "../FiltroDeDatas";
import { nomeDoDia, nomeDoPeriodo } from "../formato";
import type { PropsTela, Tela } from "../tela";

function Dinheiro({ avisar }: PropsTela) {
  const [escolha, setEscolha] = useState<Escolha>({ tipo: "mes" });
  const [de, ate] = intervalo(escolha);
  const [dialogo, setDialogo] = useState<{ tipo: TipoConta; conta?: Conta } | null>(null);
  const contas = useLiveQuery(() => db.contas.where("data").between(de, ate, true, true).toArray(), [de, ate]);
  const lista = contas?.sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm);
  const { entrou, saiu, sobrou } = totais(lista ?? []);

  return (
    <div className="resumo">
      <div className="anotar-conta">
        <button type="button" className="principal" onClick={() => setDialogo({ tipo: "receita" })}>
          + Entrou
        </button>
        <button type="button" className="secundario" onClick={() => setDialogo({ tipo: "despesa" })}>
          − Saiu
        </button>
      </div>
      <FiltroDeDatas escolha={escolha} onEscolher={setEscolha} />

      {lista && (
        <section>
          <h2>{ehUmDia(escolha) ? nomeDoDia(de) : nomeDoPeriodo(de, ate)}</h2>
          {lista.length === 0 ? (
            <p className="vazio">Nada anotado {ehUmDia(escolha) ? "nesse dia" : "nesse período"}.</p>
          ) : (
            <>
              <dl className="saldo">
                <div>
                  <dt>Entrou</dt>
                  <dd>{reais(entrou)}</dd>
                </div>
                <div>
                  <dt>Saiu</dt>
                  <dd>{reais(saiu)}</dd>
                </div>
                <div className={sobrou < 0 ? "sobrou negativo" : "sobrou"}>
                  <dt>{sobrou < 0 ? "Faltou" : "Sobrou"}</dt>
                  <dd>{reais(Math.abs(sobrou))}</dd>
                </div>
              </dl>
              {(["despesa", "receita"] as const).map((tipo) => {
                const linhas = porCategoria(lista, tipo);
                return (
                  linhas.length > 0 && (
                    <details key={tipo} className="por-categoria">
                      <summary className="item">
                        <strong className="item-texto">
                          {tipo === "despesa" ? "Com o que gastou" : "De onde veio"}
                        </strong>
                      </summary>
                      <dl className="saldo">
                        {linhas.map(([categoria, valor]) => (
                          <div key={categoria}>
                            <dt>{categoria}</dt>
                            <dd>{reais(valor)}</dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  )
                );
              })}

              <ul className="lista-contas">
                {lista.map((c) => (
                  <li key={c.id}>
                    <button type="button" className="item" onClick={() => setDialogo({ tipo: c.tipo, conta: c })}>
                      <span className="item-texto">
                        <strong>{c.categoria}</strong>
                        <span className="item-obs">
                          {nomeDoDia(c.data)}
                          {c.descricao && ` · ${c.descricao}`}
                        </span>
                      </span>
                      <span className={c.tipo === "despesa" ? "item-qtd saiu" : "item-qtd"}>
                        {c.tipo === "despesa" ? "− " : "+ "}
                        {reais(c.centavos)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="dica">Toque numa linha para corrigir ou apagar.</p>
            </>
          )}
        </section>
      )}

      {dialogo && <DialogoConta {...dialogo} avisar={avisar} onFechar={() => setDialogo(null)} />}
    </div>
  );
}

const tela: Tela = {
  id: "dinheiro",
  ordem: 1,
  menu: "Dinheiro",
  titulo: "Dinheiro",
  icone: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M14.8 9.2C14.3 8.3 13.3 8 12 8c-1.6 0-2.8.7-2.8 2s1.2 1.7 2.8 2 2.8.7 2.8 2-1.2 2-2.8 2c-1.3 0-2.3-.4-2.8-1.300M12 6.300V8M12 16v1.7" />
    </>
  ),
  Conteudo: Dinheiro,
};

export default tela;
