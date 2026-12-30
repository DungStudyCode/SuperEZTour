import { registerChat } from './chat.ts';
import type { FastifyInstance } from 'fastify';
import type { Pool } from 'pg';
import type { Config } from '../../config/env.ts';
import { contract, errorSchema } from '../../shared/contracts.ts';
import { ApiError } from '../../shared/errors.ts';
import { createLead } from './service.ts';
import { canonicalize, type LeadRequest } from './validation.ts';
import { customerOrigin, requireBrowserOrigin, requireConsultationCustomer } from '../customer/security.ts';
import { myTripSchema } from './my-trip.ts';

const receiptSchema = contract('receipt.schema');
const requestSchema: Record<string, unknown> = { ...contract('request.schema'), examples: [contract('synthetic')] };

export function registerLeadRoutes(app: FastifyInstance, pool: Pool, config: Config, now: () => Date, customer?: {pool:Pool;origin:string}) {
  if(customer) registerChat(app,pool,customer.pool,config.mode==='test'||(config.mode==='production'&&config.intake));
  const { privateTour: _privateTour, ...common } = requestSchema.properties as Record<string, unknown>;
  const v2 = { ...requestSchema, examples: [], properties: { ...common,
    schemaVersion: { type: 'integer', const: 2 }, myTrip: myTripSchema,
  }, required: [...requestSchema.required as string[], 'myTrip'] };
  for (const version of [1, 2]) app.post<{ Body: LeadRequest; Headers: { 'idempotency-key': string } }>(`/api/v${version}/leads`, {
    config: { rateLimit: { max: config.rateMax, timeWindow: config.rateWindow } },
    schema: {
      description: 'Create a consultation for the authenticated Customer. Replays are scoped to that account.',
      headers: {
        type: 'object', required: ['idempotency-key'],
        properties: { 'idempotency-key': { type: 'string', pattern: '^[A-Za-z0-9_-]{16,128}$' } },
      },
      body: version === 1 ? requestSchema : v2,
      response: {
        201: receiptSchema, 200: receiptSchema,
        400: errorSchema, 401: errorSchema, 403: errorSchema, 409: errorSchema, 413: errorSchema, 415: errorSchema,
        422: errorSchema, 429: errorSchema, 500: errorSchema, 503: errorSchema,
      },
    },
    onRequest: async (request) => {
      if (!config.intake || (version === 2 && config.mode === 'development')) {
        throw new ApiError(503, 'INTAKE_UNAVAILABLE');
      }
      if (config.mode === 'production') {
        // bindCustomerOrigin has verified the pinned proxy, ingress proof and browser origin.
        const origin = customerOrigin(request);
        if (!config.admin?.sharedIngress?.origins.has(origin)) throw new ApiError(403,'INVALID_ORIGIN');
        requireBrowserOrigin(request, origin);
      }
      if (request.headers['content-type']?.split(';')[0]?.trim().toLowerCase() !== 'application/json') {
        throw new ApiError(415, 'UNSUPPORTED_CONTENT_TYPE');
      }
    },
  }, async (request, reply) => {
    const currency = request.headers['x-consultation-currency'];
    if (currency === 'KRW' || currency === 'VND') request.body.trip.preferences.preferredCurrency = currency;
    const input = canonicalize(request.body, config);
    const customerId = await requireConsultationCustomer(customer?.pool,request);
    const result = await createLead(pool, config, input, request.headers['idempotency-key'], now(), customerId);
    return reply.code(result.kind === 'created' ? 201 : 200).send(result.receipt);
  });
}
