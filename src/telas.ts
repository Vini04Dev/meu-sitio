import type { Tela } from "./tela";

/** Para criar uma tela nova, basta um arquivo em src/telas: o menu e o título saem dele. */
const arquivos = import.meta.glob<{ default: Tela }>("./telas/*.tsx", { eager: true });

export const TELAS = Object.values(arquivos)
  .map((a) => a.default)
  .sort((a, b) => a.ordem - b.ordem);
