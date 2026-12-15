import { useEffect, useMemo, useState } from 'react';
import { ScatterplotLayer, ColumnLayer, GeoJsonLayer } from '@deck.gl/layers';
import { TripsLayer } from '@deck.gl/geo-layers';
import { crearLinea, type Linea } from '../components/map/timeline';
import type { Vista } from '../components/map/MapStage';

type RGB = [number, number, number];
type RGBA = [number, number, number, number];

export function useJSON<T>(url: string): T | null {
  const [d, setD] = useState<T | null>(null);
  useEffect(() => {
    let vivo = true;
    fetch(url).then((r) => r.json()).then((j) => vivo && setD(j)).catch(() => undefined);
    return () => { vivo = false; };
  }, [url]);
  return d;
}

const percentil = (xs: number[], q: number) => { const o = [...xs].sort((a, b) => a - b); return o[Math.min(o.length - 1, Math.floor(o.length * q))]; };
const encuadre = (lons: number[], lats: number[], q = 0.03): [[number, number], [number, number]] =>
  [[percentil(lons, q), percentil(lats, q)], [percentil(lons, 1 - q), percentil(lats, 1 - q)]];
const mediana = (xs: number[]) => { const o = [...xs].sort((a, b) => a - b); return o[Math.floor(o.length / 2)]; };
const metros = (a: number[], b: number[]) =>
  Math.hypot((a[0] - b[0]) * 111320 * Math.cos((a[1] * Math.PI) / 180), (a[1] - b[1]) * 111320);

const suavizar = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));

export const BRIGADAS: RGB[] = [
  [242, 177, 52], [94, 196, 192], [232, 106, 76], [151, 214, 116], [178, 141, 255], [255, 140, 190],
  [90, 160, 255], [255, 214, 102], [64, 214, 160], [255, 120, 60], [200, 200, 255], [160, 230, 230], [240, 160, 120],
];

/* ------------------------------------------------------------------ Yahuarcocha */
export interface Visita { t: number; lon: number; lat: number; b: number; k: 'hogar' | 'negocio'; r: string; a?: string }

export const COLOR_RESULTADO: Record<string, RGB> = {
  efectiva: [255, 214, 120], rechazo: [235, 87, 87], ausente: [150, 150, 150],
};

export function useYahuarcocha() {
  const visitas = useJSON<Visita[]>('/data/yahuarcocha_visitas.json');
  return useMemo(() => {
    if (!visitas) return null;
    const linea = crearLinea(visitas.map((v) => v.t), 1500);
    const conV = visitas.map((v) => ({ ...v, v: linea.aVirtual(v.t) }));
    const grupos = new Map<string, typeof conV>();
    for (const v of conV) {
      const dia = new Date((v.t - 5 * 3600) * 1000).toISOString().slice(0, 10);
      const k = `${v.b}|${dia}`;
      if (!grupos.has(k)) grupos.set(k, []);
      grupos.get(k)!.push(v);
    }
    // Se corta el recorrido cuando hay un salto mayor a 500 m (traslado en vehículo o GPS errado).
    const recorridos: { b: number; path: number[][]; ts: number[] }[] = [];
    for (const g of grupos.values()) {
      let actual = { b: g[0].b, path: [] as number[][], ts: [] as number[] };
      for (const v of g) {
        const p = [v.lon, v.lat];
        if (actual.path.length && metros(actual.path[actual.path.length - 1], p) > 500) {
          if (actual.path.length > 1) recorridos.push(actual);
          actual = { b: v.b, path: [], ts: [] };
        }
        actual.path.push(p); actual.ts.push(v.v);
      }
      if (actual.path.length > 1) recorridos.push(actual);
    }
    const vista: Vista = { longitude: mediana(conV.map((v) => v.lon)), latitude: mediana(conV.map((v) => v.lat)) - 0.0012, zoom: 15.4, pitch: 42, bearing: -12, ajusteZoom: 0.95,
      limites: encuadre(conV.map((v) => v.lon), conV.map((v) => v.lat)) };
    // celda de ~400 m con más visitas: centro del fondo animado de la portada
    const celdas = new Map<string, { n: number; lon: number; lat: number }>();
    for (const v of conV) {
      const k = `${Math.round(v.lon / 0.0036)}|${Math.round(v.lat / 0.0036)}`;
      const c = celdas.get(k) ?? { n: 0, lon: 0, lat: 0 };
      c.n++; c.lon += v.lon; c.lat += v.lat; celdas.set(k, c);
    }
    const top = [...celdas.values()].sort((a, b) => b.n - a.n)[0];
    const denso = { longitude: top.lon / top.n, latitude: top.lat / top.n };
    return { visitas: conV, recorridos, linea, vista, denso };
  }, [visitas]);
}

export function capasYahuarcocha(d: NonNullable<ReturnType<typeof useYahuarcocha>>, ahora: number, estela = 2400) {
  return [
    new TripsLayer({
      id: 'recorridos', data: d.recorridos, getPath: (r: any) => r.path, getTimestamps: (r: any) => r.ts,
      getColor: (r: any) => BRIGADAS[r.b % BRIGADAS.length], currentTime: ahora, trailLength: estela,
      widthMinPixels: 4, capRounded: true, jointRounded: true, fadeTrail: true, opacity: 0.95,
    }),
    new ScatterplotLayer({
      id: 'visitas', data: d.visitas, getPosition: (v: any) => [v.lon, v.lat],
      getRadius: (v: any) => { const e = ahora - v.v; return e < 0 ? 0 : 9 + 30 * Math.max(0, 1 - e / 900); },
      getFillColor: (v: any): RGBA => {
        const e = ahora - v.v;
        const c = v.k === 'negocio' && v.r === 'efectiva' ? [94, 214, 200] : COLOR_RESULTADO[v.r];
        return [c[0], c[1], c[2], e < 0 ? 0 : 230];
      },
      getLineColor: [15, 15, 15, 200], lineWidthMinPixels: 1, stroked: true, radiusUnits: 'meters', radiusMinPixels: 2.5,
      pickable: true, updateTriggers: { getRadius: ahora, getFillColor: ahora },
    }),
  ];
}

