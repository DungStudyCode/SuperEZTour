/**
 * WEB-UX-26 · Idempotent Blog Content Package Importer
 *
 * Imports categories + bilingual articles from the approved `articles.json` schema:
 * - Strictly preserves `status = 'DRAFT'` and `published_at = NULL` (never auto-publishes).
 * - Keyed stably by `external_key` (and `slug`) so repeated runs are 100% idempotent.
 * - Never overwrites, modifies, or deletes articles created outside the import package.
 */
import type { Pool, PoolClient } from 'pg';
import { transaction } from '../../database/pool.ts';
import { ApiError } from '../../shared/errors.ts';
import {
  computeReadingMinutes,
  isSafeMediaIdentifier,
  sanitizePlainText,
  sanitizeSections,
  sanitizeSlug,
  sanitizeSources,
} from './sanitizer.ts';

export interface ImportCategoryPayload {
  id: string;
  name: { ko: string; vi: string };
  coverMediaId?: string | null;
}

export interface ImportSectionPayload {
  id: string;
  heading: { ko: string; vi: string };
  paragraphs: { ko: string[]; vi: string[] };
}

export interface ImportArticlePayload {
  id: string;
  slug: string;
  destinationSlugs: string[];
  categoryId: string;
  title: { ko: string; vi: string };
  excerpt: { ko: string; vi: string };
  seo?: {
    ko?: { title?: string; description?: string };
    vi?: { title?: string; description?: string };
  };
  coverMediaId?: string | null;
  inlineMediaIds?: string[];
  author?: string;
  status?: string;
  publishedAt?: string | null;
  editorialCheckedAt?: string | null;
  featuredOrder?: number | null;
  sections: ImportSectionPayload[];
  sources?: { name: string; url: string }[];
  relatedServiceCategory?: string | null;
  relatedProductIds?: string[];
}

export interface ImportBlogPackagePayload {
  schemaVersion: number;
  preserveExistingCategories?: boolean;
  categories: ImportCategoryPayload[];
  articles: ImportArticlePayload[];
}

export interface ImportSummary {
  categoriesUpserted: number;
  articlesInserted: number;
  articlesUpdated: number;
  totalArticlesInPackage: number;
}

