import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import "../previsao.css";
import { type Recebimento, db } from "../db";
import { guardarEm } from "../desfazer";
import DialogoRecebimento from "../DialogoRecebimento";
import { reais } from "../dinheiro";
import { diaLocal, nomeDoDia } from "../formato";
import { atrasado, daQuinzena, nomeDaQuinzena, proximas, quinzenaDe, somas, vizinha } from "../quinzena";
import type { PropsTela, Tela } from "../tela";

function Previsao({ avisar }: PropsTela) {
  const [quinzena, setQuinzena] = useState(() => quinzenaDe(diaLocal()));
  const [dialogo, setDialogo] = useState<Recebimento | "novo" | null>(null);
  const todos = useLiveQuery(() => db.recebimentos.orderBy("data").toArray());
  const lista = todos && daQuinzena(todos, quinzena);
  const { falta, recebido } = somas(lista ?? []);
  const hoje = diaLocal();
  // Os atrasados de outras quinzenas aparecem na atual, para não ficarem esquecidos lá atrás.
  const naAtual = quinzena.de === quinzenaDe(hoje).de;
  const esquecidos = naAtual ? (todos ?? []).filter((r) => atrasado(r, hoje) && r.data < quinzena.de) : [];

  async function marcar(r: Recebimento) {
    const novo = { ...r, recebido: !r.recebido, atualizadoEm: Date.now() };
    const desfazer = await guardarEm(db.recebimentos, novo);
    avisar({ texto: `${novo.recebido ? "Recebido" : "Ainda falta"}: ${reais(r.centavos)}`, desfazer });
  }

  const linha = (r: Recebimento) => (
    <li key={r.id} className={"previsto" + (atrasado(r, hoje) ? " atrasado" : "")}>
      <button type="button" className="previsto-dados" onClick={() => setDialogo(r)}>
        <span className="item-texto">
          <strong>{r.descricao}</strong>
          <span className="item-obs">{nomeDoDia(r.data)}</span>
          {atrasado(r, hoje) && <span className="atraso">Passou do dia</span>}
        </span>
        <span className="item-qtd">{reais(r.centavos)}</span>
      </button>
      <button type="button" className="opcao" aria-pressed={r.recebido} onClick={() => marcar(r)}>
        {r.recebido ? "✓ Recebido" : "Marcar como recebido"}
      </button>
    </li>
  );
  return (
    <div className="resumo">
      <div className="quinzena">
        <button type="button" aria-label="Quinzena anterior" onClick={() => setQuinzena(vizinha(quinzena, -1))}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <h2 aria-live="polite">{nomeDaQuinzena(quinzena)}</h2>
        <button type="button" aria-label="Próxima quinzena" onClick={() => setQuinzena(vizinha(quinzena, 1))}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
      <button type="button" className="principal" onClick={() => setDialogo("novo")}>
        + Vou receber
      </button>

      {lista && (
        <section>
          {lista.length === 0 ? (
            <p className="vazio">Nada previsto para essa quinzena.</p>
          ) : (
            <>
              <dl className="a-receber">
                <div className="falta">
                  <dt>Falta receber</dt>
                  <dd>{reais(falta)}</dd>
                </div>
                <div>
                  <dt>Já recebeu</dt>
                  <dd>{reais(recebido)}</dd>
                </div>
              </dl>
              <ul>{lista.map(linha)}</ul>
              <p className="dica">Toque no nome para corrigir ou apagar.</p>
            </>
          )}
        </section>
      )}
      {esquecidos.length > 0 && (
        <section>
          <h2>Atrasados</h2>
          <ul>{esquecidos.map(linha)}</ul>
        </section>
      )}
      {todos && (
        <section>
          <h2>Próximas quinzenas</h2>
          <ul>
            {proximas(todos, quinzena, 3).map((p) => (
              <li key={p.quinzena.de}>
                <button type="button" className="item" onClick={() => setQuinzena(p.quinzena)}>
                  <span className="item-texto">{nomeDaQuinzena(p.quinzena)}</span>
                  <span className="item-qtd">{reais(p.falta)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {dialogo && (
        <DialogoRecebimento
          recebimento={dialogo === "novo" ? undefined : dialogo}
          diaInicial={quinzena.ate}
          avisar={avisar}
          onGuardar={(data) => setQuinzena(quinzenaDe(data))}
          onFechar={() => setDialogo(null)}
        />
      )}
    </div>
  );
}

const tela: Tela = {
  id: "previsao",
  ordem: 3,
  menu: "Previsão",
  titulo: "Previsão",
  icone: <path d="M5 6h14v14H5zM5 11h14M9 3v5M15 3v5" />,
  Conteudo: Previsao,
};

export default tela;
