import { type FormEvent, useEffect, useRef, useState } from "react";
import { type Cultura, db, novoId } from "./db";

type Props = {
  /** null = cadastrar uma nova. */
  cultura: Cultura | null;
  culturas: Cultura[];
  onFechar: () => void;
  onCriada: (id: string) => void;
  onRetirada: (id: string) => void;
};

const igual = (a: string, b: string) => a.localeCompare(b, "pt-BR", { sensitivity: "base" }) === 0;

export default function DialogoCultura({ cultura, culturas, onFechar, onCriada, onRetirada }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [nome, setNome] = useState(cultura?.nome ?? "");
  const [erro, setErro] = useState("");

  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
  }, []);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const limpo = nome.trim();
    if (!limpo) return setErro("Escreva o nome.");
    const repetida = culturas.find((c) => c.id !== cultura?.id && igual(c.nome, limpo));
    if (cultura) {
      if (repetida) return setErro(`Já existe "${repetida.nome}".`);
      await db.culturas.update(cultura.id, { nome: limpo });
    } else if (repetida) {
      // Já existe (talvez fora da lista): traz de volta em vez de duplicar.
      await db.culturas.update(repetida.id, { oculta: false });
      onCriada(repetida.id);
    } else {
      const id = novoId();
      await db.culturas.add({ id, nome: limpo, oculta: false });
      onCriada(id);
    }
    onFechar();
  }

  async function retirar() {
    await db.culturas.update(cultura!.id, { oculta: true });
    onRetirada(cultura!.id);
    onFechar();
  }

  return (
    <dialog ref={ref} onClose={onFechar} aria-labelledby="titulo-cultura">
      <form onSubmit={enviar}>
        <h2 id="titulo-cultura">{cultura ? "Arrumar" : "Novo produto"}</h2>
        <label className="campo">
          Nome
          <input autoFocus autoComplete="off" value={nome} onChange={(e) => setNome(e.target.value)} />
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
            Voltar
          </button>
          {cultura && (
            <button type="button" className="secundario perigo" onClick={retirar}>
              Tirar da lista
            </button>
          )}
        </div>
        {cultura && <p className="dica">Tirar da lista não apaga o que já foi anotado.</p>}
      </form>
    </dialog>
  );
}
