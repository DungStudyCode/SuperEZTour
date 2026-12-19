import {MediaScope} from '../products/media/mediaQuery';
import {LibraryButton} from '../products/media/MediaLibraryPicker';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, ArrowLeft, CheckCircle2, Eye, Plus, Save, Send, Trash2 } from 'lucide-react';
import { KNOWN_DESTINATIONS } from '@superez/contracts';
import { useSession } from '../../app/session';
import { useLocale } from '../../app/locale';
import { ErrorMessage, StateView } from '../../ui/components';
import './blog.css';

type BlogStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
type LocaleKey = 'ko' | 'vi';

interface BlogSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

interface BlogSource {
  name: string;
  url: string;
}

interface BlogCategory {
  id: string;
  name: { ko: string; vi: string };
  articleCount: number;
}

interface BlogArticle {
  id: string;
  slug: string;
  status: BlogStatus;
  author: string;
  publishedAt: string | null;
  editorialCheckedAt: string | null;
  featuredOrder: number | null;
  coverMediaId: string | null;
  inlineMediaIds: string[];
  relatedServiceCategory: string | null;
  destinationSlugs: string[];
  categoryId: string | null;
  categoryIds: string[];
  relatedProductIds: string[];
  sources: BlogSource[];
  revision: number;
  updatedAt: string;
  readingMinutes: { ko: number; vi: number };
  title: { ko: string; vi: string };
  excerpt: { ko: string; vi: string };
  seo: {
    ko: { title: string; description: string };
    vi: { title: string; description: string };
  };
  sections: { ko: BlogSection[]; vi: BlogSection[] };
}

const SERVICE_CATEGORIES = [
  ['', '— Không liên kết danh mục dịch vụ —'],
  ['private-tours', 'Tour riêng (Private Tours)'],
  ['accommodation', 'Lưu trú (Accommodation)'],
  ['tours-experiences', 'Tour & Trải nghiệm'],
  ['golf', 'Golf'],
  ['tickets-vouchers', 'Vé & Voucher'],
  ['essentials', 'Tiện ích du lịch'],
] as const;

const COVER_PRESETS = [
  'journal-coast',
  'journal-ba-na',
  'journal-food',
  'journal-resort',
  'journal-golf',
  'journal-hoi-an',
  'journal-culture',
  'journal-transport',
];

function emptyDraft(): Omit<BlogArticle, 'id' | 'updatedAt' | 'readingMinutes'> {
  return {
    slug: '',
    status: 'DRAFT',
    author: 'Super EZ Tour Editorial',
    publishedAt: null,
    editorialCheckedAt: null,
    featuredOrder: null,
    coverMediaId: 'journal-coast',
    inlineMediaIds: [],
    relatedServiceCategory: 'private-tours',
    destinationSlugs: ['da-nang'],
    categoryId: 'guide',
    categoryIds: ['guide'],
    relatedProductIds: [],
    sources: [],
    revision: 1,
    title: { ko: '', vi: '' },
    excerpt: { ko: '', vi: '' },
    seo: { ko: { title: '', description: '' }, vi: { title: '', description: '' } },
    sections: {
      ko: [{ id: 'section-1', heading: '', paragraphs: [''] }],
      vi: [{ id: 'section-1', heading: '', paragraphs: [''] }],
    },
  };
}

