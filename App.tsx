import React, { Suspense, lazy, useEffect } from 'react';
import Header from './components/Header';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Education from './components/Education';
import Contact from './components/Contact';
import Quien from './components/Quien';
import Territorio from './components/Territorio';
import Herramientas from './components/Herramientas';
import { useRuta } from './lib/router';

import Espiral from './components/Espiral';
const CasoPage = lazy(() => import('./cases/CasoPage'));
const Sercop = lazy(() => import('./pages/Sercop'));
const Pos = lazy(() => import('./pages/Pos'));
// Solo en desarrollo: escenas para renderizar los loops (no existe en el sitio publicado)
const RenderPage = import.meta.env.DEV ? lazy(() => import('./render/RenderPage')) : null;

const Inicio: React.FC = () => {
  useEffect(() => {
    const ancla = window.location.hash.slice(1);
    if (ancla) requestAnimationFrame(() => document.getElementById(ancla)?.scrollIntoView());
  }, []);
  return (
    <main>
      <Espiral />
      <Quien />
      <Territorio />
      <Herramientas />
      <Experience />
      <Projects />
      <Skills />
      <Education />
      <Contact />
    </main>
  );
};

const App: React.FC = () => {
  const ruta = useRuta();
  let pagina: React.ReactNode = <Inicio />;
  const render = /^\/render\/([\w-]+)/.exec(ruta);
  if (RenderPage && render) {
    return <Suspense fallback={null}><RenderPage id={render[1]} /></Suspense>;
  }
  const caso = /^\/territorio\/([\w-]+)/.exec(ruta);
  if (caso) pagina = <CasoPage id={caso[1]} />;
  else if (ruta.startsWith('/herramientas/sercop')) pagina = <Sercop />;
  else if (ruta.startsWith('/herramientas/pos')) pagina = <Pos />;

  return (
    <>
      <Header />
      <Suspense fallback={<main className="cargando mono">Cargando…</main>}>{pagina}</Suspense>
    </>
  );
};

export default App;
