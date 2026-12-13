// Legacy catalog products and managed products use the same presentation model.
export function dailyTourModel(product) {
  if (product.dailyTour) return product.dailyTour;
  const content = product.content || [];
  return {
    durationMinutes: product.durationMinutes || null,
    highlights: content.filter(x => x.kind === 'highlight').map(x => x.body),
    itinerary: (product.itinerary || []).flatMap(day => (day.activities || []).map(x => ({
      key: x.id, time: x.startTime || x.time || '', title: x.title ?? {ko:x.titleKo,vi:x.titleVi},
      description: x.description ?? {ko:x.descriptionKo,vi:x.descriptionVi},
      assetId: x.mediaId || x.image?.assetId,
    }))),
    includes: content.filter(x => x.kind === 'included').map(x => x.body),
    excludes: content.filter(x => x.kind === 'excluded').map(x => x.body),
    policies: content.filter(x => x.kind === 'policy').map(x => ({title:x.heading,description:x.body})),
    faq: content.filter(x=>x.kind==='faq'&&x.heading).map(x=>({question:x.heading,answer:x.body})), tiers: [], pickupZones: [], transferEnabled: false, hotelEnabled: false, notesEnabled: true,
  };
}

export async function dailyEstimate(product, configuration, signal, preview = false) {
  const path = preview ? '/api/v1/admin/catalog/daily-tours/'+product.id+'/estimate'
    : '/api/v1/catalog/products/'+encodeURIComponent(product.slug)+'/daily-estimate';
  const headers={'Content-Type':'application/json'};
  if(preview){const auth=await fetch('/api/v1/admin/auth/csrf',{signal,credentials:'same-origin'});if(!auth.ok)throw new Error('Admin session required');headers['X-CSRF-Token']=(await auth.json()).csrfToken;}
  const response = await fetch(path, {method:'POST',headers,
    credentials:'same-origin',signal,body:JSON.stringify({configuration,revision:product.revision})});
  if (!response.ok) throw Object.assign(new Error('Estimate unavailable'),{status:response.status});
  return response.json();
}
