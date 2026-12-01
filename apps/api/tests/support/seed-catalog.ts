import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createPool, transaction } from '../../src/database/pool.ts';
import { disposableConfig } from './disposable-config.ts';
import { roleFor, verifyConnection } from './database-target-guard.ts';

const fixtures = [
  ['private-tours','da-nang','해안 프라이빗 투어','Tour riêng ven biển','person','starting',540000,'multi-day',7200,'family','해안 여행 일정 예시','Lịch trình ven biển minh họa'],
  ['accommodation','da-nang','해변 리조트 객실','Phòng resort ven biển','room-night','fixed',185000,'flexible',null,'luxury','객실 및 편의시설 예시','Mẫu phòng và tiện nghi'],
  ['private-transport','ha-noi','공항 전용 차량','Xe riêng sân bay','vehicle-trip','fixed',42000,'single-use',60,'family','차량 1대 편도 예시','Mẫu một xe cho chuyến một chiều'],
  ['golf','da-nang','18홀 골프 라운드','Lượt golf 18 hố','person-round','starting',160000,'half-day',240,'outdoor','그린피 구성 예시','Ví dụ gói phí sân'],
  ['attraction-tickets','hue','유적지 입장권','Vé tham quan di tích','ticket','fixed',32000,'single-use',null,'culture','지정일 입장권 예시','Ví dụ vé vào cửa theo ngày'],
  ['experiences','ninh-binh','공예 체험','Trải nghiệm thủ công','session','fixed',49000,'half-day',120,'culture','현지 공예 프로그램 예시','Mẫu chương trình thủ công địa phương'],
  ['dining','phu-quoc','해산물 식사권','Phiếu ăn hải sản','person','fixed',35000,'single-use',90,'food','식사 구성 예시','Mẫu gói ăn uống'],
  ['cruises','ha-long','하롱베이 주간 크루즈','Du thuyền ban ngày Hạ Long','person-cruise','starting',63000,'day',360,'outdoor','선상 일정 예시','Mẫu lịch trình trên du thuyền'],
  ['spa-wellness','nha-trang','아로마 스파','Spa tinh dầu','session','fixed',29000,'single-use',60,'wellness','트리트먼트 예시','Mẫu liệu trình'],
  ['local-guides','ha-noi','한국어 현지 가이드','Hướng dẫn viên tiếng Hàn',null,'quote-only',null,'flexible',null,'culture','일정 동행 예시','Mẫu đồng hành theo lịch trình'],
  ['private-tours','da-lat','작성 중 예시','Mẫu nháp','person','fixed',89000,'day',300,'outdoor','작성 중','Đang soạn'],
  ['private-tours','sa-pa','보관된 예시','Mẫu đã lưu trữ','person','fixed',99000,'day',300,'outdoor','예시 종료','Mẫu đã lưu trữ'],
] as const;

function id(key: string) {
  const hash = createHash('sha256').update('superez/shop03/v1/' + key).digest('hex');
  return `${hash.slice(0,8)}-${hash.slice(8,12)}-5${hash.slice(13,16)}-a${hash.slice(17,20)}-${hash.slice(20,32)}`;
}

export async function seedCatalog() {
  const { record, config } = await disposableConfig('migrator');
  const pool = createPool(config, () => {});
  try {
    return await transaction(pool, async db => {
      await verifyConnection(db, record, 'migrator');
      const runtime = roleFor(record, 'runtime');
      await db.query(`GRANT USAGE ON SCHEMA superez_catalog TO ${runtime};
        GRANT SELECT ON superez_catalog.visible_categories,superez_catalog.published_products,superez_catalog.preview_products TO ${runtime}`);
      let inserted = 0;
      let insertedTour = false;
      for (const [index, fixture] of fixtures.entries()) {
        const [category,destination,ko,vi,unit,mode,amount,format,duration,style,bodyKo,bodyVi] = fixture;
        const status = index === 10 ? 'draft' : index === 11 ? 'archived' : 'published';
        const slug = 'shop03-demo-' + (index < 10 ? category : status);
        const product = id(slug);
        const cover = `/assets/home/product-collection/${category}.jpg`;
        const result = await db.query(`INSERT INTO superez_catalog.products
          (id,category_id,slug,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
           cover_url,cover_alt_ko,cover_alt_vi,service_format,duration_minutes,price_mode,price_amount,price_unit,
           price_group_size,publication,illustrative,first_published_at,display_order)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,true,$21,$22)
          ON CONFLICT (id) DO NOTHING`, [
          product,category,slug,destination,ko,vi,bodyKo,bodyVi,
          `${bodyKo}. 검토용 상품이며 예약할 수 없습니다.`, `${bodyVi}. Dữ liệu duyệt giao diện, chưa mở bán.`,
          cover,'예시 이미지','Ảnh minh họa',format,duration,mode,amount,unit,index === 0 ? 4 : null,status,
          status === 'draft' ? null : '2026-11-30T00:00:00Z',index,
        ]);
        inserted += result.rowCount ?? 0;
        const { rows } = await db.query('SELECT slug,illustrative FROM superez_catalog.products WHERE id=$1', [product]);
        assert.deepEqual(rows[0], { slug, illustrative: true }, 'Seed identity collision');
        if (!result.rowCount) continue;
        if (index === 0) insertedTour = true;
        await db.query('INSERT INTO superez_catalog.product_styles VALUES ($1,$2)', [product,style]);
        await db.query('INSERT INTO superez_catalog.product_media VALUES ($1,$2,$3,$4,$5,$6,0)',
          [id(slug+'/cover'),product,'image',cover,'예시 이미지','Ảnh minh họa']);
        const blocks = [
          ['highlight',null,null,bodyKo,bodyVi],
          ['included',null,null,'화면 검토용 서비스 구성','Mô tả dịch vụ để duyệt giao diện'],
          ['excluded',null,null,'실시간 예약 및 결제','Đặt chỗ và thanh toán trực tuyến'],
          ['section','상품 구성','Nội dung dịch vụ',bodyKo,bodyVi],
          ['policy','이용 안내','Điều kiện sử dụng','가격과 이용 가능 여부는 확정되지 않았습니다.','Giá và khả năng phục vụ chưa được xác nhận.'],
          ['faq','예약할 수 있나요?','Có thể đặt dịch vụ không?','이 데이터는 데모에만 사용합니다.','Dữ liệu này chỉ dùng cho demo.'],
        ];
        for (const [kind,headingKo,headingVi,textKo,textVi] of blocks) {
          await db.query('INSERT INTO superez_catalog.product_content VALUES ($1,$2,$3,$4,$5,$6,$7,0)',
            [id(slug+'/'+kind),product,kind,headingKo,headingVi,textKo,textVi]);
        }
        if (index < 4) {
          for (const placement of ['homepage','marketplace','destination']) {
            await db.query('INSERT INTO superez_catalog.product_placements VALUES ($1,$2,$3)', [product,placement,index]);
          }
        }
      }
      if (insertedTour) {
        const tour = id('shop03-demo-private-tours');
        await db.query('INSERT INTO superez_catalog.product_destinations VALUES ($1,$2) ON CONFLICT DO NOTHING', [tour,'hue']);
        for (const [position,key] of ['accommodation','draft','archived'].entries()) {
          await db.query('INSERT INTO superez_catalog.related_products VALUES ($1,$2,$3) ON CONFLICT (product_id,related_id) DO NOTHING',
            [tour,id('shop03-demo-'+key),position]);
        }
      }
      return inserted;
    });
  } finally { await pool.end(); }
}

if (import.meta.main) console.log('Catalog demo rows inserted:', await seedCatalog());
