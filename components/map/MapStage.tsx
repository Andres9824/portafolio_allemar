import React, { useEffect, useRef, useState } from 'react';
import maplibregl, { type StyleSpecification } from 'maplibre-gl';
import { MapboxOverlay } from '@deck.gl/mapbox';
import type { Layer } from '@deck.gl/core';
import 'maplibre-gl/dist/maplibre-gl.css';

export type Fondo = 'satelite' | 'mapa';

const SATELITE: StyleSpecification = {
  version: 8,
  sources: {
    esri: {
      type: 'raster',
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Imágenes © Esri, Maxar, Earthstar Geographics',
    },
  },
  layers: [
    { id: 'fondo', type: 'background', paint: { 'background-color': '#0e0f0d' } },
    { id: 'esri', type: 'raster', source: 'esri', paint: { 'raster-saturation': -0.55, 'raster-brightness-max': 0.62, 'raster-contrast': 0.05 } },
  ],
};
const MAPA = 'https://tiles.openfreemap.org/styles/positron';

export interface Vista {
  longitude: number;
  latitude: number;
  zoom: number;
  pitch?: number;
  bearing?: number;
  /** si se da, la cámara encuadra estos límites [[oeste, sur], [este, norte]] */
  limites?: [[number, number], [number, number]];
  /** niveles de zoom extra tras encuadrar los límites */
  ajusteZoom?: number;
}

interface Props {
  vista: Vista;
  capas: Layer[];
  fondo?: Fondo;
  interactivo?: boolean;
  /** grados por segundo de giro lento de la cámara (0 = quieto) */
  giro?: number;
  className?: string;
  /** fracción del ancho reservada a la izquierda (el centro del mapa se corre a la derecha) */
  margenIzq?: number;
  /** recibe la instancia del mapa (para el renderizador de loops) */
  onMapa?: (m: maplibregl.Map) => void;
  getTooltip?: (info: any) => any;
}

const MapStage: React.FC<Props> = ({ vista, capas, fondo = 'satelite', interactivo = true, giro = 0, className, margenIzq = 0, onMapa, getTooltip }) => {
  const nodo = useRef<HTMLDivElement>(null);
  const mapa = useRef<maplibregl.Map | null>(null);
  const overlay = useRef<MapboxOverlay | null>(null);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    if (!nodo.current) return;
    const m = new maplibregl.Map({
      container: nodo.current,
      style: fondo === 'satelite' ? SATELITE : MAPA,
      center: [vista.longitude, vista.latitude],
      zoom: vista.zoom,
      pitch: vista.pitch ?? 0,
      bearing: vista.bearing ?? 0,
      maxPitch: 75,
      interactive: interactivo,
      attributionControl: { compact: true },
      canvasContextAttributes: { preserveDrawingBuffer: true },
      cooperativeGestures: interactivo,
    });
    if (interactivo) m.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
    const o = new MapboxOverlay({ interleaved: false, layers: [], getTooltip });
    m.addControl(o as unknown as maplibregl.IControl);
    mapa.current = m;
    overlay.current = o;
    onMapa?.(m);
    const encuadrar = () => {
      if (!nodo.current) return;
      m.resize();
      const ancho = nodo.current.clientWidth;
      if (margenIzq) m.setPadding({ left: ancho * margenIzq, top: 0, right: 0, bottom: 0 });
      if (vista.limites) {
        m.fitBounds(vista.limites, {
          padding: { top: 90, bottom: 90, left: Math.min(80, ancho / 10), right: Math.min(80, ancho / 10) },
          pitch: vista.pitch ?? 0, bearing: vista.bearing ?? 0, duration: 0,
        });
        if (vista.ajusteZoom) m.setZoom(m.getZoom() + vista.ajusteZoom);
      }
    };
    encuadrar();
    m.once('load', () => { encuadrar(); setListo(true); });
    return () => { m.remove(); mapa.current = null; overlay.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    mapa.current?.setStyle(fondo === 'satelite' ? SATELITE : MAPA);
  }, [fondo]);

  useEffect(() => {
    overlay.current?.setProps({ layers: capas });
  }, [capas, listo]);

  useEffect(() => {
    if (!giro || !mapa.current) return;
    let id = 0, previo = 0;
    const m = mapa.current;
    const paso = (ms: number) => {
      if (previo && !m.isMoving()) m.setBearing(m.getBearing() + ((ms - previo) / 1000) * giro);
      previo = ms;
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [giro, listo]);

  return <div ref={nodo} className={className ?? 'mapstage'} />;
};

export default MapStage;
