import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/**
 * Línea de tiempo "comprimida": los huecos largos (noches, días sin campo) se reducen a `maxHueco`
 * segundos para que la animación no pase minutos en blanco. Convierte tiempo real <-> virtual.
 */
export interface Linea {
  duracion: number;
  aVirtual: (real: number) => number;
  aReal: (virtual: number) => number;
}

export function crearLinea(tiempos: number[], maxHueco = 1800): Linea {
  const reales = [...new Set(tiempos.filter((t) => Number.isFinite(t)))].sort((a, b) => a - b);
  const virt: number[] = [0];
  for (let i = 1; i < reales.length; i++) {
    virt.push(virt[i - 1] + Math.min(reales[i] - reales[i - 1], maxHueco));
  }
  const interp = (x: number, xs: number[], ys: number[]) => {
    if (x <= xs[0]) return ys[0] - (xs[0] - x);
    if (x >= xs[xs.length - 1]) return ys[ys.length - 1] + (x - xs[xs.length - 1]);
    let lo = 0, hi = xs.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (xs[m] <= x) lo = m; else hi = m;
    }
    const f = (x - xs[lo]) / (xs[hi] - xs[lo] || 1);
    return ys[lo] + f * (ys[hi] - ys[lo]);
  };
  return {
    duracion: virt[virt.length - 1],
    aVirtual: (r) => interp(r, reales, virt),
    aReal: (v) => interp(v, virt, reales),
  };
}

/** Reproductor: avanza `ahora` (segundos virtuales) para recorrer toda la línea en `segundos` reales. */
export function useReproductor(duracion: number, segundos = 60, auto = true) {
  // ?final en la URL muestra el estado final, en pausa (útil para capturas y miniaturas)
  const final = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('final');
  const [ahora, setAhora] = useState(0);
  const [jugando, setJugando] = useState(auto && !final);
  useEffect(() => { if (final && duracion > 0) setAhora(duracion); }, [final, duracion]);
  const [velocidad, setVelocidad] = useState(1);
  const ultimo = useRef<number | null>(null);
  const fin = duracion + duracion * 0.04;

  useEffect(() => {
    if (!jugando || duracion <= 0) { ultimo.current = null; return; }
    let id = 0;
    const paso = (ms: number) => {
      if (ultimo.current != null) {
        const dt = (ms - ultimo.current) / 1000;
        setAhora((a) => {
          const n = a + (dt * velocidad * duracion) / segundos;
          return n > fin ? 0 : n;
        });
      }
      ultimo.current = ms;
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => { cancelAnimationFrame(id); ultimo.current = null; };
  }, [jugando, velocidad, duracion, segundos, fin]);

  const alternar = useCallback(() => setJugando((j) => !j), []);
  return useMemo(() => ({ ahora, setAhora, jugando, setJugando, alternar, velocidad, setVelocidad, fin }),
    [ahora, jugando, alternar, velocidad, fin]);
}

const fmt = new Intl.DateTimeFormat('es-EC', {
  timeZone: 'America/Guayaquil', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
});
export const fechaHora = (epoch: number) => fmt.format(new Date(epoch * 1000));
