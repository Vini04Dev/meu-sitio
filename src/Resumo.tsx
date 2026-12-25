import { useLiveQuery } from "dexie-react-hooks";
import { type Lancamento, db } from "./db";
import { diaLocal, mudas, nomeDoDia } from "./formato";

export type Escolha = { tipo: "hoje" | "ontem" } | { tipo: "data"; data: string };

type Props = {
  nome: (culturaId: string) => string;
  escolha: Escolha;
  onEscolher: (e: Escolha) => void;
  onAbrir: (l: Lancamento) => void;
};

export default function Resumo({ nome, escolha, onEscolher, onAbrir }: Props) {
  const dia = escolha.tipo === "data" ? escolha.data : diaLocal(escolha.tipo === "ontem" ? 1 : 0);
  const doDia = useLiveQuery(() => db.lancamentos.where("data").equals(dia).toArray(), [dia]);
  const itens = doDia
    ?.filter((l) => l.tipo === "colheita")
    .sort((a, b) => nome(a.culturaId).localeCompare(nome(b.culturaId), "pt-BR"));

  const total = itens?.reduce((soma, l) => soma + l.quantidade, 0) ?? 0;

  return (
    <div className="resumo">
      <label className="campo">
        Ver o dia
        <select
          value={escolha.tipo}
          onChange={(e) => {
            const tipo = e.target.value as Escolha["tipo"];
            onEscolher(tipo === "data" ? { tipo, data: dia } : { tipo });
          }}
        >
          <option value="hoje">Hoje</option>
          <option value="ontem">Ontem</option>
          <option value="data">Escolher data</option>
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

      {itens && (
        <section>
          <h2>{nomeDoDia(dia)}</h2>
          {itens.length === 0 ? (
            <p className="vazio">Nenhuma colheita anotada nesse dia.</p>
          ) : (
            <>
              <ul>
                {itens.map((l) => (
                  <li key={l.id}>
                    <button type="button" className="item" onClick={() => onAbrir(l)}>
                      <span className="item-texto">
                        <strong>{nome(l.culturaId)}</strong>
                        {l.observacao && <span className="item-obs">{l.observacao}</span>}
                      </span>
                      <span className="item-qtd">{mudas(l.quantidade)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="total">
                <span>Total</span>
                <span>{mudas(total)}</span>
              </p>
              <p className="dica">Toque num produto para corrigir ou apagar.</p>
            </>
          )}
        </section>
      )}
    </div>
  );
}
