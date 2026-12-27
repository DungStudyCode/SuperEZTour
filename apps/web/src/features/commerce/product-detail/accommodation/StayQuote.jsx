import { useEffect, useRef } from 'react';
import { priceFallback } from '@superez/contracts/marketplace';
import { useConsultation } from '../../../../context/ConsultationContext';
import { unifiedTestPolicy } from '../../../../services/consultationIntake';

// These entry points already support email quotes. Keep their existing origin,
// consent version and endpoint restrictions outside the isolated unified test.
export default function StayQuote({
  product,
  room,
  locale,
  golf,
  daily,
  onDismiss,
  className = 'sig-s04-btn-select',
}) {
  const { openNewConsultation } = useConsultation();
  const opened = useRef(false);
  const service = daily || golf;
  useEffect(() => {
    if (!service || opened.current) return;
    opened.current = true;
    const item = service.trip.items[0];
    const { serviceDate, players, tierCounts } = item.configuration;
    const total = players || Object.values(tierCounts || {}).reduce((n, count) => n + count, 0);
    openNewConsultation({
      source: 'direct',
      productName: product.name,
      destinationId: item.destinationId,
      ...(daily ? { dailyTourSnapshot: service.trip } : { golfSnapshot: service.trip }),
      catalogSummary: service.summary,
      quoteChannel: { slug: product.slug, kind: daily ? 'daily' : 'golf' },
      tripSnapshot: {
        destinationId: item.destinationId,
        departureDate: serviceDate,
        guests: { adults: total, children: 0 },
      },
    });
    onDismiss?.();
  }, [service, daily, product.slug, product.name, openNewConsultation, onDismiss]);
  if (service) return null;
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        const destinationId = product.destinationIds[0];
        openNewConsultation({
          destinationId,
          source: 'direct',
          productName: product.name,
          catalogProductId: product.id,
          ...(!unifiedTestPolicy() && { quoteChannel: { slug: product.slug, kind: 'stay' } }),
          catalogSummary: [product.name[locale], room?.name?.[locale] || room?.nameVi]
            .filter(Boolean)
            .join(' · '),
          catalogSnapshot: {
            tripId: crypto.randomUUID(),
            destinationIds: [destinationId],
            requestKind: 'SERVICES',
            items: [
              {
                itemId: crypto.randomUUID(),
                productId: product.id,
                categoryId: 'accommodation',
                destinationId,
                configuration: { kind: 'accommodation', ...(room?.id && { roomTypeId: room.id }) },
                quantity: 1,
                observedProductRevision: product.revision,
                estimate: null,
              },
            ],
          },
        });
      }}
    >
      {priceFallback(product, locale)}
    </button>
  );
}