export function BlogListPage() {
  const { api } = useSession();
  const { t } = useLocale();
  const [status, setStatus] = useState<string>('ALL');
  const [destination, setDestination] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [q, setQ] = useState<string>('');
  const [previewArticle, setPreviewArticle] = useState<BlogArticle | null>(null);

  const qs = useMemo(() => {
    const p = new URLSearchParams();
    p.set('limit', '50');
    if (status !== 'ALL') p.set('status', status);
    if (destination) p.set('destination', destination);
    if (category) p.set('category', category);
    if (q.trim()) p.set('q', q.trim());
    return p.toString();
  }, [status, destination, category, q]);

  const catQuery = useQuery({
    queryKey: ['admin-blog-categories'],
    queryFn: ({ signal }) => api.get<{ categories: BlogCategory[] }>('/blog/categories', 'blog', signal),
  });

  const listQuery = useQuery({
    queryKey: ['admin-blog-articles', qs],
    queryFn: ({ signal }) =>
      api.get<{ items: BlogArticle[]; total: number }>(`/blog/articles?${qs}`, 'blog', signal),
  });

  const items = listQuery.data?.items ?? [];
  const categories = catQuery.data?.categories ?? [];

  return (
    <div className="ab-wrap">
      <div className="ab-head">
        <div>
          <div className="ab-eyebrow">SUPER EZ TOUR · ADMIN BLOG CMS</div>
          <h1>{t('Quản lý Blog & Travel Journal', '블로그 · 트래블 저널 관리')}</h1>
        </div>
        <div className="ab-actions">
          <Link to="/blog/new" className="ab-btn ab-btn--primary">
            <Plus size={16} />
            <span>{t('Tạo bài viết mới', '새 글 작성')}</span>
          </Link>
        </div>
      </div>

      <div className="ab-filters">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('Tìm theo tiêu đề KO/VI hoặc slug…', 'KO/VI 제목 또는 슬러그 검색…')}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Trạng thái">
          <option value="ALL">{t('Tất cả trạng thái', '전체 상태')}</option>
          <option value="DRAFT">DRAFT</option>
          <option value="PUBLISHED">PUBLISHED</option>
          <option value="ARCHIVED">ARCHIVED</option>
        </select>
        <select value={destination} onChange={(e) => setDestination(e.target.value)} aria-label="Điểm đến">
          <option value="">{t('Tất cả điểm đến (10)', '전체 목적지 (10)')}</option>
          {KNOWN_DESTINATIONS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Chuyên mục">
          <option value="">{t('Tất cả chuyên mục', '전체 카테고리')}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name.vi} / {c.name.ko}
            </option>
          ))}
        </select>
      </div>

      {listQuery.isLoading ? (
        <StateView kind="loading" />
      ) : listQuery.isError ? (
        <ErrorMessage error={listQuery.error} />
      ) : (
        <div className="ab-table-card">
          <table className="ab-table">
            <thead>
              <tr>
                <th>{t('Bài viết (VI / KO)', '제목 (VI / KO)')}</th>
                <th>{t('Chuyên mục & Điểm đến', '카테고리 · 목적지')}</th>
                <th>{t('Trạng thái', '상태')}</th>
                <th>{t('Song ngữ', '번역')}</th>
                <th>{t('Nổi bật', '추천')}</th>
                <th>{t('Thao tác', '작업')}</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '28px', color: '#6b7280' }}>
                    {t('Chưa có bài viết nào phù hợp bộ lọc.', '조건에 맞는 글이 없습니다.')}
                  </td>
                </tr>
              ) : (
                items.map((a) => {
                  const koReady = Boolean(a.title.ko.trim() && a.sections?.ko?.length);
                  const viReady = Boolean(a.title.vi.trim() && a.sections?.vi?.length);
                  return (
                    <tr key={a.id}>
                      <td>
                        <strong>{a.title.vi || '(Chưa có tiêu đề VI)'}</strong>
                        <div style={{ color: '#475467', marginTop: 2 }}>{a.title.ko || '(KO 미입력)'}</div>
                        <div className="ab-slug">/{a.slug} · rev {a.revision}</div>
                      </td>
                      <td>
                        <div>{a.categoryId || '—'}</div>
                        <div className="ab-slug">{a.destinationSlugs.join(', ')}</div>
                      </td>
                      <td>
                        <span className={`ab-pill ab-pill--${a.status}`}>{a.status}</span>
                        {a.publishedAt && (
                          <div className="ab-slug" style={{ marginTop: 4 }}>
                            {a.publishedAt.slice(0, 10)}
                          </div>
                        )}
                      </td>
                      <td>
                        <span style={{ color: koReady ? '#166534' : '#b42318', fontWeight: 700 }}>
                          KO {koReady ? '✓' : '✗'}
                        </span>{' '}
                        ·{' '}
                        <span style={{ color: viReady ? '#166534' : '#b42318', fontWeight: 700 }}>
                          VI {viReady ? '✓' : '✗'}
                        </span>
                      </td>
                      <td>{a.featuredOrder ? `#${a.featuredOrder}` : '—'}</td>
                      <td>
                        <div className="ab-actions">
                          <Link to={`/blog/${a.id}`} className="ab-btn">
                            {t('Chỉnh sửa', '편집')}
                          </Link>
                          <button type="button" className="ab-btn" onClick={() => setPreviewArticle(a)}>
                            <Eye size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {previewArticle && (
        <div
          className="ab-preview-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewArticle(null);
          }}
        >
          <div className="ab-preview-modal">
            <div className="ab-head" style={{ marginBottom: 14 }}>
              <div>
                <div className="ab-eyebrow">LIVE DRAFT PREVIEW · NOINDEX</div>
                <h2 style={{ margin: '4px 0 0' }}>{previewArticle.title.vi}</h2>
                <div style={{ color: '#475467', marginTop: 4 }}>{previewArticle.title.ko}</div>
              </div>
              <button type="button" className="ab-btn" onClick={() => setPreviewArticle(null)}>
                Đóng
              </button>
            </div>
            <p style={{ fontStyle: 'italic', color: '#475467' }}>{previewArticle.excerpt.vi}</p>
            {(previewArticle.sections?.vi ?? []).map((s) => (
              <div key={s.id} style={{ marginTop: 14 }}>
                <h3 style={{ margin: '0 0 6px' }}>{s.heading}</h3>
                {s.paragraphs.map((p, idx) => (
                  <p key={idx} style={{ lineHeight: 1.65 }}>
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function BlogEditorPage() {
  const { articleId } = useParams();
  const isNew = !articleId;
  const navigate = useNavigate();
  const cache = useQueryClient();
  const { api } = useSession();
  const { t } = useLocale();

  const [tab, setTab] = useState<LocaleKey>('vi');
  const [form, setForm] = useState(emptyDraft);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);

  const catQuery = useQuery({
    queryKey: ['admin-blog-categories'],
    queryFn: ({ signal }) => api.get<{ categories: BlogCategory[] }>('/blog/categories', 'blog', signal),
  });

  const detailQuery = useQuery({
    queryKey: ['admin-blog-article', articleId],
    enabled: !isNew,
    queryFn: ({ signal }) => api.get<{ article: BlogArticle }>(`/blog/articles/${articleId}`, 'blog', signal),
  });

  useEffect(() => {
    if (detailQuery.data?.article) {
      const a = detailQuery.data.article;
      setForm({
        slug: a.slug,
        status: a.status,
        author: a.author,
        publishedAt: a.publishedAt,
        editorialCheckedAt: a.editorialCheckedAt,
        featuredOrder: a.featuredOrder,
        coverMediaId: a.coverMediaId,
        inlineMediaIds: a.inlineMediaIds,
        relatedServiceCategory: a.relatedServiceCategory,
        destinationSlugs: a.destinationSlugs.length ? a.destinationSlugs : ['da-nang'],
        categoryId: a.categoryId || 'guide',
        categoryIds: a.categoryIds.length ? a.categoryIds : ['guide'],
        relatedProductIds: a.relatedProductIds,
        sources: a.sources,
        revision: a.revision,
        title: { ...a.title },
        excerpt: { ...a.excerpt },
        seo: { ko: { ...a.seo.ko }, vi: { ...a.seo.vi } },
        sections: {
          ko: a.sections.ko.length ? a.sections.ko : [{ id: 'section-1', heading: '', paragraphs: [''] }],
          vi: a.sections.vi.length ? a.sections.vi : [{ id: 'section-1', heading: '', paragraphs: [''] }],
        },
      });
    }
  }, [detailQuery.data]);

  const buildPayload = () => ({
    slug: form.slug.trim(),
    author: form.author.trim() || 'Super EZ Tour Editorial',
    featuredOrder: form.featuredOrder ? Number(form.featuredOrder) : null,
    coverMediaId: form.coverMediaId || null,
    inlineMediaIds: form.inlineMediaIds,
    relatedServiceCategory: form.relatedServiceCategory || null,
    destinationSlugs: form.destinationSlugs,
    categoryIds: form.categoryIds,
    productIds: form.relatedProductIds,
    sources: form.sources.filter((s) => s.name.trim() && s.url.trim()),
    editorialCheckedAt: form.editorialCheckedAt || null,
    revision: form.revision,
    translations: {
      ko: {
        title: form.title.ko,
        excerpt: form.excerpt.ko,
        seoTitle: form.seo.ko.title,
        seoDescription: form.seo.ko.description,
        sections: form.sections.ko,
      },
      vi: {
        title: form.title.vi,
        excerpt: form.excerpt.vi,
        seoTitle: form.seo.vi.title,
        seoDescription: form.seo.vi.description,
        sections: form.sections.vi,
      },
    },
  });

  const handleSave = async () => {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      if (isNew) {
        const { data } = await api.write<{ article: BlogArticle }>('/blog/articles', 'blog', buildPayload(), {
          method: 'POST',
        });
        cache.invalidateQueries({ queryKey: ['admin-blog-articles'] });
        setNotice(t('Đã tạo bản nháp mới.', '새 초안이 저장되었습니다.'));
        navigate(`/blog/${data.article.id}`, { replace: true });
      } else {
        const { data } = await api.write<{ article: BlogArticle }>(
          `/blog/articles/${articleId}`,
          'blog',
          buildPayload(),
          { method: 'PATCH' },
        );
        setForm((prev) => ({ ...prev, revision: data.article.revision, status: data.article.status }));
        cache.invalidateQueries({ queryKey: ['admin-blog-articles'] });
        cache.invalidateQueries({ queryKey: ['admin-blog-article', articleId] });
        setNotice(t(`Đã lưu bản nháp (revision ${data.article.revision}).`, `저장 완료 (rev ${data.article.revision}).`));
      }
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleTransition = async (action: 'publish' | 'unpublish' | 'archive') => {
    if (isNew || !articleId) return;
    if (
      action === 'publish' &&
      !window.confirm(t('Xác nhận xuất bản bài viết này ra Public Blog?', '이 글을 공개 블로그에 게시할까요?'))
    ) {
      return;
    }
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const { data } = await api.write<{ article: BlogArticle }>(
        `/blog/articles/${articleId}/${action}`,
        'blog',
        { revision: form.revision },
        { method: 'POST' },
      );
      setForm((prev) => ({
        ...prev,
        status: data.article.status,
        publishedAt: data.article.publishedAt,
        revision: data.article.revision,
      }));
      cache.invalidateQueries({ queryKey: ['admin-blog-articles'] });
      setNotice(t(`Đã chuyển trạng thái sang ${data.article.status}.`, `상태 변경 완료: ${data.article.status}`));
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  if (!isNew && detailQuery.isLoading) return <StateView kind="loading" />;
  if (!isNew && detailQuery.isError) return <ErrorMessage error={detailQuery.error} />;

  const activeSections = form.sections[tab];
  const updateSection = (idx: number, patch: Partial<BlogSection>) => {
    setForm((prev) => {
      const next = [...prev.sections[tab]];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, sections: { ...prev.sections, [tab]: next } };
    });
  };

  return (
    <div className="ab-wrap">
      <div className="ab-head">
        <div>
          <Link to="/blog" className="ab-btn" style={{ marginBottom: 10 }}>
            <ArrowLeft size={14} />
            <span>{t('Quay lại danh sách Blog', '블로그 목록으로')}</span>
          </Link>
          <div className="ab-eyebrow">
            {isNew ? 'NEW DRAFT' : `${form.status} · REVISION ${form.revision}`}
          </div>
          <h1>{isNew ? t('Tạo bài viết mới', '새 글 작성') : form.title.vi || form.slug}</h1>
        </div>

        <div className="ab-actions">
          <button type="button" className="ab-btn ab-btn--primary" disabled={busy} onClick={handleSave}>
            <Save size={15} />
            <span>{t('Lưu thay đổi', '저장')}</span>
          </button>
          {!isNew && form.status !== 'PUBLISHED' && (
            <button type="button" className="ab-btn ab-btn--navy" disabled={busy} onClick={() => handleTransition('publish')}>
              <Send size={15} />
              <span>{t('Xuất bản', '게시')}</span>
            </button>
          )}
          {!isNew && form.status === 'PUBLISHED' && (
            <button type="button" className="ab-btn" disabled={busy} onClick={() => handleTransition('unpublish')}>
              <CheckCircle2 size={15} />
              <span>{t('Chuyển về Draft', '초안으로 전환')}</span>
            </button>
          )}
          {!isNew && form.status !== 'ARCHIVED' && (
            <button type="button" className="ab-btn ab-btn--danger" disabled={busy} onClick={() => handleTransition('archive')}>
              <Archive size={15} />
              <span>{t('Lưu trữ', '보관')}</span>
            </button>
          )}
        </div>
      </div>

      {notice && <div className="ab-banner ab-banner--ok">{notice}</div>}
      {Boolean(error) && (
        <div className="ab-banner ab-banner--err">
          <ErrorMessage error={error} />
        </div>
      )}

      <div className="ab-editor-grid">
        <div>
          <div className="ab-panel">
            <div className="ab-tabs">
              <button type="button" className={`ab-tab ${tab === 'vi' ? 'is-active' : ''}`} onClick={() => setTab('vi')}>
                Tiếng Việt (VI) {form.title.vi.trim() ? '✓' : '·'}
              </button>
              <button type="button" className={`ab-tab ${tab === 'ko' ? 'is-active' : ''}`} onClick={() => setTab('ko')}>
                한국어 (KO) {form.title.ko.trim() ? '✓' : '·'}
              </button>
            </div>

            <div className="ab-field">
              <label>{tab === 'vi' ? 'Tiêu đề bài viết (VI)' : '제목 (KO)'}</label>
              <input
                value={form.title[tab]}
                onChange={(e) => setForm((p) => ({ ...p, title: { ...p.title, [tab]: e.target.value } }))}
              />
            </div>

            <div className="ab-field">
              <label>{tab === 'vi' ? 'Mô tả ngắn / Excerpt (VI)' : '요약 (KO)'}</label>
              <textarea
                value={form.excerpt[tab]}
                onChange={(e) => setForm((p) => ({ ...p, excerpt: { ...p.excerpt, [tab]: e.target.value } }))}
              />
            </div>

            <h2>{tab === 'vi' ? 'Nội dung theo mục (Structured Sections & TOC)' : '섹션 본문 (자동 목차)'}</h2>
            {activeSections.map((sec, idx) => (
              <div key={`${tab}-${idx}`} className="ab-section-box">
                <div className="ab-section-bar">
                  <strong>#{sec.id}</strong>
                  {activeSections.length > 1 && (
                    <button
                      type="button"
                      className="ab-btn ab-btn--danger"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          sections: { ...p.sections, [tab]: p.sections[tab].filter((_, i) => i !== idx) },
                        }))
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
                <div className="ab-field">
                  <label>Tiêu đề mục (H2)</label>
                  <input value={sec.heading} onChange={(e) => updateSection(idx, { heading: e.target.value })} />
                </div>
                <div className="ab-field">
                  <label>Các đoạn văn (mỗi dòng là 1 đoạn)</label>
                  <textarea
                    value={sec.paragraphs.join('\n\n')}
                    onChange={(e) =>
                      updateSection(idx, {
                        paragraphs: e.target.value.split(/\n{2,}/).map((x) => x.trim()),
                      })
                    }
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              className="ab-btn"
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  sections: {
                    ...p.sections,
                    [tab]: [...p.sections[tab], { id: `section-${p.sections[tab].length + 1}`, heading: '', paragraphs: [''] }],
                  },
                }))
              }
            >
              <Plus size={14} /> Thêm mục nội dung
            </button>
          </div>

          <div className="ab-panel">
            <h2>SEO Metadata ({tab.toUpperCase()})</h2>
            <div className="ab-field">
              <label>SEO Title</label>
              <input
                value={form.seo[tab].title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, seo: { ...p.seo, [tab]: { ...p.seo[tab], title: e.target.value } } }))
                }
              />
            </div>
            <div className="ab-field">
              <label>SEO Description</label>
              <textarea
                value={form.seo[tab].description}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    seo: { ...p.seo, [tab]: { ...p.seo[tab], description: e.target.value } },
                  }))
                }
              />
            </div>
          </div>
        </div>

        <aside>
          <div className="ab-panel">
            <h2>Phân loại & Liên kết</h2>
            <div className="ab-field">
              <label>Slug URL</label>
              <input
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                placeholder="lan-dau-den-da-nang"
              />
            </div>
            <div className="ab-field">
              <label>Tác giả</label>
              <input value={form.author} onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))} />
            </div>
            <div className="ab-field">
              <label>Chuyên mục chính</label>
              <select
                value={form.categoryIds[0] || 'guide'}
                onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value, categoryIds: [e.target.value] }))}
              >
                {(catQuery.data?.categories ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name.vi} ({c.name.ko})
                  </option>
                ))}
              </select>
            </div>
            <div className="ab-field">
              <label>Thứ tự Spotlight (1–3, để trống nếu bài thường)</label>
              <input
                type="number"
                min={1}
                max={99}
                value={form.featuredOrder ?? ''}
                onChange={(e) =>
                  setForm((p) => ({ ...p, featuredOrder: e.target.value ? Number(e.target.value) : null }))
                }
              />
            </div>
            <div className="ab-field">
              <MediaScope.Provider value={{destination:form.destinationSlugs[0],category:'blog',ids:form.inlineMediaIds}}><label>Ảnh trong bài</label>
              <LibraryButton choose={items=>setForm(p=>({...p,inlineMediaIds:[...new Set([...p.inlineMediaIds,...items.map(x=>x.id)])]}))}/>
              {form.inlineMediaIds.map((id,i)=><div key={id}>
                {/^[a-f0-9]{64}$/.test(id)?<img width={72} alt="" src={'/api/v1/admin/catalog/media/'+id+'/thumbnail'}/>:id}
                <button type="button" onClick={()=>setForm(p=>({...p,inlineMediaIds:p.inlineMediaIds.filter((_,j)=>i!==j)}))}>Gỡ khỏi bài</button>
              </div>)}
              <label>Ảnh bìa</label>
              <LibraryButton mode="single" choose={items=>setForm(p=>({...p,coverMediaId:items[0].id}))}/>
              <input
                list="ab-cover-presets"
                value={form.coverMediaId ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, coverMediaId: e.target.value }))}
              />
              <datalist id="ab-cover-presets">
                {COVER_PRESETS.map((id) => (
                  <option key={id} value={id} />
                ))}
              </datalist></MediaScope.Provider>
            </div>
            <div className="ab-field">
              <label>Nhóm dịch vụ liên quan (Shared Catalog)</label>
              <select
                value={form.relatedServiceCategory ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, relatedServiceCategory: e.target.value || null }))}
              >
                {SERVICE_CATEGORIES.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="ab-field">
              <label>Điểm đến áp dụng (10 điểm đến)</label>
              <div className="ab-check-grid">
                {KNOWN_DESTINATIONS.map((dest) => {
                  const checked = form.destinationSlugs.includes(dest);
                  return (
                    <label key={dest}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setForm((p) => ({
                            ...p,
                            destinationSlugs: checked
                              ? p.destinationSlugs.filter((x) => x !== dest)
                              : [...p.destinationSlugs, dest],
                          }))
                        }
                      />
                      <span>{dest}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="ab-panel">
            <h2>Nguồn tham khảo (HTTPS)</h2>
            {form.sources.map((src, idx) => (
              <div key={idx} className="ab-section-box">
                <div className="ab-field">
                  <label>Tên nguồn</label>
                  <input
                    value={src.name}
                    onChange={(e) =>
                      setForm((p) => {
                        const next = [...p.sources];
                        next[idx] = { ...next[idx], name: e.target.value };
                        return { ...p, sources: next };
                      })
                    }
                  />
                </div>
                <div className="ab-field">
                  <label>URL (https://...)</label>
                  <input
                    value={src.url}
                    onChange={(e) =>
                      setForm((p) => {
                        const next = [...p.sources];
                        next[idx] = { ...next[idx], url: e.target.value };
                        return { ...p, sources: next };
                      })
                    }
                  />
                </div>
              </div>
            ))}
            <button
              type="button"
              className="ab-btn"
              onClick={() => setForm((p) => ({ ...p, sources: [...p.sources, { name: '', url: '' }] }))}
            >
              <Plus size={14} /> Thêm nguồn tham khảo
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
