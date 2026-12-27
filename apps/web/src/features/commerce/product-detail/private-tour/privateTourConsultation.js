export function privateTourConsultation(product, selection, config, source, estimate) {
  const destinationId = product.destinationIds[0];
  const pkg = config.packages.find(item => item.id === selection.packageId);
  const options = config.surcharges.filter(item => selection.surchargeIds.includes(item.id));
  const days = product.serviceFormat === 'multi-day' && product.durationMinutes
    ? Math.round(product.durationMinutes / 1440) : null;
  return {
    source,
    destinationId,
    privateTour: {
      observedRevision: product.revision, ...(estimate && {observedTotal:estimate.total}),
      currency: estimate?.currency || config.currency, productId: product.id, slug: product.slug, childAges: selection.childAges,
      packageId: selection.packageId ?? null, surchargeIds: selection.surchargeIds,
    },
    tourDisplay: {
      name: product.name,
      options: Object.fromEntries(['ko', 'vi'].map(locale => [
        locale, [pkg?.name[locale], ...options.map(item => item.name[locale])].filter(Boolean).join(' · '),
      ])),
    },
    tripSnapshot: {
      destinationId, departureDate: selection.departureDate,
      guests: { adults: selection.adults, children: selection.childAges.length },
      duration: { days },
    },
  };
}
