import React from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { fechaHora, type Linea } from './timeline';

interface Props {
  linea: Linea;
  rep: {
    ahora: number; setAhora(v: number): void; jugando: boolean; alternar(): void;
    velocidad: number; setVelocidad(v: number): void; fin: number;
  };
}

const TimelineBar: React.FC<Props> = ({ linea, rep }) => {
  const real = linea.aReal(Math.min(rep.ahora, linea.duracion));
  return (
    <div className="timeline">
      <button className="timeline__btn" onClick={rep.alternar} aria-label={rep.jugando ? 'Pausar' : 'Reproducir'}>
        {rep.jugando ? <Pause size={16} /> : <Play size={16} />}
      </button>
      <button className="timeline__btn" onClick={() => rep.setAhora(0)} aria-label="Volver al inicio">
        <RotateCcw size={15} />
      </button>
      <input
        className="timeline__range"
        type="range"
        min={0}
        max={linea.duracion}
        step={linea.duracion / 1000 || 1}
        value={Math.min(rep.ahora, linea.duracion)}
        onChange={(e) => rep.setAhora(Number(e.target.value))}
        aria-label="Momento del levantamiento"
      />
      <span className="timeline__clock mono">{fechaHora(real)}</span>
      <select
        className="timeline__speed mono"
        value={rep.velocidad}
        onChange={(e) => rep.setVelocidad(Number(e.target.value))}
        aria-label="Velocidad"
      >
        {[0.5, 1, 2, 4].map((v) => <option key={v} value={v}>{v}×</option>)}
      </select>
    </div>
  );
};

export default TimelineBar;
