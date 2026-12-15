import React, { useEffect, useRef, useState } from 'react';

/**
 * Loop animado de un mapa (video pre-renderizado, sin controles ni interacción).
 * El sitio nunca descarga los puntos o polígonos: solo este video y una serie de contadores agregados.
 */
interface Serie { fps: number; cada: number; cuadros: { c: [string, string][]; r: string }[] }

interface Props {
  id: string;
  className?: string;
  conContador?: boolean;
  leyenda?: [string, string][];
}

const LoopMapa: React.FC<Props> = ({ id, className, conContador = true, leyenda }) => {
  const video = useRef<HTMLVideoElement>(null);
  const [serie, setSerie] = useState<Serie | null>(null);
  const [i, setI] = useState(0);
  const [avance, setAvance] = useState(0);

  useEffect(() => {
    if (!conContador) return;
    fetch(`/media/${id}.json`).then((r) => r.json()).then(setSerie).catch(() => undefined);
  }, [id, conContador]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let raf = 0;
    const paso = () => {
      if (serie && v.duration) {
        const k = Math.min(serie.cuadros.length - 1, Math.floor((v.currentTime * serie.fps) / serie.cada));
        setI(k);
        setAvance(v.currentTime / v.duration);
      }
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    // respeta "reducir movimiento": muestra el estado final quieto
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      v.pause();
      v.addEventListener('loadedmetadata', () => { v.currentTime = v.duration - 0.1; }, { once: true });
    }
    return () => cancelAnimationFrame(raf);
  }, [serie]);

  const actual = serie?.cuadros[i];
  return (
    <div className={className ?? 'loop'} onContextMenu={(e) => e.preventDefault()}>
      <video
        ref={video}
        src={`/media/${id}.mp4`}
        poster={`/media/${id}.jpg`}
        autoPlay
        muted
        loop
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        controls={false}
        preload="auto"
        tabIndex={-1}
        aria-hidden="true"
      />
      {conContador && actual && (
        <>
          <div className="contador">
            {actual.c.map(([k, v]) => (
              <div key={k}><p className="contador__v">{v}</p><p className="contador__k mono">{k}</p></div>
            ))}
          </div>
          <div className="loop__reloj mono">
            <span>{actual.r}</span>
            <i style={{ transform: `scaleX(${avance})` }} />
          </div>
        </>
      )}
      {leyenda && (
        <ul className="leyenda">
          {leyenda.map(([k, c]) => <li key={k}><i style={{ background: c }} />{k}</li>)}
        </ul>
      )}
    </div>
  );
};

export default LoopMapa;
