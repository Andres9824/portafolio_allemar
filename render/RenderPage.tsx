/**
 * SOLO DESARROLLO. Página que dibuja una escena a pantalla completa en un instante dado, para que
 * scripts/renderizar.py la capture cuadro por cuadro y arme un loop de video. En el sitio publicado
 * no existe: los visitantes ven el video, nunca los puntos ni los polígonos.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type maplibregl from 'maplibre-gl';
import MapStage from '../components/map/MapStage';
import { fechaHora } from '../components/map/timeline';
import {
  capasOyambaro, capasPoligono, capasYahuarcocha, useOyambaro, usePoligono, useYahuarcocha,
} from '../cases/escenas';

declare global {
  interface Window {
    __render?: { listo: boolean; fijar(frac: number): Promise<{ contador: [string, string][]; reloj: string }> };
  }
}

const esperarCuadros = (n: number) =>
  new Promise<void>((r) => { const paso = (k: number) => (k <= 0 ? r() : requestAnimationFrame(() => paso(k - 1))); paso(n); });

const RenderPage: React.FC<{ id: string }> = ({ id }) => {
  const y = useYahuarcocha();
  const o = useOyambaro();
  const p = usePoligono();
  const escena = id === 'hero' ? 'yahuarcocha' : id;
  const d = escena === 'yahuarcocha' ? y : escena === 'oyambaro' ? o : p;
  const [t, setT] = useState(0);
  const mapa = useRef<maplibregl.Map | null>(null);
  const [cargado, setCargado] = useState(false);

  const { capas, contador } = useMemo(() => {
    if (escena === 'yahuarcocha' && y) {
      const hechas = y.visitas.filter((v) => v.v <= t);
      return {
        capas: capasYahuarcocha(y, t, id === 'hero' ? 3600 : 2400),
        contador: [
          ['Visitas', String(hechas.length)],
          ['Hogares', String(hechas.filter((v) => v.k === 'hogar').length)],
          ['Negocios', String(hechas.filter((v) => v.k === 'negocio').length)],
          ['Brigadistas activos', String(new Set(hechas.filter((v) => t - v.v < 2400).map((v) => v.b)).size)],
        ] as [string, string][],
      };
    }
    if (escena === 'oyambaro' && o) {
      const hechos = o.puntos.filter((v) => v.v <= t);
      return {
        capas: capasOyambaro(o, t),
        contador: [
          ['Puntos censados', String(hechos.length)],
          ['Personas', hechos.reduce((s, v) => s + v.p, 0).toLocaleString('es-EC')],
          ['Viviendas habitadas', String(hechos.filter((v) => v.p > 0).length)],
        ] as [string, string][],
      };
    }
    if (escena === 'poligono-carnico' && p) {
      const hechos = p.geo.features.filter((f: any) => f.properties.v <= t);
      return {
        capas: capasPoligono(p, t),
        contador: [
          ['Predios levantados', `${hechos.length.toLocaleString('es-EC')} / ${p.geo.features.length.toLocaleString('es-EC')}`],
          ['Hectáreas', (hechos.reduce((s: number, f: any) => s + f.properties.area, 0) / 10000).toFixed(0)],
        ] as [string, string][],
      };
    }
    return { capas: [], contador: [] as [string, string][] };
  }, [escena, y, o, p, t, id]);

  const ultimo = useRef({ contador, t, d });
  ultimo.current = { contador, t, d };

  useEffect(() => {
    if (!d || !cargado) return;
    window.__render = {
      listo: true,
      async fijar(frac: number) {
        const dur = ultimo.current.d!.linea.duracion;
        setT(frac * dur);
        await esperarCuadros(2);
        const m = mapa.current;
        if (m && !m.loaded()) await new Promise<void>((r) => m.once('idle', () => r()));
        await esperarCuadros(3);
        return { contador: ultimo.current.contador, reloj: fechaHora(ultimo.current.d!.linea.aReal(frac * dur)) };
      },
    };
  }, [d, cargado]);

  if (!d) return null;
  const vista = id === 'hero' && y ? { ...y.denso, zoom: 16, pitch: 58, bearing: -12 } : d.vista;
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#0b0c0a' }}>
      <style>{'.maplibregl-ctrl-attrib,.maplibregl-ctrl{display:none!important}'}</style>
      <MapStage
        vista={vista}
        capas={capas}
        interactivo={false}
        margenIzq={id === 'hero' ? 0.42 : 0}
        onMapa={(m) => { mapa.current = m; m.once('idle', () => setCargado(true)); }}
      />
    </div>
  );
};

export default RenderPage;
