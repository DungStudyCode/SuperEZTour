"""Bind G2 manifest to an approved preflight checkpoint; emits SQL, never connects."""
import argparse
import hashlib
import json
from pathlib import Path
import re
from uuid import UUID

SYSTEM = '7709921036448056681'
SHA = re.compile(r'[a-f0-9]{64}')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read(path):
    data = path.read_bytes()
    return json.loads(data), hashlib.sha256(data).hexdigest()


def literal(value):
    encoded = json.dumps(value, ensure_ascii=False, sort_keys=True) if not isinstance(value, str) else value
    # standard_conforming_strings is set in the emitted transaction.
    return "'" + encoded.replace("'", "''") + "'"


def binding(manifest, checkpoint, graph, graph_hash):
    require(checkpoint['systemId'] == SYSTEM and checkpoint['migrationCount'] == 25, 'Checkpoint identity or migration count')
    for key in ('batchId', 'actorId'):
        UUID(checkpoint[key])
    require(checkpoint['backupId'].strip(), 'A verified paired backup ID is required')
    groups = {action: [r for r in manifest['products'] if r['action'] == action]
              for action in ('KEEP_ONLINE', 'ARCHIVED_DEMO', 'PRESERVE_HYATT', 'HOLD', 'HISTORY')}
    require([len(v) for v in groups.values()] == [27, 12, 1, 14, 16], 'Unexpected manifest groups')
    require(len({r['id'] for rows in groups.values() for r in rows}) == 70, 'Duplicate manifest UUID')
    inventory = {r['id']: r for r in checkpoint['products']}
    expected = groups['KEEP_ONLINE'] + groups['ARCHIVED_DEMO']
    require(len(checkpoint['products']) == len(inventory) == 39 and set(inventory) == {r['id'] for r in expected},
            'Unapproved inventory drift')
    for row in expected:
        current = inventory[row['id']]
        require(current['slug'] == row['slug'] and type(current['revision']) is int and current['revision'] > 0
                and isinstance(current['illustrative'], bool)
                and SHA.fullmatch(current['sha256']), 'Unbound product revision or digest')
        if row['action'] == 'KEEP_ONLINE':
            require(not current['illustrative'] and current['publication'] == 'published'
                    and current['revision'] == row['targetExpectedAtG0']['revision'], 'KEEP_ONLINE drift')
        else:
            require(current['illustrative'] and current['publication'] in ('draft', 'published', 'archived'), 'Demo drift')
    demo_ids = {r['id'] for r in groups['ARCHIVED_DEMO']}
    require(all(x['product_id'] in demo_ids for x in checkpoint['placements']), 'Unexpected demo placement')
    require(all(x['product_id'] in demo_ids and x['related_id'] in demo_ids for x in checkpoint['related']),
            'Business-related edge requires separate review')
    hyatt = manifest['hyatt']
    require(graph_hash == hyatt['projectedGraphSha256'], 'Projected graph checksum mismatch')
    require(graph['media_assets'] == graph['product_media'] == graph['admin_product_audit'] == [], 'Non-staged Hyatt media or audit')
    require(len(graph['products']) == 1, 'Expected one Hyatt parent')
    p = graph['products'][0]
    require((p['id'], p['revision'], p['publication'], p['sales_status'], p['cover_url']) ==
            (hyatt['id'], 43, 'draft', 'closed', None), 'Unexpected Hyatt state')
    require(all(p['slug'] != r['slug'] for r in inventory.values()), 'Hyatt slug already in target')
    require(sorted(r['id'] for r in graph['accommodation_rooms']) == hyatt['roomIds'] and len(hyatt['roomIds']) == 22,
            'Room UUID mismatch')
    return inventory, demo_ids


