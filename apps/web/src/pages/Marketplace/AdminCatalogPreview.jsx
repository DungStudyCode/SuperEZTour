import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { approvedPreviewMedia, useApprovedCatalogPreview } from './approvedCatalogPreview';
import { CatalogImage } from './CatalogState';
import './Marketplace.css';

const fields = {
  name: ['상품명', 'Tên sản phẩm'],
  summary: ['요약', 'Tóm tắt'],
  overview: ['소개', 'Mô tả'],
};

function DraftContent({ initialProduct, locale, tr }) {
  const [product, setProduct] = useState(initialProduct);
  const [status, setStatus] = useState('idle');
  const path = '/api/v1/admin/catalog/preview/products/' + encodeURIComponent(product.id);

  async function save(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setStatus('saving');
    try {
      const session = await fetch('/api/v1/admin/auth/csrf', { credentials: 'same-origin', cache: 'no-store' });
      if (!session.ok) throw new Error('session');
      const { csrfToken } = await session.json();
      const result = await fetch(path, {
        method: 'PATCH', credentials: 'same-origin', cache: 'no-store',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
        body: JSON.stringify({ ...body, revision: product.revision }),
      });
      if (!result.ok) throw new Error(result.status === 409 ? 'conflict' : 'save');
      setProduct(await result.json());
      setStatus('saved');
    } catch (error) {
      setStatus(error.message === 'conflict' ? 'conflict' : 'error');
    }
  }

  return <>
    <h1>{product.name[locale]}</h1>
    <p>{tr('상품 예시 · 판매 불가', 'Sản phẩm minh họa · Đóng bán')}</p>
    <CatalogImage url={product.cover?.url} alt={product.cover?.alt?.[locale]} resolve={approvedPreviewMedia} />
    <p>{product.summary[locale]}</p>
    <p>{product.overview[locale]}</p>
    <ul>{product.content.map(item => <li key={item.id}>{item.body[locale]}</li>)}</ul>
    <form key={product.revision} onSubmit={save}>
      <fieldset disabled={status === 'saving'}>
        <legend>{tr('상품 내용 편집', 'Chỉnh sửa nội dung hồ sơ')}</legend>
        {Object.entries(fields).flatMap(([field, labels]) => ['ko','vi'].map(language => (
          <label key={field + language} style={{ display: 'block' }}>
            {tr(...labels)} · {language.toUpperCase()}
            <textarea name={field + (language === 'ko' ? 'Ko' : 'Vi')} required maxLength={1000}
              defaultValue={product[field][language]} rows={field === 'overview' ? 4 : 2} />
          </label>
        )))}
        <button type="submit">{tr('저장', 'Lưu nội dung')}</button>
      </fieldset>
      <p role="status">
        {status === 'saved' && tr('저장 완료', 'Đã lưu')}
        {status === 'conflict' && tr('최신 내용을 다시 불러오세요.', 'Hồ sơ đã thay đổi. Hãy tải lại trang.')}
        {status === 'error' && tr('저장할 수 없습니다.', 'Không lưu được nội dung.')}
      </p>
    </form>
  </>;
}

import DailyTourPreview from './DailyTourPreview';
export default function AdminCatalogPreview() {
  return new URLSearchParams(location.search).get('category')==='honeymoon'?<DailyTourPreview honeymoon/>:<CatalogPreview/>;
}
function CatalogPreview() {
  const { productId } = useParams();
  const { language, setLanguage } = useLanguage();
  const locale = language === 'vi' ? 'vi' : 'ko';
  const tr = (ko, vi) => locale === 'vi' ? vi : ko;
  const response = useApprovedCatalogPreview('/products/' + encodeURIComponent(productId));
  return <main className="market"><div className="market-wrap">
    <Link to="/destinations/da-nang">{tr('다낭으로 돌아가기', 'Quay lại Đà Nẵng')}</Link>{' '}
    <button type="button" aria-pressed={locale === 'ko'} onClick={() => setLanguage('ko')}>KO</button>{' '}
    <button type="button" aria-pressed={locale === 'vi'} onClick={() => setLanguage('vi')}>VI</button>
    {response?.data ? <DraftContent key={productId} initialProduct={response.data} locale={locale} tr={tr} />
      : <p role="status">{response ? tr('미리보기를 열 수 없습니다.', 'Không mở được bản xem trước.')
        : tr('불러오는 중…', 'Đang tải…')}</p>}
  </div></main>;
}
