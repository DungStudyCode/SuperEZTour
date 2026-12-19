import {LibraryButton} from './MediaLibraryPicker';
import { useRef, useState } from 'react';
import { Link2, Upload, Video } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocale } from '../../../app/locale';
import { useSession } from '../../../app/session';
import { Modal } from '../../../ui/components';
import type { MediaVideoItem, VideoInputFields } from './types';
import { parseSafeVideoSource, uploadErrorMessage, uploadMediaFile, VIDEO_ACCEPT } from './uploadService';
import { VideoGalleryCard } from './VideoGalleryCard';
import { moveByStep, reorderById } from './MediaSortController';
import css from './mediaManager.module.css';

interface VideoManagerProps {
  videos: MediaVideoItem[];
  locked: boolean;
  onVideosChange: (next: MediaVideoItem[]) => void;
  onAddVideo: (video: VideoInputFields) => void;
  onUploadingChange: (uploading:boolean) => void;
}

export function VideoManager({ videos, locked, onVideosChange, onAddVideo, onUploadingChange }: VideoManagerProps) {
  const { t } = useLocale();
  const { api } = useSession();
  const cache = useQueryClient();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [menuId, setMenuId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const [previewVideo, setPreviewVideo] = useState<MediaVideoItem | null>(null);
  const [linkModal, setLinkModal] = useState<{
    mode: 'add' | 'edit' | 'replace';
    targetId?: string;
    url: string;
    titleVi: string;
    titleKo: string;
    assetId?: string;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const limitReached = videos.length >= 10;

  async function handleVideoUpload(file: File | import('./types').MediaAsset, replaceId?: string) {
    if (locked || uploading) return;
    setUploading(true);
    onUploadingChange(true);
    setUploadError(null);
    setUploadProgress(0);
    try {
      const asset = file instanceof File ? await uploadMediaFile(api, file, 'video', undefined, setUploadProgress) : file;
      void cache.invalidateQueries({ queryKey: ['media-library'] });
      const stem = asset.filename.replace(/\.(mp4|webm)$/i, '').trim().slice(0,180) || 'Video';
      if (videos.some(video => video.assetId === asset.id && video.id !== replaceId)) {
        setUploadError(t('Video này đã có trong sản phẩm.', '이미 상품에 추가된 영상입니다.'));
        return;
      }

      if (replaceId) {
        onVideosChange(
          videos.map((v) =>
            v.id === replaceId
              ? {
                  ...v,
                  url: '/api/v1/catalog/media/' + asset.id,
                  assetId: asset.id,
                  filename: asset.filename,
                  mime: asset.mime,
                  bytes: asset.bytes,
                }
              : v
          )
        );
      } else {
        onAddVideo({
          assetId: asset.id,
          url: '/api/v1/catalog/media/' + asset.id,
          titleVi: asset.altVi||stem,
          titleKo: asset.altKo||stem,
          filename: asset.filename,
          mime: asset.mime,
        });
      }
    } catch (err) {
      setUploadError(t(...uploadErrorMessage(err instanceof Error ? err.message : undefined)));
    } finally {
      setUploading(false);
      onUploadingChange(false);
    }
  }

  function handleSaveLinkModal() {
    if (!linkModal) return;
    const titleVi = linkModal.titleVi.trim();
    const titleKo = linkModal.titleKo.trim();
    if (!titleVi || !titleKo) {
      setFormError(t('Vui lòng nhập tiêu đề tiếng Việt và tiếng Hàn.', '베트남어 및 한국어 제목을 모두 입력하세요.'));
      return;
    }
    if (/[<>]/.test(titleVi) || /[<>]/.test(titleKo)) {
      setFormError(t('Tiêu đề không được chứa ký tự HTML (< hoặc >).', '제목에 HTML 문자(<, >)를 포함할 수 없습니다.'));
      return;
    }

    if (linkModal.mode === 'add' || linkModal.mode === 'replace') {
      const parsed = parseSafeVideoSource(linkModal.url);
      if (!parsed || parsed.provider === 'uploaded') {
        setFormError(
          t(
            'Chỉ hỗ trợ liên kết HTTPS hợp lệ từ YouTube hoặc Vimeo.',
            '유효한 YouTube 또는 Vimeo HTTPS 링크만 허용됩니다.'
          )
        );
        return;
      }
      if (videos.some(video => video.url === parsed.canonicalUrl && video.id !== linkModal.targetId)) {
        setFormError(t('Video này đã có trong sản phẩm.', '이미 상품에 추가된 영상입니다.'));
        return;
      }
      setFormError(null);
      if (linkModal.mode === 'add') {
        onAddVideo({ url: parsed.canonicalUrl, titleVi, titleKo });
      } else if (linkModal.targetId) {
        onVideosChange(
          videos.map((v) =>
            v.id === linkModal.targetId
              ? { ...v, url: parsed.canonicalUrl, altVi: titleVi, altKo: titleKo, assetId: null }
              : v
          )
        );
      }
      setLinkModal(null);
      return;
    }

    // Edit title only
    setFormError(null);
    if (linkModal.targetId) {
      onVideosChange(
        videos.map((v) => (v.id === linkModal.targetId ? { ...v, altVi: titleVi, altKo: titleKo } : v))
      );
    }
    setLinkModal(null);
  }

  const parsedPreview = previewVideo ? parseSafeVideoSource(previewVideo.url) : null;

  return (
    <section className={css.section} aria-label={t('Video giới thiệu', '소개 영상')}>
      <div className={css.sectionHead}>
        <h3>
          {t('Video giới thiệu', '소개 영상')}
          <span className={css.countBadge}>{videos.length} video</span>
        </h3>
        {videos.length > 0 && !locked && !limitReached && (
          <div className="actions">
            <button
              type="button"
              className={css.secondaryBtn}
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={14} />
              {uploading ? t(`Đang tải video… ${uploadProgress}%`, `영상 업로드 중… ${uploadProgress}%`) : t('Tải video lên', '영상 업로드')}
            </button>
            <button
              type="button"
              className={css.secondaryBtn}
              onClick={() => {
                setFormError(null);
                setLinkModal({ mode: 'add', url: '', titleVi: '', titleKo: '' });
              }}
            >
              <Link2 size={14} />
              {t('Thêm liên kết', '링크 추가')}
            </button>
          </div>
        )}
      </div>

      <LibraryButton kind="video" mode="single" disabled={locked||uploading||limitReached} choose={items=>void handleVideoUpload(items[0])}/>
      <input
        ref={fileRef}
        type="file"
        accept={VIDEO_ACCEPT}
        className={css.hiddenInput}
        disabled={locked || uploading || limitReached}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void handleVideoUpload(file);
        }}
      />
      {uploading && <progress max={100} value={uploadProgress} aria-label={t('Tiến trình tải video', '영상 업로드 진행률')} />}

      {uploadError && (
        <p role="alert" className={css.statusErr} style={{ margin: 0, fontSize: '0.84rem' }}>
          {uploadError}
        </p>
      )}

      {videos.length === 0 ? (
        <div className={css.videoEmpty}>
          <span className={css.dropIcon} aria-hidden="true">
            <Video size={22} />
          </span>
          <p className={css.dropTitle}>{t('Chưa có video giới thiệu', '등록된 소개 영상이 없습니다')}</p>
          <p className={css.dropSub}>
            {t(
              'Tải video MP4/WebM (tối đa 25 MB) hoặc thêm liên kết YouTube / Vimeo.',
              'MP4/WebM 영상 업로드(최대 25 MB) 또는 YouTube / Vimeo 링크를 추가하세요.'
            )}
          </p>
          <div className={css.dropButtons}>
            <button
              type="button"
              className={css.secondaryBtn}
              disabled={locked || uploading}
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={15} />
              {uploading ? t('Đang tải video…', '업로드 중…') : t('Tải video lên', '영상 업로드')}
            </button>
            <button
              type="button"
              className={css.secondaryBtn}
              disabled={locked}
              onClick={() => {
                setFormError(null);
                setLinkModal({ mode: 'add', url: '', titleVi: '', titleKo: '' });
              }}
            >
              <Link2 size={15} />
              {t('Thêm liên kết', '링크 추가')}
            </button>
          </div>
        </div>
      ) : (
        <div className={css.videoGrid}>
          {videos.map((video, index) => (
            <VideoGalleryCard
              key={video.id}
              video={video}
              index={index}
              total={videos.length}
              locked={locked}
              isDragging={draggedId === video.id}
              isDropTarget={Boolean(draggedId && overId === video.id && draggedId !== video.id)}
              menuOpen={menuId === video.id}
              onToggleMenu={() => setMenuId((prev) => (prev === video.id ? null : video.id))}
              onCloseMenu={() => setMenuId(null)}
              onPreview={() => {
                setMenuId(null);
                setPreviewVideo(video);
              }}
              onEdit={() => {
                setMenuId(null);
                setFormError(null);
                setLinkModal({
                  mode: 'edit',
                  targetId: video.id,
                  url: video.url,
                  titleVi: video.altVi,
                  titleKo: video.altKo,
                });
              }}
              onReplace={() => {
                setMenuId(null);
                setFormError(null);
                setLinkModal({
                  mode: 'replace',
                  targetId: video.id,
                  url: video.url.startsWith('https://') ? video.url : '',
                  titleVi: video.altVi,
                  titleKo: video.altKo,
                });
              }}
              onRemove={() => {
                setMenuId(null);
                if (
                  window.confirm(
                    t('Gỡ video này khỏi sản phẩm?', '상품에서 이 영상을 제거할까요?')
                  )
                ) {
                  onVideosChange(videos.filter((v) => v.id !== video.id));
                }
              }}
              onMoveStep={(delta) => onVideosChange(moveByStep(videos, video.id, delta))}
              onDragStart={() => {
                setMenuId(null);
                setDraggedId(video.id);
              }}
              onDragOver={(e) => {
                if (!draggedId || video.isPendingAdd) return;
                e.preventDefault();
                if (overId !== video.id) setOverId(video.id);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (draggedId && !video.isPendingAdd) {
                  onVideosChange(reorderById(videos, draggedId, video.id));
                }
                setDraggedId(null);
                setOverId(null);
              }}
              onDragEnd={() => {
                setDraggedId(null);
                setOverId(null);
              }}
            />
          ))}
        </div>
      )}

      {/* Video Preview Modal (Safe YouTube/Vimeo embed or native HTML5 <video>) */}
      {previewVideo && parsedPreview && (
        <Modal
          title={t(previewVideo.altVi, previewVideo.altKo)}
          description={t('Xem trước video giới thiệu sản phẩm', '상품 소개 영상 미리 보기')}
          close={() => setPreviewVideo(null)}
        >
          {parsedPreview.provider === 'uploaded' ? (
            <video src={parsedPreview.embedUrl} controls className={css.videoFrame} />
          ) : (
            <iframe
              src={parsedPreview.embedUrl}
              title={t(previewVideo.altVi, previewVideo.altKo)}
              className={css.videoFrame}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              sandbox="allow-scripts allow-same-origin allow-presentation"
            />
          )}
        </Modal>
      )}

      {/* Add / Edit / Replace Video Link Modal */}
      {linkModal && (
        <Modal
          title={
            linkModal.mode === 'add'
              ? t('Thêm liên kết video', '영상 링크 추가')
              : linkModal.mode === 'replace'
                ? t('Thay thế video', '영상 교체')
                : t('Chỉnh sửa thông tin video', '영상 정보 수정')
          }
          description={t(
            'Hỗ trợ liên kết HTTPS từ YouTube hoặc Vimeo. Không chấp nhận mã nhúng HTML tùy ý.',
            'YouTube 또는 Vimeo HTTPS 링크만 지원합니다.'
          )}
          close={() => setLinkModal(null)}
        >
          <div className={css.detailForm}>
            {(linkModal.mode === 'add' || linkModal.mode === 'replace') && (
              <label className={css.detailField}>
                <span>{t('Liên kết video (YouTube / Vimeo)', '영상 링크 (YouTube / Vimeo)')}</span>
                <input
                  type="url"
                  maxLength={256}
                  placeholder="https://www.youtube.com/watch?v=... hoặc https://vimeo.com/..."
                  value={linkModal.url}
                  onChange={(e) => {
                    setFormError(null);
                    setLinkModal({ ...linkModal, url: e.target.value });
                  }}
                />
              </label>
            )}

            <label className={css.detailField}>
              <span>{t('Tiêu đề video — Tiếng Việt', '영상 제목 — 베트남어')}</span>
              <input
                type="text"
                maxLength={180}
                value={linkModal.titleVi}
                onChange={(e) => {
                  setFormError(null);
                  setLinkModal({ ...linkModal, titleVi: e.target.value });
                }}
              />
            </label>

            <label className={css.detailField}>
              <span>{t('Tiêu đề video — 한국어', '영상 제목 — 한국어')}</span>
              <input
                type="text"
                maxLength={180}
                value={linkModal.titleKo}
                onChange={(e) => {
                  setFormError(null);
                  setLinkModal({ ...linkModal, titleKo: e.target.value });
                }}
              />
            </label>

            {formError && (
              <p role="alert" className={css.statusErr} style={{ margin: 0, fontSize: '0.82rem' }}>
                {formError}
              </p>
            )}

            <div className="actions" style={{ justifyContent: 'flex-end', marginTop: 6 }}>
              <button type="button" className={css.secondaryBtn} onClick={() => setLinkModal(null)}>
                {t('Hủy', '취소')}
              </button>
              <button type="button" className="primary" onClick={handleSaveLinkModal}>
                {t('Áp dụng', '적용')}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
