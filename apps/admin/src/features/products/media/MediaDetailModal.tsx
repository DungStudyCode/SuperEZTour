import { useState } from 'react';
import { Expand, RefreshCw, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import { useLocale } from '../../../app/locale';
import { Modal } from '../../../ui/components';
import type { MediaImageItem } from './types';
import { adminMediaUrl, formatBytes, formatMimeLabel } from './uploadService';
import css from './mediaManager.module.css';

interface MediaDetailModalProps {
  image: MediaImageItem;
  isCover: boolean;
  locked: boolean;
  onApply: (updated: MediaImageItem, setAsCover: boolean) => void;
  onReplaceRequest: (image: MediaImageItem) => void;
  onRemove: (image: MediaImageItem) => void;
  onPreviewFull: (image: MediaImageItem) => void;
  close: () => void;
}

export function MediaDetailModal({
  image,
  isCover,
  locked,
  onApply,
  onReplaceRequest,
  onRemove,
  onPreviewFull,
  close,
}: MediaDetailModalProps) {
  const { t } = useLocale();
  const [draft, setDraft] = useState<MediaImageItem>({ ...image });
  const [markCover, setMarkCover] = useState(isCover);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(
    image.width && image.height ? { w: image.width, h: image.height } : null
  );
  const [zoomed, setZoomed] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const isDirty =
    draft.altVi !== image.altVi ||
    draft.altKo !== image.altKo ||
    (draft.captionVi ?? '') !== (image.captionVi ?? '') ||
    (draft.captionKo ?? '') !== (image.captionKo ?? '') ||
    markCover !== isCover;

  function handleSafeClose() {
    if (
      isDirty &&
      !window.confirm(
        t('Bạn có thay đổi chưa lưu trong cửa sổ này. Bỏ thay đổi?', '저장하지 않은 변경 사항이 있습니다. 취소할까요?')
      )
    ) {
      return;
    }
    close();
  }

  function handleSave() {
    const nextAltVi = draft.altVi.trim();
    const nextAltKo = draft.altKo.trim();
    if (!nextAltVi || !nextAltKo) {
      setValidationError(
        t('Vui lòng nhập mô tả ảnh cho cả Tiếng Việt và Tiếng Hàn.', '베트남어 및 한국어 이미지 설명을 모두 입력하세요.')
      );
      return;
    }
    if (/[<>]/.test(nextAltVi) || /[<>]/.test(nextAltKo)) {
      setValidationError(t('Mô tả không được chứa ký tự < hoặc >.', '설명에 < 또는 > 문자를 사용할 수 없습니다.'));
      return;
    }
    setValidationError(null);
    onApply(
      {
        ...draft,
        altVi: nextAltVi,
        altKo: nextAltKo,
        captionVi: nextAltVi,
        captionKo: nextAltKo,
      },
      markCover
    );
  }

  const src = adminMediaUrl(draft.url);
  const displayFilename =
    draft.filename || decodeURIComponent(draft.url.split('/').pop() || 'image');
  const displayDimensions = naturalSize
    ? `${naturalSize.w} × ${naturalSize.h} px`
    : '—';
  const displayFormat = formatMimeLabel(draft.mime, draft.url);

  return (
    <Modal
      title={t('Chi tiết hình ảnh', '이미지 상세')}
      description={t(
        'Xem thông tin tệp và chỉnh sửa mô tả hiển thị (alt text) cho Customer Website.',
        '파일 정보를 확인하고 고객 웹사이트용 대체 텍스트(alt text)를 편집하세요.'
      )}
      close={handleSafeClose}
    >
      <div className={css.detailLayout}>
        {/* Left: Large Preview + Real File Metadata */}
        <div>
          <div className={css.detailPreviewBox}>
            <img
              src={src}
              alt={t(draft.altVi, draft.altKo)}
              className={`${css.detailPreviewImg} ${zoomed ? css.detailPreviewZoomed : ''}`}
              onClick={() => setZoomed((z) => !z)}
              onLoad={(e) => {
                if (!naturalSize && e.currentTarget.naturalWidth > 0) {
                  setNaturalSize({
                    w: e.currentTarget.naturalWidth,
                    h: e.currentTarget.naturalHeight,
                  });
                }
              }}
            />
            <div className={css.detailPreviewTools}>
              <button
                type="button"
                className={css.coverIconBtn}
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? t('Thu nhỏ', '축소') : t('Phóng to', '확대')}
              >
                {zoomed ? <ZoomOut size={14} /> : <ZoomIn size={14} />}
              </button>
              <button
                type="button"
                className={css.coverIconBtn}
                onClick={() => onPreviewFull(draft)}
                aria-label={t('Xem toàn màn hình', '전체 화면 보기')}
              >
                <Expand size={14} />
              </button>
            </div>
          </div>

          <dl className={css.metaGrid}>
            <div>
              <dt>{t('Tên tệp', '파일 이름')}</dt>
              <dd>{displayFilename}</dd>
            </div>
            <div>
              <dt>{t('Kích thước pixel', '해상도')}</dt>
              <dd>{displayDimensions}</dd>
            </div>
            <div>
              <dt>{t('Dung lượng', '파일 크기')}</dt>
              <dd>{formatBytes(draft.bytes)}</dd>
            </div>
            <div>
              <dt>{t('Định dạng', '형식')}</dt>
              <dd>{displayFormat}</dd>
            </div>
          </dl>
        </div>

        {/* Right: Editable Localized Information + Set as Cover */}
        <div className={css.detailForm}>
          <label className={css.detailField}>
            <span>{t('Mô tả ảnh — Tiếng Việt', '이미지 설명 — 베트남어')}</span>
            <textarea
              maxLength={1000}
              disabled={locked || Boolean(draft.isPendingAttach)}
              placeholder={t('Nhập mô tả tiếng Việt (dùng làm alt text trên website)…', '베트남어 이미지 설명 입력…')}
              value={draft.altVi}
              onChange={(e) => {
                setValidationError(null);
                setDraft({ ...draft, altVi: e.target.value });
              }}
            />
          </label>

          <label className={css.detailField}>
            <span>{t('Mô tả ảnh — 한국어', '이미지 설명 — 한국어')}</span>
            <textarea
              maxLength={1000}
              disabled={locked || Boolean(draft.isPendingAttach)}
              placeholder={t('Nhập mô tả tiếng Hàn (dùng làm alt text trên website)…', '한국어 이미지 설명 입력…')}
              value={draft.altKo}
              onChange={(e) => {
                setValidationError(null);
                setDraft({ ...draft, altKo: e.target.value });
              }}
            />
          </label>

          {draft.isPendingAttach && (
            <p className="muted" style={{ margin: 0, fontSize: '0.8rem' }}>
              {t(
                'Hãy bấm "Lưu thay đổi" ở trang sản phẩm để hoàn tất gắn ảnh này trước khi sửa mô tả.',
                '이 이미지를 상품에 저장한 후 설명을 편집할 수 있습니다.'
              )}
            </p>
          )}

          <label className={css.coverToggle}>
            <input
              type="checkbox"
              checked={markCover}
              disabled={locked || isCover}
              onChange={(e) => setMarkCover(e.target.checked)}
            />
            <span>{t('Đặt làm ảnh đại diện', '대표 이미지로 설정')}</span>
          </label>

          {validationError && (
            <p role="alert" className={css.statusErr} style={{ margin: 0, fontSize: '0.82rem' }}>
              {validationError}
            </p>
          )}
        </div>
      </div>

      {/* Footer Actions: Left Remove, Right Replace + Save */}
      <footer className={css.detailFooter}>
        <button
          type="button"
          className={css.dangerBtn}
          disabled={locked || isCover}
          title={
            isCover
              ? t('Không thể gỡ ảnh đang làm ảnh đại diện. Hãy đổi ảnh đại diện khác trước.', '대표 이미지는 제거할 수 없습니다.')
              : undefined
          }
          onClick={() => {
            if (
              window.confirm(
                t(
                  'Gỡ ảnh này khỏi sản phẩm? Tài nguyên gốc trong Thư viện Media sẽ không bị xóa.',
                  '상품에서 이 이미지를 제거할까요? 미디어 라이브러리의 원본 파일은 삭제되지 않습니다.'
                )
              )
            ) {
              onRemove(draft);
            }
          }}
        >
          <Trash2 size={14} />
          {t('Gỡ ảnh khỏi sản phẩm', '상품에서 이미지 제거')}
        </button>

        <div className={css.detailFooterRight}>
          {!draft.isPendingAttach && (
            <button
              type="button"
              className={css.secondaryBtn}
              disabled={locked}
              onClick={() => onReplaceRequest(draft)}
            >
              <RefreshCw size={14} />
              {t('Thay ảnh', '이미지 교체')}
            </button>
          )}
          <button
            type="button"
            className="primary"
            disabled={locked || (Boolean(draft.isPendingAttach) && !markCover)}
            onClick={handleSave}
          >
            {t('Lưu thay đổi', '변경 저장')}
          </button>
        </div>
      </footer>
    </Modal>
  );
}
