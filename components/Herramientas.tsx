import React from 'react';
import { ArrowUpRight, Bot, Receipt } from 'lucide-react';
import { ir } from '../lib/router';
import SectionHead from './SectionHead';

const Herramientas: React.FC = () => (
  <section id="herramientas" className="section section--deep">
    <div className="wrap">
      <SectionHead num="03 — Herramientas" title="Para usar, no solo para ver"
        intro="Herramientas y productos que construí con IA y que hoy funcionan en el mundo real." />
      <div className="tools">
        <article className="tool">
          <Bot size={26} />
          <p className="eyebrow">Abierto al público</p>
          <h3>Agente SERCOP</h3>
          <p>
            Pregúntale en lenguaje natural sobre 2,8 millones de procesos de contratación pública del Ecuador
            (2015–2026, datos abiertos OCDS). El agente escribe y ejecuta las consultas, busca procesos y arma gráficos.
          </p>
          <div className="tags">{['DeepSeek', 'DuckDB', 'FastAPI', 'SQLite FTS5', 'OCDS'].map((t) => <span key={t} className="tag">{t}</span>)}</div>
          <a href="/herramientas/sercop" className="btn btn--solid" onClick={(e) => ir('/herramientas/sercop', e)}>
            Hacer una pregunta <ArrowUpRight size={15} />
          </a>
        </article>
        <article className="tool">
          <Receipt size={26} />
          <p className="eyebrow">Producto · En uso en Pizzería Los Leños</p>
          <h3>PizzaPOS</h3>
          <p>
            Punto de venta para restaurantes en Ecuador: caja, comandas a cocina, inventario, reportes y
            facturación electrónica del SRI integrada, sin mensualidades por licencia.
          </p>
          <div className="tags">{['FastAPI', 'SQLite', 'SRI · firma XAdES', 'PyInstaller'].map((t) => <span key={t} className="tag">{t}</span>)}</div>
          <a href="/herramientas/pos" className="btn btn--ghost" onClick={(e) => ir('/herramientas/pos', e)}>
            Conocer el producto <ArrowUpRight size={15} />
          </a>
        </article>
      </div>
    </div>
  </section>
);

export default Herramientas;
