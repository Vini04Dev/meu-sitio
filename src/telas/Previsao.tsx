import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import "../previsao.css";
import { db } from "../db";

import DialogoRecebimento from "../DialogoRecebimento";
import { reais } from "../dinheiro";
import { diaLocal, nomeDoDia } from "../formato";
import { nomeDaQuinzena, quinzenaDe, vizinha } from "../quinzena";
import type { PropsTela, Tela } from "../tela";

function Previsao({ avisar }: PropsTela) {
  const [quinzena, setQuinzena] = useState(() => quinzenaDe(diaLocal()));
  const [dialogo, setDialogo] = useState<"novo" | null>(null);
  const lista = useLiveQuery(
    () => db.recebimentos.where("data").between(quinzena.de, quinzena.ate, true, true).sortBy("data"),
    [quinzena.de],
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
              <ul>
                {lista.map((r) => (
                  <li key={r.id} className="item">
                    <span className="item-texto">
                      <strong>{r.descricao}</strong>
                      <span className="item-obs">{nomeDoDia(r.data)}</span>
                    </span>
                    <span className="item-qtd">{reais(r.centavos)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {dialogo && (
        <DialogoRecebimento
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
