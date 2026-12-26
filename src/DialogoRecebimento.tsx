import { type FormEvent, useState } from "react";
import CampoValor from "./CampoValor";
import { type Recebimento, db, novoId } from "./db";
import { guardarEm } from "./desfazer";
import Dialogo from "./Dialogo";
import { reais } from "./dinheiro";
import type { PropsTela } from "./tela";

type Props = PropsTela & {
  diaInicial: string;
  onGuardar: (data: string) => void;
  onFechar: () => void;
};

export default function DialogoRecebimento({ diaInicial, avisar, onGuardar, onFechar }: Props) {
  const [centavos, setCentavos] = useState(0);
  const [descricao, setDescricao] = useState("Mercado");
  const [data, setData] = useState(diaInicial);
  const [erro, setErro] = useState("");

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (!centavos) return setErro("Diga o valor.");
    if (!descricao.trim()) return setErro("Escreva quem vai pagar.");
    if (!data) return setErro("Escolha o dia.");
    const agora = Date.now();
    const novo: Recebimento = {
      id: novoId(),
      descricao: descricao.trim(),
      centavos,
      data,
      recebido: false,
      criadoEm: agora,
      atualizadoEm: agora,
    };
    try {
      const desfazer = await guardarEm(db.recebimentos, novo);
      avisar({ texto: `${"Previsto"}: ${reais(centavos)}`, desfazer });
      onGuardar(data);
      onFechar();
    } catch {
      setErro("Não consegui guardar no celular. Tente de novo.");
    }
  }

  return (
    <Dialogo titulo="Vou receber" onFechar={onFechar}>
      <form onSubmit={enviar} noValidate>
        <CampoValor rotulo="Quanto?" centavos={centavos} onMudar={setCentavos} />
        <label className="campo">
          Quem vai pagar?
          <input value={descricao} maxLength={60} autoComplete="off" onChange={(e) => setDescricao(e.target.value)} />
        </label>
        <label className="campo">
          Que dia deve receber?
          <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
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
