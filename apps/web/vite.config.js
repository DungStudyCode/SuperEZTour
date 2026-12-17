import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);

function resolveProxyTarget(envValue, fallback) {
  const raw = envValue?.trim() || fallback;
  const parsed = new URL(raw);
  const isLoopback = LOOPBACK_HOSTS.has(parsed.hostname);
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLoopback)) {
    throw new Error(`Invalid proxy target origin (must be loopback http or https): ${raw}`);
  }
  return parsed.origin;
}

// https://vitejs.dev/config/
export default defineConfig(() => {
  const webPort = Number(process.env.SUPEREZ_WEB_PORT || 3000);
  const apiTarget = resolveProxyTarget(process.env.SUPEREZ_API_ORIGIN, 'http://127.0.0.1:3103');
  const adminTarget = resolveProxyTarget(process.env.SUPEREZ_ADMIN_ORIGIN, 'http://127.0.0.1:4302');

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
            if (req.url === '/__dev/blog-draft-preview.json') {
              const draftPath = path.resolve(__dirname, '../api/data/blog/da-nang-articles.json');
              if (fs.existsSync(draftPath)) {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.setHeader('Cache-Control', 'no-store');
                res.setHeader('X-Robots-Tag', 'noindex, nofollow');
                res.end(fs.readFileSync(draftPath, 'utf8'));
                return;
              }
            }
            next();
          });
        },
      },
    ],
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
            if (id.includes('/node_modules/gsap/')) return 'vendor-gsap';
            if (id.includes('/node_modules/lenis/')) return 'vendor-lenis';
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
      port: Number.isInteger(webPort) && webPort > 0 ? webPort : 3000,
      strictPort: true,
      open: false,
      proxy: {
        '^/api/health(?:/|$)': {
          target: apiTarget,
          rewrite: (requestPath) => requestPath.replace(/^\/api/, ''),
        },
        '^/api(?:/|$)': {
          target: apiTarget,
        },
        '^/admin(?:/|$)': {
          target: adminTarget,
          ws: true,
        },
      },
    },
  };
});
