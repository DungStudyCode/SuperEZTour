export default function ProductCode({ product, locale }) {
  if (!product?.productCode) return null;
  return (
    <small style={{ display: 'block', marginBlock: '6px', fontSize: '0.8125rem', lineHeight: 1.45, overflowWrap: 'anywhere' }}>
      {locale === 'ko' ? '상품 코드' : 'Mã sản phẩm'} · {product.productCode}
    </small>
  );
}
