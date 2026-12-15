import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Solo en desarrollo: sirve /data/* desde datos_render/ para renderizar los loops. Nunca se publica. */
const datosRender = (): Plugin => ({
  name: 'datos-render',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/data', (req, res, next) => {
      const archivo = path.join(__dirname, 'datos_render', decodeURIComponent((req.url || '').split('?')[0]));
      if (!archivo.startsWith(path.join(__dirname, 'datos_render')) || !fs.existsSync(archivo)) return next();
      res.setHeader('Content-Type', 'application/json');
      fs.createReadStream(archivo).pipe(res);
    });
  },
});

export default defineConfig(() => {
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), datosRender()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
