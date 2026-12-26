import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BRAND_CONFIG, companyInfo } from '../../../../../constants/brand.config';
import { getDestinationItineraryPath } from '../../../data/destinationRoutes.config';

/**
 * WEB-DN-MOBILE-V2 — SC07 Dedicated Vertical Brand Ending for Da Nang Mobile.
 * Immediately legible (no blank starry screen at 0%), crisp mascot & logo, no legacy footer.
 */
export default function DaNangMobileSC07BrandEnding({ lang = 'vi', destinationId = 'da-nang' }) {
  const isKo = lang === 'ko';
  const itineraryPath = getDestinationItineraryPath(destinationId);

  return (
    <section
      className="dnm-sc07"
      aria-label={isKo ? 'Super EZ Tour 브랜드 시그니처 엔딩' : 'Màn kết thương hiệu Super EZ Tour'}
    >
      <div style={{ width: '100%' }}>
        <p className="dnm-eyebrow">SUPER EZ TOUR · {isKo ? '다낭' : 'ĐÀ NẴNG'}</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '18px 0' }}>
        <img
          src={BRAND_CONFIG.mascot}
          alt={isKo ? 'Super EZ Tour 공식 마스코트' : 'Biểu tượng chính thức Super EZ Tour'}
          className="dnm-sc07-mascot"
          loading="lazy"
        />
        <h2 className="dnm-sc07-wordmark">
          SUPER <span>EZ</span> TOUR
        </h2>
        <div className="dnm-divider dnm-divider--center" />
        <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.88)', maxWidth: 300 }}>
          {isKo
            ? '100% 단독 투어 · 다른 팀과 합류 없이'
            : 'Tour riêng 100% · Không ghép đoàn.'}
        </p>
        <div style={{ marginTop: 26 }}>
          <Link to={itineraryPath} className="dnm-sc07-cta">
            <span>{isKo ? '다낭 서비스 둘러보기' : 'Khám phá dịch vụ Đà Nẵng'}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <footer className="dnm-sc07-legal">
        {companyInfo?.contact?.isVerified && companyInfo?.contact?.hotline ? (
          <span>
            {isKo ? '고객센터' : 'Hotline'}: {companyInfo.contact.hotline}
          </span>
        ) : null}
        <span>
          © {new Date().getFullYear()} Super EZ Tour ·{' '}
          {isKo ? '100% 프라이빗 투어' : 'Du lịch riêng tư 100%'}
        </span>
      </footer>
    </section>
  );
}
