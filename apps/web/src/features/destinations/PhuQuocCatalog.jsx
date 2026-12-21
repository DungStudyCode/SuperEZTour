import React from 'react';
import { Link } from 'react-router-dom';
import { marketCategories, marketCategory } from '@superez/contracts/marketplace';
import { catalogPaths, useCatalog } from '../../pages/Marketplace/catalogClient';
import { marketplacePath, productDetailPath } from '../../pages/Marketplace/paths';
import PremiumProductCard from '../commerce/components/PremiumProductCard';
import './PhuQuocCatalog.css';

const path = catalogPaths.featured({ destination: 'phu-quoc', placement: 'destination', limit: '50' });

export default function PhuQuocCatalog({ locale, title }) {
  const { data, loading, error, retry } = useCatalog(path);
  const ko = locale === 'ko';
  const products = (data?.items ?? []).filter(item => !item.illustrative);
  return (
    <main className="pq-catalog">
      <header>
        <h1>{title}</h1>
        <p>{ko ? '섬을 둘러보는 프라이빗 투어부터 여유로운 리조트 휴식까지, 나만의 푸꾸옥 여행을 계획해 보세요.' :
          'Từ chuyến khám phá đảo riêng tư đến kỳ nghỉ bên biển, chọn trải nghiệm cho hành trình Phú Quốc của bạn.'}</p>
        <Link to={marketplacePath + '?destination=phu-quoc'}>{ko ? '푸꾸옥 상품 전체 보기' : 'Xem tất cả sản phẩm Phú Quốc'} →</Link>
      </header>
      {loading && <p role="status">{ko ? '상품을 불러오는 중입니다…' : 'Đang tải sản phẩm…'}</p>}
      {error && <button type="button" onClick={retry}>{ko ? '상품을 불러오지 못했습니다. 다시 시도' : 'Không tải được sản phẩm. Thử lại'}</button>}
      {!loading && !error && !products.length && <p>{ko ? '현재 이용 가능한 상품이 없습니다.' : 'Hiện chưa có sản phẩm khả dụng.'}</p>}
      {marketCategories.map(category => {
        const items = products.filter(item => marketCategory(item) === category.id);
        if (!items.length) return null;
        return (
          <section key={category.id} id={`pq-cat-${category.id}`}>
            <h2>{category.name[locale]}</h2>
            <div className="pq-catalog-grid">
              {items.map(product => <PremiumProductCard key={product.id} product={product}
                locale={locale} categoryName={category.name[locale]} to={productDetailPath(product.slug)} />)}
            </div>
          </section>
        );
      })}
    </main>
  );
}
