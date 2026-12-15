// Cloudflare Pages Function: dice si el Agente SERCOP (que corre en la PC de Andrés detrás de un túnel)
// está disponible ahora. El script publicar_portafolio.ps1 guarda la URL vigente del túnel en KV.
interface Env { SERCOP: KVNamespace }

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const url = await env.SERCOP.get('url');
  let online = false;
  if (url) {
    try {
      const r = await fetch(`${url}/api/estado`, { signal: AbortSignal.timeout(4000), cf: { cacheTtl: 0 } } as RequestInit);
      if (r.ok) {
        const e = (await r.json()) as { datos?: boolean; deepseek?: boolean };
        online = Boolean(e.datos && e.deepseek);
      }
    } catch {
      online = false;
    }
  }
  return Response.json({ online, url: online ? url : null }, { headers: { 'Cache-Control': 'no-store' } });
};
