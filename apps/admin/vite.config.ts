import {pricingPreviewResult} from '../api/src/modules/admin/tour-pricing.ts';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import Ajv from 'ajv';
import type {AnySchema} from 'ajv';
import standalone from 'ajv/dist/standalone/index.js';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import { bulkArchiveResult, gridResultSchema, destinationsSchema, pageSchema, inventorySchema, lifecycleSchema, recordSchema, slugAvailabilityResult, websiteStatusSchema } from '../api/src/modules/admin/catalog-drafts.ts';
const resolvePackage=createRequire(import.meta.url).resolve;
const schemaFile=(name:string)=>JSON.parse(readFileSync(resolvePackage('@superez/contracts/admin/v1/'+name),'utf8')) as Record<string,AnySchema>;

function schemas(): Plugin {
  const virtual = 'virtual:admin-schemas';
  return {
    name:'admin-standalone-schemas',
    resolveId: (id:string) => id === virtual ? '\0'+virtual : undefined,
    load(id:string) {
      if (id !== '\0'+virtual) return;
      for (const file of ['schemas.json','lead-schemas.json','customer-schemas.json']) {
        this.addWatchFile(resolvePackage('@superez/contracts/admin/v1/'+file));
      }
      const ajv = new Ajv({code:{source:true,esm:true}});
      const entries = Object.entries({
        ...Object.fromEntries(Object.entries(schemaFile('schemas.json')).map(([key,schema])=>['auth_'+key,schema])),
        ...Object.fromEntries(Object.entries(schemaFile('lead-schemas.json')).map(([key,schema])=>['lead_'+key,schema])),
        ...Object.fromEntries(Object.entries(schemaFile('customer-schemas.json')).map(([key,schema])=>['customer_'+key,schema])),
      notifications:JSON.parse(readFileSync(new URL('../api/src/modules/notifications/response.json',import.meta.url),'utf8')) as AnySchema,
        catalog_draft:recordSchema as AnySchema,
        catalog_website_status:websiteStatusSchema as AnySchema,
        media_details:{type:'object',additionalProperties:true},
        media_uploaded:{type:'object',required:['id'],properties:{
          id:{type:'string',pattern:'^[a-f0-9]{64}$'},duplicate:{type:'boolean'},filename:{type:'string'},
          mime:{type:'string'},width:{type:'integer'},height:{type:'integer'},bytes:{type:'integer'}}},
        media_library:{type:'object',required:['items','hasMore','totals'],properties:{
          items:{type:'array',items:{type:'object',required:['id','filename','width','height','bytes'],properties:{
            id:{type:'string',pattern:'^[a-f0-9]{64}$'},filename:{type:'string'},mime:{type:'string'},
            width:{type:'integer'},height:{type:'integer'},bytes:{type:'integer'},createdAt:{type:'string'}}}},
          hasMore:{type:'boolean'},totals:{type:'object',required:['count','bytes'],properties:{count:{type:'integer'},bytes:{type:'string'}}}}},
        tour_pricing_preview:pricingPreviewResult as AnySchema,
        catalog_draft_page:pageSchema as AnySchema,
        golf:{type:'object',additionalProperties:true},
        daily_tour:{type:'object',additionalProperties:true},
        honeymoon:{type:'object',oneOf:[
          {required:['currency','baseAmount','seasonAmount','upgrades','total'],properties:{
            currency:{enum:['VND','KRW']},baseAmount:{type:'integer',minimum:1},seasonAmount:{type:'integer',minimum:0},
            upgrades:{type:'array'},total:{type:'integer',minimum:1}
          }},
          {required:['items'],properties:{items:{type:'array',items:{type:'object',required:['id','slug','revision','publication','salesStatus','managed']}}}},
          {required:['id','slug','revision','publication','salesStatus','document'],properties:{
            id:{type:'string'},revision:{type:'integer'},document:{type:'object',required:['name','destination']}
          }}
        ]},
        blog:{type:'object',additionalProperties:true},
        catalog_lifecycle:lifecycleSchema as AnySchema,
        catalog_grid_result:gridResultSchema as AnySchema,
        catalog_inventory:inventorySchema as AnySchema,
        catalog_bulk_archive:bulkArchiveResult as AnySchema,
        catalog_destinations:destinationsSchema as AnySchema,
        catalog_slug_availability:slugAvailabilityResult as AnySchema,
      });
      for (const [name,schema] of entries) {
        if(schema===undefined)throw new Error('Missing Admin response schema '+name);
        ajv.addSchema(schema,name);
      }
      const imports:string[]=[];
      const source=standalone(ajv,Object.fromEntries(entries.map(([name])=>[name,name])))
        .replace(/require\("([^"]+)"\)(\.default)?/g,(_match,path:string,defaultExport:string|undefined)=>{
          const symbol='schemaRuntime'+imports.length;
          imports.push('import '+symbol+' from '+JSON.stringify(path)+ ';');
          return defaultExport?'('+symbol+'.default ?? '+symbol+')':symbol;
        });
      return imports.join('\n')+'\n'+source+'\nexport const validators={'+entries.map(([name])=>name).join(',')+'};';
    },
  };
}

const configuredApiOrigin = process.env.SUPEREZ_ADMIN_API_ORIGIN;
const adminApiTarget = configuredApiOrigin === undefined
  ? 'http://127.0.0.1:' + (process.env.SUPEREZ_ADMIN_API_PORT ?? '3103')
  : new URL(configuredApiOrigin);
if (adminApiTarget instanceof URL && (adminApiTarget.protocol !== 'https:'
  || !['localhost', '127.0.0.1'].includes(adminApiTarget.hostname)
  || adminApiTarget.origin !== configuredApiOrigin || !adminApiTarget.port)) {
  throw new Error('Expected a protected loopback HTTPS Admin API origin');
}

export default defineConfig({
  base: '/admin/',
  plugins: [react(),schemas()],
  server: {
    host: '127.0.0.1',
    port: 4302,
    strictPort: true,
    proxy: { '^/api/v1/admin(?:/|$)': { target: adminApiTarget.toString() } },
  },
});
