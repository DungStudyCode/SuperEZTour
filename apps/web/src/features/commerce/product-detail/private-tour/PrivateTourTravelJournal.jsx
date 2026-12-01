import { Link } from 'react-router-dom';
import { localized, publishedJournal } from './privateTourPresentation';

export default function PrivateTourTravelJournal({ product, locale }) {
  const articles = publishedJournal(product);
  if (!articles.length) return null;
  return <div className="private-tour-journal">
    {articles.map(article => {
      const body = <>
        <img src={article.image.url} alt={localized(article.image.alt, locale)} loading="lazy" />
        <div>
          <span>{localized(article.category, locale)}</span>
          <h3>{localized(article.title, locale)}</h3>
          <p>{localized(article.summary, locale)}</p>
        </div>
      </>;
      return article.href.startsWith('/')
        ? <Link key={article.id} to={article.href}>{body}</Link>
        : <a key={article.id} href={article.href} target="_blank" rel="noopener noreferrer">{body}</a>;
    })}
  </div>;
}
