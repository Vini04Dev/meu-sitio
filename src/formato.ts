/** Dia local em AAAA-MM-DD (toISOString usaria UTC e viraria o dia às 21h). */
export function diaLocal(diasAtras = 0) {
  const d = new Date();
  d.setDate(d.getDate() - diasAtras);
  const dois = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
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
