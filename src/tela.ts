import type { ComponentType, ReactNode } from "react";

export type Aviso = { texto: string; desfazer: () => Promise<unknown> };

export type PropsTela = { avisar: (aviso: Aviso) => void };

/** Uma tela do menu de baixo, além de Anotar e Resumo. */
export type Tela = {
  id: string;
  /** Posição no menu, depois de Anotar e Resumo. */
  ordem: number;
  menu: string;
  titulo: string;
  /** Desenho do ícone, num quadro de 24 x 24. */
  icone: ReactNode;
  Conteudo: ComponentType<PropsTela>;
};