async function runImportInClient(
  db: PoolClient,
  payload: ImportBlogPackagePayload,
  actorId: string | null,
): Promise<ImportSummary> {
  if (!payload || !Array.isArray(payload.categories) || !Array.isArray(payload.articles)) {
    throw new ApiError(422, 'INVALID_IMPORT_PAYLOAD');
  }

  const preserveCats = Boolean(payload.preserveExistingCategories);
  let categoriesUpserted = 0;
  for (let i = 0; i < payload.categories.length; i++) {
    const cat = payload.categories[i];
    const catId = sanitizeSlug(cat.id);
    const cover = cat.coverMediaId && isSafeMediaIdentifier(cat.coverMediaId) ? cat.coverMediaId : null;
    if (preserveCats) {
      await db.query(
        `INSERT INTO superez_blog.categories (id, sort_order, cover_media_id)
         VALUES ($1, $2, $3)
         ON CONFLICT (id) DO NOTHING`,
        [catId, 10 + i, cover],
      );
      for (const locale of ['ko', 'vi'] as const) {
        const name = sanitizePlainText(cat.name?.[locale] ?? catId, 120) || catId;
        await db.query(
          `INSERT INTO superez_blog.category_translations (category_id, locale, name)
           VALUES ($1, $2, $3)
           ON CONFLICT (category_id, locale) DO NOTHING`,
          [catId, locale, name],
        );
      }
    } else {
      await db.query(
        `INSERT INTO superez_blog.categories (id, sort_order, cover_media_id)
         VALUES ($1, $2, $3)
         ON CONFLICT (id) DO UPDATE SET
           sort_order = EXCLUDED.sort_order,
           cover_media_id = EXCLUDED.cover_media_id,
           updated_at = clock_timestamp()`,
        [catId, i + 1, cover],
      );
      for (const locale of ['ko', 'vi'] as const) {
        const name = sanitizePlainText(cat.name?.[locale] ?? catId, 120) || catId;
        await db.query(
          `INSERT INTO superez_blog.category_translations (category_id, locale, name)
           VALUES ($1, $2, $3)
           ON CONFLICT (category_id, locale) DO UPDATE SET name = EXCLUDED.name`,
          [catId, locale, name],
        );
      }
    }
    categoriesUpserted++;
  }

  let articlesInserted = 0;
  let articlesUpdated = 0;

  for (const raw of payload.articles) {
    const externalKey = sanitizePlainText(raw.id, 140);
    if (!externalKey) throw new ApiError(422, 'MISSING_ARTICLE_ID');
    const slug = sanitizeSlug(raw.slug);
    const author = sanitizePlainText(raw.author || 'Super EZ Tour Editorial', 120);
    const coverMediaId =
      raw.coverMediaId && isSafeMediaIdentifier(raw.coverMediaId) ? raw.coverMediaId : null;
    const inlineMediaIds = (raw.inlineMediaIds ?? []).filter((m) => isSafeMediaIdentifier(m));
    const sources = sanitizeSources(raw.sources ?? []);
    const checkedAt =
      raw.editorialCheckedAt && /^\d{4}-\d{2}-\d{2}$/.test(raw.editorialCheckedAt)
        ? raw.editorialCheckedAt
        : null;
    const featuredOrder =
      Number.isInteger(raw.featuredOrder) && (raw.featuredOrder as number) > 0
        ? (raw.featuredOrder as number)
        : null;

    // Check existing record ONLY by external_key (never overwrite hand-authored articles outside the package)
    const existing = await db.query<{ id: string }>(
      'SELECT id FROM superez_blog.articles WHERE external_key = $1',
      [externalKey],
    );

    let articleId: string;
    if (existing.rows[0]) {
      articleId = existing.rows[0].id;
      await db.query(
        `UPDATE superez_blog.articles
         SET slug = $2,
             author = $3,
             editorial_checked_at = $4::date,
             featured_order = $5,
             cover_media_id = $6,
             related_service_category = $7,
             sources = $8::jsonb,
             updated_by = $9::uuid,
             updated_at = clock_timestamp()
         WHERE id = $1::uuid`,
        [
          articleId,
          slug,
          author,
          checkedAt,
          featuredOrder,
          coverMediaId,
          raw.relatedServiceCategory ?? null,
          JSON.stringify(sources),
          actorId,
        ],
      );
      articlesUpdated++;
    } else {
      // Strictly DRAFT & published_at = NULL (never auto-publish on import)
      const inserted = await db.query<{ id: string }>(
        `INSERT INTO superez_blog.articles
           (external_key, slug, status, author, published_at, editorial_checked_at,
            featured_order, cover_media_id, related_service_category, sources,
            revision, created_by, updated_by)
         VALUES ($1, $2, 'DRAFT', $3, NULL, $4::date, $5, $6, $7, $8::jsonb, 1, $9::uuid, $9::uuid)
         RETURNING id`,
        [
          externalKey,
          slug,
          author,
          checkedAt,
          featuredOrder,
          coverMediaId,
          raw.relatedServiceCategory ?? null,
          JSON.stringify(sources),
          actorId,
        ],
      );
      articleId = inserted.rows[0].id;
      articlesInserted++;
    }

    for (const locale of ['ko', 'vi'] as const) {
      const title = sanitizePlainText(raw.title?.[locale] ?? '', 240);
      const excerpt = sanitizePlainText(raw.excerpt?.[locale] ?? '', 600);
      const sections = sanitizeSections(
        (raw.sections ?? []).map((s) => ({
          id: s.id,
          heading: s.heading?.[locale] ?? '',
          paragraphs: s.paragraphs?.[locale] ?? [],
        })),
      );
      const readingMinutes = computeReadingMinutes(sections, locale);
      const seoTitle = sanitizePlainText(raw.seo?.[locale]?.title || `${title} | Super EZ Tour`, 240);
      const seoDescription = sanitizePlainText(raw.seo?.[locale]?.description || excerpt, 400);

      await db.query(
        `INSERT INTO superez_blog.article_translations
           (article_id, locale, title, excerpt, sections, reading_minutes, seo_title, seo_description)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8)
         ON CONFLICT (article_id, locale) DO UPDATE SET
           title = EXCLUDED.title,
           excerpt = EXCLUDED.excerpt,
           sections = EXCLUDED.sections,
           reading_minutes = EXCLUDED.reading_minutes,
           seo_title = EXCLUDED.seo_title,
           seo_description = EXCLUDED.seo_description`,
        [
          articleId,
          locale,
          title,
          excerpt,
          JSON.stringify(sections),
          readingMinutes,
          seoTitle,
          seoDescription,
        ],
      );
    }

    // Sync destinations
    await db.query('DELETE FROM superez_blog.article_destinations WHERE article_id = $1', [articleId]);
    for (const dest of [...new Set(raw.destinationSlugs ?? [])]) {
      await db.query(
        'INSERT INTO superez_blog.article_destinations (article_id, destination_id) VALUES ($1, $2)',
        [articleId, dest],
      );
    }

    // Sync category
    await db.query('DELETE FROM superez_blog.article_categories WHERE article_id = $1', [articleId]);
    await db.query(
      'INSERT INTO superez_blog.article_categories (article_id, category_id, is_primary) VALUES ($1, $2, true)',
      [articleId, sanitizeSlug(raw.categoryId)],
    );

    // Sync media relations (explicitly marking AI demo illustrations)
    await db.query('DELETE FROM superez_blog.article_media WHERE article_id = $1', [articleId]);
    if (coverMediaId) {
      await db.query(
        `INSERT INTO superez_blog.article_media (article_id, media_id, role, position, is_ai_illustration)
         VALUES ($1, $2, 'cover', 0, $3)`,
        [articleId, coverMediaId, coverMediaId.startsWith('journal-')],
      );
    }
    for (let i = 0; i < inlineMediaIds.length; i++) {
      await db.query(
        `INSERT INTO superez_blog.article_media (article_id, media_id, role, position, is_ai_illustration)
         VALUES ($1, $2, 'inline', $3, $4)
         ON CONFLICT DO NOTHING`,
        [articleId, inlineMediaIds[i], i, inlineMediaIds[i].startsWith('journal-')],
      );
    }
  }

  return {
    categoriesUpserted,
    articlesInserted,
    articlesUpdated,
    totalArticlesInPackage: payload.articles.length,
  };
}

export async function importBlogPackage(
  pool: Pool,
  payload: ImportBlogPackagePayload,
  actorId: string | null = null,
): Promise<ImportSummary> {
  return transaction(pool, (db) => runImportInClient(db, payload, actorId));
}

export async function importBlogPackageInTx(
  db: PoolClient,
  payload: ImportBlogPackagePayload,
  actorId: string | null = null,
): Promise<ImportSummary> {
  return runImportInClient(db, payload, actorId);
}
