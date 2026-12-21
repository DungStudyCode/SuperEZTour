import { defineConfig, mergeConfig } from 'vite';

export default defineConfig(async (environment) => {
  const app = process.env.SUPEREZ_INTERNAL_APP;
  const proof = process.env.SUPEREZ_LOCAL_GATEWAY_PROOF;
  if (!['web', 'admin'].includes(app) || !/^[a-f0-9]{64}$/.test(proof ?? '')) {
    throw new Error('Use scripts/local/start-development.ps1');
  }
  const config = app === 'web'
    ? (await import('../../apps/web/vite.config.js')).default
    : (await import('../../apps/admin/vite.config.ts')).default;
  const resolved = typeof config === 'function' ? await config(environment) : config;
  const shared = mergeConfig(resolved, {
    plugins: [{
      name: 'shared-local-gateway',
      enforce: 'pre',
      configureServer(server) {
        server.middlewares.use((request, response, next) => {
          if (request.headers['x-superez-local-gateway'] === proof &&
              !/^\/api(?:\/|$)/.test(request.url ?? '')) return next();
          response.writeHead(403).end();
        });
      },
    }],
    server: {
      // The shared Vite config bundles both imports. Only Admin consumes API schemas.
      ...(app === 'web' && {watch: {ignored: ['**/apps/api/**', '**/apps/admin/**']}}),
      hmr: { protocol: 'wss', host: 'localhost', clientPort: 3443, path: '__hmr' },
    },
  });
  delete shared.server.proxy;
  return shared;
});
