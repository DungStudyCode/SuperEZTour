import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { get } from 'node:https';
import { resolve } from 'node:path';
import { createPool, transaction } from '../../src/database/pool.ts';
import { disposableConfig } from './disposable-config.ts';
import { roleFor, verifyConnection, verifyPool } from './database-target-guard.ts';

const manifest = JSON.parse(await readFile(new URL(
  '../../../../docs/reports/web/danang-catalog-demo/manifest.json', import.meta.url), 'utf8'));
const coverPath = (file: string) => '/assets/danang-demo/' + file.split('/').at(-1);

if (process.argv[2] === 'snapshot') {
  const {record,config} = await disposableConfig('migrator');
  const pool = createPool(config, () => {});
  try {
    await verifyPool(pool,record,'migrator');
    const directory = resolve('.local/danang-demo-'+record.execution);
    const ca = await readFile('.local/g3-device-po-du-g3-001/browser-trust.pem');
    const snapshot = await Promise.all(manifest.baseline.map(({slug}: {slug:string})=>new Promise((resolve,reject)=>{
      get('https://localhost:3443/api/v1/catalog/products/'+encodeURIComponent(slug),{ca},response=>{
        const chunks: Buffer[] = [];
        response.on('data',chunk=>chunks.push(chunk));
        response.on('error',reject);
        response.on('end',()=>{
          try {
            assert.equal(response.statusCode,200,slug);
            resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
          } catch (error) {
            reject(error);
          }
        });
      }).on('error',reject);
    })));
    await mkdir(directory,{recursive:true});
    await writeFile(resolve(directory,'public-baseline.json'),JSON.stringify(snapshot),{flag:'wx'});
    console.log('Snapshotted the 13 approved local read projections.');
  } finally {
    await pool.end();
  }
} else if (process.argv[2] === 'import') {
  const {record,config} = await disposableConfig('migrator');
  const target = createPool(config, () => {});
  const snapshot = JSON.parse(await readFile(resolve('.local/danang-demo-'+record.execution,'public-baseline.json'),'utf8'));
  try {
    await transaction(target, async db => {
      await verifyConnection(db, record, 'migrator');
      await db.query("SELECT pg_advisory_xact_lock(hashtext('danang-catalog-demo'))");
      assert.equal(snapshot.length,manifest.baseline.length);
      const {rows:installed} = await db.query('SELECT id,slug,illustrative,sales_status,price_amount FROM superez_catalog.products');
      if (installed.length) {
        const byId = new Map(installed.map(row=>[row.id,row]));
        assert.equal(installed.length,manifest.baseline.length+manifest.proposals.length,'Use an empty disposable Catalog for a fresh import');
        for (const p of manifest.baseline) {
          assert.equal(byId.get(p.id)?.slug,p.slug);
          assert.equal(byId.get(p.id)?.illustrative,false);
        }
        for (const p of manifest.proposals) {
          const row=byId.get(p.id);
          assert.equal(row?.slug,p.slug);
          assert.equal(row.illustrative,true);
          assert.equal(row.sales_status,'closed');
          assert.equal(row.price_amount,null);
        }
        for (const p of [...manifest.proposals,...manifest.changes]) {
          const {rows:[placement]} = await db.query(
            "SELECT position FROM superez_catalog.product_placements WHERE product_id=$1 AND placement='destination'",[p.id]);
          assert.equal(placement?.position,p.placements.destination);
        }
        console.log('Verified existing 42-product demo. No writes.');
        return;
      }
      for (const expected of manifest.baseline) {
        const p = snapshot.find((item: {id:string}) => item.id === expected.id);
        assert.equal(p?.slug,expected.slug);
        assert.equal(p.categoryId,expected.category);
        assert.equal(p.illustrative,false);
        assert.ok(p.destinationIds.includes('da-nang'));
        await db.query(`INSERT INTO superez_catalog.products
          (id,slug,category_id,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
           cover_url,cover_alt_ko,cover_alt_vi,service_format,duration_minutes,service_mode,duration_nights,
           price_mode,price_amount,price_unit,price_group_size,price_currency,sales_status,publication,verified_at,first_published_at,revision,updated_at)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,'published',$24,$24,$25,$24)`,
          [p.id,p.slug,p.categoryId,p.destinationIds[0],p.name.ko,p.name.vi,p.summary.ko,p.summary.vi,p.overview.ko,p.overview.vi,
            p.cover.url||null,p.cover.alt.ko,p.cover.alt.vi,p.serviceFormat,p.durationMinutes,p.serviceMode,p.durationNights,
            p.price.mode,p.price.amount,p.price.unit,p.price.groupSize,p.price.currency,p.salesStatus,p.updatedAt,p.revision]);
        for (const destination of new Set([...p.destinationIds.slice(1),...(p.secondaryDestinationIds??[])])) {
          await db.query('INSERT INTO superez_catalog.product_destinations VALUES ($1,$2)',[p.id,destination]);
        }
        for (const style of p.styles) {
          await db.query('INSERT INTO superez_catalog.product_styles VALUES ($1,$2)',[p.id,style]);
        }
        for (const [position, media] of p.media.entries()) {
          await db.query(`INSERT INTO superez_catalog.product_media (id,product_id,kind,url,alt_ko,alt_vi,position)
            VALUES ($1,$2,$3,$4,$5,$6,$7)`,[media.id,p.id,media.kind,media.url,media.alt.ko,media.alt.vi,position]);
        }
        const positions = new Map<string,number>();
        for (const block of p.content) {
          const position = positions.get(block.kind) ?? 0;
          await db.query(`INSERT INTO superez_catalog.product_content (id,product_id,kind,heading_ko,heading_vi,body_ko,body_vi,position)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,[block.id,p.id,block.kind,block.heading?.ko,block.heading?.vi,block.body.ko,block.body.vi,position]);
          positions.set(block.kind,position+1);
        }
        for (const [placement, position] of Object.entries(p.placements)) {
          await db.query('INSERT INTO superez_catalog.product_placements VALUES ($1,$2,$3)',[p.id,placement,position]);
        }
        if (p.itinerary?.length) {
          await db.query('INSERT INTO superez_catalog.private_tour_itinerary (product_id,days) VALUES ($1,$2)',[p.id,JSON.stringify(p.itinerary)]);
        }
        if (p.accommodation) {
          const a=p.accommodation;
          const property=a.property;
          const profile={
            propertyType:property.type,starRating:property.starRating,addressKo:property.address?.ko,address:property.address?.vi,
            districtKo:property.district?.ko,district:property.district?.vi,checkInTime:property.checkInTime,checkOutTime:property.checkOutTime,
            propertyAmenities:a.amenities.map((item: any)=>({...item,selected:true,nameKo:item.name?.ko,nameVi:item.name?.vi,noteKo:item.note?.ko,noteVi:item.note?.vi})),
          };
          await db.query('INSERT INTO superez_catalog.accommodation_profiles VALUES ($1,$2)',[p.id,profile]);
          for (const [position, room] of a.rooms.entries()) {
            const details={
              status:'visible',category:room.category,unitType:room.unitType,nameKo:room.name?.ko,nameVi:room.name?.vi,
              descriptionKo:room.description?.ko,descriptionVi:room.description?.vi,viewKo:room.view?.ko,viewVi:room.view?.vi,
              highlightsKo:room.highlights?.ko,highlightsVi:room.highlights?.vi,areaSqm:room.area?.min,areaSqmMax:room.area?.max,
              ...room.capacity, beds:room.beds,amenities:room.amenities,featured:room.featured,
            };
            await db.query('INSERT INTO superez_catalog.accommodation_rooms VALUES ($1,$2,$3,$4)',[p.id,room.id,position,details]);
          }
        }
      }
      for (const product of manifest.proposals) {
        const cover = coverPath(product.cover.file);
        const serviceFormat = product.previewGroup === 'day-tour' ? 'day' : null;
        await db.query(`INSERT INTO superez_catalog.products
          (id,slug,category_id,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
           cover_url,cover_alt_ko,cover_alt_vi,service_format,price_mode,publication,sales_status,illustrative,first_published_at,display_order)
          VALUES($1,$2,$3,$4,$5,$6,$7::text,$8::text,$7::text,$8::text,$9,$10,$11,$12,'quote-only','published','closed',true,now(),$13)`,
          [product.id,product.slug,product.category,product.destination,product.nameKo,product.nameVi,product.summaryKo,
            product.summaryVi,cover,product.cover.altKo,product.cover.altVi,serviceFormat,product.placements.destination]);
        await db.query(`INSERT INTO superez_catalog.product_media (id,product_id,kind,url,alt_ko,alt_vi,position)
          VALUES ($1,$2,'image',$3,$4,$5,0)`,[randomUUID(),product.id,cover,product.cover.altKo,product.cover.altVi]);
        for (const [position, item] of product.content.entries()) {
          await db.query(`INSERT INTO superez_catalog.product_content (id,product_id,kind,body_ko,body_vi,position)
            VALUES ($1,$2,'highlight',$3,$4,$5)`,[randomUUID(),product.id,item.titleKo,item.titleVi,position]);
        }
      }
      for (const p of [...manifest.proposals,...manifest.changes]) {
        await db.query(`INSERT INTO superez_catalog.product_placements VALUES ($1,'destination',$2)
          ON CONFLICT (product_id,placement) DO UPDATE SET position=excluded.position`,[p.id,p.placements.destination]);
      }
      const runtime = roleFor(record,'runtime');
      await db.query(`GRANT USAGE ON SCHEMA superez_catalog TO ${runtime};
        GRANT SELECT ON superez_catalog.visible_categories, superez_catalog.published_products,
          superez_catalog.preview_products, superez_catalog.public_private_tour_pricing,
          superez_catalog.published_tour_secondary_destinations, superez_catalog.published_closed_accommodation,
          superez_catalog.media_assets TO ${runtime}`);
      const {rows:[counts]} = await db.query(`SELECT count(*)::int AS total,
        count(*) FILTER (WHERE illustrative AND sales_status='closed' AND price_amount IS NULL)::int AS samples
        FROM superez_catalog.products`);
      assert.deepEqual(counts,{total:42,samples:29});
      console.log(counts);
    });
  } finally {
    await target.end();
  }
} else {
  throw new Error('Expected snapshot or import. The standalone demo runtime has been retired.');
}
