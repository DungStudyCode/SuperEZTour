import { estimateContext } from '../commerce/displayCurrency.js';
import { useConsultation } from '../../context/ConsultationContext';
import { MessageSquare, RefreshCw } from 'lucide-react';

export default function TripConsultation({ trip, checks, locale, tr, enabled, refresh, editService }) {
  const { openNewConsultation } = useConsultation();
  function open() {
    const items = trip.items.map((item) => {
      const { result } = checks[item.id];
      return {
        itemId: item.id,
        productId: item.productId,
        categoryId: item.categoryId,
        destinationId: item.destinationId,
        configuration: result.dailyEstimate
          ? {
              ...item.configuration,
              currency: result.dailyEstimate.currency,
              estimateToken: result.dailyEstimate.token,
            }
          : item.configuration,
        quantity: item.quantity,
        observedProductRevision: item.observedProductRevision,
        estimate: result.money
          ? {
              ...(result.dailyEstimate
                ? { rateRevision: result.dailyEstimate.rateRevision }
                : estimateContext(
                    locale,
                    item.productId,
                    item.categoryId === 'golf' ? item.configuration.packageId : '',
                  )),
              pricingRevision: result.pricingRevision,
              amount: result.money.amount,
              currency: result.money.currency,
            }
          : null,
      };
    });
    const { startDate, endDate } = trip.travelWindow || {};
    const ages = trip.party?.childAges || [];
    openNewConsultation({
      source: 'my-trip',
      editService,
      destinationId: trip.primaryDestinationId,
      tripNames: Object.fromEntries(
        trip.items.map((x) => [x.id, x.displaySnapshot?.name?.[locale] || x.displaySnapshot?.name?.ko]),
      ),
      tripSnapshot: {
        destinationId: trip.primaryDestinationId,
        departureDate: startDate,
        duration: startDate && endDate ? { days: 1 + (Date.parse(endDate) - Date.parse(startDate)) / 86400000 } : undefined,
        guests: trip.party?.adults ? { adults: trip.party.adults, children: ages.length, ages } : undefined,
      },
      tripRequest: {
        tripId: trip.id,
        destinationIds: trip.destinationIds,
        requestKind: items.length ? 'SERVICES' : 'GENERAL',
        items,
      },
    });
  }
  return (
    <div className="mt-consult-gate">
      <button type="button" className="mt-btn-brand-orange mt-btn-full" disabled={!enabled} onClick={open}>
        <MessageSquare size={16} />
        {tr('여행 상담 신청', 'Tư vấn chuyến đi')}
      </button>
      {!enabled && (
        <button type="button" onClick={refresh}>
          <RefreshCw size={16} />
          {tr('가격 다시 확인', 'Kiểm tra lại giá')}
        </button>
      )}
    </div>
  );
}
