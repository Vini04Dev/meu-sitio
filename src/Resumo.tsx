import { useLiveQuery } from "dexie-react-hooks";
import { type Lancamento, db } from "./db";
import { diaLocal, mesLocal, mudas, nomeDoDia, nomeDoPeriodo } from "./formato";

export type Escolha =
  | { tipo: "hoje" | "ontem" | "7dias" | "mes" | "mesPassado" }
  | { tipo: "data"; data: string }
  | { tipo: "periodo"; de: string; ate: string };

type Props = {
  nome: (culturaId: string) => string;
  escolha: Escolha;
  onEscolher: (e: Escolha) => void;
  onAbrir: (l: Lancamento) => void;
};

/** Primeiro e último dia da escolha, os dois incluídos. */
function intervalo(e: Escolha): [string, string] {
  switch (e.tipo) {
    case "hoje":
      return [diaLocal(), diaLocal()];
    case "ontem":
      return [diaLocal(1), diaLocal(1)];
    case "7dias":
      return [diaLocal(6), diaLocal()];
    case "mes":
      return mesLocal(0);
    case "mesPassado":
      return mesLocal(1);
    case "data":
      return [e.data, e.data];
    case "periodo":
      return [e.de, e.ate];
  }
}

export default function Resumo({ nome, escolha, onEscolher, onAbrir }: Props) {
  const [de, ate] = intervalo(escolha);
  const umDia = escolha.tipo === "hoje" || escolha.tipo === "ontem" || escolha.tipo === "data";
  const encontrados = useLiveQuery(
    () => db.lancamentos.where("data").between(de, ate, true, true).toArray(),
    [de, ate],
  );
  const itens = encontrados?.filter((l) => l.tipo === "colheita").sort((a, b) => b.data.localeCompare(a.data));

  const porCultura = new Map<string, Lancamento[]>();
  for (const l of itens ?? []) porCultura.set(l.culturaId, [...(porCultura.get(l.culturaId) ?? []), l]);
  const culturas = [...porCultura].sort(([a], [b]) => nome(a).localeCompare(nome(b), "pt-BR"));
  const somar = (lista: Lancamento[]) => lista.reduce((soma, l) => soma + l.quantidade, 0);

  function escolherTipo(tipo: Escolha["tipo"]) {
    // As datas começam no que já estava na tela.
    if (tipo === "data") onEscolher({ tipo, data: ate });
    else if (tipo === "periodo") onEscolher({ tipo, de, ate });
    else onEscolher({ tipo });
  }

  return (
    <div className="resumo">
      <div className="filtro">
        <label className="campo">
          Ver
          <select value={escolha.tipo} onChange={(e) => escolherTipo(e.target.value as Escolha["tipo"])}>
            <option value="hoje">Hoje</option>
            <option value="ontem">Ontem</option>
            <option value="7dias">Últimos 7 dias</option>
            <option value="mes">Este mês</option>
            <option value="mesPassado">Mês passado</option>
            <option value="data">Escolher data</option>
            <option value="periodo">Escolher período</option>
          </select>
        </label>
        {escolha.tipo === "data" && (
          <input
            type="date"
            aria-label="Data"
            value={escolha.data}
            max={diaLocal()}
            onChange={(e) => e.target.value && onEscolher({ tipo: "data", data: e.target.value })}
          />
        )}
        {escolha.tipo === "periodo" && (
          <div className="periodo">
            <label className="campo">
              De
              <input
                type="date"
                value={de}
                max={diaLocal()}
                onChange={(e) => {
                  const novo = e.target.value;
                  // Se passar do fim, o fim acompanha: o período nunca fica invertido.
                  if (novo) onEscolher({ tipo: "periodo", de: novo, ate: novo > ate ? novo : ate });
                }}
              />
            </label>
            <label className="campo">
              Até
              <input
                type="date"
                value={ate}
                max={diaLocal()}
                onChange={(e) => {
                  const novo = e.target.value;
                  if (novo) onEscolher({ tipo: "periodo", de: novo < de ? novo : de, ate: novo });
                }}
              />
            </label>
          </div>
        )}
      </div>

      {itens && (
        <section>
          <h2>{umDia ? nomeDoDia(de) : nomeDoPeriodo(de, ate)}</h2>
          {itens.length === 0 ? (
            <p className="vazio">Nenhuma colheita anotada {umDia ? "nesse dia" : "nesse período"}.</p>
          ) : (
            <>
              <ul>
                {umDia
                  ? culturas.flatMap(([id, lista]) =>
                      lista.map((l) => (
                        <li key={l.id}>
                          <button type="button" className="item" onClick={() => onAbrir(l)}>
                            <span className="item-texto">
                              <strong>{nome(id)}</strong>
                              {l.observacao && <span className="item-obs">{l.observacao}</span>}
                            </span>
                            <span className="item-qtd">{mudas(l.quantidade)}</span>
                          </button>
                        </li>
                      )),
                    )
                  : culturas.map(([id, lista]) => (
                      <li key={id}>
                        <details>
                          <summary className="item">
                            <strong className="item-texto">{nome(id)}</strong>
                            <span className="item-qtd">{mudas(somar(lista))}</span>
                          </summary>
                          <ul className="dias">
                            {lista.map((l) => (
                              <li key={l.id}>
                                <button type="button" className="item" onClick={() => onAbrir(l)}>
                                  <span className="item-texto">
                                    {nomeDoDia(l.data)}
                                    {l.observacao && <span className="item-obs">{l.observacao}</span>}
                                  </span>
                                  <span className="item-qtd">{mudas(l.quantidade)}</span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </details>
                      </li>
                    ))}
              </ul>
              <p className="total">
                <span>Total</span>
                <span>{mudas(somar(itens))}</span>
              </p>
              <p className="dica">
                {umDia ? "Toque num produto para corrigir ou apagar." : "Toque num produto para ver dia por dia."}
              </p>
            </>
          )}
        </section>
      )}
    </div>
  );
}
