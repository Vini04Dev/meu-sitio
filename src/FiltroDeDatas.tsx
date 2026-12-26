import { diaLocal, mesLocal } from "./formato";

export type Escolha =
  | { tipo: "hoje" | "ontem" | "7dias" | "mes" | "mesPassado" }
  | { tipo: "data"; data: string }
  | { tipo: "periodo"; de: string; ate: string };

/** Primeiro e último dia da escolha, os dois incluídos. */
export function intervalo(e: Escolha): [string, string] {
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

export const ehUmDia = (e: Escolha) => e.tipo === "hoje" || e.tipo === "ontem" || e.tipo === "data";

type Props = { escolha: Escolha; onEscolher: (e: Escolha) => void };

export default function FiltroDeDatas({ escolha, onEscolher }: Props) {
  const [de, ate] = intervalo(escolha);

  function escolherTipo(tipo: Escolha["tipo"]) {
    // As datas começam no que já estava na tela.
    if (tipo === "data") onEscolher({ tipo, data: ate });
    else if (tipo === "periodo") onEscolher({ tipo, de, ate });
    else onEscolher({ tipo });
  }

  return (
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
  );
}
