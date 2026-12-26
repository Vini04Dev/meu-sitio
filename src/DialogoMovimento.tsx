import { type FormEvent, useState } from "react";
import { type ItemEstoque, type Movimento, db, novoId } from "./db";
import { guardarEm } from "./desfazer";
import Dialogo from "./Dialogo";
import { acerto, unidades } from "./estoque";
import { diaLocal } from "./formato";
import type { PropsTela } from "./tela";

export type TipoMovimento = Movimento["tipo"];

const TITULOS: Record<TipoMovimento, string> = {
  entrada: "Quantas chegaram?",
  uso: "Quantas você usou?",
  contagem: "Quantas tem de verdade?",
};
const SOMAR = [1, 10, 50, 100, 500, 1000];
const MAXIMO = 999_999;

type Props = PropsTela & { item: ItemEstoque; tipo: TipoMovimento; saldo: number; onFechar: () => void };

export default function DialogoMovimento({ item, tipo, saldo, avisar, onFechar }: Props) {
  const [quantidade, setQuantidade] = useState("");
  const [erro, setErro] = useState("");

  function mudar(n: number) {
    setQuantidade(String(Math.min(n, MAXIMO)));
    setErro("");
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const n = Number(quantidade);
    // Na contagem, zero é uma resposta válida: acabou tudo.
    if (!quantidade || (!n && tipo !== "contagem")) return setErro("Diga a quantidade.");
    if (tipo === "uso" && n > saldo)
      return setErro(`Aqui só tem ${unidades(Math.max(0, saldo))}. Se tiver mais, use "Contei e está diferente".`);
    const mudanca = tipo === "contagem" ? acerto(n, saldo) : tipo === "uso" ? -n : n;
    if (!mudanca) return onFechar();
    const movimento: Movimento = {
      id: novoId(),
      itemId: item.id,
      tipo,
      quantidade: mudanca,
      data: diaLocal(),
      criadoEm: Date.now(),
    };
    try {
      const desfazer = await guardarEm(db.movimentos, movimento);
      avisar({ texto: `${item.nome}: agora ${unidades(saldo + mudanca)}`, desfazer });
      onFechar();
    } catch {
      setErro("Não consegui guardar no celular. Tente de novo.");
    }
  }

  return (
    <Dialogo titulo={item.nome} onFechar={onFechar}>
      <form onSubmit={enviar} noValidate>
        <label className="campo">
          {TITULOS[tipo]}
          <input
            className="quantidade"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            value={quantidade}
            onChange={(e) => {
              const digitos = e.target.value.replace(/\D/g, "");
              if (digitos) mudar(Number(digitos));
              else setQuantidade("");
            }}
          />
        </label>
        <div className="somar">
          {SOMAR.map((n) => (
            <button key={n} type="button" className="opcao" onClick={() => mudar(Number(quantidade) + n)}>
              +{n.toLocaleString("pt-BR")}
            </button>
          ))}
        </div>
        <p className="dica">No app tem {unidades(saldo)}.</p>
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
