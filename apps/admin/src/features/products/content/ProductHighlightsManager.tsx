import { useState } from 'react';
import { ChevronDown, ChevronUp, GripVertical, Plus, Trash2 } from 'lucide-react';
import { useLocale } from '../../../app/locale';
import type { CatalogContent } from '../drafts';
import { moveByStep, reorderById } from '../media/MediaSortController';
import css from './contentEditor.module.css';

interface ProductHighlightsManagerProps {
  activeLang: 'Vi' | 'Ko';
  highlights: CatalogContent[];
  locked: boolean;
  fieldError?: (id:string,field:'bodyVi'|'bodyKo')=>string|undefined;
  onChange: (nextHighlights: CatalogContent[]) => void;
}

export function ProductHighlightsManager({
  activeLang,
  highlights,
  locked,
  fieldError,
  onChange,
}: ProductHighlightsManagerProps) {
  const { t } = useLocale();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const isKo = activeLang === 'Ko';
  const fieldKey = isKo ? 'bodyKo' : 'bodyVi';

  function handleAdd() {
    if (locked || highlights.length >= 30) return;
    onChange([
      ...highlights,
      {
        id: crypto.randomUUID(),
        kind: 'highlight',
        headingKo: null,
        headingVi: null,
        bodyKo: '',
        bodyVi: '',
      },
    ]);
  }

  function handleUpdate(id: string, value: string) {
    onChange(highlights.map((item) => (item.id === id ? { ...item, [fieldKey]: value } : item)));
  }

  function handleRemove(id: string) {
    if (locked) return;
    onChange(highlights.filter((item) => item.id !== id));
  }

  return (
    <section className={css.card} aria-label={t('Điểm nổi bật', '하이라이트')}>
      <div className={css.cardHead}>
        <h3>
          {t('Điểm nổi bật', '하이라이트')} ({highlights.length}) · {isKo ? '한국어' : 'Tiếng Việt'}
        </h3>
        <button
          type="button"
          disabled={locked || highlights.length >= 30}
          onClick={handleAdd}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
        >
          <Plus size={14} />
          {t('Thêm điểm nổi bật', '하이라이트 추가')}
        </button>
      </div>

      {highlights.length === 0 ? (
        <p className={css.fieldHint}>
          {t(
            'Chưa có điểm nổi bật nào. Bấm "Thêm điểm nổi bật" để bổ sung các ưu điểm chính của sản phẩm.',
            '등록된 하이라이트가 없습니다. "하이라이트 추가"를 눌러 핵심 장점을 입력하세요.'
          )}
        </p>
      ) : (
        <div className={css.hlList}>
          {highlights.map((item, idx) => {
            const val = item[fieldKey];
            const isEmpty = !val.trim();
            const hasInvalid = /[<>]/.test(val);
            const error=fieldError?.(item.id,fieldKey);
            const rowClass = [
              css.hlRow,
              draggedId === item.id ? css.hlRowDragging : '',
              draggedId && overId === item.id && draggedId !== item.id ? css.hlRowDropTarget : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <div
                key={item.id}
                className={rowClass}
                data-highlight-id={item.id}
                onDragOver={(e) => {
                  if (!draggedId) return;
                  e.preventDefault();
                  if (overId !== item.id) setOverId(item.id);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedId) onChange(reorderById(highlights, draggedId, item.id));
                  setDraggedId(null);
                  setOverId(null);
                }}
              >
                <button
                  type="button"
                  className={css.toolBtn}
                  draggable={!locked}
                  disabled={locked}
                  aria-label={t('Kéo để đổi thứ tự điểm nổi bật', '드래그하여 순서 변경')}
                  title={t('Kéo thả hoặc dùng phím mũi tên lên/xuống', '드래그하거나 위/아래 방향키 사용')}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      onChange(moveByStep(highlights, item.id, -1));
                    } else if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      onChange(moveByStep(highlights, item.id, 1));
                    }
                  }}
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', item.id);
                    setDraggedId(item.id);
                  }}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setOverId(null);
                  }}
                >
                  <GripVertical size={15} />
                </button>

                <span className={css.hlNum}>#{idx + 1}</span>

                <div style={{ display: 'grid', gap: 3 }}>
                  <input
                    type="text"
                    className={css.hlInput}
                    lang={isKo ? 'ko' : 'vi'}
                    maxLength={400}
                    disabled={locked}
                    placeholder={
                      isKo
                        ? '예: 100% 우리 일행 단독 전용 차량 및 전담 가이드'
                        : 'Ví dụ: 100% xe riêng & hướng dẫn viên đồng hành suốt tuyến'
                    }
                    value={val}
                    aria-invalid={Boolean(error||hasInvalid||isEmpty)}
                    onChange={(e) => handleUpdate(item.id, e.target.value)}
                  />
                  {error&&<span role="alert" className={css.fieldError}>{error}</span>}
                  {!error&&isEmpty && (
                    <span className={css.fieldError}>
                      {t('Chưa nhập nội dung cho ngôn ngữ này', '이 언어의 내용이 비어 있습니다')}
                    </span>
                  )}
                  {!error&&hasInvalid && (
                    <span className={css.fieldError}>
                      {t('Không được chứa ký tự < hoặc >', '< 또는 > 문자를 사용할 수 없습니다')}
                    </span>
                  )}
                </div>

                <div className={css.hlActions}>
                  <button
                    type="button"
                    className={css.toolBtn}
                    disabled={locked || idx === 0}
                    aria-label={t('Đưa lên', '위로')}
                    onClick={() => onChange(moveByStep(highlights, item.id, -1))}
                  >
                    <ChevronUp size={14} />
                  </button>
                  <button
                    type="button"
                    className={css.toolBtn}
                    disabled={locked || idx === highlights.length - 1}
                    aria-label={t('Đưa xuống', '아래로')}
                    onClick={() => onChange(moveByStep(highlights, item.id, 1))}
                  >
                    <ChevronDown size={14} />
                  </button>
                  <button
                    type="button"
                    className={css.toolBtn}
                    disabled={locked}
                    style={{ color: '#b91c1c' }}
                    aria-label={t('Xóa điểm nổi bật', '하이라이트 삭제')}
                    onClick={() => handleRemove(item.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
