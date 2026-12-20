import { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import Placeholder from '@tiptap/extension-placeholder';
import { RefreshCw, Trash2 } from 'lucide-react';
import { useLocale } from '../../../app/locale';
import { Modal } from '../../../ui/components';
import { MediaLibraryPicker } from '../media/MediaLibraryPicker';
import { adminMediaUrl } from '../media/uploadService';
import { RichTextToolbar } from './RichTextToolbar';
import css from './contentEditor.module.css';

// Extend Tiptap Image to preserve alt, alignment, caption, and shared assetId cleanly
const EditorialImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      'data-align': {
        default: 'center',
        parseHTML: (el) => el.getAttribute('data-align') || 'center',
        renderHTML: (attrs) => ({ 'data-align': attrs['data-align'] || 'center' }),
      },
      'data-caption': {
        default: null,
        parseHTML: (el) => el.getAttribute('data-caption') || null,
        renderHTML: (attrs) => (attrs['data-caption'] ? { 'data-caption': attrs['data-caption'] } : {}),
      },
      'data-asset-id': {
        default: null,
        parseHTML: (el) => el.getAttribute('data-asset-id') || null,
        renderHTML: (attrs) => (attrs['data-asset-id'] ? { 'data-asset-id': attrs['data-asset-id'] } : {}),
      },
    };
  },
});

/** Clean Microsoft Word & external website paste markup safely before ProseMirror parses it */
function cleanPastedHtml(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\s*(script|style|iframe|object|embed|svg|math|form|meta|link)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+class\s*=\s*"[^"]*Mso[^"]*"/gi, '')
    .replace(/<\/?(?:o:p|w:[^>]+|m:[^>]+|font|span)[^>]*>/gi, '');
}

