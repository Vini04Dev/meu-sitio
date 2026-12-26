import { useLiveQuery } from "dexie-react-hooks";
import { type Lancamento, db } from "./db";
import FiltroDeDatas, { type Escolha, ehUmDia, intervalo } from "./FiltroDeDatas";
import { mudas, nomeDoDia, nomeDoPeriodo } from "./formato";

type Props = {
  nome: (culturaId: string) => string;
  escolha: Escolha;
  onEscolher: (e: Escolha) => void;
  onAbrir: (l: Lancamento) => void;
};

export default function Resumo({ nome, escolha, onEscolher, onAbrir }: Props) {
  const [de, ate] = intervalo(escolha);
  const umDia = ehUmDia(escolha);
  const encontrados = useLiveQuery(
    () => db.lancamentos.where("data").between(de, ate, true, true).toArray(),
    [de, ate],
  );
  const itens = encontrados?.filter((l) => l.tipo === "colheita").sort((a, b) => b.data.localeCompare(a.data));

  const porCultura = new Map<string, Lancamento[]>();
  for (const l of itens ?? []) porCultura.set(l.culturaId, [...(porCultura.get(l.culturaId) ?? []), l]);
  const culturas = [...porCultura].sort(([a], [b]) => nome(a).localeCompare(nome(b), "pt-BR"));
  const somar = (lista: Lancamento[]) => lista.reduce((soma, l) => soma + l.quantidade, 0);

  return (
    <div className="resumo">
      <FiltroDeDatas escolha={escolha} onEscolher={onEscolher} />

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
