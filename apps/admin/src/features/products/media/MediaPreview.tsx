import { useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, ZoomIn, ZoomOut } from 'lucide-react';
import { useLocale } from '../../../app/locale';
import { Modal } from '../../../ui/components';
import { adminMediaUrl } from './uploadService';
import css from './mediaManager.module.css';

interface MediaPreviewProps {
  url: string;
  alt: string;
  close: () => void;
  position?: {index:number; total:number};
  onStep: (delta: -1 | 1) => void;
}

export function MediaPreview({ url, alt, close, position, onStep }: MediaPreviewProps) {
  const { t } = useLocale();
  const [zoomed, setZoomed] = useState(false);
  const src = adminMediaUrl(url);
  const step = (delta: -1 | 1) => {
    setZoomed(false);
    onStep(delta);
  };

  return (
    <Modal
      title={t('Xem ảnh đầy đủ', '원본 이미지 보기')}
      description={alt || t('Xem trước hình ảnh ở kích thước lớn', '이미지를 큰 화면으로 미리 봅니다')}
      close={close}
    >
      <div className="stack" onKeyDown={event => {
        if (!position || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      }}>
        <div style={{ overflow: 'auto', maxHeight: '76vh', borderRadius: 8 }}>
          <img
            src={src}
            alt={alt}
            className={css.lightboxImg}
            style={zoomed ? { maxHeight: 'none', width: '160%', cursor: 'zoom-out' } : { cursor: 'zoom-in' }}
            onClick={() => setZoomed((z) => !z)}
          />
        </div>
        <div className="actions" style={{ justifyContent: 'space-between' }}>
          {position && <div className="actions">
            <button type="button" aria-label={t('Ảnh trước', '이전 이미지')} onClick={() => step(-1)}><ChevronLeft size={16}/></button>
            <span aria-live="polite">{position.index + 1} / {position.total}</span>
            <button type="button" aria-label={t('Ảnh tiếp', '다음 이미지')} onClick={() => step(1)}><ChevronRight size={16}/></button>
          </div>}
          <button type="button" className={css.secondaryBtn} onClick={() => setZoomed((z) => !z)}>
            {zoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
            {zoomed ? t('Thu nhỏ', '축소') : t('Phóng to', '확대')}
          </button>
          <a className={css.linkBtn} href={src} target="_blank" rel="noreferrer">
            <ExternalLink size={14} />
            {t('Mở trong tab mới', '새 탭에서 열기')}
          </a>
        </div>
      </div>
    </Modal>
  );
}
