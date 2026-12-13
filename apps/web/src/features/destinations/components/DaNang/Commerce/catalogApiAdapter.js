import { customerProductVisible } from '../../../../commerce/customerVisibility.js';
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
import { approvedPreviewMedia } from '../../../../../pages/Marketplace/approvedCatalogPreview.js';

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
    categoryIds: ['daily-tours', 'experiences', 'cruises', 'golf'],
    title: {
      ko: '나만의 방식으로 즐기는 다낭 체험',
      vi: 'Trải nghiệm Đà Nẵng theo cách của bạn',
    },
    subtitle: {
      ko: '데이투어, 골프, 크루즈, 로컬 체험을 우리 일행의 리듬에 맞춰 자유롭게',
      vi: 'Linh hoạt kết hợp tour trong ngày, golf, du thuyền và trải nghiệm bản địa theo nhịp điệu riêng',
    },
  },
  vouchers: {
    id: 'vouchers',
    category: 'VOUCHER',
    categoryIds: ['attraction-tickets', 'dining', 'spa-wellness'],
    title: {
      ko: '완벽한 휴가를 완성하는 셀렉션',
      vi: 'Hoàn thiện kỳ nghỉ của bạn',
    },
    subtitle: {
      ko: '입장권, 미식 다이닝, 프리미엄 스파까지 다낭 여행의 품격을 더해 보세요.',
      vi: 'Tuyển chọn vé tham quan, ẩm thực và liệu trình spa nâng tầm kỳ nghỉ Đà Nẵng.',
    },
  },
  essentials: {
    id: 'essentials',
    category: 'ESSENTIAL',
    categoryIds: ['private-transport', 'local-guides'],
    title: {
      ko: '다낭 여행 필수 서비스',
      vi: 'Dịch vụ thiết yếu tại Đà Nẵng',
    },
    subtitle: {
      ko: '공항 패스트트랙부터 현지 가이드까지',
      vi: 'Fast Track sân bay và hướng dẫn viên đồng hành',
    },
  },
});

const ESSENTIAL_PATTERN = /\b(e-?sim|sim\s*card|fast[\s-]*track|airport[\s-]*transfer|airport[\s-]*assist|visa)\b/i;

export function isTravelEssentialProduct(dto) {
  if (!dto || typeof dto !== 'object') return false;
  if (dto.categoryId === 'private-transport' || dto.categoryId === 'local-guides') {
    return true;
  }
  const corpus = [dto.slug, dto.name?.vi, dto.name?.ko].filter(Boolean).join(' ');
  return ESSENTIAL_PATTERN.test(corpus);
}

function inferExperienceSubtype(dto) {
  if (dto.categoryId === 'golf') return 'GOLF';
  if (dto.categoryId === 'cruises') return 'CRUISE';
  if (dto.categoryId === 'daily-tours') return 'DAILY_TOUR';
  const corpus = [dto.slug, dto.name?.vi, dto.name?.ko, ...(dto.styles || [])].filter(Boolean).join(' ').toLowerCase();
  if (/\bgolf\b|골프/.test(corpus)) return 'GOLF';
  if (/\bcruise\b|du thuy[eề]n|크루즈|yacht/.test(corpus)) return 'CRUISE';
  if (/\bday[\s-]*tour\b|\bdaily\b|trong ng[aà]y|데이투어|반나절|종일/.test(corpus)) return 'DAILY_TOUR';
  return 'LOCAL_EXPERIENCE';
}

function inferEssentialSubtype(dto) {
  if (dto.categoryId === 'private-transport') return 'AIRPORT_TRANSFER';
  if (dto.categoryId === 'local-guides') return 'LOCAL_GUIDE';
  const corpus = [dto.slug, dto.name?.vi, dto.name?.ko].filter(Boolean).join(' ').toLowerCase();
  if (/\be-?sim\b|\bsim\b/.test(corpus)) return 'ESIM';
  if (/fast[\s-]*track/.test(corpus)) return 'FAST_TRACK';
  if (/transfer|airport|s[aâ]n bay|픽업/.test(corpus)) return 'AIRPORT_TRANSFER';
  return 'TICKET';
}

function inferLifestyleSubtype(dto) {
  if (dto.categoryId === 'attraction-tickets') return 'TICKET';
  if (dto.categoryId === 'dining') return 'DINING';
  if (dto.categoryId === 'spa-wellness') return 'WELLNESS';
  const corpus = [dto.slug, dto.name?.vi, dto.name?.ko].filter(Boolean).join(' ').toLowerCase();
  if (/spa|wellness|massage|aroma|스파|웰니스|마사지/.test(corpus)) return 'WELLNESS';
  if (/dining|seafood|restaurant|b[uữ]a|h[aả]i s[aả]n|[aẩ]m th[uự]c|다이닝|미식|레스토랑/.test(corpus)) return 'DINING';
  return 'TICKET';
}

function inferSubtype(dto, collectionCategory) {
  if (collectionCategory === 'DAILY_TOUR') return inferExperienceSubtype(dto);
  if (collectionCategory === 'VOUCHER') return inferLifestyleSubtype(dto);
  if (collectionCategory === 'ESSENTIAL') return inferEssentialSubtype(dto);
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
  const coverSrc = (dto.previewHref ? approvedPreviewMedia(dto.cover?.url) : mediaUrl(dto.cover?.url)) || '';
  const highlights = Array.isArray(dto.content) ? dto.content.filter(item => item.kind === 'highlight') : [];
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
    subtype: inferSubtype(dto, collectionCategory),
    styles: dto.styles ?? [],
    destinationId: dto.destinationIds?.[0] || 'da-nang',
    destinationIds: dto.destinationIds ?? [],
    publicationStatus: dto.previewHref ? 'PREVIEW' : 'PUBLISHED',
    salesStatus: dto.salesStatus || 'open',
    isIllustrative: Boolean(dto.illustrative),
    publicDemoApproved: !dto.previewHref && dto.demoCoverCredit != null,
    commercialVerification: dto.illustrative
      ? null
      : {
          isVerified: true,
          pricingReference: `catalog:${dto.slug}`,
          verifiedBy: 'shared-catalog-api',
        },
    bookingMode: isPaused ? 'UNAVAILABLE' : 'CONSULTATION_ONLY',
    detailRoute: dto.previewHref || productDetailPath(dto.slug),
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
    highlights: {
      ko: highlights.map(item => item.body?.ko).filter(Boolean),
      vi: highlights.map(item => item.body?.vi).filter(Boolean),
    },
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
      customerProductVisible(item) &&
      Array.isArray(item.destinationIds) &&
      item.destinationIds.includes(destinationId)
  );

  const collectionsByKey = {};
  for (const [slotKey, meta] of Object.entries(COLLECTION_META)) {
    const matched = destinationFiltered
      .filter((item) => {
        if (slotKey === 'essentials') {
          return meta.categoryIds.includes(item.categoryId) || isTravelEssentialProduct(item);
        }
        if (slotKey === 'dailyTours') {
          return meta.categoryIds.includes(item.categoryId) && !isTravelEssentialProduct(item);
        }
        return meta.categoryIds.includes(item.categoryId);
      })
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
