import type { Editor } from '@tiptap/react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Eraser,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Table,
  Underline,
  Undo2,
} from 'lucide-react';
import { useLocale } from '../../../app/locale';
import css from './contentEditor.module.css';

interface RichTextToolbarProps {
  editor: Editor | null;
  locked: boolean;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenImagePicker: () => void;
  onOpenLinkPrompt: () => void;
}

export function RichTextToolbar({
  editor,
  locked,
  fullscreen,
  onToggleFullscreen,
  onOpenImagePicker,
  onOpenLinkPrompt,
}: RichTextToolbarProps) {
  const { t } = useLocale();
  if (!editor) return null;

  const btn = (active: boolean) => `${css.toolBtn} ${active ? css.toolBtnActive : ''}`;

  return (
    <div className={css.rteToolbar} role="toolbar" aria-label={t('Thanh công cụ định dạng', '서식 도구 모음')}>
      {/* Headings & Paragraph */}
      <button
        type="button"
        className={btn(editor.isActive('heading', { level: 2 }))}
        disabled={locked}
        title="Heading 2"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 size={15} />
      </button>
      <button
        type="button"
        className={btn(editor.isActive('heading', { level: 3 }))}
        disabled={locked}
        title="Heading 3"
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        <Heading3 size={15} />
      </button>
      <button
        type="button"
        className={btn(editor.isActive('paragraph'))}
        disabled={locked}
        title={t('Đoạn văn', '본문')}
        onClick={() => editor.chain().focus().setParagraph().run()}
      >
        <Pilcrow size={15} />
      </button>

      <span className={css.toolDivider} aria-hidden="true" />

      {/* Inline Marks */}
      <button
        type="button"
        className={btn(editor.isActive('bold'))}
        disabled={locked}
        title="Bold (Ctrl+B)"
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold size={15} />
      </button>
      <button
        type="button"
        className={btn(editor.isActive('italic'))}
        disabled={locked}
        title="Italic (Ctrl+I)"
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic size={15} />
      </button>
      <button
        type="button"
        className={btn(editor.isActive('underline'))}
        disabled={locked}
        title="Underline (Ctrl+U)"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <Underline size={15} />
      </button>
      <button
        type="button"
        className={btn(editor.isActive('strike'))}
        disabled={locked}
        title="Strikethrough"
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <Strikethrough size={15} />
      </button>

      <span className={css.toolDivider} aria-hidden="true" />

      {/* Alignment */}
      <button
        type="button"
        className={btn(editor.isActive({ textAlign: 'left' }))}
        disabled={locked}
        title={t('Căn trái', '왼쪽 정렬')}
        onClick={() => editor.chain().focus().setTextAlign('left').run()}
      >
        <AlignLeft size={15} />
      </button>
      <button
        type="button"
        className={btn(editor.isActive({ textAlign: 'center' }))}
        disabled={locked}
        title={t('Căn giữa', '가운데 정렬')}
        onClick={() => editor.chain().focus().setTextAlign('center').run()}
      >
        <AlignCenter size={15} />
      </button>
      <button
        type="button"
        className={btn(editor.isActive({ textAlign: 'right' }))}
        disabled={locked}
        title={t('Căn phải', '오른쪽 정렬')}
        onClick={() => editor.chain().focus().setTextAlign('right').run()}
      >
        <AlignRight size={15} />
      </button>
      <button
        type="button"
        className={btn(editor.isActive({ textAlign: 'justify' }))}
        disabled={locked}
        title={t('Căn đều', '양쪽 정렬')}
        onClick={() => editor.chain().focus().setTextAlign('justify').run()}
      >
        <AlignJustify size={15} />
      </button>

      <span className={css.toolDivider} aria-hidden="true" />

      {/* Lists, Quote, HR */}
      <button
        type="button"
        className={btn(editor.isActive('bulletList'))}
        disabled={locked}
        title={t('Danh sách chấm tròn', '글머리 기호')}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List size={15} />
      </button>
      <button
        type="button"
        className={btn(editor.isActive('orderedList'))}
        disabled={locked}
        title={t('Danh sách số', '번호 매기기')}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered size={15} />
      </button>
      <button
        type="button"
        className={btn(editor.isActive('blockquote'))}
        disabled={locked}
        title={t('Trích dẫn', '인용구')}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <Quote size={15} />
      </button>
      <button
        type="button"
        className={css.toolBtn}
        disabled={locked}
        title={t('Đường phân cách', '구분선')}
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
      >
        <Minus size={15} />
      </button>

      <span className={css.toolDivider} aria-hidden="true" />

      {/* Link, Image, Table */}
      <button
        type="button"
        className={btn(editor.isActive('link'))}
        disabled={locked}
        title={t('Chèn liên kết HTTPS', '링크 삽입')}
        onClick={onOpenLinkPrompt}
      >
        <Link2 size={15} />
      </button>
      <button
        type="button"
        className={css.toolBtn}
        disabled={locked}
        title={t('Chèn hình ảnh từ Thư viện Media', '미디어 라이브러리에서 이미지 삽입')}
        onClick={onOpenImagePicker}
      >
        <ImagePlus size={15} />
      </button>
      <button
        type="button"
        className={btn(editor.isActive('table'))}
        disabled={locked}
        title={t('Chèn bảng 3×3', '표 삽입 (3×3)')}
        onClick={() =>
          editor.isActive('table')
            ? editor.chain().focus().deleteTable().run()
            : editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
        }
      >
        <Table size={15} />
      </button>

      <span className={css.toolDivider} aria-hidden="true" />

      {/* History, Clear Formatting, Fullscreen */}
      <button
        type="button"
        className={css.toolBtn}
        disabled={locked || !editor.can().undo()}
        title="Undo (Ctrl+Z)"
        onClick={() => editor.chain().focus().undo().run()}
      >
        <Undo2 size={15} />
      </button>
      <button
        type="button"
        className={css.toolBtn}
        disabled={locked || !editor.can().redo()}
        title="Redo (Ctrl+Y)"
        onClick={() => editor.chain().focus().redo().run()}
      >
        <Redo2 size={15} />
      </button>
      <button
        type="button"
        className={css.toolBtn}
        disabled={locked}
        title={t('Xóa định dạng', '서식 지우기')}
        onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
      >
        <Eraser size={15} />
      </button>
      <button
        type="button"
        className={css.toolBtn}
        style={{ marginLeft: 'auto' }}
        title={fullscreen ? t('Thu nhỏ trình soạn thảo', '전체 화면 종료') : t('Mở rộng toàn màn hình', '전체 화면 편집')}
        onClick={onToggleFullscreen}
      >
        {fullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
      </button>
    </div>
  );
}
