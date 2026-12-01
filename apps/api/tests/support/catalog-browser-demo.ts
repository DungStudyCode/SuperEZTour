import assert from 'node:assert/strict';
import { createPool, transaction } from '../../src/database/pool.ts';
import { disposableConfig } from './disposable-config.ts';
import { verifyConnection } from './database-target-guard.ts';

const product = '4c3dda21-d8e5-4956-a4f9-909c30040001';
const slug = 'shop04-browser-demo';
const key = (suffix: string) => '4c3dda21-d8e5-4956-a4f9-909c3004' + suffix;
const firstCover = '/assets/home/product-collection/private-tours.jpg';
const updatedCover = '/assets/home/product-collection/experiences.jpg';
const phase = process.argv[2];
assert.ok(['create','edit','unpublish','restore'].includes(phase), 'Expected create, edit, unpublish or restore');
const { record, config } = await disposableConfig('migrator');
const pool = createPool(config, () => {});
try {
  await transaction(pool, async db => {
    await verifyConnection(db, record, 'migrator');
    await db.query("SELECT pg_advisory_xact_lock(hashtextextended('shop04-browser-demo',0))");
    const { rows: [existing] } = await db.query('SELECT id,slug,illustrative,publication FROM superez_catalog.products WHERE id=$1 OR slug=$2', [product,slug]);
    if (existing) {
      assert.equal(existing.id, product);
      assert.equal(existing.slug, slug);
      assert.equal(existing.illustrative, true);
    }
    const addContent = (kind: string, position: number, suffix: string, headingKo: string | null, headingVi: string | null, ko: string, vi: string) =>
      db.query('INSERT INTO superez_catalog.product_content VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
        [key(suffix),product,kind,headingKo,headingVi,ko,vi,position]);
    const addGallery = (suffix: string, url: string, position: number) =>
      db.query('INSERT INTO superez_catalog.product_media VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [key(suffix),product,'image',url,'예시 이미지','Ảnh minh họa',position]);
    switch (phase) {
      case 'create': {
        assert.ok(!existing || existing.publication === 'unpublished', 'Restore the demo before starting again');
        if (!existing) {
          await db.query(`INSERT INTO superez_catalog.products
            (id,category_id,slug,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
              cover_url,cover_alt_ko,cover_alt_vi,service_format,price_mode,price_amount,price_unit,
              publication,illustrative,first_published_at,display_order)
            VALUES ($1,'private-tours',$2,'da-nang','다낭 시연 투어 · 초안','Tour Đà Nẵng demo · bản đầu',
              '데이터 연동 시연','Dùng để kiểm tra dữ liệu','데이터 연동 검토용 상품입니다.','Mẫu kiểm tra tích hợp Catalog.',
              $3,'예시 이미지','Ảnh minh họa','day','fixed',89000,'person','published',true,now(),0)`,
            [product,slug,firstCover]);
        } else {
          await db.query(`UPDATE superez_catalog.products SET publication='published', name_ko='다낭 시연 투어 · 초안',
            name_vi='Tour Đà Nẵng demo · bản đầu', price_amount=89000, cover_url=$2 WHERE id=$1`, [product,firstCover]);
        }
        await addGallery('0002',firstCover,0);
        await addContent('highlight',0,'0010',null,null,'기존 하이라이트','Điểm nổi bật bản đầu');
        await addContent('highlight',1,'0011',null,null,'삭제할 하이라이트','Điểm nổi bật sẽ xóa');
        await addContent('section',0,'0020','기존 일정','Lịch trình bản đầu','기존 일정 설명','Mô tả lịch trình ban đầu');
        await addContent('section',1,'0022','삭제할 일정','Lịch trình sẽ xóa','삭제할 일정 설명','Nội dung lịch trình sẽ xóa');
        await addContent('faq',0,'0030','기존 질문','Câu hỏi ban đầu','기존 답변','Câu trả lời ban đầu');
        await addContent('faq',1,'0032','삭제할 질문','Câu hỏi sẽ xóa','삭제할 답변','Câu trả lời sẽ xóa');
        await db.query('INSERT INTO superez_catalog.product_placements VALUES ($1,$2,$3)', [product,'marketplace',0]);
        const source = await db.query("SELECT id,illustrative FROM superez_catalog.products WHERE slug='shop03-demo-private-tours'");
        assert.equal(source.rows[0]?.illustrative,true);
        await db.query('INSERT INTO superez_catalog.related_products VALUES ($1,$2,$3)', [source.rows[0].id,product,3]);
        break;
      }
      case 'edit':
        assert.equal(existing?.publication,'published');
        await db.query(`UPDATE superez_catalog.products SET name_ko='다낭 공예 투어 · 변경됨', name_vi='Tour thủ công Đà Nẵng · đã cập nhật',
          price_amount=129000, cover_url=$2 WHERE id=$1`, [product,updatedCover]);
        await db.query('UPDATE superez_catalog.product_media SET position=1 WHERE id=$1 AND product_id=$2', [key('0002'),product]);
        await addGallery('0003',updatedCover,0);
        await db.query('DELETE FROM superez_catalog.product_content WHERE id=ANY($1::uuid[]) AND product_id=$2',
          [['0011','0022','0032'].map(key),product]);
        await db.query(`UPDATE superez_catalog.product_content SET position=1, body_ko='변경된 하이라이트', body_vi='Điểm nổi bật đã sửa'
          WHERE id=$1 AND product_id=$2`, [key('0010'),product]);
        await addContent('highlight',0,'0012',null,null,'첫 번째 새 하이라이트','Điểm nổi bật mới xếp đầu');
        await db.query("UPDATE superez_catalog.product_content SET position=1,body_ko='변경된 일정 설명',body_vi='Mô tả lịch trình đã sửa' WHERE id=$1 AND product_id=$2", [key('0020'),product]);
        await addContent('section',0,'0021','새로운 일정','Lịch trình mới','공예 체험 일정','Nội dung trải nghiệm thủ công');
        await db.query("UPDATE superez_catalog.product_content SET position=1, body_ko='변경된 답변',body_vi='Câu trả lời đã sửa' WHERE id=$1 AND product_id=$2", [key('0030'),product]);
        await addContent('faq',0,'0031','새 질문','Câu hỏi mới','새 답변','Câu trả lời mới');
        break;
      case 'unpublish':
        assert.equal(existing?.publication,'published');
        await db.query("UPDATE superez_catalog.products SET publication='unpublished' WHERE id=$1", [product]);
        break;
      case 'restore':
        assert.ok(existing);
        await db.query("UPDATE superez_catalog.products SET publication='unpublished' WHERE id=$1", [product]);
        await db.query(`DELETE FROM superez_catalog.related_products WHERE related_id=$1 AND product_id IN
          (SELECT id FROM superez_catalog.products WHERE slug='shop03-demo-private-tours' AND illustrative)`, [product]);
        await db.query('DELETE FROM superez_catalog.product_placements WHERE product_id=$1', [product]);
        await db.query('DELETE FROM superez_catalog.product_content WHERE product_id=$1', [product]);
        await db.query('DELETE FROM superez_catalog.product_media WHERE product_id=$1', [product]);
        break;
    }
  });
  console.log('SHOP-04 browser mutation:', phase, slug);
} finally { await pool.end(); }
