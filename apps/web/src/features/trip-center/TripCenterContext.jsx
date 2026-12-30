import { createTripReader } from './tripCenterRead';
import { needsPayment, pending, quoteState } from './tripCenterModel';
import { createContext, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { customerChat } from '../../../../../packages/ui/Chat';
import { subscribeChat } from '../../../../../packages/ui/chatStream';
import { useCustomerAccount } from '../customer-account/CustomerAccount';

const readTrips = createTripReader(customerChat);
const Center = createContext(null);
export const useTripCenter = () => useContext(Center);
export { tripUrl, pending } from './tripCenterModel';
export function TripCenterProvider({children, thread}) {
  const account = useCustomerAccount();
  const owner = account?.profile?.id || 'guest';
  const ready = Boolean(account?.sessionCheck);
  const {pathname} = useLocation();
  const section = pathname.match(/^\/(quotations|bookings)\/?$/)?.[1] || '';
  const [state,set] = useState(null);
  const [revision,reload] = useState(0);
  const [now,tick] = useState(Date.now);
  useEffect(() => {
    if (!ready) return;
    let active=true, busy=false, queued=false, timer, off;
    let signature;
    async function read(){
      if (!active) return;
      if (busy) { queued=true; return; }
      busy=true;
      try {
        const data=await readTrips(()=>active,true,section==='bookings');
        if (!active) return;
        if(!Array.isArray(data.quotes)||!Array.isArray(data.bookings))throw Error();
        const next=JSON.stringify(data);
        if(signature!==next)set({owner,section,...data});
        signature=next;
        if (!off && (owner!=='guest'||data.quotes.length||data.bookings.length||data.refs?.length)) {
          let initial=true;
          off=subscribeChat(false,()=>{
            if (initial) return;
            if (!timer) timer=setTimeout(()=>{timer=null;void read()},data.legacy?2200:350);
          },thread);
          initial=false;
        }
      } catch (error) {
        if (active) {
          signature=undefined;
          set({owner,section,error:true,quotes:[],bookings:[]});
          if (owner!=='guest' && error.status===401) window.dispatchEvent(new Event('customer-session-changed'));
        }
      } finally {
        busy=false;
        if (active && queued) {queued=false;void read()}
      }
    }
    const refresh=()=>void read();
    refresh();
    window.addEventListener('online',refresh);
    window.addEventListener('trip-center-refresh',refresh);
    return ()=>{active=false;off?.();clearTimeout(timer);window.removeEventListener('online',refresh);window.removeEventListener('trip-center-refresh',refresh)};
  },[owner,ready,revision,section,thread]);
  const current=state?.owner===owner && ((!state.legacy&&section!=='bookings')||state.section===section) ? state : null;
  useEffect(()=>{
    const next=Math.min(...(current?.quotes||[]).map(q=>Date.parse(q.expires+'T23:59:59+07:00')).filter(t=>t>now));
    if(Number.isFinite(next)){
      const timer=setTimeout(()=>tick(Date.now()),Math.min(2147483647,Math.max(1,next-Date.now()+1)));
      return ()=>clearTimeout(timer);
    }
  },[current,now]);
  const quotes=(current?.quotes||[]).map(q=>({...q,state:quoteState(q,Math.max(now,Date.now()))}));
  const bookings=current?.bookings||[];
  return <Center.Provider value={{quotes,bookings,inquiries:current?.inquiries,refs:current?.refs,legacy:current?.legacy,loading:!current,error:current?.error,
    retry:()=>reload(n=>n+1),owner,quoteCount:quotes.filter(q=>pending(q.state)).length,
    bookingCount:bookings.filter(needsPayment).length}}>{children}</Center.Provider>;
}
