import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { localized, publishedJournal } from './privateTourPresentation';

export default function PrivateTourTravelJournal({ product, locale }) {
  const articles = publishedJournal(product);
  if (!articles.length) return null;
  const [featured, ...secondary] = articles;

  const renderCard = (article, isFeatured) => {
    const inner = (
      <>
        <div className="pt-journal-media">
          <img src={article.image.url} alt={localized(article.image.alt, locale)} loading="lazy" />
        </div>
        <div className="pt-journal-body">
          <span className="pt-journal-cat">{localized(article.category, locale)}</span>
          <h3>{localized(article.title, locale)}</h3>
          <p>{localized(article.summary, locale)}</p>
          <span className="pt-journal-more">
            {locale === 'ko' ? '아티클 읽기' : 'Đọc bài viết'}
            <ArrowUpRight size={15} aria-hidden="true" />
          </span>
        </div>
      </>
    );

    const cls = `pt-journal-card${isFeatured ? ' is-featured' : ''}`;
    return article.href.startsWith('/') ? (
      <Link key={article.id} to={article.href} className={cls}>{inner}</Link>
    ) : (
      <a key={article.id} href={article.href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
    );
  };

  return (
    <div className="pt-journal-grid">
      {renderCard(featured, true)}
      {secondary.length > 0 && (
        <div className="pt-journal-secondary">
          {secondary.map(article => renderCard(article, false))}
        </div>
      )}
    </div>
  );
}
