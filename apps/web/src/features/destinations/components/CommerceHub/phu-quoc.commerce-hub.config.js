/**
 * Super EZ Tour — WEB-PQ · Phu Quoc Service Discovery Hub Configuration
 *
 * Uses the exact same Shared `DestinationCommerceHub` UI foundation as Da Nang.
 * Strictly driven by live canonical PostgreSQL Catalog API DTOs (`destination=phu-quoc`)
 * — zero hardcoded products, zero fake prices, zero Da Nang assets or labels.
 */
import { getPhuQuocMediaSrc } from '../../data/media/phu-quoc.media.js';

export const PHU_QUOC_COMMERCE_HUB_CONFIG = Object.freeze({
  destinationId: 'phu-quoc',
  names: Object.freeze({
    vi: 'Phú Quốc',
    ko: '푸꾸옥',
  }),
  heroImage: getPhuQuocMediaSrc('living-island-panorama'),
  heroImagePosition: '50% 48%',
  heroTitle: Object.freeze({
    vi: 'Khám phá dịch vụ Phú Quốc',
    ko: '푸꾸옥 여행 상품 둘러보기',
  }),
  heroSlogan: Object.freeze({
    vi: 'Tour riêng 100% · Không ghép đoàn.',
    ko: '100% 단독 투어 · 다른 팀과 합류 없이',
  }),
  searchPlaceholder: Object.freeze({
    vi: 'Tìm tour riêng, daily tour, resort, golf Phú Quốc, vé cáp treo...',
    ko: '프라이빗 투어, 데이투어, 리조트, 푸꾸옥 골프, 입장권 검색...',
  }),
  quickSearchChips: Object.freeze([
    { id: 'private-tours', category: 'private-tours', vi: 'Tour riêng', ko: '프라이빗 투어' },
    { id: 'experiences', category: 'experiences', vi: 'Daily Tour', ko: '데이투어' },
    { id: 'accommodation', category: 'accommodation', vi: 'Resort & Villa', ko: '리조트 · 빌라' },
    { id: 'golf', category: 'golf', vi: 'Golf Phú Quốc', ko: '푸꾸옥 골프' },
    { id: 'tickets-vouchers', category: 'tickets-vouchers', vi: 'Vé & Trải nghiệm', ko: '입장권 · 체험' },
  ]),
  categories: Object.freeze([
    {
      key: 'private-tours',
      index: '01',
      icon: 'private-tours',
      hash: 'pq-cat-private-tours',
      label: { vi: 'Tour riêng', ko: '프라이빗 투어' },
      shortDesc: {
        vi: 'Hành trình Phú Quốc thiết kế riêng 100%, gồm Tour gia đình, Nam–Bắc đảo & Honeymoon.',
        ko: '가족·커플·허니문 우리 일행만을 위한 100% 단독 푸꾸옥 일정.',
      },
      image: getPhuQuocMediaSrc('south-kiss-bridge-gold-real'),
      objectPosition: '50% 54%',
    },
    {
      key: 'experiences',
      index: '02',
      icon: 'experiences',
      hash: 'pq-cat-experiences',
      label: { vi: 'Daily Tour', ko: '데이투어 · 체험' },
      shortDesc: {
        vi: 'Tour 4 đảo & cáp treo Hòn Thơm, Safari & Grand World, VinWonders và Nam đảo.',
        ko: '안토이 4섬 & 혼똔 케이블카, 사파리·그랜드월드, 빈원더스 데이투어.',
      },
      image: getPhuQuocMediaSrc('ti-set-sail-canoe'),
      objectPosition: '58% 56%',
    },
    {
      key: 'accommodation',
      index: '03',
      icon: 'accommodation',
      hash: 'pq-cat-accommodation',
      label: { vi: 'Lưu trú', ko: '숙소 · 리조트' },
      shortDesc: {
        vi: 'Hệ thống resort 5 sao Bãi Trường, Bãi Khem và Bắc đảo Phú Quốc.',
        ko: '롱비치·켐비치·북부 해변 5성급 리조트와 프라이빗 빌라.',
      },
      image: getPhuQuocMediaSrc('ti-mayrut-trong'),
      objectPosition: '50% 54%',
    },
    {
      key: 'golf',
      index: '04',
      icon: 'golf',
      hash: 'pq-cat-golf',
      label: { vi: 'Golf', ko: '골프' },
      shortDesc: {
        vi: 'Eschuri Vũng Bầu Golf & Vinpearl Golf Phú Quốc giữa thiên nhiên Bắc đảo.',
        ko: '에슈리 붕바우 골프 · 빈펄 골프 푸꾸옥 라운드 패키지.',
      },
      // Canonical real photo from GF-PQC-0001 (Eschuri Vũng Bầu Golf)
      image: '/api/v1/catalog/media/e1e0d0ae0d75b4f70f8773950a091ab01c8dcd1572a7a0cea54fda46f6c22e9e',
      objectPosition: '50% 48%',
    },
    {
      key: 'tickets-vouchers',
      index: '05',
      icon: 'tickets-vouchers',
      hash: 'pq-cat-attraction-tickets',
      label: { vi: 'Vé & Voucher', ko: '입장권 · 바우처' },
      shortDesc: {
        vi: 'Vé cáp treo Hòn Thơm, VinWonders, Safari, show đêm & voucher dịch vụ.',
        ko: '혼똔 케이블카, 빈원더스, 사파리 입장권 및 미식·스파 바우처.',
      },
      image: getPhuQuocMediaSrc('south-cable-aerial-real'),
      objectPosition: '50% 46%',
    },
    {
      key: 'essentials',
      index: '06',
      icon: 'essentials',
      hash: 'pq-cat-private-transport',
      label: { vi: 'Tiện ích', ko: '여행 필수템' },
      shortDesc: {
        vi: 'Xe riêng sân bay Phú Quốc, hướng dẫn viên song ngữ & hỗ trợ hành trình.',
        ko: '푸꾸옥 공항 전용 차량, 전담 가이드 및 여행 편의 지원.',
      },
      image: getPhuQuocMediaSrc('west-harbor'),
      objectPosition: '50% 56%',
    },
  ]),
});
