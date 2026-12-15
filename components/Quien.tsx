import React from 'react';
import { PROFILE_IMAGE_URL, RESUME_DATA } from '../constants';
import SectionHead from './SectionHead';

const PILARES = [
  ['A · Campo', 'Levantamientos que se pueden auditar',
    'Diseño de instrumentos, apps de campo propias, brigadas y monitoreo en vivo: cada dato con coordenada, hora y responsable.'],
  ['B · Datos', 'Del formulario a la capa SIG',
    'Limpieza, homologación y cruce con censos INEC y catastro. Bases documentadas y listas para el equipo técnico.'],
  ['C · Herramientas', 'IA aplicada a problemas reales',
    'Agentes que consultan datos públicos, sistemas de punto de venta con facturación electrónica y automatización de reportes.'],
];

const CIFRAS = [
  ['2.447', 'viviendas, negocios y predios levantados'],
  ['3', 'territorios con levantamiento propio'],
  ['2,8 M', 'procesos de compra pública consultables'],
  ['1.er lugar', 'Ensayo «Big Data e IA», FLACSO 2024'],
];

const Quien: React.FC = () => (
  <section id="quien" className="section">
    <div className="wrap">
      <SectionHead num="01 — Quién soy" title="Trabajo de punta a punta"
        intro="Desde la pregunta de planificación, pasando por el campo y los datos, hasta la herramienta que la gente usa." />
      <div className="quien">
        <figure className="quien__foto">
          <img src={PROFILE_IMAGE_URL} alt={`Retrato de ${RESUME_DATA.name}`} />
          <figcaption className="mono">Economía · Datos · Territorio</figcaption>
        </figure>
        <div className="pilares">
          {PILARES.map(([k, t, d]) => (
            <article key={k} className="pilar">
              <p className="eyebrow">{k}</p>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </div>
      <div className="facts facts--4">
        {CIFRAS.map(([v, l]) => (
          <div key={l} className="fact"><p className="fact__value">{v}</p><p className="fact__label">{l}</p></div>
        ))}
      </div>
    </div>
  </section>
);

export default Quien;