def sql_batch(manifest, checkpoint, graph, inventory, demo_ids, undo):
    hyatt = manifest['hyatt']['id']
    actor = literal(checkpoint['actorId']) + '::uuid'
    target = literal(hyatt) + '::uuid'
    products = literal([inventory[id] for id in sorted(inventory)])
    demo = "ARRAY[" + ','.join(literal(id) + '::uuid' for id in sorted(demo_ids)) + "]"
    placements = literal(checkpoint['placements'])
    related = literal(checkpoint['related'])
    lock = r"""\set ON_ERROR_STOP on
\if :{?g3_authorized}
  \if :g3_authorized
  \else
    SELECT 1/0;
  \endif
\else
  SELECT 1/0;
\endif
BEGIN;
SET LOCAL standard_conforming_strings=on;
SET LOCAL TIME ZONE 'UTC';
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='45s';
"""
    guard = f"""
DO $g2$
BEGIN
  IF current_database()<>'postgres' OR (pg_control_system()).system_identifier::text<>'{SYSTEM}'
    OR current_user<>'superez_migrator'
    OR (SELECT count(*) FROM superez_leads.migration_history)<>27
    OR (SELECT max(name) FROM superez_leads.migration_history)<>'027_accommodation_wave01_metadata.sql'
    OR NOT EXISTS (SELECT FROM superez_admin.employees WHERE id={actor} AND role='ADMIN' AND status='ACTIVE')
  THEN RAISE EXCEPTION 'G2 release/actor guard failed'; END IF;
END $g2$;
LOCK TABLE superez_catalog.products, superez_catalog.product_placements,
 superez_catalog.related_products, superez_catalog.accommodation_rooms,
 superez_catalog.accommodation_profiles, superez_catalog.product_media, superez_catalog.product_content
 IN SHARE ROW EXCLUSIVE MODE;
"""
    expected_count = 40 if undo else 39
    demo_check = ("p.illustrative AND p.publication='archived' AND "
                  "p.revision=e.revision+CASE WHEN e.publication='archived' THEN 0 ELSE 1 END")
    row_digest = "encode(sha256(convert_to(to_jsonb(p)::text,'UTF8')),'hex')=e.sha256"
    row_test = f"CASE WHEN e.illustrative THEN ({demo_check}) ELSE ({row_digest}) END" if undo else row_digest
    snapshot = f"""
CREATE TEMP TABLE expected_g2 ON COMMIT DROP AS
SELECT * FROM jsonb_to_recordset({products}::jsonb) AS e(
  id uuid, slug text, revision int, publication text, sales_status text, illustrative boolean, sha256 text
);
DO $g2$
BEGIN
  IF (SELECT count(*) FROM superez_catalog.products)<>{expected_count} OR EXISTS (
    SELECT 1 FROM expected_g2 e LEFT JOIN superez_catalog.products p ON p.id=e.id
    WHERE p.id IS NULL OR NOT ({row_test})
  ) THEN RAISE EXCEPTION 'Product checkpoint drift'; END IF;
END $g2$;
"""
    if undo:
        hyatt_guards = ''
        for table in ('accommodation_profiles', 'accommodation_rooms', 'product_content', 'product_placements'):
            expected_rows = literal(graph[table])
            hyatt_guards += f"""
    OR (SELECT count(*) FROM superez_catalog.{table} WHERE product_id={target})<>{len(graph[table])}
    OR EXISTS (
      SELECT * FROM superez_catalog.{table} WHERE product_id={target}
      EXCEPT SELECT * FROM jsonb_populate_recordset(NULL::superez_catalog.{table},{expected_rows}::jsonb)
    )"""
        body = f"""
DO $g2$
BEGIN
  IF NOT EXISTS (SELECT FROM superez_catalog.products WHERE id={target} AND revision=43 AND publication='draft' AND sales_status='closed')
    OR EXISTS (SELECT FROM superez_catalog.product_media WHERE product_id={target})
    OR EXISTS (SELECT FROM superez_catalog.related_products WHERE product_id={target} OR related_id={target})
    {hyatt_guards}
    OR EXISTS (SELECT FROM superez_catalog.product_placements WHERE product_id=ANY({demo}))
    OR EXISTS (SELECT FROM superez_catalog.related_products WHERE product_id=ANY({demo}) OR related_id=ANY({demo}))
  THEN RAISE EXCEPTION 'New writes after import; require operator reconciliation'; END IF;
END $g2$;
WITH changed AS (
  UPDATE superez_catalog.products p SET publication=e.publication, sales_status=e.sales_status
  FROM expected_g2 e WHERE p.id=e.id AND e.illustrative AND e.publication<>'archived'
  RETURNING p.id,p.revision
)
INSERT INTO superez_catalog.admin_product_audit(product_id,revision,actor_id,action)
SELECT id,revision,{actor},'updated' FROM changed;
WITH changed AS (
  UPDATE superez_catalog.products SET publication='archived' WHERE id={target} RETURNING id,revision
)
INSERT INTO superez_catalog.admin_product_audit(product_id,revision,actor_id,action)
SELECT id,revision,{actor},'archived' FROM changed;
DELETE FROM superez_catalog.product_placements WHERE product_id={target};
INSERT INTO superez_catalog.product_placements SELECT * FROM jsonb_populate_recordset(NULL::superez_catalog.product_placements,{placements}::jsonb);
INSERT INTO superez_catalog.related_products SELECT * FROM jsonb_populate_recordset(NULL::superez_catalog.related_products,{related}::jsonb);
"""
    else:
        body = f"""
DO $g2$
BEGIN
  IF EXISTS (SELECT FROM superez_catalog.products WHERE id={target} OR slug={literal(graph['products'][0]['slug'])})
    OR COALESCE((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.product_id,x.placement) FROM superez_catalog.product_placements x
      WHERE x.product_id=ANY({demo})),'[]'::jsonb)<>{placements}::jsonb
    OR COALESCE((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.product_id,x.related_id) FROM superez_catalog.related_products x
      WHERE x.product_id=ANY({demo}) OR x.related_id=ANY({demo})),'[]'::jsonb)<>{related}::jsonb
  THEN RAISE EXCEPTION 'Hyatt collision or link checkpoint drift'; END IF;
END $g2$;
WITH changed AS (
  UPDATE superez_catalog.products SET publication='archived',sales_status='closed'
  WHERE id=ANY({demo}) AND publication<>'archived' RETURNING id,revision
)
INSERT INTO superez_catalog.admin_product_audit(product_id,revision,actor_id,action)
SELECT id,revision,{actor},'archived' FROM changed;
DELETE FROM superez_catalog.product_placements WHERE product_id=ANY({demo});
DELETE FROM superez_catalog.related_products WHERE product_id=ANY({demo}) OR related_id=ANY({demo});
"""
        for table in ('products', 'accommodation_profiles', 'accommodation_rooms', 'product_content', 'product_placements'):
            body += f"INSERT INTO superez_catalog.{table} SELECT * FROM jsonb_populate_recordset(NULL::superez_catalog.{table},{literal(graph[table])}::jsonb);\n"
        body += f"""
DO $g2$
BEGIN
  IF (SELECT count(*) FROM superez_catalog.products)<>40
    OR (SELECT count(*) FROM superez_catalog.published_products)<>27
    OR (SELECT count(*) FROM superez_catalog.accommodation_rooms WHERE product_id={target})<>22
    OR EXISTS (SELECT FROM superez_catalog.product_media WHERE product_id={target})
  THEN RAISE EXCEPTION 'Unexpected post-apply inventory'; END IF;
END $g2$;
"""
    return lock + guard + snapshot + body + r"""\if :{?g3_commit}
  \if :g3_commit
    COMMIT;
  \else
    ROLLBACK;
  \endif
\else
  ROLLBACK;
\endif
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('manifest', 'checkpoint', 'graph', 'output'):
        parser.add_argument(name, type=Path)
    args = parser.parse_args()
    manifest, manifest_hash = read(args.manifest)
    checkpoint, checkpoint_hash = read(args.checkpoint)
    graph, graph_hash = read(args.graph)
    inventory, demo_ids = binding(manifest, checkpoint, graph, graph_hash)
    apply = sql_batch(manifest, checkpoint, graph, inventory, demo_ids, False)
    undo = sql_batch(manifest, checkpoint, graph, inventory, demo_ids, True)
    artifacts = {'apply.sql': apply, 'undo.sql': undo}
    journal = dict(checkpoint, manifestSha256=manifest_hash, checkpointSha256=checkpoint_hash,
                   source=manifest['hyatt'], interpretation='prepared; no canonical mutation performed')
    journal['artifactSha256'] = {k: hashlib.sha256(v.encode()).hexdigest() for k, v in artifacts.items()}
    artifacts['journal.json'] = json.dumps(journal, ensure_ascii=False, indent=2) + '\n'
    args.output.mkdir(mode=0o700, exist_ok=False)
    for name, content in artifacts.items():
        with (args.output / name).open('x', encoding='utf-8', newline='\n') as output:
            output.write(content)
    print('Prepared checkpoint-bound apply, selective undo and actor journal; nothing applied.')


if __name__ == '__main__':
    main()

