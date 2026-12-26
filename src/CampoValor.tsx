import { lerCentavos, reais } from "./dinheiro";

type Props = { rotulo: string; centavos: number; onMudar: (centavos: number) => void };

export default function CampoValor({ rotulo, centavos, onMudar }: Props) {
  return (
    <label className="campo">
      {rotulo}
      <input
        className="quantidade"
        inputMode="numeric"
        autoComplete="off"
        placeholder="R$ 0,00"
        value={centavos ? reais(centavos) : ""}
        onChange={(e) => onMudar(lerCentavos(e.target.value))}
      />
    </label>
  );
}
