import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  AllCategoriesGridIcon,
  CompassTourIcon,
  LocalGuideMapIcon,
} from '../../../../components/common/SignatureIcons';
import { marketplaceEnabled, marketplacePath } from '../../../Marketplace/paths';
import './PremiumServices.css';

const STEPS = [
  {
    num: '01',
    Icon: AllCategoriesGridIcon,
    titleKo: '서비스 선택',
    titleVi: 'Lựa chọn dịch vụ',
    descKo: '프라이빗 투어, 호텔, 전용 차량과 원하는 현지 체험을 자유롭게 둘러보세요.',
    descVi: 'Khám phá tour riêng, khách sạn, phương tiện và các trải nghiệm yêu thích.',
  },
  {
    num: '02',
    Icon: LocalGuideMapIcon,
    titleKo: '나만의 일정 구성',
    titleVi: 'Xây dựng chuyến đi',
    descKo: '선택한 서비스를 조합해 우리 일행의 스타일에 맞는 일정을 구성합니다.',
    descVi: 'Kết hợp các dịch vụ và xây dựng hành trình theo nhu cầu cá nhân.',
  },
  {
    num: '03',
    Icon: CompassTourIcon,
    titleKo: '일정 완성 및 맞춤 견적',
    titleVi: 'Hoàn thiện hành trình',
    descKo: 'Super EZ Tour 전담 플래너와 상의해 일정을 확정하고 맞춤 견적을 받아보세요.',
    descVi: 'Trao đổi với Super EZ Tour để hoàn thiện lịch trình và nhận báo giá.',
  },
];

const PremiumServices = () => {
  const { isKorean } = useLanguage();

  return (
    <section
      id="travel-services"
      className="how-it-works-section"
      aria-label={isKorean ? '이용 방법 3단계' : 'Chuyến đi riêng chỉ với 3 bước'}
    >
      <div className="how-it-works-container">
        <div className="how-it-works-header">
          <span className="how-it-works-eyebrow">TRAVEL MADE EASY</span>
          <h2 className="how-it-works-title">
            {isKorean ? '단 3단계로 완성하는 프라이빗 여행' : 'Chuyến đi riêng chỉ với 3 bước'}
          </h2>
          <p className="how-it-works-subtitle">
            {isKorean
              ? '복잡한 준비 없이 원하는 서비스만 골라 나만의 속도로 간편하게 완성하세요.'
              : 'Dễ dàng chọn lọc và cá nhân hóa trọn vẹn hành trình theo nhịp điệu riêng của bạn.'}
          </p>
        </div>

        <ol className="how-it-works-steps">
          {STEPS.map(({ num, Icon, titleKo, titleVi, descKo, descVi }, idx) => (
            <li
              key={num}
              className="how-step-item"
              style={{ '--step-delay': `${idx * 90}ms` }}
            >
              <div className="how-step-visual">
                <span className="how-step-number">{num}</span>
                <div className="how-step-icon-wrap" aria-hidden="true">
                  <Icon size={48} />
                </div>
              </div>
              <h3 className="how-step-title">{isKorean ? titleKo : titleVi}</h3>
              <p className="how-step-desc">{isKorean ? descKo : descVi}</p>
            </li>
          ))}
        </ol>

        <div className="how-it-works-cta-wrap">
          {marketplaceEnabled ? (
            <Link to={marketplacePath} className="how-it-works-cta">
              <span>{isKorean ? '나만의 여행 시작하기' : 'Bắt đầu chuyến đi của bạn'}</span>
              <ArrowRight size={16} className="how-cta-arrow" aria-hidden="true" />
            </Link>
          ) : (
            <a href="#destinations" className="how-it-works-cta">
              <span>{isKorean ? '나만의 여행 시작하기' : 'Bắt đầu chuyến đi của bạn'}</span>
              <ArrowRight size={16} className="how-cta-arrow" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
};

export default PremiumServices;
