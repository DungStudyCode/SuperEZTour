import {ProductTierBadge} from '@superez/contracts/tier-badge';
export default function ProductCode({ product, locale }) {
  if (!product?.productCode) return <ProductTierBadge compact tier={product?.productTier} tiers={product?.tiers} locale={locale}/>;
  return (
    <small style={{ display: 'block', marginBlock: '6px', fontSize: '0.8125rem', lineHeight: 1.45, overflowWrap: 'anywhere' }}>
      <ProductTierBadge compact tier={product.productTier} tiers={product.tiers} locale={locale}/> {locale === 'ko' ? '상품 코드' : 'Mã sản phẩm'} · {product.productCode}
    </small>
  );
}
