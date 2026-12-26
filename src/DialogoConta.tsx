import { type FormEvent, useState } from "react";
import CampoDia from "./CampoDia";
import CampoValor from "./CampoValor";
import { CATEGORIAS } from "./contas";
import { type Conta, type TipoConta, db, novoId } from "./db";
import { guardarEm } from "./desfazer";
import Dialogo from "./Dialogo";
import { reais } from "./dinheiro";
import { diaLocal } from "./formato";
import type { PropsTela } from "./tela";

type Props = PropsTela & {
  tipo: TipoConta;

  onFechar: () => void;
};

export default function DialogoConta({ tipo, onFechar, avisar }: Props) {
  const [centavos, setCentavos] = useState(0);
  const [categoria, setCategoria] = useState("");
  const [descricao, setDescricao] = useState("");
  const [data, setData] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const receita = tipo === "receita";

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (!centavos) return setErro("Diga o valor.");
    if (!categoria) return setErro(receita ? "Escolha de onde veio." : "Escolha com o que foi.");
    const agora = Date.now();
    const nova: Conta = {
      id: novoId(),
      tipo,
      centavos,
      categoria,
      descricao: descricao.trim(),
      data: data ?? diaLocal(),
      criadoEm: agora,
      atualizadoEm: agora,
    };
    try {
      const desfazer = await guardarEm(db.contas, nova);
      avisar({ texto: `${receita ? "Entrou" : "Saiu"}: ${reais(centavos)}`, desfazer });
      onFechar();
    } catch {
      setErro("Não consegui guardar no celular. Tente de novo.");
    }
  }

  return (
    <Dialogo titulo={receita ? "Entrou dinheiro" : "Saiu dinheiro"} onFechar={onFechar}>
      <form onSubmit={enviar} noValidate>
        <CampoValor rotulo="Quanto?" centavos={centavos} onMudar={setCentavos} />
        <fieldset>
          <legend>{receita ? "De onde veio?" : "Com o que foi?"}</legend>
          <div className="culturas">
            {CATEGORIAS[tipo].map((c) => (
              <button
                key={c}
                type="button"
                className="opcao"
                aria-pressed={c === categoria}
                onClick={() => setCategoria(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </fieldset>
        <CampoDia data={data} onMudar={setData} />
        <label className="campo">
          <span>
            Descrição <small>(se quiser)</small>
          </span>
          <input value={descricao} maxLength={80} autoComplete="off" onChange={(e) => setDescricao(e.target.value)} />
        </label>
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        <button type="submit" className="principal">
          Guardar
        </button>
        <div className="acoes">
          <button type="button" className="secundario" onClick={onFechar}>
            Cancelar
          </button>
        </div>
      </form>
    </Dialogo>
  );
}
