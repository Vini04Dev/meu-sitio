/** Dia local em AAAA-MM-DD (toISOString usaria UTC e viraria o dia às 21h). */
function emTexto(d: Date) {
  const dois = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

export function diaLocal(diasAtras = 0) {
  const d = new Date();
  d.setDate(d.getDate() - diasAtras);
  return emTexto(d);
}

/** Primeiro e último dia de um mês. 0 é o mês atual (até hoje), 1 é o mês passado. */
export function mesLocal(mesesAtras: 0 | 1): [string, string] {
  const d = new Date();
  const inicio = new Date(d.getFullYear(), d.getMonth() - mesesAtras, 1);
  const fim = mesesAtras === 0 ? d : new Date(d.getFullYear(), d.getMonth(), 0);
  return [emTexto(inicio), emTexto(fim)];
}

export function nomeDoDia(data: string) {
  if (data === diaLocal()) return "Hoje";
  if (data === diaLocal(1)) return "Ontem";
  const d = new Date(`${data}T12:00:00`);
  const outroAno = d.getFullYear() !== new Date().getFullYear();
  const texto = d.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: outroAno ? "numeric" : undefined,
  });
  return texto[0].toUpperCase() + texto.slice(1);
}

export const mudas = (n: number) => `${n.toLocaleString("pt-BR")} ${n === 1 ? "muda" : "mudas"}`;

/** "20/12 a 26/12", com o ano quando não for todo no ano atual. */
export function nomeDoPeriodo(de: string, ate: string) {
  const anoAtual = diaLocal().slice(0, 4);
  const comAno = !de.startsWith(anoAtual) || !ate.startsWith(anoAtual);
  const curta = (data: string) => {
    const [ano, mes, dia] = data.split("-");
    return comAno ? `${dia}/${mes}/${ano}` : `${dia}/${mes}`;
  };
  return de === ate ? curta(de) : `${curta(de)} a ${curta(ate)}`;
}
