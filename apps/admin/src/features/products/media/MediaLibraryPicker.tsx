import { useRef, useState } from 'react';
import { Check, Search, Upload } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from '../../../app/locale';
import { useSession } from '../../../app/session';
import { Modal } from '../../../ui/components';
import type { MediaAsset, MediaImageItem } from './types';
import { adminMediaUrl, formatBytes, IMAGE_ACCEPT, uploadErrorMessage, uploadMediaFile, VIDEO_ACCEPT } from './uploadService';
import css from './mediaManager.module.css';

interface LibraryResponse {
  items: MediaAsset[];
  hasMore: boolean;
  totals: { count: number; bytes: string };
}

interface MediaLibraryPickerProps {
  title: string;
  description: string;
  mode: 'single' | 'multi';
  kind?: 'image' | 'video';
  /** Optional current product gallery items shown as quick-pick tab (e.g., for Cover picker) */
  galleryItems?: MediaImageItem[];
  onChooseAssets: (assets: MediaAsset[]) => void;
  onChooseGalleryItem?: (item: MediaImageItem) => void;
  onUploadingChange?: (uploading:boolean) => void;
  close: () => void;
}

export function MediaLibraryPicker({
  title,
  description,
  mode,
  kind = 'image',
  galleryItems,
  onChooseAssets,
  onChooseGalleryItem,
  onUploadingChange,
  close,
}: MediaLibraryPickerProps) {
  const { t } = useLocale();
  const { api, state } = useSession();
  const cache = useQueryClient();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<'gallery' | 'library'>(
    galleryItems && galleryItems.length > 0 && onChooseGalleryItem ? 'gallery' : 'library'
  );
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Map<string, MediaAsset>>(() => new Map());
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const identity = state.kind === 'ready' ? state.identity.id : null;
  const query = useQuery({
    queryKey: ['media-library', identity, kind, search, page],
    enabled: tab === 'library',
    queryFn: ({ signal }) =>
      api.get<LibraryResponse>(
        '/catalog/media?' + new URLSearchParams({ q: search, page: String(page), kind }),
        'media_library',
        signal
      ),
  });

  async function handleDirectUpload(files: File[]) {
    if (!files.length || uploading) return;
    setUploading(true);
    onUploadingChange?.(true);
    setUploadErr(null);
    setUploadProgress(0);
    try {
      const results: MediaAsset[] = [];
      const batch = mode === 'single' ? files.slice(0, 1) : files;
      const errors: string[] = [];
      for (const [index, file] of batch.entries()) {
        try {
          results.push(await uploadMediaFile(api, file, kind, undefined, percent =>
            setUploadProgress(Math.floor((index * 100 + percent) / batch.length))));
        } catch (error) {
          errors.push(file.name + ' · ' + t(...uploadErrorMessage(error instanceof Error ? error.message : undefined)));
        }
      }
      if (errors.length) setUploadErr(errors.join('\n'));
      await cache.invalidateQueries({ queryKey: ['media-library'] });
      if (mode === 'single' && results[0]) {
        onChooseAssets([results[0]]);
        close();
        return;
      }
      setSelected((prev) => {
        const next = new Map(prev);
        for (const item of results) next.set(item.id, item);
        return next;
      });
      setTab('library');
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  }

  function toggleAsset(asset: MediaAsset) {
    if (mode === 'single') {
      onChooseAssets([asset]);
      close();
      return;
    }
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(asset.id)) next.delete(asset.id);
      else next.set(asset.id, asset);
      return next;
    });
  }

  const items = query.data?.items ?? [];

  return (
    <Modal title={title} description={description} close={close}>
      <div className="stack">
        <div className="actions" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {galleryItems && galleryItems.length > 0 && onChooseGalleryItem ? (
            <div className="actions">
              <button
                type="button"
                className={tab === 'gallery' ? 'primary' : undefined}
                onClick={() => setTab('gallery')}
              >
                {t('Bộ sưu tập hiện tại', '현재 갤러리')} ({galleryItems.length})
              </button>
              <button
                type="button"
                className={tab === 'library' ? 'primary' : undefined}
                onClick={() => setTab('library')}
              >
                {t('Thư viện Media', '미디어 라이브러리')}
              </button>
            </div>
          ) : (
            <span />
          )}

          <div>
            <button
              type="button"
              className={css.secondaryBtn}
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={14} />
              {uploading
                ? t(`Đang tải lên… ${uploadProgress}%`, `업로드 중… ${uploadProgress}%`)
                : t('Tải từ máy tính', '컴퓨터에서 업로드')}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept={kind === 'video' ? VIDEO_ACCEPT : IMAGE_ACCEPT}
              multiple={mode === 'multi'}
              className={css.hiddenInput}
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = '';
                if (files.length) void handleDirectUpload(files);
              }}
            />
          </div>
        </div>

        {uploadErr && (
          <p role="alert" className={css.statusErr} style={{whiteSpace:'pre-line'}}>
            {uploadErr}
          </p>
        )}

        {tab === 'gallery' && galleryItems && onChooseGalleryItem ? (
          <div className={css.pickerGrid}>
            {galleryItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={css.pickerCard}
                onClick={() => {
                  onChooseGalleryItem(item);
                  close();
                }}
              >
                <img src={adminMediaUrl(item.url)} alt={t(item.altVi, item.altKo)} loading="lazy" />
                <div className={css.pickerCardMeta}>
                  <span>
                    #{idx + 1} · {t(item.altVi, item.altKo) || item.filename || item.id.slice(0, 8)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Search size={15} color="#64748b" />
              <input
                type="search"
                maxLength={100}
                placeholder={t('Tìm theo tên tệp…', '파일 이름으로 검색…')}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </label>

            {query.isError ? (
              <p role="alert">{t('Không đọc được thư viện Media.', '미디어 라이브러리를 불러올 수 없습니다.')}</p>
            ) : query.isPending ? (
              <p className="muted">{t('Đang tải thư viện…', '라이브러리를 불러오는 중…')}</p>
            ) : !items.length ? (
              <p className="muted">{t('Chưa có tệp phù hợp trong thư viện.', '조건에 맞는 파일이 없습니다.')}</p>
            ) : (
              <div className={css.pickerGrid}>
                {items.map((asset) => {
                  const isSel = selected.has(asset.id);
                  const url = '/api/v1/admin/catalog/media/' + asset.id;
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      className={`${css.pickerCard} ${isSel ? css.pickerCardSelected : ''}`}
                      onClick={() => toggleAsset(asset)}
                    >
                      {kind === 'video' ? (
                        <video src={url} muted preload="metadata" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', display: 'block', background: '#0f172a' }} />
                      ) : (
                        <img src={url} alt={asset.filename} loading="lazy" />
                      )}
                      {isSel && (
                        <span className={css.coverBadge} style={{ top: 6, right: 6, left: 'auto' }}>
                          <Check size={11} />
                        </span>
                      )}
                      <div className={css.pickerCardMeta}>
                        <span>{asset.filename}</span>
                        <small>
                          {asset.width > 0 ? `${asset.width}×${asset.height} · ` : ''}
                          {formatBytes(asset.bytes)}
                        </small>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="actions" style={{ justifyContent: 'space-between', marginTop: 8 }}>
              <div className="actions">
                <button type="button" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                  {t('Trang trước', '이전')}
                </button>
                <button type="button" disabled={!query.data?.hasMore} onClick={() => setPage((p) => p + 1)}>
                  {t('Trang sau', '다음')}
                </button>
              </div>
              {mode === 'multi' && (
                <button
                  type="button"
                  className="primary"
                  disabled={selected.size === 0 || selected.size > 30 || uploading}
                  onClick={() => {
                    onChooseAssets(Array.from(selected.values()));
                    close();
                  }}
                >
                  {t('Thêm ảnh đã chọn', '선택한 항목 추가')} ({selected.size})
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