/** Convert legacy plain text to clean HTML paragraphs when opening in Tiptap */
function toEditorHtml(raw: string): string {
  if (!raw || !raw.trim()) return '';
  const trimmed = raw.trim();
  if (/<[a-z][\s\S]*>/i.test(trimmed)) {
    return trimmed.replace(/src="\/api\/v1\/catalog\/media\//g, 'src="/api/v1/admin/catalog/media/');
  }
  return trimmed
    .split(/\n{2,}/)
    .map((p) => `<p>${p.trim().replace(/\n/g, '<br />')}</p>`)
    .join('');
}

/** Normalize admin proxy URLs back to canonical /api/v1/catalog/media/ before saving */
function fromEditorHtml(html: string): string {
  const canonical = html.replace(/src="\/api\/v1\/admin\/catalog\/media\//g, 'src="/api/v1/catalog/media/');
  const stripped = canonical.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
  if (!stripped && !/<img\s/i.test(canonical)) return '';
  return canonical;
}

interface RichTextEditorProps {
  value: string;
  placeholder: string;
  locked: boolean;
  maxChars: number;
  onChange: (nextHtml: string) => void;
}

export function RichTextEditor({
  value,
  placeholder,
  locked,
  maxChars,
  onChange,
}: RichTextEditorProps) {
  const { t } = useLocale();
  const [fullscreen, setFullscreen] = useState(false);
  const [mediaMode, setMediaMode] = useState<'insert' | 'replace' | null>(null);
  const [linkModal, setLinkModal] = useState<{ href: string; error?: string } | null>(null);

  const editor = useEditor({
    editable: !locked,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: '_blank',
        },
        validate: (href) => /^https:\/\//i.test(href) || /^mailto:/i.test(href),
      }),
      EditorialImage.configure({
        allowBase64: false,
      }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({ placeholder }),
    ],
    content: toEditorHtml(value),
    editorProps: {
      transformPastedHTML: cleanPastedHtml,
    },
    onUpdate: ({ editor: ed }) => {
      onChange(fromEditorHtml(ed.getHTML()));
    },
  });

  // Sync editable state
  useEffect(() => {
    if (editor) editor.setEditable(!locked, false);
  }, [editor, locked]);

  // Sync external value changes (e.g., switching VI <-> KO tabs cleanly without losing state)
  useEffect(() => {
    if (!editor) return;
    const currentCanonical = fromEditorHtml(editor.getHTML());
    if (currentCanonical !== value) {
      editor.commands.setContent(toEditorHtml(value), false);
    }
  }, [editor, value]);

  const isImageSelected = Boolean(editor?.isActive('image'));
  const selectedImgAttrs = isImageSelected ? editor?.getAttributes('image') : null;

  function applyLink() {
    if (!editor || !linkModal) return;
    const href = linkModal.href.trim();
    if (!href) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      setLinkModal(null);
      return;
    }
    if (!/^https:\/\//i.test(href) && !/^mailto:/i.test(href)) {
      setLinkModal({
        ...linkModal,
        error: t('Chỉ chấp nhận liên kết https:// hoặc mailto:.', 'https:// 또는 mailto: 링크만 허용됩니다.'),
      });
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    setLinkModal(null);
  }

  return (
    <div className={`${css.rteWrap} ${fullscreen ? css.rteFullscreen : ''}`}>
      <RichTextToolbar
        editor={editor}
        locked={locked}
        fullscreen={fullscreen}
        onToggleFullscreen={() => setFullscreen((f) => !f)}
        onOpenImagePicker={() => setMediaMode('insert')}
        onOpenLinkPrompt={() => {
          const existing = editor?.getAttributes('link')?.href ?? '';
          setLinkModal({ href: existing });
        }}
      />

      <div className={css.rteBody}>
        <EditorContent editor={editor} />
      </div>

      {/* Inline controls when an embedded image is selected */}
      {isImageSelected && selectedImgAttrs && !locked && (
        <div className={css.imgControlBar}>
          <strong>{t('Ảnh đã chọn', '선택된 이미지')}:</strong>
          <input
            type="text"
            placeholder={t('Alt text…', '대체 텍스트…')}
            value={selectedImgAttrs.alt ?? ''}
            style={{ width: 150, padding: '4px 7px', borderRadius: 5, border: '1px solid #cbd5e1' }}
            onChange={(e) => editor?.chain().focus().updateAttributes('image', { alt: e.target.value }).run()}
          />
          <input
            type="text"
            placeholder={t('Chú thích ảnh…', '이미지 캡션…')}
            value={selectedImgAttrs['data-caption'] ?? ''}
            style={{ width: 160, padding: '4px 7px', borderRadius: 5, border: '1px solid #cbd5e1' }}
            onChange={(e) =>
              editor?.chain().focus().updateAttributes('image', { 'data-caption': e.target.value || null }).run()
            }
          />
          {(['left', 'center', 'right'] as const).map((al) => (
            <button
              key={al}
              type="button"
              className={`${css.toolBtn} ${selectedImgAttrs['data-align'] === al ? css.toolBtnActive : ''}`}
              onClick={() => editor?.chain().focus().updateAttributes('image', { 'data-align': al }).run()}
            >
              {al === 'left' ? 'L' : al === 'center' ? 'C' : 'R'}
            </button>
          ))}
          <button type="button" className={css.toolBtn} onClick={() => setMediaMode('replace')} title={t('Thay ảnh', '이미지 교체')}>
            <RefreshCw size={13} />
          </button>
          <button
            type="button"
            className={css.toolBtn}
            style={{ color: '#b91c1c' }}
            onClick={() => editor?.chain().focus().deleteSelection().run()}
            title={t('Gỡ ảnh khỏi nội dung', '본문에서 제거')}
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}

      {/* Character / HTML length bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '6px 12px',
          borderTop: '1px solid #e2e8f0',
          background: '#f8fafc',
          fontSize: '0.75rem',
          color: value.length > maxChars ? '#b91c1c' : '#64748b',
        }}
      >
        <span>
          {t('Hỗ trợ dán từ Word/Web (tự động lọc mã không an toàn)', 'Word/웹 붙여넣기 지원 (위험 태그 자동 제거)')}
        </span>
        <span>
          {value.length.toLocaleString()} / {maxChars.toLocaleString()}
        </span>
      </div>

      {/* Shared Media Library Picker for Insert / Replace Image */}
      {mediaMode && (
        <MediaLibraryPicker
          title={
            mediaMode === 'replace'
              ? t('Thay thế ảnh trong nội dung', '본문 이미지 교체')
              : t('Chèn hình ảnh vào nội dung', '본문에 이미지 삽입')
          }
          description={t(
            'Chọn ảnh từ Thư viện Media hoặc tải ảnh mới. Gỡ ảnh khỏi nội dung không xóa tài nguyên gốc.',
            '미디어 라이브러리에서 선택하거나 새 이미지를 업로드하세요.'
          )}
          mode="single"
          kind="image"
          onChooseAssets={(assets) => {
            const asset = assets[0];
            if (!asset || !editor) return;
            const src = adminMediaUrl('/api/v1/catalog/media/' + asset.id);
            if (mediaMode === 'replace') {
              editor
                .chain()
                .focus()
                .updateAttributes('image', {
                  src,
                  'data-asset-id': asset.id,
                  alt: selectedImgAttrs?.alt || t(asset.altVi||asset.filename,asset.altKo||asset.filename),
                })
                .run();
            } else {
              editor
                .chain()
                .focus()
                .setImage({
                  src,
                  alt: t(asset.altVi||asset.filename,asset.altKo||asset.filename),
                  ...({ 'data-asset-id': asset.id, 'data-align': 'center' } as Record<string, string>),
                })
                .run();
            }
          }}
          close={() => setMediaMode(null)}
        />
      )}

      {/* Safe Link Modal */}
      {linkModal && (
        <Modal
          title={t('Chèn liên kết', '링크 삽입')}
          description={t('Chỉ cho phép liên kết https:// hoặc mailto:. Để trống để gỡ liên kết.', 'https:// 또는 mailto: 링크만 허용됩니다.')}
          close={() => setLinkModal(null)}
        >
          <div className="stack">
            <input
              type="url"
              className={css.textInput}
              placeholder="https://..."
              value={linkModal.href}
              onChange={(e) => setLinkModal({ href: e.target.value })}
            />
            {linkModal.error && <p role="alert" className={css.fieldError}>{linkModal.error}</p>}
            <div className="actions" style={{ justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setLinkModal(null)}>
                {t('Hủy', '취소')}
              </button>
              <button type="button" className="primary" onClick={applyLink}>
                {t('Áp dụng', '적용')}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
