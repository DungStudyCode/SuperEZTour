"""Prepare a guarded G3 resume batch from a checkpoint. Never connects to PostgreSQL."""
import argparse
import hashlib
import json
import re
from pathlib import Path
from uuid import UUID

SYSTEM = '7709921036448056681'
MIGRATION = '027_accommodation_wave01_metadata.sql'
ACTOR = 'f03f1e7b-814c-4c3e-bee1-82944be97d08'
HYATT_BASELINE_REVISION = 46
CHECKSUM = re.compile(r'[a-f0-9]{64}')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def literal(value):
    raw = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False, separators=(',', ':'))
    return "'" + raw.replace("'", "''") + "'"


def read(path):
    content = path.read_bytes()
    return json.loads(content), hashlib.sha256(content).hexdigest()


def bind(manifest, checkpoint, graph, graph_hash, system_id):
    require(checkpoint['systemId'] == system_id and checkpoint['migrationCount'] == 27
            and checkpoint['actorId'] == ACTOR and checkpoint['backupId'].strip(), 'Unexpected checkpoint')
    UUID(checkpoint['batchId'])
    require(manifest['hyatt']['projectedGraphSha256'] == graph_hash, 'Hyatt projection changed')
    expected = {r['id']: r for r in manifest['products']
                if r['action'] in ('KEEP_ONLINE', 'ARCHIVED_DEMO', 'PRESERVE_HYATT')}
    rows = {r['id']: r for r in checkpoint['products']}
    require(len(checkpoint['products']) == len(rows) == 40 and rows.keys() == expected.keys(), 'Canonical UUID set drift')
    demos = set()
    hyatt = graph['products'][0]['id']
    for product_id, row in rows.items():
        UUID(product_id)
        decision = expected[product_id]
        require(row['slug'] == decision['slug'] and type(row['revision']) is int and row['revision'] > 0
                and CHECKSUM.fullmatch(row['sha256']) and CHECKSUM.fullmatch(row['stableSha256']), 'Bad row binding')
        if decision['action'] == 'KEEP_ONLINE':
            require(row['publication'] == 'published' and not row['illustrative']
                    and row['revision'] == decision['targetExpectedAtG0']['revision'], 'KEEP_ONLINE drift')
        elif decision['action'] == 'ARCHIVED_DEMO':
            require(row['illustrative'] and row['publication'] in ('draft','published','archived'), 'Demo drift')
            demos.add(product_id)
        else:
            require(product_id == hyatt and row['revision'] == HYATT_BASELINE_REVISION and not row['illustrative']
                    and row['publication'] == 'archived' and row['sales_status'] == 'closed'
                    and row['first_published_at'] is None, 'Hyatt lifecycle baseline drift')
    require(len(demos) == 12 and len(graph['accommodation_rooms']) == 22 and not graph['product_media'], 'Unexpected graph scope')
    require(len(checkpoint['placements']) == 12 and all(x['product_id'] in demos for x in checkpoint['placements'])
            and len(checkpoint['related']) == 3
            and all(x['product_id'] in demos and x['related_id'] in demos for x in checkpoint['related']), 'Demo references drift')
    return hyatt, sorted(demos)


