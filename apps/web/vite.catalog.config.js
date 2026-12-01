import { defineConfig, mergeConfig } from 'vite';
import baseConfig from './vite.config.js';

export default defineConfig(env => mergeConfig(baseConfig(env), {
  server: {
    port: 4320,
    strictPort: true,
    proxy: {
      '^/api/v1/catalog(?:/|$)': {
        target: process.env.CATALOG_DEV_TARGET || 'http://127.0.0.1:4319',
      },
    },
  },
}));
