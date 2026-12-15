import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ir } from '../lib/router';

/**
 * Portada: espiral 3D de proyectos que gira con el scroll.
 * La sección es alta y su contenido queda fijo (sticky); el avance del scroll dentro de ella hace girar
 * y bajar la hélice. Cada tarjeta es un loop pre-renderizado o una pieza tipográfica: nada interactivo
 * ni datos crudos.
 */
interface Pieza {
  id: string;
  tipo: string;
  titulo: string;
  linea: string;
  href: string;
  video?: string;
  imagen?: string;
  arte?: { fondo: string; texto: string; marca: string };
}

const PIEZAS: Pieza[] = [
  { id: 'yahuarcocha', tipo: 'Territorio · Encuestas', titulo: 'Yahuarcocha', linea: '519 visitas georreferenciadas en seis días de campo.', href: '/territorio/yahuarcocha', video: 'yahuarcocha' },
  { id: 'poligono-carnico', tipo: 'Territorio · Predios', titulo: 'Polígono cárnico', linea: '1.578 lotes levantados en tres jornadas.', href: '/territorio/poligono-carnico', video: 'poligono-carnico' },
  { id: 'oyambaro', tipo: 'Territorio · Censo', titulo: 'Oyambaro', linea: '772 personas censadas para diseñar el alcantarillado.', href: '/territorio/oyambaro', video: 'oyambaro' },
  { id: 'sercop', tipo: 'Herramienta · IA', titulo: 'Agente SERCOP', linea: 'Pregúntale a 2,8 millones de compras públicas.', href: '/herramientas/sercop', imagen: '/media/sercop.jpg' },
  { id: 'pos', tipo: 'Producto', titulo: 'PizzaPOS', linea: 'Vende, cobra y factura con el SRI en un solo lugar.', href: '/herramientas/pos',
    arte: { fondo: '#b5532f', texto: '#f7f4ee', marca: 'POS' } },
  { id: 'colusion', tipo: 'Investigación', titulo: 'Colusión en compras públicas', linea: 'Detección de patrones con machine learning.', href: '/#proyectos',
    arte: { fondo: '#1c1b19', texto: '#e08a64', marca: 'ML' } },
  { id: 'pobreza', tipo: 'Investigación · 1.er lugar', titulo: 'Pobreza y machine learning', linea: 'FLACSO Ecuador, 2024.', href: '/#proyectos',
    arte: { fondo: '#e9e2d4', texto: '#1c1b19', marca: 'IA' } },
];

const PASO_GRADOS = 34;
const PASO_Y = 74;

const Tarjeta: React.FC<{ p: Pieza; cerca: boolean }> = ({ p, cerca }) => {
  if (p.video) {
    return cerca ? (
      <video src={`/media/${p.video}.mp4`} poster={`/media/${p.video}.jpg`} autoPlay muted loop playsInline
        disablePictureInPicture controls={false} tabIndex={-1} aria-hidden="true" />
    ) : <img src={`/media/${p.video}.jpg`} alt="" draggable={false} />;
  }
  if (p.imagen) return <img src={p.imagen} alt="" draggable={false} />;
  const a = p.arte!;
  return (
    <div className="espiral__arte" style={{ background: a.fondo, color: a.texto }}>
      <span className="espiral__marca">{a.marca}</span>
      <span className="espiral__arte-t">{p.titulo}</span>
    </div>
  );
};

