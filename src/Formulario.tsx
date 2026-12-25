import { useLiveQuery } from "dexie-react-hooks";
import { type FormEvent, useState } from "react";
import { type Cultura, type Lancamento, db, novoId } from "./db";
import DialogoCultura from "./DialogoCultura";
import { diaLocal, mudas, nomeDoDia } from "./formato";

const SOMAR = [1, 5, 10, 20, 50, 100];
const MAXIMO = 99999;

type Props = {
  culturas: Cultura[];
  inicial?: Lancamento;
  onSalvar: (l: Lancamento) => Promise<void>;
  onApagar?: () => void;
  onCancelar?: () => void;
};

export default function Formulario({ culturas, inicial, onSalvar, onApagar, onCancelar }: Props) {
  const [culturaId, setCulturaId] = useState(inicial?.culturaId ?? "");
  const [quantidade, setQuantidade] = useState(inicial ? String(inicial.quantidade) : "");
  // null = hoje, calculado na hora de salvar: o app pode ficar aberto de um dia para o outro.
  const [data, setData] = useState<string | null>(inicial?.data ?? null);
  const [observacao, setObservacao] = useState(inicial?.observacao ?? "");
  const [erro, setErro] = useState("");
  // Na correção a lista fica fechada: o normal é mudar só a quantidade.
  const [listaAberta, setListaAberta] = useState(!inicial);
  const [arrumando, setArrumando] = useState(false);
  const [dialogo, setDialogo] = useState<Cultura | "nova" | null>(null);

  const visiveis = culturas
    .filter((c) => !c.oculta || c.id === culturaId)
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  const dia = data ?? diaLocal();

  const jaAnotado = useLiveQuery(async () => {
    if (inicial || !culturaId) return;
    const doDia = await db.lancamentos.where("data").equals(dia).toArray();
    return doDia.find((l) => l.tipo === "colheita" && l.culturaId === culturaId);
  }, [culturaId, dia]);

  function escolherCultura(id: string) {
    setCulturaId(id);
    setErro("");
  }

  function mudarQuantidade(n: number) {
    setQuantidade(n > 0 ? String(Math.min(n, MAXIMO)) : "");
    setErro("");
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const n = Number(quantidade);
    if (!culturaId) return setErro("Escolha o que você colheu.");
    if (!n) return setErro("Diga quantas mudas foram.");
    const agora = Date.now();
    try {
      await onSalvar({
        id: inicial?.id ?? novoId(),
        tipo: "colheita",
        culturaId,
        quantidade: n,
        unidade: "mudas",
        data: data ?? diaLocal(),
        observacao: observacao.trim(),
        criadoEm: inicial?.criadoEm ?? agora,
        atualizadoEm: agora,
      });
    } catch {
      return setErro("Não consegui guardar no celular. Tente de novo.");
    }
    // Mantém o dia: normalmente ela anota vários produtos seguidos.
    setCulturaId("");
    setQuantidade("");
    setObservacao("");
    setErro("");
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <form className="formulario" onSubmit={enviar} noValidate>
        <fieldset>
          <legend>{inicial ? "Produto" : "O que você colheu?"}</legend>
          {!listaAberta ? (
            <div className="produto-atual">
              <strong>{culturas.find((c) => c.id === culturaId)?.nome ?? "Sem nome"}</strong>
              <button type="button" className="link" onClick={() => setListaAberta(true)}>
                Trocar
              </button>
            </div>
          ) : (
            <>
              <div className="culturas">
                {visiveis.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="opcao"
                    aria-pressed={!arrumando && c.id === culturaId}
                    onClick={() => (arrumando ? setDialogo(c) : escolherCultura(c.id))}
                  >
                    {c.nome}
                    {arrumando && <span className="lapis"> ✎</span>}
                  </button>
                ))}
                <div className="nova-linha">
                  <button
                    type="button"
                    className="opcao nova"
                    aria-describedby="explica-outra"
                    onClick={() => setDialogo("nova")}
                  >
                    + Outra
                  </button>
                  <span className="explica">
                    <svg viewBox="0 0 40 36" aria-hidden="true">
                      <path d="M38 11C32 23 18 22 4 18" />
                      <path d="M10.3 25.8L4 18l9.5-3.3" />
                    </svg>
                    <span id="explica-outra">Cadastra um produto que não está na lista</span>
                  </span>
                </div>
              </div>
              <button type="button" className="link" onClick={() => setArrumando(!arrumando)}>
                {arrumando ? "Pronto, terminei de arrumar" : "Arrumar esta lista"}
              </button>
            </>
          )}
        </fieldset>

        <fieldset>
          <legend>{inicial ? "Quantidade certa de mudas" : "Quantas mudas?"}</legend>
          <input
            className="quantidade"
            aria-label="Quantas mudas"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            value={quantidade}
            onChange={(e) => mudarQuantidade(Number(e.target.value.replace(/\D/g, "")))}
          />
          <div className="somar">
            {SOMAR.map((n) => (
              <button key={n} type="button" className="opcao" onClick={() => mudarQuantidade(Number(quantidade) + n)}>
                +{n}
              </button>
            ))}
          </div>
          {quantidade && (
            <button type="button" className="link" onClick={() => mudarQuantidade(0)}>
              Limpar quantidade
            </button>
          )}
          {jaAnotado && (
            <p className="dica">Nesse dia já tem {mudas(jaAnotado.quantidade)}. O que você anotar agora será somado.</p>
          )}
        </fieldset>

        <fieldset>
          <legend>Quando?</legend>
          <div className="linha">
            <button type="button" className="opcao" aria-pressed={dia === diaLocal()} onClick={() => setData(null)}>
              Hoje
            </button>
            <button
              type="button"
              className="opcao"
              aria-pressed={dia === diaLocal(1)}
              onClick={() => setData(diaLocal(1))}
            >
              Ontem
            </button>
            <input
              type="date"
              aria-label="Outro dia"
              value={dia}
              max={diaLocal()}
              onChange={(e) => setData(e.target.value || null)}
            />
          </div>
          {dia < diaLocal(1) && <p className="dica">{nomeDoDia(dia)}</p>}
        </fieldset>

        <label className="campo">
          <span>
            Observação <small>(se quiser)</small>
          </span>
          <textarea rows={2} value={observacao} onChange={(e) => setObservacao(e.target.value)} />
        </label>

        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}

        <button type="submit" className="principal">
          {inicial ? "Guardar correção" : "Anotar colheita"}
        </button>
        {inicial && (
          <div className="acoes">
            <button type="button" className="secundario" onClick={onCancelar}>
              Cancelar
            </button>
            <button type="button" className="secundario perigo" onClick={onApagar}>
              Apagar
            </button>
          </div>
        )}
      </form>

      {dialogo && (
        <DialogoCultura
          cultura={dialogo === "nova" ? null : dialogo}
          culturas={culturas}
          onFechar={() => setDialogo(null)}
          onCriada={escolherCultura}
          onRetirada={(id) => id === culturaId && !inicial && setCulturaId("")}
        />
      )}
    </>
  );
}
