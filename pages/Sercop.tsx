import React, { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, Moon } from 'lucide-react';
import { ir } from '../lib/router';

type Estado = { online: boolean; url: string | null } | null;

const EJEMPLOS = [
  '¿Cuánto contrató el GAD de Ibarra en 2025 y en qué rubros?',
  '¿Qué proveedores ganaron más contratos de medicinas entre 2020 y 2024?',
  'Muéstrame la evolución anual del monto adjudicado por régimen de contratación.',
  'Busca procesos de mantenimiento vial en Imbabura y resume los más grandes.',
];

const Sercop: React.FC = () => {
  const [estado, setEstado] = useState<Estado>(null);

  useEffect(() => {
    let vivo = true;
    const revisar = () =>
      fetch('/api/sercop').then((r) => r.json()).then((e) => vivo && setEstado(e)).catch(() => vivo && setEstado({ online: false, url: null }));
    revisar();
    const id = window.setInterval(revisar, 60000);
    return () => { vivo = false; window.clearInterval(id); };
  }, []);

  return (
    <main className="sercop">
      <div className="wrap">
        <a href="/#herramientas" className="caso__volver mono" onClick={(e) => ir('/#herramientas', e)}>
          <ArrowLeft size={14} /> Herramientas
        </a>
        <p className="eyebrow">Datos abiertos OCDS · 2015–2026</p>
        <h1 className="caso__titulo">Agente SERCOP</h1>
        <p className="caso__lede">
          Pregunta en lenguaje natural sobre 2,8 millones de procesos de contratación pública del Ecuador,
          75 mil proveedores y 4.500 entidades. El agente consulta la base, busca procesos y arma gráficos por ti.
        </p>
      </div>

      {estado === null && <div className="sercop__panel mono">Comprobando si el agente está en línea…</div>}

      {estado?.online && estado.url && (
        <div className="sercop__app">
          <div className="sercop__barra mono">
            <span className="punto punto--on" /> En línea
            <a href={estado.url} target="_blank" rel="noreferrer">Abrir en pantalla completa <ExternalLink size={13} /></a>
          </div>
          <iframe src={estado.url} title="Agente SERCOP" allow="clipboard-write" />
        </div>
      )}

      {estado && !estado.online && (
        <div className="sercop__panel sercop__panel--fuera">
          <Moon size={30} />
          <h2>Regresaremos pronto</h2>
          <p>
            El agente corre en un servidor propio que ahora mismo está apagado. Vuelve a intentarlo más tarde:
            esta página se actualiza sola cuando vuelva a estar en línea.
          </p>
          <p className="eyebrow">Mientras tanto, estas son preguntas que puede responder</p>
          <ul className="bullets">{EJEMPLOS.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}

      <div className="wrap caso__cuerpo">
        <section>
          <h2>Cómo funciona</h2>
          <ul className="bullets">
            <li>Una canalización ETL lee los archivos OCDS publicados por el SERCOP, los aplana a Parquet y arma una base DuckDB deduplicada por proceso.</li>
            <li>Un buscador de texto completo (SQLite FTS5, BM25) permite encontrar procesos por objeto, entidad o código.</li>
            <li>El agente (modelo DeepSeek) usa herramientas: SQL de solo lectura, búsqueda, ficha de proceso y generación de gráficos.</li>
            <li>Uso público con límites por visitante y un cupo diario, para mantener el costo controlado.</li>
          </ul>
        </section>
        <aside className="privacidad">
          <p>Fuente: datos abiertos de contratación pública del SERCOP (estándar OCDS). Las ínfimas cuantías no forman parte del conjunto publicado. Las respuestas del agente pueden contener errores: verifica las cifras importantes en el portal oficial.</p>
        </aside>
      </div>
    </main>
  );
};

export default Sercop;
