import { type FormEvent, useState } from "react";
import CampoValor from "./CampoValor";
import { type Recebimento, db, novoId } from "./db";
import { apagarDe, guardarEm } from "./desfazer";
import Dialogo from "./Dialogo";
import { reais } from "./dinheiro";
import type { PropsTela } from "./tela";

type Props = PropsTela & {
  /** Ausente quando é uma previsão nova. */
  recebimento?: Recebimento;
  diaInicial: string;
  onGuardar: (data: string) => void;
  onFechar: () => void;
};

export default function DialogoRecebimento({ recebimento, diaInicial, avisar, onGuardar, onFechar }: Props) {
  const [centavos, setCentavos] = useState(recebimento?.centavos ?? 0);
  const [descricao, setDescricao] = useState(recebimento?.descricao ?? "Mercado");
  const [data, setData] = useState(recebimento?.data ?? diaInicial);
  const [erro, setErro] = useState("");

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (!centavos) return setErro("Diga o valor.");
    if (!descricao.trim()) return setErro("Escreva quem vai pagar.");
    if (!data) return setErro("Escolha o dia.");
    const agora = Date.now();
    const novo: Recebimento = {
      id: recebimento?.id ?? novoId(),
      descricao: descricao.trim(),
      centavos,
      data,
      recebido: recebimento?.recebido ?? false,
      criadoEm: recebimento?.criadoEm ?? agora,
      atualizadoEm: agora,
    };
    try {
      const desfazer = await guardarEm(db.recebimentos, novo);
      avisar({ texto: `${recebimento ? "Corrigido" : "Previsto"}: ${reais(centavos)}`, desfazer });
      onGuardar(data);
      onFechar();
    } catch {
      setErro("Não consegui guardar no celular. Tente de novo.");
    }
  }

  async function apagar() {
    if (!recebimento) return;
    try {
      const desfazer = await apagarDe(db.recebimentos, recebimento);
      avisar({ texto: `Apagado: ${reais(recebimento.centavos)}`, desfazer });
      onFechar();
    } catch {
      setErro("Não consegui apagar. Tente de novo.");
    }
  }

  return (
    <Dialogo titulo={recebimento ? "Corrigir" : "Vou receber"} onFechar={onFechar}>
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
          {recebimento && (
            <button type="button" className="secundario perigo" onClick={apagar}>
              Apagar
            </button>
          )}
        </div>
      </form>
    </Dialogo>
  );
}
