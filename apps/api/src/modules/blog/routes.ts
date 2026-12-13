/**
 * WEB-UX-26 · Fastify Routes for Public Blog API & Admin Blog CMS API
 */
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Pool, PoolClient } from 'pg';
import { KNOWN_DESTINATIONS } from '@superez/contracts';
import type { Identity } from '../admin/store.ts';
import {
  createAdminArticle,
  listAdminArticles,
  listBlogCategories,
  listPublicArticles,
  readAdminArticle,
  readPublicArticleBySlug,
  transitionAdminArticleStatus,
  updateAdminArticle,
  type BlogArticleWriteInput,
} from './repository.ts';
import { importBlogPackageInTx, type ImportBlogPackagePayload } from './importer.ts';

const choice = (values: readonly string[]) => ({ type: 'string', enum: values });
const boundedDigits = (max: number) => ({ type: 'string', pattern: '^[1-9][0-9]*$', maxLength: max });

const publicArticlesQuerySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    destination: choice(KNOWN_DESTINATIONS),
    category: { type: 'string', minLength: 1, maxLength: 48 },
    q: { type: 'string', maxLength: 120 },
    locale: choice(['ko', 'vi']),
    sort: choice(['featured', 'newest']),
    page: boundedDigits(4),
    limit: boundedDigits(2),
  },
};

const publicCategoriesQuerySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    destination: choice(KNOWN_DESTINATIONS),
  },
};

const slugParamsSchema = {
  type: 'object',
  required: ['slug'],
  additionalProperties: false,
  properties: {
    slug: { type: 'string', pattern: '^[a-z0-9][a-z0-9-]{0,119}$' },
  },
};

const articleIdParamsSchema = {
  type: 'object',
  required: ['articleId'],
  additionalProperties: false,
  properties: {
    articleId: { type: 'string', minLength: 1, maxLength: 120 },
  },
};

const adminListQuerySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    destination: choice(KNOWN_DESTINATIONS),
    category: { type: 'string', maxLength: 48 },
    status: choice(['ALL', 'DRAFT', 'PUBLISHED', 'ARCHIVED']),
    q: { type: 'string', maxLength: 120 },
    page: boundedDigits(4),
    limit: boundedDigits(3),
  },
};

const revisionBodySchema = {
  type: 'object',
  required: ['revision'],
  additionalProperties: false,
  properties: {
    revision: { type: 'integer', minimum: 1 },
  },
};

export function registerPublicBlogRoutes(app: FastifyInstance, pool: Pool) {
  app.get(
    '/api/v1/blog/categories',
    { schema: { querystring: publicCategoriesQuerySchema } },
    async (request) => {
      const { destination } = request.query as { destination?: string };
      const categories = await listBlogCategories(pool, { destination, includeDrafts: false });
      return { categories };
    },
  );

  app.get(
    '/api/v1/blog/articles',
    { schema: { querystring: publicArticlesQuerySchema } },
    async (request) => {
      const q = request.query as {
        destination?: string;
        category?: string;
        q?: string;
        sort?: 'featured' | 'newest';
        page?: string;
        limit?: string;
      };
      return listPublicArticles(pool, {
        destination: q.destination,
        category: q.category,
        q: q.q,
        sort: q.sort,
        page: q.page ? Number(q.page) : 1,
        limit: q.limit ? Number(q.limit) : 24,
      });
    },
  );

  app.get(
    '/api/v1/blog/articles/:slug',
    { schema: { params: slugParamsSchema } },
    async (request) => {
      const { slug } = request.params as { slug: string };
      return readPublicArticleBySlug(pool, slug);
    },
  );
}

export type AdminBlogRouteFn = (
  method: 'GET' | 'POST' | 'PATCH',
  subpath: string,
  access: 'admin',
  input: Record<string, unknown>,
  response: Record<number, unknown>,
  handler: (request: FastifyRequest, reply: FastifyReply, actor?: Identity) => Promise<unknown>,
  bodyLimit?: number,
) => void;

export type AdminBlogInsideFn = <T>(
  request: FastifyRequest,
  actor: Identity,
  requireAdminRole: boolean,
  work: (db: PoolClient, current: Identity) => Promise<T>,
) => Promise<T>;