/* ------------------------------------------------------------------ Oyambaro */
export interface PuntoOy { t: number; lon: number; lat: number; p: number; r: string; u: string; m: number }

export function useOyambaro() {
  const puntos = useJSON<PuntoOy[]>('/data/oyambaro_puntos.json');
  return useMemo(() => {
    if (!puntos) return null;
    const linea = crearLinea(puntos.map((p) => p.t), 1500);
    const conV = puntos.map((p) => ({ ...p, v: linea.aVirtual(p.t) }));
    const vista: Vista = { longitude: mediana(conV.map((v) => v.lon)), latitude: mediana(conV.map((v) => v.lat)) - 0.0025, zoom: 15.2, pitch: 58, bearing: -25, ajusteZoom: 1.0,
      limites: encuadre(conV.map((v) => v.lon), conV.map((v) => v.lat), 0.01) };
    return { puntos: conV, linea, vista };
  }, [puntos]);
}

const rampa = (p: number): RGB => {
  const c: RGB[] = [[255, 230, 160], [255, 170, 80], [235, 100, 60], [190, 40, 70]];
  const i = Math.min(c.length - 1, Math.floor((p - 1) / 2));
  return c[Math.max(0, i)];
};

export function capasOyambaro(d: NonNullable<ReturnType<typeof useOyambaro>>, ahora: number) {
  const conGente = d.puntos.filter((p) => p.p > 0);
  const sin = d.puntos.filter((p) => p.p === 0);
  return [
    new ScatterplotLayer({
      id: 'sin-personas', data: sin, getPosition: (v: any) => [v.lon, v.lat], radiusUnits: 'meters',
      getRadius: 5, getFillColor: (v: any): RGBA => [170, 200, 170, ahora >= v.v ? 140 : 0],
      updateTriggers: { getFillColor: ahora },
    }),
    new ColumnLayer({
      id: 'barras', data: conGente, getPosition: (v: any) => [v.lon, v.lat], diskResolution: 12, radius: 6,
      extruded: true, elevationScale: 1, pickable: true,
      getElevation: (v: any) => v.p * 14 * suavizar((ahora - v.v) / 700),
      getFillColor: (v: any): RGBA => { const c = rampa(v.p); return [c[0], c[1], c[2], ahora >= v.v ? 235 : 0]; },
      material: { ambient: 0.55, diffuse: 0.6, shininess: 24 },
      updateTriggers: { getElevation: ahora, getFillColor: ahora },
    }),
  ];
}

/* ------------------------------------------------------------------ Polígono cárnico */
export const COLOR_USO: Record<string, RGB> = {
  Residencial: [242, 177, 52],
  Agropecuario: [120, 200, 90],
  Mixto: [235, 120, 70],
  'Sin uso evidente': [150, 150, 140],
  Equipamiento: [90, 160, 255],
  'Comercio y servicios': [220, 90, 160],
  'Otro / no aplica': [100, 100, 100],
};

export function usePoligono() {
  const g = useJSON<any>('/data/poligono_carnico_predios.geojson');
  return useMemo(() => {
    if (!g) return null;
    const linea = crearLinea(g.features.map((f: any) => f.properties.t), 1200);
    for (const f of g.features) f.properties.v = linea.aVirtual(f.properties.t);
    let minx = 180, miny = 90, maxx = -180, maxy = -90;
    for (const f of g.features) {
      const anillo = f.geometry.type === 'Polygon' ? f.geometry.coordinates[0] : f.geometry.coordinates[0][0];
      for (const [x, y] of anillo) { minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); }
    }
    const vista: Vista = { longitude: (minx + maxx) / 2, latitude: (miny + maxy) / 2 - 0.002, zoom: 14.4, pitch: 40, bearing: 10,
      limites: [[minx, miny], [maxx, maxy]] };
    return { geo: g, linea, vista };
  }, [g]);
}

export function capasPoligono(d: NonNullable<ReturnType<typeof usePoligono>>, ahora: number) {
  return [
    new GeoJsonLayer({
      id: 'predios', data: d.geo, stroked: true, filled: true, pickable: true, lineWidthMinPixels: 0.6,
      getLineColor: (f: any): RGBA => (ahora >= f.properties.v ? [20, 20, 20, 160] : [255, 255, 255, 70]),
      getFillColor: (f: any): RGBA => {
        const e = ahora - f.properties.v;
        if (e < 0) return [255, 255, 255, 8];
        const c = COLOR_USO[f.properties.uso] ?? [120, 120, 120];
        const k = Math.max(0, 1 - e / 500);
        return [c[0] + (255 - c[0]) * k, c[1] + (255 - c[1]) * k, c[2] + (255 - c[2]) * k, 215];
      },
      updateTriggers: { getFillColor: ahora, getLineColor: ahora },
    }),
  ];
}

export type { Linea };