const Espiral: React.FC = () => {
  const seccion = useRef<HTMLElement>(null);
  const objetivo = useRef(0);
  const [a, setA] = useState(0);
  const [radio, setRadio] = useState(440);
  const n = PIEZAS.length;

  useEffect(() => {
    const medir = () => setRadio(window.innerWidth < 820 ? 200 : Math.min(380, window.innerWidth * 0.24));
    const leer = () => {
      const s = seccion.current;
      if (!s) return;
      const total = s.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, (window.scrollY - s.offsetTop) / (total || 1)));
      objetivo.current = p * (n - 1);
    };
    medir(); leer();
    window.addEventListener('scroll', leer, { passive: true });
    window.addEventListener('resize', medir);
    let raf = 0;
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const paso = () => {
      setA((x) => {
        const d = objetivo.current - x;
        return Math.abs(d) < 0.0005 ? objetivo.current : x + d * (reducir ? 1 : 0.09);
      });
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => { window.removeEventListener('scroll', leer); window.removeEventListener('resize', medir); cancelAnimationFrame(raf); };
  }, [n]);

  const irA = (i: number) => {
    const s = seccion.current;
    if (!s) return;
    const total = s.offsetHeight - window.innerHeight;
    window.scrollTo({ top: s.offsetTop + (i / (n - 1)) * total, behavior: 'smooth' });
  };
  const activo = Math.round(a);

  return (
    <section id="inicio" ref={seccion} className="espiral" style={{ height: `${100 + (n - 1) * 55}vh` }}>
      <div className="espiral__fijo">
        <div className="wrap espiral__texto">
          <p className="espiral__intro">
            <strong>Andrés Lema</strong> — economista. Diseño levantamientos georreferenciados, construyo las
            herramientas con las que se hacen y convierto lo recogido en decisiones sobre el territorio.
          </p>
          <p className="espiral__anio mono">© 2024—26</p>
          <h1 className="espiral__titulo">
            Del recorrido en campo
            <em>a la decisión.</em>
          </h1>
        </div>

        <div className="espiral__escena" aria-hidden="true">
          <div className="espiral__helice" style={{ ['--radio' as string]: `${radio}px` }}>
            {PIEZAS.map((p, i) => {
              const d = i - a;
              const ang = d * PASO_GRADOS;
              const frente = Math.cos((ang * Math.PI) / 180);
              const op = Math.max(0, Math.min(1, 1.25 - Math.abs(d) / 3));
              return (
                <button
                  key={p.id}
                  className={`espiral__tarjeta ${i === activo ? 'is-activa' : ''}`}
                  tabIndex={-1}
                  style={{
                    transform: `translate(-50%, -50%) translateY(${d * PASO_Y}px) rotateY(${ang}deg) translateZ(${radio}px)`,
                    opacity: op,
                    filter: `brightness(${0.55 + 0.45 * Math.max(0, frente)})`,
                    zIndex: Math.round(100 - Math.abs(d) * 10),
                    pointerEvents: op > 0.3 ? 'auto' : 'none',
                  }}
                  onClick={(e) => (i === activo ? ir(p.href, e) : irA(i))}
                >
                  <Tarjeta p={p} cerca={Math.abs(d) < 2.5} />
                </button>
              );
            })}
          </div>
        </div>

        <nav className="espiral__indice" aria-label="Proyectos">
          {PIEZAS.map((p, i) => (
            i === activo ? (
              <a key={p.id} href={p.href} className="espiral__item is-activo" onClick={(e) => ir(p.href, e)}>
                <span className="eyebrow">{p.tipo}</span>
                <strong>{p.titulo}</strong>
                <span>{p.linea}</span>
                <span className="espiral__ver mono">Ver <ArrowUpRight size={13} /></span>
              </a>
            ) : (
              <button key={p.id} className="espiral__item" onClick={() => irA(i)}
                style={{ opacity: Math.max(0.15, 1 - Math.abs(i - a) * 0.22) }}>
                <span className="eyebrow">{p.tipo}</span>
                <strong>{p.titulo}</strong>
              </button>
            )
          ))}
        </nav>

        <div className="espiral__pie wrap mono">
          <span>© 2026 Andrés Lema</span>
          <span>Haz scroll para recorrer</span>
          <span>Quito, EC — disponible para proyectos</span>
        </div>
      </div>
    </section>
  );
};

export default Espiral;
