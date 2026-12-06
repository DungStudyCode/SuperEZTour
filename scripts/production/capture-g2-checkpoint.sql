\set ON_ERROR_STOP on
-- Run after read-only manifest preflight and after the catalog writers are quiesced.
-- psql -XqAt -v batch_id=... -v actor_id=... -v backup_id=... -f this-file > checkpoint.json
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL TIME ZONE 'UTC';

SELECT current_database()='postgres'
  AND (pg_control_system()).system_identifier::text='7709921036448056681'
  AND (SELECT count(*) FROM superez_leads.migration_history)=25
  AND (SELECT max(name) FROM superez_leads.migration_history)='025_catalog_hoi_an_secondary.sql'
  AND (SELECT count(*) FROM superez_catalog.products)=39
  AND (SELECT count(*) FROM superez_catalog.products WHERE illustrative)=12
  AND EXISTS (
    SELECT 1 FROM superez_admin.employees
    WHERE id=:'actor_id'::uuid AND role='ADMIN' AND status='ACTIVE'
  ) AS approved_scope
\gset
\if :approved_scope
\else
  \echo 'Unexpected target, migration prefix, inventory or actor'
  SELECT 1/0;
\endif

SELECT jsonb_build_object(
  'systemId', '7709921036448056681',
  'migrationCount', 25,
  'batchId', :'batch_id'::uuid,
  'actorId', :'actor_id'::uuid,
  'backupId', :'backup_id',
  'capturedAt', transaction_timestamp(),
  'products', (SELECT jsonb_agg(jsonb_build_object(
    'id', p.id, 'slug', p.slug, 'revision', p.revision, 'publication', p.publication,
    'sales_status', p.sales_status, 'illustrative', p.illustrative,
    'sha256', encode(sha256(convert_to(to_jsonb(p)::text, 'UTF8')), 'hex')
  ) ORDER BY p.id) FROM superez_catalog.products p),
  'placements', COALESCE((
    SELECT jsonb_agg(to_jsonb(x) ORDER BY x.product_id,x.placement)
    FROM superez_catalog.product_placements x JOIN superez_catalog.products p ON p.id=x.product_id
    WHERE p.illustrative
  ), '[]'::jsonb),
  'related', COALESCE((
    SELECT jsonb_agg(to_jsonb(x) ORDER BY x.product_id,x.related_id)
    FROM superez_catalog.related_products x
    JOIN superez_catalog.products p ON p.id=x.product_id
    JOIN superez_catalog.products q ON q.id=x.related_id
    WHERE p.illustrative OR q.illustrative
  ), '[]'::jsonb)
);

COMMIT;
