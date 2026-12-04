import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { mediaUrl } from './marketplaceData';

function Image({ url, alt, lazy }) {
  const [missing, setMissing] = useState(false);
  return url && !missing
    ? <img src={url} alt={alt} loading={lazy ? 'lazy' : 'eager'} decoding="async" onError={() => setMissing(true)} />
    : <span className="catalog-image-fallback" role={alt ? 'img' : undefined} aria-label={alt || undefined}><ImageOff size={24} aria-hidden="true" /></span>;
}

export function CatalogImage({ url, alt = '', lazy = true, resolve = mediaUrl }) {
  const resolved = resolve(url);
  return <Image key={resolved ?? 'missing'} url={resolved} alt={alt} lazy={lazy} />;
}

export function CatalogState({ request, text, missing = false, onRetry = request.retry }) {
  if (request.loading) return <div className="catalog-skeleton" role="status" aria-label={text('불러오는 중', 'Đang tải')}><span /><span /><span /></div>;
  if (!request.error) return null;
  return <div className="market-empty" role="status">
    <p>{missing && request.error.status === 404
      ? text('상품을 찾을 수 없거나 공개되지 않았습니다.', 'Không tìm thấy sản phẩm hoặc sản phẩm chưa được công khai.')
      : text('상품 정보를 불러올 수 없습니다.', 'Không tải được dữ liệu danh mục.')}</p>
    {(!missing || request.error.status !== 404) && <button type="button" className="market-reset-btn" onClick={onRetry}>{text('다시 시도', 'Thử lại')}</button>}
  </div>;
}
