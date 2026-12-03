import { useRef, useState } from 'react';
import { FolderOpen, RotateCcw, Upload, X } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocale } from '../../../app/locale';
import { useSession } from '../../../app/session';
import type { MediaAsset, UploadQueueEntry } from './types';
import { IMAGE_ACCEPT, uploadMediaFile } from './uploadService';
import css from './mediaManager.module.css';

interface MediaUploadDropzoneProps {
  locked: boolean;
  onUploadedAssets: (assets: MediaAsset[]) => void;
  onOpenLibrary: () => void;
}

export function MediaUploadDropzone({
  locked,
  onUploadedAssets,
  onOpenLibrary,
}: MediaUploadDropzoneProps) {
  const { t } = useLocale();
  const { api } = useSession();
  const cache = useQueryClient();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const [dragActive, setDragActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [queue, setQueue] = useState<UploadQueueEntry[]>([]);

  async function processFiles(files: File[]) {
    if (!files.length || busy || locked) return;
    const controller = new AbortController();
    controllerRef.current = controller;
    setBusy(true);

    const batch: UploadQueueEntry[] = files.slice(0, 16).map((file, idx) => ({
      key: `${file.name}-${file.size}-${idx}-${Date.now()}`,
      file,
      kind: 'image',
      status: 'pending',
      progress: 0,
    }));
    setQueue([...batch]);

    const uploaded: MediaAsset[] = [];
    try {
      for (const row of batch) {
        if (controller.signal.aborted) {
          row.status = 'canceled';
          setQueue([...batch]);
          continue;
        }
        row.status = 'uploading';
        row.progress = 35;
        setQueue([...batch]);
        try {
          const result = await uploadMediaFile(api, row.file, 'image', controller.signal);
          row.progress = 100;
          row.status = result.duplicate ? 'duplicate' : 'done';
          row.asset = result;
          uploaded.push(result);
        } catch (err) {
          row.progress = 0;
          row.status = controller.signal.aborted ? 'canceled' : 'failed';
          row.errorCode = err instanceof Error ? err.message : 'UPLOAD_FAILED';
        }
        setQueue([...batch]);
      }

      if (uploaded.length) {
        onUploadedAssets(uploaded);
        void cache.invalidateQueries({ queryKey: ['media-library'] });
      }
    } finally {
      controllerRef.current = null;
      setBusy(false);
    }
  }

  function formatError(code?: string) {
    if (code === 'LIMIT_IMAGE') return t('Vượt quá giới hạn 5 MB', '5 MB 용량 초과');
    if (code === 'INVALID_TYPE') return t('Định dạng không hỗ trợ (chỉ PNG, JPG, WebP)', '지원하지 않는 형식 (PNG, JPG, WebP)');
    if (code === 'INVALID_NAME') return t('Tên tệp không hợp lệ', '잘못된 파일 이름');
    return t('Tải ảnh thất bại', '업로드 실패');
  }

  const failedFiles = queue.filter((q) => q.status === 'failed').map((q) => q.file);
  const doneCount = queue.filter((q) => q.status === 'done' || q.status === 'duplicate').length;

  return (
    <div className="stack">
      <div
        className={`${css.dropzone} ${dragActive ? css.dropzoneActive : ''}`}
        onDragOver={(e) => {
          if (locked || busy) return;
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (locked || busy) return;
          const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(f.name));
          if (files.length) void processFiles(files);
        }}
      >
        <span className={css.dropIcon} aria-hidden="true">
          <Upload size={20} />
        </span>
        <p className={css.dropTitle}>{t('Kéo thả hình ảnh vào đây', '여기에 이미지를 끌어다 놓으세요')}</p>
        <p className={css.dropSub}>
          {t(
            'Hỗ trợ chọn nhiều ảnh cùng lúc · Định dạng PNG, JPG, WebP · Tối đa 5 MB/ảnh (tối đa 16 ảnh/lượt)',
            '여러 이미지 동시 선택 가능 · PNG, JPG, WebP · 파일당 최대 5 MB (1회 최대 16개)'
          )}
        </p>

        <div className={css.dropButtons}>
          <button
            type="button"
            className={css.secondaryBtn}
            disabled={locked || busy}
            onClick={() => inputRef.current?.click()}
          >
            <Upload size={15} />
            {t('Chọn từ máy tính', '컴퓨터에서 선택')}
          </button>
          <button
            type="button"
            className={css.secondaryBtn}
            disabled={locked || busy}
            onClick={onOpenLibrary}
          >
            <FolderOpen size={15} />
            {t('Thư viện Media', '미디어 라이브러리')}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept={IMAGE_ACCEPT}
            multiple
            className={css.hiddenInput}
            disabled={locked || busy}
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = '';
              if (files.length) void processFiles(files);
            }}
          />
        </div>
      </div>

      {queue.length > 0 && (
        <div className={css.queueBox} aria-live="polite">
          <div className={css.queueHead}>
            <span>
              {t('Tiến trình tải lên', '업로드 진행')}: {doneCount} / {queue.length}
            </span>
            <div className="actions">
              {busy && (
                <button
                  type="button"
                  className={css.secondaryBtn}
                  onClick={() => controllerRef.current?.abort()}
                >
                  <X size={14} />
                  {t('Hủy tải lên', '업로드 취소')}
                </button>
              )}
              {!busy && failedFiles.length > 0 && (
                <button
                  type="button"
                  className={css.secondaryBtn}
                  onClick={() => void processFiles(failedFiles)}
                >
                  <RotateCcw size={14} />
                  {t('Thử lại tệp lỗi', '실패한 파일 다시 시도')}
                </button>
              )}
              {!busy && (
                <button type="button" className={css.tinyIconBtn} onClick={() => setQueue([])} aria-label={t('Đóng tiến trình', '닫기')}>
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <ul className={css.queueList}>
            {queue.map((row) => (
              <li key={row.key} className={css.queueRow}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {row.file.name}
                </span>
                {row.status === 'done' && (
                  <span className={css.statusOk}>{t('Đã tải lên', '업로드 완료')}</span>
                )}
                {row.status === 'duplicate' && (
                  <span className={css.statusDup}>{t('Đã có trong thư viện (tái sử dụng)', '기존 미디어 재사용')}</span>
                )}
                {row.status === 'uploading' && (
                  <span className="muted">{t('Đang tải…', '업로드 중…')}</span>
                )}
                {row.status === 'pending' && (
                  <span className="muted">{t('Đang chờ', '대기 중')}</span>
                )}
                {row.status === 'canceled' && (
                  <span className="muted">{t('Đã hủy', '취소됨')}</span>
                )}
                {row.status === 'failed' && (
                  <span className={css.statusErr}>{formatError(row.errorCode)}</span>
                )}
                {(row.status === 'uploading' || row.status === 'done' || row.status === 'duplicate') && (
                  <div className={css.progressTrack}>
                    <div className={css.progressFill} style={{ width: `${row.progress}%` }} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
