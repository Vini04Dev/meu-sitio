import { diaLocal, nomeDoDia } from "./formato";

type Props = {
  /** null = hoje. */
  data: string | null;
  onMudar: (data: string | null) => void;
};

export default function CampoDia({ data, onMudar }: Props) {
  const dia = data ?? diaLocal();
  return (
    <fieldset>
      <legend>Quando?</legend>
      <div className="linha">
        <button type="button" className="opcao" aria-pressed={dia === diaLocal()} onClick={() => onMudar(null)}>
          Hoje
        </button>
        <button type="button" className="opcao" aria-pressed={dia === diaLocal(1)} onClick={() => onMudar(diaLocal(1))}>
          Ontem
        </button>
        <input
          type="date"
          aria-label="Outro dia"
          value={dia}
          max={diaLocal()}
          onChange={(e) => onMudar(e.target.value || null)}
        />
      </div>
      {dia < diaLocal(1) && <p className="dica">{nomeDoDia(dia)}</p>}
    </fieldset>
  );
}
