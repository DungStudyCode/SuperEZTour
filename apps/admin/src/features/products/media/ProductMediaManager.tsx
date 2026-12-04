import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useLocale } from '../../../app/locale';
import { getCategoryMediaConfig } from './categoryConfig';
import { CoverImageManager } from './CoverImageManager';
import { MediaGallery } from './MediaGallery';
import { MediaUploadDropzone } from './MediaUploadDropzone';
import { MediaLibraryPicker } from './MediaLibraryPicker';
import { MediaDetailModal } from './MediaDetailModal';
import { MediaPreview } from './MediaPreview';
import { VideoManager } from './VideoManager';
import type { MediaAsset, MediaImageItem, ProductMediaManagerProps } from './types';
import css from './mediaManager.module.css';

type PickerState =
  | { kind: 'add-gallery' }
  | { kind: 'select-cover'; remove?: MediaImageItem }
  | { kind: 'replace-image'; target: MediaImageItem };

/**
 * Shared Product Media Manager V2 (M01–M08)
 * Single reusable media workspace supporting all 10 Super EZ Tour product categories.
 */
export function ProductMediaManager({
  category,
  gallery,
  videos,
  coverUrl,
  coverRequired,
  locked,
  onGalleryChange,
  onVideosChange,
  onSelectCover,
  onAttachAssets,
  onUploadingChange,
  onAddVideo,
}: ProductMediaManagerProps) {
  const { t } = useLocale();
  const config = getCategoryMediaConfig(category);

  const [picker, setPicker] = useState<PickerState | null>(null);
  const [detailImage, setDetailImage] = useState<MediaImageItem | null>(null);
  const [previewTarget, setPreviewTarget] = useState<{ url: string; alt: string } | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const previewImages = gallery.map(image => ({url: image.url, alt: t(image.altVi, image.altKo)}));
  if (coverUrl && !gallery.some(image => image.url === coverUrl)) {
    previewImages.unshift({url: coverUrl, alt: t('Ảnh đại diện', '대표 이미지')});
  }
  const previewIndex = previewImages.findIndex(image => image.url === previewTarget?.url);

  function handleSetCoverFromGallery(item: MediaImageItem) {
    if (locked) return;
    const removed = picker?.kind === 'select-cover' ? picker.remove : undefined;
    if (removed?.url === item.url) {
      setMediaError(t('Hãy chọn ảnh đại diện khác trước khi gỡ ảnh này.', '이 이미지를 제거하려면 다른 대표 이미지를 선택하세요.'));
      return;
    }
    setMediaError(null);
    if (item.isPendingAttach && item.assetId) {
      onSelectCover({ assetId: item.assetId, url: item.url });
    } else {
      onSelectCover({ mediaId: item.id, url: item.url });
    }
    if (removed) {
      onGalleryChange(gallery.filter(image => image.id !== removed.id));
      setDetailImage(null);
    }
  }

  function handleRemoveImage(item: MediaImageItem) {
    if (locked) return;
    if (coverUrl && item.url === coverUrl) {
      if (coverRequired) {
        setPicker({ kind: 'select-cover', remove: item });
        return;
      }
      onSelectCover(null);
    }
    onGalleryChange(gallery.filter((g) => g.id !== item.id));
    if (detailImage?.id === item.id) setDetailImage(null);
  }

  function handleReplaceImageWithAsset(target: MediaImageItem, asset: MediaAsset) {
    const newUrl = '/api/v1/catalog/media/' + asset.id;
    if (gallery.some(image => image.id !== target.id && image.url === newUrl)) {
      setMediaError(t('Ảnh này đã có trong bộ sưu tập.', '이미 갤러리에 있는 이미지입니다.'));
      return;
    }
    setMediaError(null);
    const wasCover = Boolean(coverUrl && target.url === coverUrl);
    const updatedGallery = gallery.map((item) =>
      item.id === target.id
        ? {
            ...item,
            url: newUrl,
            assetId: asset.id,
            replaceAssetId: item.isPendingAttach ? undefined : asset.id,
            filename: asset.filename,
            mime: asset.mime ?? item.mime,
            bytes: asset.bytes,
            width: asset.width,
            height: asset.height,
          }
        : item
    );
    onGalleryChange(updatedGallery);
    if (wasCover) {
      onSelectCover(target.isPendingAttach ? {assetId: asset.id, url: newUrl} : {mediaId: target.id, url: newUrl});
    }
    if (detailImage?.id === target.id) {
      const nextDetail = updatedGallery.find((g) => g.id === target.id) ?? null;
      setDetailImage(nextDetail);
    }
  }

  function handleSelectCoverFromAsset(asset: MediaAsset) {
    const newUrl = '/api/v1/catalog/media/' + asset.id;
    const attached = gallery.find(image => image.url === newUrl);
    if (attached) {
      handleSetCoverFromGallery(attached);
      return;
    }
    const removed = picker?.kind === 'select-cover' ? picker.remove : undefined;
    if (removed?.url === newUrl) {
      setMediaError(t('Hãy chọn ảnh đại diện khác trước khi gỡ ảnh này.', '이 이미지를 제거하려면 다른 대표 이미지를 선택하세요.'));
      return;
    }
    if (removed) {
      onGalleryChange(gallery.filter(image => image.id !== removed.id));
      setDetailImage(null);
    }
    setMediaError(null);
    onAttachAssets([asset]);
    onSelectCover({ assetId: asset.id, url: newUrl });
  }

  return (
    <div className={css.workspace} data-category={category}>
      {/* M01 — Media Manager Header */}
      <header className={css.header}>
        <div className={css.headerCopy}>
          <h2>{t('Hình ảnh & Video', '이미지 및 영상')}</h2>
          <p>{t('Quản lý Media của sản phẩm', '상품 미디어를 통합 관리합니다')}</p>
        </div>
        <div className={css.headerActions}>
          <button
            type="button"
            className={css.addBtn}
            disabled={locked}
            onClick={() => setPicker({ kind: 'add-gallery' })}
          >
            <Plus size={16} />
            {t('Thêm ảnh', '이미지 추가')}
          </button>
        </div>
      </header>
      {mediaError && <p className={css.statusErr} role="alert">{mediaError}</p>}

      {config.childMediaNoteVi && (
        <p className={css.childNote}>{t(config.childMediaNoteVi, config.childMediaNoteKo ?? config.childMediaNoteVi)}</p>
      )}

      {/* M02 — Two-Column Cover Image Management */}
      <CoverImageManager
        coverUrl={coverUrl}
        config={config}
        locked={locked}
        onChangeCover={() => setPicker({ kind: 'select-cover' })}
        onPreviewCover={() => {
          if (coverUrl) {
            setPreviewTarget({ url: coverUrl, alt: t('Ảnh bìa sản phẩm', '상품 대표 이미지') });
          }
        }}
        onRemoveCover={coverUrl ? () => {
          const item = gallery.find(image => image.url === coverUrl);
          if (item) handleRemoveImage(item);
          else if (coverRequired) setPicker({ kind: 'select-cover' });
          else onSelectCover(null);
        } : undefined}
      />

      {/* M03 & M04 — Uniform 4-Col Image Gallery + Drag & Drop */}
      <section className={css.section} aria-label={t('Bộ sưu tập hình ảnh', '이미지 갤러리')}>
        <MediaGallery
          items={gallery}
          coverUrl={coverUrl}
          locked={locked}
          onReorder={onGalleryChange}
          onOpenDetail={(img) => setDetailImage(img)}
          onPreviewFull={(img) => setPreviewTarget({ url: img.url, alt: t(img.altVi, img.altKo) })}
          onSetCover={handleSetCoverFromGallery}
          onReplace={(img) => setPicker({ kind: 'replace-image', target: img })}
          onRemove={(img) => {
            if (
              window.confirm(
                t(
                  'Gỡ ảnh khỏi sản phẩm? Tài nguyên gốc trong Thư viện Media sẽ không bị xóa.',
                  '상품에서 이미지를 제거할까요? 미디어 라이브러리 원본은 유지됩니다.'
                )
              )
            ) {
              handleRemoveImage(img);
            }
          }}
        />

        {/* M05 — Multi-Image Upload Dropzone Below Gallery */}
        <MediaUploadDropzone
          locked={locked}
          onUploadingChange={onUploadingChange}
          onUploadedAssets={onAttachAssets}
          onOpenLibrary={() => setPicker({ kind: 'add-gallery' })}
        />
      </section>

      {/* M07 — Video Management */}
      {config.supportsVideo && (
        <VideoManager
          videos={videos}
          locked={locked}
          onUploadingChange={onUploadingChange}
          onVideosChange={onVideosChange}
          onAddVideo={onAddVideo}
        />
      )}

      {/* M05 / M02 — Shared Media Library & Cover Picker Modal */}
      {picker && (
        <MediaLibraryPicker
          title={
            picker.kind === 'select-cover'
              ? t('Chọn ảnh đại diện', '대표 이미지 선택')
              : picker.kind === 'replace-image'
                ? t('Thay thế hình ảnh', '이미지 교체')
                : t('Thư viện Media', '미디어 라이브러리')
          }
          description={
            picker.kind === 'select-cover'
              ? picker.remove
                ? t('Chọn ảnh đại diện thay thế để gỡ ảnh hiện tại khỏi tour đang công khai.', '공개 중인 투어에서 현재 이미지를 제거하려면 새 대표 이미지를 선택하세요.')
                : t('Chọn từ bộ sưu tập hiện tại, Thư viện Media hoặc tải ảnh mới.', '현재 갤러리, 미디어 라이브러리 또는 새 파일에서 선택하세요.')
              : picker.kind === 'replace-image'
                ? t('Chỉ cập nhật liên kết ảnh cho sản phẩm này, không ảnh hưởng sản phẩm khác.', '이 상품의 이미지 연결만 변경하며 다른 상품에는 영향을 주지 않습니다.')
                : t('Chọn nhiều ảnh để thêm vào bộ sưu tập sản phẩm.', '상품 갤러리에 추가할 이미지를 선택하세요.')
          }
          mode={picker.kind === 'add-gallery' ? 'multi' : 'single'}
          onUploadingChange={onUploadingChange}
          kind="image"
          galleryItems={picker.kind === 'select-cover' ? gallery.filter(image => image.id !== picker.remove?.id) : undefined}
          onChooseGalleryItem={
            picker.kind === 'select-cover' ? handleSetCoverFromGallery : undefined
          }
          onChooseAssets={(assets) => {
            if (!assets.length) return;
            if (picker.kind === 'add-gallery') {
              onAttachAssets(assets);
            } else if (picker.kind === 'select-cover') {
              handleSelectCoverFromAsset(assets[0]);
            } else if (picker.kind === 'replace-image') {
              handleReplaceImageWithAsset(picker.target, assets[0]);
            }
          }}
          close={() => setPicker(null)}
        />
      )}

      {/* M06 — Image Detail Modal */}
      {detailImage && (
        <MediaDetailModal
          image={detailImage}
          isCover={Boolean(coverUrl && detailImage.url === coverUrl)}
          locked={locked}
          onApply={(updated, setAsCover) => {
            if (!updated.isPendingAttach) {
              onGalleryChange(gallery.map((item) => (item.id === updated.id ? updated : item)));
            }
            if (setAsCover) {
              handleSetCoverFromGallery(updated);
            }
            setDetailImage(null);
          }}
          onReplaceRequest={(img) => setPicker({ kind: 'replace-image', target: img })}
          onRemove={handleRemoveImage}
          onPreviewFull={(img) => setPreviewTarget({ url: img.url, alt: t(img.altVi, img.altKo) })}
          close={() => setDetailImage(null)}
        />
      )}

      {/* Fullscreen Lightbox Preview */}
      {previewTarget && (
        <MediaPreview
          url={previewTarget.url}
          alt={previewTarget.alt}
          position={previewIndex >= 0 && previewImages.length > 1 ? {index:previewIndex, total:previewImages.length} : undefined}
          onStep={delta => setPreviewTarget(previewImages[(previewIndex + delta + previewImages.length) % previewImages.length])}
          close={() => setPreviewTarget(null)}
        />
      )}
    </div>
  );
}
