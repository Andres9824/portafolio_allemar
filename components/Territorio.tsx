import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CASOS } from '../cases/contenido';
import { ir } from '../lib/router';
import SectionHead from './SectionHead';
import LoopMapa from './LoopMapa';

const Territorio: React.FC = () => (
  <section id="territorio" className="section section--noche">
    <div className="wrap">
      <SectionHead num="02 — Territorio" title="Levantamientos que se pueden ver"
        intro="Tres trabajos de campo reconstruidos con sus datos reales, anonimizados: así se recorrió el territorio, día por día." />
      <div className="casos">
        {CASOS.map((c, i) => (
          <a key={c.id} href={`/territorio/${c.id}`} className="caso-card" onClick={(e) => ir(`/territorio/${c.id}`, e)}>
            <div className={`caso-card__arte caso-card__arte--${c.id}`}>
              <LoopMapa id={c.id} className="loop" conContador={false} />
              <span className="mono">{String(i + 1).padStart(2, '0')}</span>
            </div>
            <p className="eyebrow">{c.lugar} · {c.fecha}</p>
            <h3>{c.titulo}</h3>
            <p className="caso-card__corto">{c.corto}</p>
            <div className="caso-card__cifras">
              {c.cifra.map(([v, l]) => <div key={l}><strong>{v}</strong><span>{l}</span></div>)}
            </div>
            <span className="caso-card__ir mono">Ver animación <ArrowUpRight size={14} /></span>
          </a>
        ))}
      </div>
    </div>
  </section>
);

export default Territorio;
