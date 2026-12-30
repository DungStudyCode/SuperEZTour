// Older shared gateways support individual ledgers but reject the aggregate action.
export function createTripReader(call) {
  let legacy = false;
  return async function read(active, detailedList, tripsPage=false) {
    if (!legacy) {
      let result;
      try {
        result=await call({action:'trips'});
      } catch (error) {
        if (error.status !== 422) throw error;
        legacy = true;
      }
      if(!legacy){
        if(!tripsPage||result.inquiries)return result;
        const {items}=await call({action:'list'});
        return enrich(result,items,call,active);
      }
    }
    const {items} = await call({action:'list'});
    if (!active() || !items.length) return {quotes:[], bookings:[], legacy};
    const {bookings=[]} = await call({action:'bookings'});
    const quotes=[];
    // Avoid scanning every conversation on every typing or read notification.
    if (detailedList) {
      const queue=items.slice();
      async function worker() {
        while (active() && queue.length) {
          const {ref}=queue.shift();
          const {quotations}=await call({action:'quotes',ref});
          const versions=quotations.versions;
          if (!versions.length) continue;
          const {version,state,at,snapshot:q}=versions[0];
          const first=q.lines[0];
          quotes.push({ref,version,state,sent:at,title:q.title,expires:q.expires,
            currency:q.currency,totalK:q.totalK,totalV:q.totalV,history:versions.map(v=>v.version),
            adults:q.plan?.adults,children:q.plan?.children,date:q.plan?.start||first?.date,
            days:q.plan?.days,lastDate:q.lines.map(x=>x.end||x.date).filter(Boolean).sort().at(-1),
            image:q.lines.find(line=>line.image)?.image,vi:first?.vi,ko:first?.ko});
        }
      }
      await Promise.all([worker(),worker()]);
    }
    const result={quotes,bookings,legacy,refs:items.map(item=>item.ref)};
    return tripsPage?enrich(result,items,call,active):result;
  };
}

// Compatibility with gateways exposing individual reservation details only.
async function enrich(result,inquiries,call,active){
  for(const b of result.bookings){
    if(!active())break;
    if(!['VOUCHER','CONFIRMED'].includes(b.status))continue;
    const {detail}=await call({action:'booking',ref:b.ref,version:b.version});
    if(detail?.booking?.code===b.code){
      b.departed=detail.booking.departed;
      b.guideAssigned=!!detail.booking.guide;
    }
  }
  return {...result,inquiries};
}
