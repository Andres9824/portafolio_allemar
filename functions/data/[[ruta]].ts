// Los datos crudos ya no se publican: cualquier /data/* responde 404.
export const onRequest = () =>
  new Response('No encontrado', {
    status: 404,
    headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
  });
