import {defineConfig} from '@playwright/test';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const root = join(tmpdir(), 'superez-ui');
// Workers re-import this config. Keep their evidence under the runner's unique directory.
process.env.SUPEREZ_UI_RUN ??= String(process.pid);
if (!/^\d+$/.test(process.env.SUPEREZ_UI_RUN)) throw Error('Invalid UI run ID');
export default defineConfig({
  testDir: '.', testMatch: 'ui.spec.mjs', workers: 1, timeout: 60000,
  projects: ['layout','visual','a11y'].map(name => ({name})),
  outputDir: join(root, 'run-' + process.env.SUPEREZ_UI_RUN),
  snapshotPathTemplate: join(process.env.UI_BASELINES || join(root, 'baselines'), '{platform}', '{arg}{ext}'),
  updateSnapshots: 'none',
  reporter: 'list',
  use: {
    baseURL: 'https://localhost:3443', channel: 'chrome', headless: true,
    ignoreHTTPSErrors: true, serviceWorkers: 'block', locale: 'ko-KR',
    reducedMotion: 'reduce', screenshot: 'off', trace: 'off', video: 'off',
  },
});
