import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState } from "react";
import { type Lancamento, db, guardar } from "./db";
import Formulario from "./Formulario";
import { mudas, nomeDoDia } from "./formato";
import Saudacao from "./Saudacao";
import { mudarTema, temaAtual } from "./tema";
import type { Escolha } from "./FiltroDeDatas";
import Resumo from "./Resumo";
import type { Aviso } from "./tela";
import { TELAS } from "./telas";

const MENU = [
  {
    id: "anotar",
    menu: "Anotar",
    titulo: "Anotar colheita",
    icone: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v8M8 12h8" />
      </>
    ),
  },
  { id: "resumo", menu: "Resumo", titulo: "Resumo", icone: <path d="M5 6h14M5 12h14M5 18h9" /> },
  ...TELAS,
];

export default function App() {
  const [tela, setTela] = useState("anotar");
  // Fica aqui para o resumo voltar no mesmo dia depois de uma correção.
  const [escolha, setEscolha] = useState<Escolha>({ tipo: "hoje" });
  const [editando, setEditando] = useState<Lancamento | null>(null);
  const [tema, setTema] = useState(temaAtual);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const culturas = useLiveQuery(() => db.culturas.toArray());

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 3500);
    return () => clearTimeout(t);
  }, [aviso]);

  // Com chaves: scrollTo devolve uma Promise nos navegadores novos, e o React a trataria como limpeza.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tela, editando]);

  const nome = (id: string) => culturas?.find((c) => c.id === id)?.nome ?? "Sem nome";

  async function salvar(l: Lancamento) {
    const { final, somou, corrigiu, desfazer } = await guardar(l);
    setEditando(null);
    const quanto = mudas(final.quantidade);
    setAviso({
      texto: somou
        ? `Somado: ${nome(final.culturaId)}, agora ${quanto}`
        : `${corrigiu ? "Corrigido" : "Anotado"}: ${nome(final.culturaId)}, ${quanto}`,
      desfazer,
    });
  }

  async function apagar(l: Lancamento) {
    await db.lancamentos.delete(l.id);
    setEditando(null);
    setAviso({ texto: `Apagado: ${nome(l.culturaId)}`, desfazer: () => db.lancamentos.put(l) });
  }

  function abrir(l: Lancamento) {
    setAviso(null);
    setEditando(l);
  }

  function trocarTema() {
    const novo = tema === "claro" ? "escuro" : "claro";
    mudarTema(novo);
    setTema(novo);
  }

  function irPara(t: string) {
    setEditando(null);
    setTela(t);
  }

  const Extra = TELAS.find((t) => t.id === tela)?.Conteudo;

  return (
    <div className="app">
      <header className="topo">
        <button
          type="button"
          className="tema"
          aria-label={tema === "claro" ? "Mudar para fundo escuro" : "Mudar para fundo claro"}
          onClick={trocarTema}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {tema === "claro" ? (
              <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />
            ) : (
              <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            )}
          </svg>
          {tema === "claro" ? "Escuro" : "Claro"}
        </button>
        {editando ? (
          <button type="button" className="voltar" onClick={() => setEditando(null)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
            Voltar ao resumo
          </button>
        ) : (
          <Saudacao />
        )}
        <h1>{editando ? "Corrigir colheita" : MENU.find((t) => t.id === tela)?.titulo}</h1>
      </header>

      <main>
        {culturas &&
          (editando ? (
            <>
              <p className="corrigindo">
                <small>Estava anotado · {nomeDoDia(editando.data)}</small>
                <strong>
                  {nome(editando.culturaId)}, {mudas(editando.quantidade)}
                </strong>
              </p>
              <Formulario
                key={editando.id}
                culturas={culturas}
                inicial={editando}
                onSalvar={salvar}
                onApagar={() => apagar(editando)}
                onCancelar={() => setEditando(null)}
              />
            </>
          ) : tela === "anotar" ? (
            <Formulario culturas={culturas} onSalvar={salvar} />
          ) : Extra ? (
            <Extra avisar={setAviso} />
          ) : (
            <Resumo nome={nome} escolha={escolha} onEscolher={setEscolha} onAbrir={abrir} />
          ))}
      </main>

      <div className="aviso-area" role="status">
        {aviso && (
          <div className="aviso">
            <span>{aviso.texto}</span>
            <button
              type="button"
              onClick={async () => {
                await aviso.desfazer();
                setAviso(null);
              }}
            >
              Desfazer
            </button>
          </div>
        )}
      </div>

      {!editando && (
        <nav className="menu">
          {MENU.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-current={tela === t.id ? "page" : undefined}
              onClick={() => irPara(t.id)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {t.icone}
              </svg>
              {t.menu}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
