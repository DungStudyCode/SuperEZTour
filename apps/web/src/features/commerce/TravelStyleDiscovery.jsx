import { useLanguage } from '../../context/LanguageContext';
import { catalogPaths, useCatalog } from '../../pages/Marketplace/catalogClient';
import { marketplaceEnabled } from '../../pages/Marketplace/paths';
import TravelStyleLinks from './TravelStyleLinks';

export default function TravelStyleDiscovery({ destination }) {
  const { isKorean, t } = useLanguage();
  const catalog = useCatalog(marketplaceEnabled && destination ? catalogPaths.products({
    destination, category: 'private-tours', privateTourPlacement: 'destination', limit: '50',
  }) : null);
  if (!marketplaceEnabled) return null;
  const codes = destination ? catalog.data?.items?.flatMap(item => item.styles ?? []) ?? [] : undefined;
  if (destination && !codes.length) return null;
  const heading = destination
    ? isKorean ? '여행 스타일로 투어 찾기' : 'Tìm tour theo phong cách'
    : t('home.themes.title');
  return (
    // <<section className="travel-style-discovery" id={destination ? 'destination-travel-styles' : 'travel-your-way'}>
    //   {!destination && <p className="travel-style-kicker">{t('home.themes.kicker')}</p>}
    //   <h2>{heading}</h2>
    //   <TravelStyleLinks codes={codes} locale={isKorean ? 'ko' : 'vi'} destination={destination} />
    // </section>
    <></>
  );
}
