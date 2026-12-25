export type Tema = "claro" | "escuro";

// A mesma chave e as mesmas cores são usadas no script do index.html, que aplica o tema antes da primeira pintura.
const CHAVE = "tema";
const COR_DA_BARRA: Record<Tema, string> = { claro: "#2d5016", escuro: "#1e3110" };

export const temaAtual = (): Tema => (document.documentElement.dataset.tema === "escuro" ? "escuro" : "claro");

export function mudarTema(tema: Tema) {
  document.documentElement.dataset.tema = tema;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COR_DA_BARRA[tema]);
  try {
    localStorage.setItem(CHAVE, tema);
  } catch {
    // Sem espaço ou bloqueado: o tema vale só até fechar o app.
  }
}
