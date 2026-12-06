import {defineConfig} from '@playwright/test';
import {fileURLToPath} from 'node:url';
const adminPort=process.env.SUPEREZ_ADMIN_E2E_PORT??'4302';
const apiPort=process.env.SUPEREZ_ADMIN_API_PORT??'3103';
const customerPort=process.env.SUPEREZ_NOTIFICATION_CUSTOMER_PORT??'3014';
const rehearsalSpki=process.env.SUPEREZ_ADMIN_E2E_TLS_SPKI;
export default defineConfig({
 testDir:'./tests',testMatch:'**/*.spec.ts',outputDir:'../../.local/admin-playwright-results',workers:1,timeout:60000,retries:0,reporter:'list',
 use:{baseURL:process.env.SUPEREZ_ADMIN_E2E_BASE_URL??`http://127.0.0.1:${adminPort}/admin/`,channel:'chrome',trace:'off',screenshot:'off',video:'off',
  launchOptions:{
   ...(process.env.SUPEREZ_REAL_BFCACHE==='true'?{ignoreDefaultArgs:['--disable-back-forward-cache']}:{}),
   ...(rehearsalSpki?{args:['--ignore-certificate-errors-spki-list='+rehearsalSpki]}:{}),
  }},
 webServer:process.env.SUPEREZ_ADMIN_E2E_EXTERNAL==='true'?undefined:[
  {command:'node tests/server.ts',url:`http://127.0.0.1:${apiPort}/health/ready`,reuseExistingServer:false,timeout:30000},
  {command:`npm run dev -- --port ${adminPort}`,url:`http://127.0.0.1:${adminPort}/admin/`,reuseExistingServer:false,timeout:30000},
  ...(process.env.SUPEREZ_NOTIFICATION_CUSTOMER_URL?[{
   command:`npm run dev --workspace apps/web -- --host 127.0.0.1 --port ${customerPort} --strictPort`,
   cwd:fileURLToPath(new URL('../..',import.meta.url)),
   url:process.env.SUPEREZ_NOTIFICATION_CUSTOMER_URL,
   env:{VITE_HANOI_SYNTHETIC_INTAKE:'true',VITE_HANOI_SYNTHETIC_POLICY:'synthetic-v1',VITE_HANOI_SYNTHETIC_CONTACT_METHODS:'phone,email'},
   reuseExistingServer:false,timeout:30000,
  }]:[]),
 ],
});
