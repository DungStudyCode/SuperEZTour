import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig(() => {
  return {
    plugins: [
      react(),
      {
        name: 'unified-admin-slash-redirect',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url === '/admin') {
              res.statusCode = 308;
              res.setHeader('Location', '/admin/');
              res.end();
              return;
            }
            next();
          });
        },
      },
    ],
    optimizeDeps: {
      exclude: ['maplibre-gl'],
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('/node_modules/three/')) return 'vendor-three';
            if (id.includes('/node_modules/gsap/') || id.includes('/node_modules/lenis/')) return 'vendor-motion';
            if (
              id.includes('/node_modules/react/') ||
              id.includes('/node_modules/react-dom/') ||
              id.includes('/node_modules/react-router') ||
              id.includes('/node_modules/@remix-run/') ||
              id.includes('/node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      host: '127.0.0.1',
      port: 3000,
      strictPort: true,
      open: false,
      proxy: {
        '^/api/health(?:/|$)': {
          target: 'http://127.0.0.1:3103',
          rewrite: (requestPath) => requestPath.replace(/^\/api/, ''),
        },
        '^/api(?:/|$)': {
          target: 'http://127.0.0.1:3103',
        },
        '^/admin(?:/|$)': {
          target: 'http://127.0.0.1:4302',
          ws: true,
        },
      },
    },
  };
});
