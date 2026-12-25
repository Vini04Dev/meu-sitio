import { useEffect, useState } from "react";

function saudacao() {
  const hora = new Date().getHours();
  if (hora >= 4 && hora < 12) return "Bom dia";
  if (hora >= 12 && hora < 18) return "Boa tarde";
  return "Boa noite";
}

export default function Saudacao() {
  const [texto, setTexto] = useState(saudacao);

  // O app pode ficar aberto o dia todo: confere a cada minuto e quando ela volta para ele.
  useEffect(() => {
    const atualizar = () => setTexto(saudacao());
    const t = setInterval(atualizar, 60_000);
    document.addEventListener("visibilitychange", atualizar);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", atualizar);
    };
  }, []);

  return <p>{texto}, Eliane</p>;
}
