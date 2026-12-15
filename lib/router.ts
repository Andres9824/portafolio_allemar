import { useEffect, useState } from 'react';

/** Enrutador mínimo con history API (Cloudflare Pages sirve index.html en cualquier ruta). */
export function useRuta(): string {
  const [ruta, setRuta] = useState(() => window.location.pathname);
  useEffect(() => {
    const cambiar = () => setRuta(window.location.pathname);
    window.addEventListener('popstate', cambiar);
    return () => window.removeEventListener('popstate', cambiar);
  }, []);
  return ruta;
}

export function ir(href: string, ev?: { preventDefault(): void; metaKey?: boolean; ctrlKey?: boolean }) {
  if (ev && (ev.metaKey || ev.ctrlKey)) return;
  ev?.preventDefault();
  const [ruta, ancla] = href.split('#');
  if (ruta && ruta !== window.location.pathname) {
    window.history.pushState({}, '', href);
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo(0, 0);
  }
  if (ancla) {
    requestAnimationFrame(() => document.getElementById(ancla)?.scrollIntoView({ behavior: 'smooth' }));
  }
}
