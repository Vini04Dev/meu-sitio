import { type ReactNode, useEffect, useId, useRef } from "react";

type Props = { titulo: string; onFechar: () => void; children: ReactNode };

/** Janela por cima da tela. Fecha também pelo Esc e pelo botão de voltar do Android. */
export default function Dialogo({ titulo, onFechar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
  }, []);

  return (
    <dialog ref={ref} onClose={onFechar} aria-labelledby={id}>
      <h2 id={id}>{titulo}</h2>
      {children}
    </dialog>
  );
}
