import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import LoopMapa from '../components/LoopMapa';
import { ir } from '../lib/router';
import { CASOS } from './contenido';
import yahuarcocha from './resumenes/yahuarcocha.json';
import poligono from './resumenes/poligono-carnico.json';
import oyambaro from './resumenes/oyambaro.json';

const RESUMENES: Record<string, any> = { yahuarcocha, 'poligono-carnico': poligono, oyambaro };

const Barras: React.FC<{ datos: Record<string, number>; titulo: string }> = ({ datos, titulo }) => {
  const filas = Object.entries(datos) as [string, number][];
  const total = filas.reduce((a, [, b]) => a + b, 0) || 1;
  const max = Math.max(...filas.map(([, v]) => v), 1);
  return (
    <figure className="barras">
      <figcaption className="eyebrow">{titulo}</figcaption>
      {filas.map(([k, v]) => (
        <div key={k} className="barras__fila">
          <span className="barras__k">{k}</span>
          <span className="barras__barra"><i style={{ width: `${(v / max) * 100}%` }} /></span>
          <span className="barras__v mono">{v} · {Math.round((v / total) * 100)}%</span>
        </div>
      ))}
    </figure>
  );
};

const CasoPage: React.FC<{ id: string }> = ({ id }) => {
  const caso = CASOS.find((c) => c.id === id);
  const resumen = caso ? RESUMENES[caso.id] : null;
  if (!caso) return <main className="caso"><div className="wrap"><p>Caso no encontrado.</p></div></main>;

  return (
    <main className="caso">
      <div className="wrap">
        <a href="/#territorio" className="caso__volver mono" onClick={(e) => ir('/#territorio', e)}>
          <ArrowLeft size={14} /> Territorio
        </a>
        <p className="eyebrow caso__eyebrow">{caso.lugar} · {caso.fecha}</p>
        <h1 className="caso__titulo">{caso.titulo}</h1>
        <p className="caso__lede">{caso.lede}</p>
      </div>

      <LoopMapa id={id} className="caso__mapa loop" leyenda={caso.leyenda} />

      <div className="wrap caso__cuerpo">
        <section>
          <h2>Qué se hizo</h2>
          {caso.que.map((t) => <p key={t}>{t}</p>)}
        </section>
        <section>
          <h2>Cómo se construyó</h2>
          <ul className="bullets">{caso.como.map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="tags">{caso.stack.map((t) => <span key={t} className="tag">{t}</span>)}</div>
        </section>
        {resumen && caso.graficos(resumen).map(([titulo, datos]) => <Barras key={titulo} titulo={titulo} datos={datos} />)}
        <aside className="privacidad">
          <ShieldCheck size={18} />
          <p>
            La animación es una pieza visual pre-renderizada: el sitio no publica los puntos ni los polígonos.
            Antes de animarlos se anonimizaron (sin nombres, teléfonos, claves catastrales ni fotografías; viviendas
            y negocios desplazados al azar entre 12 y 25 m; brigadistas identificados solo por color).
            {caso.privacidad ? ` ${caso.privacidad}` : ''}
          </p>
        </aside>
      </div>
    </main>
  );
};

export default CasoPage;
