import { bindCustomerOrigin } from './modules/customer/security.ts';
import { randomUUID } from 'node:crypto';
import Fastify, { LogController } from 'fastify';
import type { FastifyError } from 'fastify';
import rateLimit from '@fastify/rate-limit';
import { Pool } from 'pg';
import type { Config } from './config/env.ts';
import { createPool } from './database/pool.ts';
import { registerHealthRoutes } from './modules/health/routes.ts';
import { registerCatalogRoutes } from './modules/catalog/routes.ts';
import { registerPublicBlogRoutes } from './modules/blog/routes.ts';
import { registerLeadRoutes } from './modules/leads/routes.ts';
import { registerCustomerRoutes } from './modules/customer/routes.ts';
import { customerOptions } from './modules/customer/options.ts';
import type { CustomerOptions } from './modules/customer/options.ts';
import { registerAdmin } from './modules/admin/routes.ts';
import { startNotificationWorker } from './modules/notifications/worker.ts';
import { ApiError, databaseError } from './shared/errors.ts';

export async function buildApp(config: Config, options: { pool?: Pool; customer?: CustomerOptions; now?: () => Date; logStream?: { write(line: string): unknown } } = {}) {
  const app = Fastify({
    logger: options.logStream ? { stream: options.logStream } : true,
    logController: new LogController({ disableRequestLogging: true }),
    trustProxy: config.trustedProxyIp
      ? (address, hop) => hop === 0 && (address === config.trustedProxyIp || address === '::ffff:' + config.trustedProxyIp)
      : false,
    requestIdHeader: false,
    genReqId: () => randomUUID(),
    bodyLimit: config.bodyLimit,
    ajv: { customOptions: { removeAdditional: false, coerceTypes: false, useDefaults: false, allErrors: false } },
  });
  const pool = options.pool ?? createPool(config, () => app.log.warn({ code: 'DB_IDLE_ERROR' }, 'Database connection interrupted'));
  if (!options.pool) app.addHook('onClose', async () => { await pool.end(); });
  const now = options.now ?? (() => new Date());

  app.addHook('onRequest', async (request, reply) => {
    reply.header('X-Request-Id', request.id).header('Cache-Control', 'no-store');
  });
  app.addHook('onResponse', async (request, reply) => {
    app.log.info({
      requestId: request.id, route: request.routeOptions.url ?? 'unmatched',
      method: request.method, status: reply.statusCode, elapsedMs: Math.round(reply.elapsedTime),
    }, 'Request finished');
  });

  app.setErrorHandler<FastifyError>((error, request, reply) => {
    let issue: ApiError;
    if (error instanceof ApiError) issue = error;
    else if (error.code === 'FST_ERR_CTP_BODY_TOO_LARGE') issue = new ApiError(413, 'BODY_TOO_LARGE');
    else if (error.code === 'FST_ERR_CTP_INVALID_MEDIA_TYPE') issue = new ApiError(415, 'UNSUPPORTED_CONTENT_TYPE');
    else if (error.statusCode === 429) issue = new ApiError(429, 'RATE_LIMITED');
    else if (error.validation) {
      const version = error.validation.some((item) => item.instancePath === '/schemaVersion');
      issue = new ApiError(version || error.validationContext === 'headers' ? 400 : 422,
        version ? 'UNSUPPORTED_SCHEMA_VERSION' : error.validationContext === 'headers' ? 'INVALID_IDEMPOTENCY_KEY' : 'VALIDATION_FAILED',
        error.validation.map((item) => ({
          path: item.instancePath.replace(/^\//, '').replace(/\//g, '.') || 'request',
          code: 'SCHEMA_MISMATCH',
        })));
    } else if (error.statusCode === 400) issue = new ApiError(400, 'MALFORMED_REQUEST');
    else if (databaseError(error)) issue = new ApiError(503, 'DATABASE_UNAVAILABLE');
    else issue = new ApiError(500, 'INTERNAL_ERROR');
    if (issue.status === 503) reply.header('Retry-After', '5');
    if (issue.status >= 500) app.log.warn({
      requestId: request.id, code: issue.code,
      ...(issue.code === 'DATABASE_UNAVAILABLE' && {
        databaseCode: /^[A-Z0-9_]{3,32}$/.test(error.code ?? '') ? error.code : 'UNKNOWN',
        primaryWaiting: pool.waitingCount, primaryIdle: pool.idleCount, primaryTotal: pool.totalCount,
      }),
    }, 'Request failed');
    return reply.code(issue.status).send({ error: { code: issue.code, requestId: request.id, fields: issue.fields } });
  });
  app.setNotFoundHandler((request, reply) => reply.code(404).send({ error: { code: 'NOT_FOUND', requestId: request.id, fields: [] } }));

  if (config.docs && config.mode !== 'production') {
    const [{ default: swagger }, { default: swaggerUI }] = await Promise.all([
      import('@fastify/swagger'), import('@fastify/swagger-ui'),
    ]);
    await app.register(swagger, { openapi: { info: { title: 'Super EZ Tour Lead API', version: '1.0.0' } } });
    await app.register(swaggerUI, { routePrefix: '/docs' });
  }
  await app.register(rateLimit, { global: false });

  const customer = options.customer ?? customerOptions(process.env);
  if (config.mode === 'production' && config.intake && customer?.origin !== 'https://superez.site') throw Error('Live Customer required');
  const customerUrl = process.env.CUSTOMER_DATABASE_URL;
  if (customer && !customer.pool && !customerUrl && config.mode === 'production') throw Error('Customer service database role required');
  if(customer && customerUrl && !customer.pool) {
    const target=new URL(customerUrl), primary=new URL(config.database.connectionString ?? "");
    if(target.protocol!=='postgresql:'||target.host!==primary.host||target.pathname!==primary.pathname||
      target.search||target.hash||!target.password||!/^superez_customer_runtime(\.[a-z0-9]{20})?$/.test(target.username)||
      target.username.split('.')[1]!==primary.username.split('.')[1]) throw Error('Invalid Customer database target');
  }
  const customerPool = customer && (customer.pool ?? (customerUrl
    ? new Pool({ ...config.database, connectionString: customerUrl, max: 5 })
    : pool));
  if (customerPool && customerPool !== pool && customerPool !== customer?.pool) {
    customerPool.on('error', () => app.log.warn({code:'CUSTOMER_DB_IDLE_ERROR'},'Customer database connection interrupted'));
    app.addHook('onClose', async () => { await customerPool.end(); });
  }
  if (customer && customerPool) {
    const ingress=config.admin?.sharedIngress;
    if(config.mode==='production' && !ingress)throw Error('Protected customer ingress required');
    app.addHook('onRequest',async request=>{
      const path=request.routeOptions.url;
      if(path?.startsWith('/api/v1/customer/')||path==='/api/v1/leads'||path==='/api/v2/leads'||(config.mode==='test'&&path?.endsWith('-quote')))
        bindCustomerOrigin(request,customer.origin,ingress,customer.publicPassword);
    });
    registerCustomerRoutes(app, customerPool, customer);
  }
  registerLeadRoutes(app, pool, config, now, customer && customerPool ? {pool:customerPool,origin:customer.origin} : undefined);
  if (config.catalogEnabled) registerCatalogRoutes(app, pool, config.catalogPreview, config.mode==='test' ? customer?.origin : undefined,config.mode==='test'?customerPool:undefined);
  registerPublicBlogRoutes(app, pool);
  if (config.admin) {
    const admin = config.admin;
    const leads = config.adminLeads;
    const leadPool = leads && new Pool({
      connectionString:leads.connectionString,ssl:config.database.ssl,max:4,keepAlive:true,idleTimeoutMillis:config.database.idleTimeoutMillis,connectionTimeoutMillis:config.database.connectionTimeoutMillis,statement_timeout:5000,
      query_timeout:6500,options:config.mode === 'production' ? undefined : '-c lock_timeout=1500',
    });
    const notificationsEnabled = leads?.notificationsEnabled ?? true;
    registerHealthRoutes(app,pool,leadPool,notificationsEnabled);
    if (leadPool) {
      leadPool.on('error',()=>app.log.warn({code:'ADMIN_LEADS_DB_IDLE_ERROR'},'Database connection interrupted'));
      app.addHook('onClose',async()=>{await leadPool.end();});
    }
    if (leadPool && notificationsEnabled) {
      let stopWorker:(()=>Promise<void>)|undefined;
      app.addHook('onListen',async()=>{
        stopWorker=startNotificationWorker(leadPool,
          ()=>app.log.warn({code:'NOTIFICATION_WORKER_UNAVAILABLE'},'Notification worker interrupted'),
          state=>app.log.warn({code:'NOTIFICATION_DELIVERY_FAILED',state},'Notification delivery failed'));
        app.log.info({code:'NOTIFICATION_WORKER_STARTED'},'Notification worker started');
      });
      app.addHook('preClose',async()=>{
        if(!stopWorker)return;
        await stopWorker();
        app.log.info({code:'NOTIFICATION_WORKER_STOPPED'},'Notification worker stopped');
      });
    }
    await app.register(async instance => registerAdmin(instance, pool, admin,
      leads && leadPool ? {pool:leadPool,key:leads.key,notificationsEnabled} : undefined,
      config.adminCatalogEnabled, customerPool, config.mode==='test'||(config.mode==='production'&&config.intake)), { prefix: '/api/v1/admin' });
  } else {
    registerHealthRoutes(app,pool);
  }

  return app;
}