def batch(checkpoint, graph, hyatt, demos, system_id, undo):
    h = literal(hyatt) + '::uuid'
    d = 'ARRAY[' + ','.join(literal(x) for x in demos) + ']::uuid[]'
    rows = literal(checkpoint['products'])
    placements, related = map(lambda key: literal(checkpoint[key]), ('placements','related'))
    target_pub, target_sales = ("e.publication", "e.sales_status") if undo else (
        f"CASE WHEN p.id={h} THEN 'draft' ELSE 'archived' END", "'closed'")
    advance = f"(p.id={h} OR (p.illustrative AND (e.publication<>'archived' OR e.sales_status<>'closed')))"
    stable = "encode(sha256(convert_to((to_jsonb(p)-ARRAY['revision','updated_at','publication','sales_status'])::text,'UTF8')),'hex')"
    full = "encode(sha256(convert_to(to_jsonb(p)::text,'UTF8')),'hex')"
    guard = f"{full}=e.sha256" if not undo else f"""CASE WHEN {advance}
      THEN p.revision=e.revision+1 AND p.publication=(CASE WHEN p.id={h} THEN 'draft' ELSE 'archived' END)
        AND p.sales_status='closed' AND {stable}=e."stableSha256"
      ELSE {full}=e.sha256 END"""
    expected_placements = "'[]'::jsonb" if undo else f'{placements}::jsonb'
    expected_links = "'[]'::jsonb" if undo else f'{related}::jsonb'
    result_publication = literal('archived' if undo else 'draft')
    graph_checks = []
    for table in ('accommodation_profiles', 'accommodation_rooms', 'product_content'):
        graph_checks.append(f"""OR (SELECT count(*) FROM superez_catalog.{table} WHERE product_id={h})<>{len(graph[table])}
  OR EXISTS (SELECT * FROM superez_catalog.{table} WHERE product_id={h}
    EXCEPT SELECT * FROM jsonb_populate_recordset(NULL::superez_catalog.{table},{literal(graph[table])}::jsonb))""")
    relation_write = f"""
INSERT INTO superez_catalog.product_placements SELECT * FROM jsonb_populate_recordset(NULL::superez_catalog.product_placements,{placements}::jsonb);
INSERT INTO superez_catalog.related_products SELECT * FROM jsonb_populate_recordset(NULL::superez_catalog.related_products,{related}::jsonb);
""" if undo else f"""
DELETE FROM superez_catalog.product_placements WHERE product_id=ANY({d});
DELETE FROM superez_catalog.related_products WHERE product_id=ANY({d}) OR related_id=ANY({d});
"""
    return rf"""\set ON_ERROR_STOP on
\if :{{?g3_authorized}}
  \if :g3_authorized
  \else
    SELECT 1/0;
  \endif
\else
  SELECT 1/0;
\endif
BEGIN;
SET LOCAL TIME ZONE 'UTC';
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='45s';
LOCK TABLE superez_catalog.products,superez_catalog.accommodation_profiles,superez_catalog.accommodation_rooms,
 superez_catalog.product_placements,superez_catalog.related_products,superez_catalog.product_media,superez_catalog.product_content
 IN SHARE ROW EXCLUSIVE MODE;
CREATE TEMP TABLE expected_g3 ON COMMIT DROP AS SELECT * FROM jsonb_to_recordset({rows}::jsonb)
 AS x(id uuid,revision int,publication text,sales_status text,sha256 text,"stableSha256" text);
DO $g3$
BEGIN
 IF current_user<>'superez_migrator' OR current_database()<>'postgres'
  OR (pg_control_system()).system_identifier::text<>{literal(system_id)}
  OR (SELECT count(*) FROM superez_leads.migration_history)<>27
  OR (SELECT max(name) FROM superez_leads.migration_history)<>{literal(MIGRATION)}
  OR NOT EXISTS (SELECT FROM superez_admin.employees WHERE id='{ACTOR}' AND role='ADMIN' AND status='ACTIVE')
  OR (SELECT count(*) FROM superez_catalog.products)<>40
  OR EXISTS (SELECT FROM expected_g3 e LEFT JOIN superez_catalog.products p USING(id)
    WHERE p.id IS NULL OR NOT ({guard}))
  OR EXISTS (SELECT FROM superez_catalog.product_media WHERE product_id={h})
  OR EXISTS (SELECT FROM superez_catalog.product_placements WHERE product_id={h})
  OR EXISTS (SELECT FROM superez_catalog.related_products WHERE product_id={h} OR related_id={h})
  {' '.join(graph_checks)}
  OR (SELECT COALESCE(jsonb_agg(to_jsonb(x) ORDER BY x.product_id,x.placement),'[]')
       FROM superez_catalog.product_placements x WHERE product_id=ANY({d})) <> {expected_placements}
  OR (SELECT COALESCE(jsonb_agg(to_jsonb(x) ORDER BY x.product_id,x.related_id),'[]')
       FROM superez_catalog.related_products x WHERE product_id=ANY({d}) OR related_id=ANY({d})) <> {expected_links}
 THEN RAISE EXCEPTION 'G3 resume checkpoint drift'; END IF;
END $g3$;
WITH changed AS (
 UPDATE superez_catalog.products p SET publication={target_pub},sales_status={target_sales}
 FROM expected_g3 e WHERE p.id=e.id AND (p.id={h} OR p.id=ANY({d}))
  AND (p.publication,p.sales_status) IS DISTINCT FROM ({target_pub},{target_sales})
 RETURNING p.id,p.revision,p.publication
)
INSERT INTO superez_catalog.admin_product_audit(product_id,revision,actor_id,action)
SELECT id,revision,'{ACTOR}',CASE WHEN publication='archived' THEN 'archived' ELSE 'updated' END FROM changed;
{relation_write}
DO $g3$
BEGIN
 IF (SELECT count(*) FROM superez_catalog.products)<>40
   OR (SELECT count(*) FROM superez_catalog.products WHERE publication='published' AND NOT illustrative)<>27
   OR NOT EXISTS (SELECT FROM superez_catalog.products WHERE id={h}
      AND publication={result_publication} AND sales_status='closed'
      AND revision={HYATT_BASELINE_REVISION + (2 if undo else 1)})
 THEN RAISE EXCEPTION 'Unexpected G3 resume result'; END IF;
END $g3$;
\if :{{?g3_commit}}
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
    for name in ('manifest','checkpoint','graph','output'):
        parser.add_argument(name, type=Path)
    parser.add_argument('--isolated-system-id', help='Explicit noncanonical restore cluster identity')
    args = parser.parse_args()
    system_id = args.isolated_system_id or SYSTEM
    require(system_id.isdecimal() and (not args.isolated_system_id or system_id != SYSTEM), 'Invalid isolated system identity')
    manifest, manifest_hash = read(args.manifest)
    checkpoint, checkpoint_hash = read(args.checkpoint)
    graph, graph_hash = read(args.graph)
    hyatt, demos = bind(manifest, checkpoint, graph, graph_hash, system_id)
    artifacts = {name: batch(checkpoint, graph, hyatt, demos, system_id, undo)
                 for name, undo in [('apply.sql',False),('undo.sql',True)]}
    journal = {'approval':'PO-DU-G3-001','actorId':checkpoint['actorId'],'batchId':checkpoint['batchId'],
               'backupId':checkpoint['backupId'],'systemId':system_id,'manifestSha256':manifest_hash,
               'checkpointSha256':checkpoint_hash,'graphSha256':graph_hash,
               'hyattRevisions':[HYATT_BASELINE_REVISION,HYATT_BASELINE_REVISION+1,HYATT_BASELINE_REVISION+2],
               'artifactSha256':{k: hashlib.sha256(v.encode()).hexdigest() for k,v in artifacts.items()}}
    artifacts['journal.json'] = json.dumps(journal, indent=2) + '\n'
    args.output.mkdir(mode=0o700)
    for name, content in artifacts.items():
        with (args.output / name).open('x', encoding='utf-8', newline='\n') as out:
            out.write(content)
    print('Prepared resume apply, undo and actor journal; nothing applied.')


if __name__ == '__main__':
    main()
