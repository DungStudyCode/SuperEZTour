export const tripUrl = (ref, version, booking=false) =>
  '/' + (booking ? 'bookings' : 'quotations') + '/' + encodeURIComponent(ref) + '-v' + version;

export function resolveTrip(id, quotes, bookings, booking) {
  const match=id?.match(/^(SEZ-[A-F0-9]{32})-v([1-9]\d*)$/);
  if (!match) return null;
  const version=Number(match[2]);
  const row=quotes.find(q=>q.ref===match[1]&&q.history.includes(version));
  if (!row) return null;
  const exists=bookings.some(b=>b.ref===row.ref&&b.version===version);
  if (booking&&!exists&&!(row.version===version&&row.state==='ACCEPTED')) return null;
  return {row,version};
}

export const pending = state => state === 'SENT' || state === 'VIEWED';
export const needsPayment = b => b.status === 'DEPOSIT' && !b.reported && !b.overdue && b.deposit > b.paid;
export function quoteState(q, now) {
  if (['ACCEPTED','CANCELLED'].includes(q.state)) return q.state;
  return Date.parse(q.expires+'T23:59:59+07:00')<=now ? 'EXPIRED' : q.state;
}
