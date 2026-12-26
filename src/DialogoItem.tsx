import { type FormEvent, useState } from "react";
import { type ItemEstoque, db, novoId } from "./db";
import { guardarEm } from "./desfazer";
import Dialogo from "./Dialogo";
import type { PropsTela } from "./tela";

type Props = PropsTela & { item: ItemEstoque | null; itens: ItemEstoque[]; onFechar: () => void };

export default function DialogoItem({ item, itens, avisar, onFechar }: Props) {
  const [nome, setNome] = useState(item?.nome ?? "");
  const [minimo, setMinimo] = useState(item?.minimo ? String(item.minimo) : "");
  const [erro, setErro] = useState("");

  async function guardar(novo: ItemEstoque, texto: string) {
    try {
      const desfazer = await guardarEm(db.estoque, novo);
      avisar({ texto, desfazer });
      onFechar();
    } catch {
      setErro("Não consegui guardar no celular. Tente de novo.");
    }
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    const limpo = nome.trim().replace(/\s+/g, " ");
    if (!limpo) return setErro("Escreva o nome.");
    const igual = itens.find(
      (i) => i.id !== item?.id && i.nome.localeCompare(limpo, "pt-BR", { sensitivity: "base" }) === 0,
    );
    if (igual && (!igual.oculto || item)) return setErro("Já existe um item com esse nome.");
    // Se ela já teve esse item e tirou, ele volta com o histórico.
    const base = item ?? igual;
    void guardar(
      { id: base?.id ?? novoId(), nome: limpo, minimo: Number(minimo), oculto: false, atualizadoEm: Date.now() },
      `Guardado: ${limpo}`,
    );
  }

  return (
    <Dialogo titulo={item ? "Arrumar item" : "Novo item"} onFechar={onFechar}>
      <form onSubmit={enviar} noValidate>
        <label className="campo">
          Nome
          <input value={nome} maxLength={40} autoComplete="off" onChange={(e) => setNome(e.target.value)} />
        </label>
        <label className="campo">
          <span>
            Avisar quando tiver só <small>(se quiser)</small>
          </span>
          <input
            inputMode="numeric"
            autoComplete="off"
            placeholder="Exemplo: 100"
            value={minimo}
            onChange={(e) => setMinimo(e.target.value.replace(/\D/g, "").slice(0, 6))}
          />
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
          {item && (
            <button
              type="button"
              className="secundario perigo"
              onClick={() => guardar({ ...item, oculto: true, atualizadoEm: Date.now() }, `Tirado: ${item.nome}`)}
            >
              Tirar da lista
            </button>
          )}
        </div>
      </form>
    </Dialogo>
  );
}
