import {tripUrl} from './tripCenterModel.js';

export function tripStage(lead,q,b){
  if(!b){
    if(q)return q.state==='CANCELLED'?7:q.state==='ACCEPTED'?2:1;
    return lead?.status==='CLOSED'?7:0;
  }
  if(['CANCELLED','EXPIRED','REQUOTE'].includes(b.status))return 7;
  if(b.status==='COMPLETED')return 6;
  if(b.departed)return 5;
  if(b.status==='CANCEL_REQUESTED'||b.reported)return 2;
  if(['CONFIRMED','VOUCHER'].includes(b.status))return 4;
  if(b.balance>0)return b.paid>0?3:2;
  return 4;
}

export function myTrips(inquiries=[],quotes=[],bookings=[]){
  const records=new Map();
  for(const [kind,rows] of Object.entries({lead:inquiries,q:quotes,b:bookings})){
    for(const item of rows){
      const row=records.get(item.ref)||{ref:item.ref};
      if(!row[kind]||item.version>row[kind].version)row[kind]=item;
      records.set(item.ref,row);
    }
  }
  return [...records.values()].map(({ref,lead,q,b})=>{
    if(q&&b&&q.version>b.version)b=undefined;
    const step=tripStage(lead,q,b);
    const chat='/consultation/chat#'+ref;
    const detail=b?tripUrl(ref,b.version,true):q?tripUrl(ref,q.version):chat;
    const follow=!b&&['CHANGE_REQUESTED','EXPIRED'].includes(q?.state);
    const pay=b&&[2,3].includes(step)&&!b.reported&&b.status!=='CANCEL_REQUESTED';
    const start=q?.date||b?.date||lead?.date;
    const days=q?.days||(q?.lastDate?1:lead?.days);
    const end=start&&days&&Number.isFinite(Date.parse(start))?new Date(Date.parse(start)+(days-1)*86400000).toISOString().slice(0,10):start;
    const finish=q?.lastDate&&q.lastDate>end?q.lastDate:end;
    const nights=start&&finish?Math.max(0,Math.round((Date.parse(finish)-Date.parse(start))/86400000)):null;
    return {ref,lead,q,b,step,group:[1,1,2,2,3,4,5,5][step],chat,detail,start,finish,nights,
      updated:Date.parse(b?.updated||q?.sent||lead?.received)||0,
      action:follow?chat:pay?detail+'/payment':detail+(b?.status==='VOUCHER'&&step===4?'#voucher':step===5?'#itinerary':'')};
  }).sort((a,b)=>b.updated-a.updated);
}
