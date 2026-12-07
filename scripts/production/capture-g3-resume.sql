\set ON_ERROR_STOP on
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL TIME ZONE 'UTC';
SELECT current_database()='postgres'
  AND (pg_control_system()).system_identifier::text=:'expected_system_id'
  AND current_user='superez_migrator'
  AND (SELECT count(*) FROM superez_leads.migration_history)=27
  AND (SELECT max(name) FROM superez_leads.migration_history)='027_accommodation_wave01_metadata.sql'
  AND EXISTS (SELECT FROM superez_admin.employees WHERE id=:'actor_id'::uuid AND role='ADMIN' AND status='ACTIVE')
  AS target_ok \gset
\if :target_ok
\else
  SELECT 1/0;
\endif

SELECT jsonb_build_object(
  'systemId', :'expected_system_id', 'batchId', :'batch_id', 'backupId', :'backup_id',
  'actorId', :'actor_id', 'migrationCount', 27, 'capturedAt', transaction_timestamp(),
  'products', (SELECT jsonb_agg(jsonb_build_object(
    'id', p.id, 'slug', p.slug, 'revision', p.revision, 'publication', p.publication,
    'sales_status', p.sales_status, 'illustrative', p.illustrative, 'first_published_at', p.first_published_at,
    'sha256', encode(sha256(convert_to(to_jsonb(p)::text, 'UTF8')), 'hex'),
    'stableSha256', encode(sha256(convert_to((to_jsonb(p)-ARRAY['revision','updated_at','publication','sales_status'])::text,'UTF8')),'hex')
  ) ORDER BY p.id) FROM superez_catalog.products p),
  'placements', (SELECT COALESCE(jsonb_agg(to_jsonb(x) ORDER BY x.product_id,x.placement),'[]')
     FROM superez_catalog.product_placements x JOIN superez_catalog.products p ON p.id=x.product_id WHERE p.illustrative),
  'related', (SELECT COALESCE(jsonb_agg(to_jsonb(x) ORDER BY x.product_id,x.related_id),'[]')
     FROM superez_catalog.related_products x JOIN superez_catalog.products p ON p.id=x.product_id
     JOIN superez_catalog.products q ON q.id=x.related_id WHERE p.illustrative OR q.illustrative)
);
COMMIT;
