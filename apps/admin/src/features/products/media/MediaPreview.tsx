import { useState } from 'react';
import { ExternalLink, ZoomIn, ZoomOut } from 'lucide-react';
import { useLocale } from '../../../app/locale';
import { Modal } from '../../../ui/components';
import { adminMediaUrl } from './uploadService';
import css from './mediaManager.module.css';

interface MediaPreviewProps {
  url: string;
  alt: string;
  close: () => void;
}

export function MediaPreview({ url, alt, close }: MediaPreviewProps) {
  const { t } = useLocale();
  const [zoomed, setZoomed] = useState(false);
  const src = adminMediaUrl(url);

  return (
    <Modal
      title={t('Xem ảnh đầy đủ', '원본 이미지 보기')}
      description={alt || t('Xem trước hình ảnh ở kích thước lớn', '이미지를 큰 화면으로 미리 봅니다')}
      close={close}
    >
      <div className="stack">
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
