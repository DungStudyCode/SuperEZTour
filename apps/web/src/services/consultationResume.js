// Tab-local selection for a reload or OAuth redirect. Contact fields, free text,
// consent and account data stay out of browser storage.
const key = 'sez.consult.pending-selection';
export const draftKey = (path, customerId) => 'sez.consult:' + (customerId || 'guest') + ':' + path;
const fields = [
  'source','destinationId','travelers','duration','departureDate','themeId','journeyId',
  'privateTour','tourDisplay','catalogProductId','catalogSnapshot','catalogSummary',
  'honeymoonSnapshot','honeymoonDisplay','dailyTourSnapshot','golfSnapshot',
  'tripRequest','tripNames','tripSnapshot','quoteChannel','productName','page',
];
export function rememberSelection(options) {
  try {
    const selection = Object.fromEntries(fields.filter(k => options[k] != null).map(k => [k,options[k]]));
    sessionStorage.setItem(key, JSON.stringify({path:location.pathname, at:Date.now(), selection},
      (k,v) => /notes|specialRequests|contact|email|phone|kakao|password|customerName|address|pickupHotel/i.test(k) ? undefined : v));
  } catch { /* In-memory draft remains available. */ }
}
export function clearSelection() {
  try { sessionStorage.removeItem(key); } catch { /* optional storage */ }
}
export function pendingSelection() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (saved && Number.isFinite(saved.at) && Date.now()-saved.at < 30*60*1000 &&
        /^\/(?!\/)[\w/-]*$/.test(saved.path) && saved.selection &&
        Object.keys(saved.selection).every(k => fields.includes(k))) return saved;
    clearSelection();
  } catch { clearSelection(); }
}
