/**
 * Official Catalog API -> Destination Commerce Adapter
 *
 * Adapts live PostgreSQL Catalog API product DTOs (`/api/v1/catalog/products?destination=...`)
 * into the CommerceRepository interface consumed by Destination Commerce sections
 * (DaNangPrivatePackages, DaNangDailyTours, DaNangVouchers, DaNangEssentials, ProductQuickPreview).
 *
 * Strictly zero hardcoded/fixture product fallback.
 */

import { productDetailPath } from '../../../../../pages/Marketplace/paths';
import { mediaUrl } from '../../../../../pages/Marketplace/marketplaceData';

const COLLECTION_META = Object.freeze({
  privatePackages: {
    id: 'privatePackages',
    category: 'PRIVATE_PACKAGE',
    categoryIds: ['private-tours'],
    title: {
      ko: '다낭 프라이빗 투어 패키지',
      vi: 'Gói Tour Riêng Đà Nẵng',
    },
    subtitle: {
      ko: '우리 일행만을 위한 100% 프라이빗 맞춤 일정',
      vi: 'Hành trình thiết kế riêng 100% không ghép đoàn',
    },
  },
  dailyTours: {
    id: 'dailyTours',
    category: 'DAILY_TOUR',
    categoryIds: ['experiences', 'cruises', 'golf'],
    title: {
      ko: '다낭 데일리 프라이빗 투어 & 액티비티',
      vi: 'Trải Nghiệm & Tour Trong Ngày Đà Nẵng',
    },
    subtitle: {
      ko: '골프, 크루즈, 로컬 체험을 원하는 일정에 자유롭게',
      vi: 'Trải nghiệm bản địa, golf và du thuyền linh hoạt theo lịch trình',
    },
  },
  vouchers: {
    id: 'vouchers',
    category: 'VOUCHER',
    categoryIds: ['attraction-tickets', 'dining', 'spa-wellness'],
    title: {
      ko: '다낭 티켓 · 다이닝 · 스파 바우처',
      vi: 'Vé Tham Quan, Ẩm Thực & Spa Đà Nẵng',
    },
    subtitle: {
      ko: '검증된 입장권, 다이닝, 웰니스 스파 혜택',
      vi: 'Vé tham quan, ẩm thực và liệu trình spa tuyển chọn',
    },
  },
  essentials: {
    id: 'essentials',
    category: 'ESSENTIAL',
    categoryIds: ['private-transport', 'local-guides'],
    title: {
      ko: '다낭 전용 차량 · 전담 가이드',
      vi: 'Xe Riêng & Hướng Dẫn Viên Đà Nẵng',
    },
    subtitle: {
      ko: '공항 픽업부터 전 일정 전용 차량 및 현지 가이드 케어',
      vi: 'Đưa đón sân bay, xe riêng và hướng dẫn viên đồng hành',
    },
  },
});

function inferSubtype(dto) {
  const styles = dto.styles ?? [];
  if (styles.includes('luxury')) return 'LUXURY_RESORT';
  if (styles.includes('family')) return 'FAMILY';
  if (styles.includes('golf')) return 'GOLF';
  if (styles.includes('honeymoon')) return 'HONEYMOON';
  return 'LUXURY_RESORT';
}

function mapCatalogDtoToCommerceProduct(dto, collectionCategory) {
  const hasVerifiedPrice =
    Number.isSafeInteger(dto.price?.amount) && dto.price.amount > 0;
  const isPaused = dto.salesStatus === 'paused' || dto.salesStatus === 'closed';
  const coverSrc = mediaUrl(dto.cover?.url) || '';
  const coverAlt={ko:dto.cover?.alt?.ko||dto.name?.ko||'',vi:dto.cover?.alt?.vi||dto.name?.vi||''};
  const durationHours =
    Number.isFinite(dto.durationMinutes) && dto.durationMinutes > 0
      ? Math.round(dto.durationMinutes / 60)
      : null;
  const durationLabel =
    durationHours && durationHours >= 24
      ? {
          ko: `${Math.max(1, Math.round(durationHours / 24))}일`,
          vi: `${Math.max(1, Math.round(durationHours / 24))} ngày`,
        }
      : durationHours
      ? { ko: `${durationHours}시간`, vi: `${durationHours} giờ` }
      : { ko: '맞춤 일정', vi: 'Lịch trình linh hoạt' };

  return {
    id: dto.id,
    slug: dto.slug,
    categoryId: dto.categoryId,
    category: collectionCategory,
    subtype: inferSubtype(dto),
    styles: dto.styles ?? [],
    destinationId: dto.destinationIds?.[0] || 'da-nang',
    destinationIds: dto.destinationIds ?? [],
    publicationStatus: 'PUBLISHED',
    salesStatus: dto.salesStatus || 'open',
    isIllustrative: Boolean(dto.illustrative),
    bookingMode: isPaused ? 'UNAVAILABLE' : 'CONSULTATION_ONLY',
    detailRoute: productDetailPath(dto.slug),
    catalogPrice: dto.price,
    title: {
      ko: dto.name?.ko || '',
      vi: dto.name?.vi || dto.name?.ko || '',
    },
    subtitle: {
      ko: dto.summary?.ko || '',
      vi: dto.summary?.vi || dto.summary?.ko || '',
    },
    duration: durationLabel,
    highlights: { ko: [], vi: [] },
    images:coverSrc?[{src:coverSrc,alt:coverAlt}]:[],
    media: {
      hero: coverSrc,
      alt: coverAlt,
    },
    pricing: hasVerifiedPrice
      ? {
          model: 'PER_PERSON_FIXED',
          currency: dto.price.currency || 'KRW',
          baseAmountKrw: dto.price.amount,
          startingAmountKrw: dto.price.amount,
          isIllustrative: Boolean(dto.illustrative),
          unit: dto.price.unit || null,
        }
      : {
          model: 'QUOTE_ONLY',
          currency: dto.price?.currency || 'KRW',
          baseAmountKrw: null,
          startingAmountKrw: null,
          isIllustrative: Boolean(dto.illustrative),
          unit: dto.price?.unit || null,
        },
    optionGroups: [],
  };
}

/**
 * Builds a live read-only CommerceRepository backed purely by official Catalog API items.
 */
export function createLiveCatalogRepository(destinationId, apiItems = []) {
  const destinationFiltered = (Array.isArray(apiItems) ? apiItems : []).filter(
    (item) =>
      Array.isArray(item.destinationIds) &&
      item.destinationIds.includes(destinationId)
  );

  const collectionsByKey = {};
  for (const [slotKey, meta] of Object.entries(COLLECTION_META)) {
    const matched = destinationFiltered
      .filter((item) => meta.categoryIds.includes(item.categoryId))
      .map((dto) => mapCatalogDtoToCommerceProduct(dto, meta.category));

    collectionsByKey[slotKey] = {
      id: meta.id,
      destinationId,
      category: meta.category,
      title: meta.title,
      subtitle: meta.subtitle,
      products: matched,
      featuredProduct: matched[0] || null,
      secondaryProducts: matched.slice(1),
      isIllustrative: matched.some((p) => p.isIllustrative),
    };
  }

  return {
    getDestinationCollection(destId, collectionKey) {
      if (destId !== destinationId) return null;
      return collectionsByKey[collectionKey] || null;
    },
  };
}
