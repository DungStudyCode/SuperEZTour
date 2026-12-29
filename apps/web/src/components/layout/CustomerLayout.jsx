import { useLocation, useMatch, useNavigate } from 'react-router-dom';
import Header from './Header/Header';
import { useConsultation } from '../../context/ConsultationContext';
import { normalizeDestinationSlug } from '../../features/destinations/data/destinationRoutes.config';

export default function CustomerLayout({ children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { openNewConsultation, productDestination } = useConsultation();
  const destination = useMatch('/destinations/:slug/*');
  const destinationRoot = useMatch('/destinations/:slug');
  const preview = useMatch('/marketplace/admin-preview/*');
  const consultation = useMatch('/consultation');

  // Internal preview frames own their controls and never start a consultation.
  if (preview) return children;
  // Destination pages & destination blogs own their bespoke DestinationHeader navbar.
  if (destination || destinationRoot) return children;

  function openQuote(options = { source: 'navbar' }) {
    if (consultation) return window.scrollTo({ top: 0, behavior: 'auto' });
    const destinationId = destination && normalizeDestinationSlug(destination.params.slug);
    if (destinationId && !options?.destinationId && ['navbar', 'mobile-menu'].includes(options?.source)) {
      return openNewConsultation({ ...options, destinationId, source: 'destination-header' });
    }
    if (!options?.destinationId && ['navbar', 'mobile-menu'].includes(options?.source)) {
      if (productDestination.current) {
        return openNewConsultation({ source: 'direct', destinationId: productDestination.current });
      }
      return navigate('/consultation');
    }
    return openNewConsultation(options);
  }

  return <>
    <Header key={pathname} hideScrollProgress onOpenQuoteModal={openQuote} />
    {children}
  </>;
}