export function registerAdminBlogRoutes(
  route: AdminBlogRouteFn,
  pool: Pool,
  inside: AdminBlogInsideFn,
) {
  route('GET', '/blog/categories', 'admin', { querystring: publicCategoriesQuerySchema }, {}, async (request) => {
    const { destination } = request.query as { destination?: string };
    const categories = await listBlogCategories(pool, { destination, includeDrafts: true });
    return { categories };
  });

  route('GET', '/blog/articles', 'admin', { querystring: adminListQuerySchema }, {}, async (request) => {
    const q = request.query as {
      destination?: string;
      category?: string;
      status?: string;
      q?: string;
      page?: string;
      limit?: string;
    };
    return listAdminArticles(pool, {
      destination: q.destination,
      category: q.category,
      status: q.status === 'ALL' ? undefined : q.status,
      q: q.q,
      page: q.page ? Number(q.page) : 1,
      limit: q.limit ? Number(q.limit) : 30,
    });
  });

  route('GET', '/blog/preview/articles', 'admin', { querystring: adminListQuerySchema }, {}, async (request, reply) => {
    reply.header('X-Robots-Tag', 'noindex, nofollow');
    const q = request.query as {
      destination?: string;
      category?: string;
      status?: string;
      q?: string;
      page?: string;
      limit?: string;
    };
    const [categories, listing] = await Promise.all([
      listBlogCategories(pool, { destination: q.destination, includeDrafts: true }),
      listAdminArticles(pool, {
        destination: q.destination,
        category: q.category,
        status: q.status && q.status !== 'ALL' ? q.status : undefined,
        q: q.q,
        page: q.page ? Number(q.page) : 1,
        limit: q.limit ? Number(q.limit) : 50,
      }),
    ]);
    return { ...listing, categories, preview: true };
  });

  route('GET', '/blog/articles/:articleId', 'admin', { params: articleIdParamsSchema }, {}, async (request) => {
    const { articleId } = request.params as { articleId: string };
    return readAdminArticle(pool, articleId);
  });

  route('GET', '/blog/articles/:articleId/preview', 'admin', { params: articleIdParamsSchema }, {}, async (request, reply) => {
    reply.header('X-Robots-Tag', 'noindex, nofollow');
    const { articleId } = request.params as { articleId: string };
    const result = await readAdminArticle(pool, articleId);
    return { ...result, preview: true };
  });

  route(
    'POST',
    '/blog/articles',
    'admin',
    { body: { type: 'object' } },
    {},
    async (request, reply, actor) => {
      const created = await inside(request, actor!, true, (db, current) =>
        createAdminArticle(db, request.id, current.id, request.body as BlogArticleWriteInput),
      );
      return reply.code(201).send({ article: created });
    },
    512 * 1024,
  );

  route(
    'PATCH',
    '/blog/articles/:articleId',
    'admin',
    { params: articleIdParamsSchema, body: { type: 'object' } },
    {},
    async (request, _reply, actor) => {
      const { articleId } = request.params as { articleId: string };
      const body = request.body as BlogArticleWriteInput & { revision: number };
      const updated = await inside(request, actor!, true, (db, current) =>
        updateAdminArticle(db, request.id, current.id, articleId, body.revision, body),
      );
      return { article: updated };
    },
    512 * 1024,
  );

  for (const [action, targetStatus] of [
    ['publish', 'PUBLISHED'],
    ['unpublish', 'DRAFT'],
    ['archive', 'ARCHIVED'],
  ] as const) {
    route(
      'POST',
      `/blog/articles/:articleId/${action}`,
      'admin',
      { params: articleIdParamsSchema, body: revisionBodySchema },
      {},
      async (request, _reply, actor) => {
        const { articleId } = request.params as { articleId: string };
        const { revision } = request.body as { revision: number };
        const updated = await inside(request, actor!, true, (db, current) =>
          transitionAdminArticleStatus(db, request.id, current.id, articleId, revision, targetStatus),
        );
        return { article: updated };
      },
    );
  }

  route(
    'POST',
    '/blog/import',
    'admin',
    { body: { type: 'object' } },
    {},
    async (request, _reply, actor) => {
      const summary = await inside(request, actor!, true, (db, current) =>
        importBlogPackageInTx(db, request.body as ImportBlogPackagePayload, current.id),
      );
      return summary;
    },
    2 * 1024 * 1024,
  );
}
