import {useLocale} from '../../app/locale';
import {createContext,useContext,useEffect,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {MessageCircle,AlarmClock,Bell,ClipboardPlus,UserPlus,UserMinus,RefreshCw,Lock,LockOpen} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useSession} from '../../app/session';
import styles from './notifications.module.css';

const labels={
 CREATED:['Lead mới','Có yêu cầu tư vấn mới.',ClipboardPlus],
 ASSIGNED:['Lead được giao','Bạn được giao phụ trách một Lead.',UserPlus],
 UNASSIGNED:['Đã thu hồi phân công','Bạn không còn phụ trách Lead này.',UserMinus],
 STATUS:['Trạng thái đã đổi','Một Lead đã chuyển trạng thái.',RefreshCw],
 CLOSED:['Lead đã đóng','Một Lead đã được đóng.',Lock],
 CHAT:['Tin nhắn mới','Khách hàng vừa gửi tin nhắn.',MessageCircle],
 REMINDER:['Lịch nhắc tư vấn','Đã đến giờ chăm sóc khách hàng.',AlarmClock],
 REOPENED:['Lead đã mở lại','Một Lead đã được mở lại.',LockOpen],
} as const;
const korean:Record<keyof typeof labels,readonly [string,string]>={
 CREATED:['새 상담','새 상담 요청이 도착했습니다.'],
 ASSIGNED:['상담 배정','새 상담이 배정되었습니다.'],
 UNASSIGNED:['배정 해제','해당 상담 배정이 해제되었습니다.'],
 STATUS:['상태 변경','상담 상태가 변경되었습니다.'],
 CLOSED:['상담 종료','상담이 종료되었습니다.'],
 CHAT:['새 메시지','고객이 메시지를 보냈습니다.'],
 REMINDER:['상담 알림','고객에게 연락할 시간입니다.'],
 REOPENED:['상담 재개','상담이 재개되었습니다.'],
};
type Notice={id:string;kind:keyof typeof labels;createdAt:string;readAt:string|null;leadId:string|null};
type Page={items:Notice[];unreadCount:number;nextCursor:string|null};
type Filter='all'|'unread';
const base='/notifications';
const cacheKey=['notifications'];
const context=createContext({reconnecting:true});
const time=(locale:string)=>new Intl.DateTimeFormat(locale,{dateStyle:'short',timeStyle:'short',hourCycle:'h23',numberingSystem:'latn'});

function usePage(filter:Filter,cursor:string|null=null) {
 const {api}=useSession();
 return useQuery({queryKey:[...cacheKey,filter,cursor],queryFn:({signal})=>{
   const query=new URLSearchParams({filter});
   if(cursor)query.set('cursor',cursor);
   return api.get<Page>(base+'?'+query,'notifications',signal);
 }});
}

export function NotificationProvider({children}:{children:ReactNode}) {
 const {locale}=useLocale();
 const cache=useQueryClient(),head=usePage('all');
 const {state}=useSession();
 const consultant=state.kind==='ready'&&state.identity.role==='CONSULTANT';
 const [reconnecting,setReconnecting]=useState(true),[toast,setToast]=useState<Notice|null>(null);
 const watermark=useRef<string|null>(null);
 const openedAt=useRef(new Date().toISOString().replace(/Z$/,'000Z'));
 const announcedAt=useRef('');
 const channelRef=useRef<BroadcastChannel|null>(null);
 useEffect(()=>{
   const refresh=()=>{
     void cache.invalidateQueries({queryKey:cacheKey});
     void cache.invalidateQueries({queryKey:['leads']});
   };
   const reconcile=()=>{
     refresh();
     if(consultant&&!document.hidden)void cache.invalidateQueries({queryKey:['lead'],refetchType:'active'});
   };
   const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('superez-admin-notifications'):null;
   channelRef.current=channel;
   if(channel)channel.onmessage=event=>{
     if(event.data==='refresh')refresh();
     if(typeof event.data?.announcedAt==='string'&&event.data.announcedAt>announcedAt.current)
       announcedAt.current=event.data.announcedAt;
   };
   let source:EventSource;
   let retry:number|undefined;
   function connect(){
     source=new EventSource('/api/v1/admin/notifications/stream');
     source.onopen=()=>{setReconnecting(false);};
     source.onerror=()=>{
       setReconnecting(true);
       refresh();
       if(source.readyState===EventSource.CLOSED)retry=window.setTimeout(connect,10000);
     };
     source.addEventListener('update',reconcile);
   }
   connect();
   const timer=window.setInterval(reconcile,30000);
   window.addEventListener('focus',reconcile);
   window.addEventListener('online',reconcile);
   return()=>{source!.close();channel?.close();window.clearTimeout(retry);window.clearInterval(timer);window.removeEventListener('focus',reconcile);window.removeEventListener('online',reconcile);};
 },[cache,consultant]);
 useEffect(()=>{
   if(!head.data)return;
   const latest=head.data.items[0]?.createdAt??openedAt.current;
   const previous=watermark.current;
   watermark.current=previous&&previous>latest?previous:latest;
   if(!previous||document.visibilityState!=='visible'||!document.hasFocus())return;
   const item=head.data.items.find(n=>!n.readAt && n.createdAt>previous && n.createdAt>openedAt.current);
   if(!item)return;
   const show=async()=>{
     if(item.createdAt<=announcedAt.current)return;
     announcedAt.current=item.createdAt;
     channelRef.current?.postMessage({announcedAt:item.createdAt});
     setToast(item);
     await new Promise(resolve=>window.setTimeout(resolve,5000));
   };
   if(navigator.locks)void navigator.locks.request('superez-admin-notification-toast',{ifAvailable:true},lock=>lock?show():undefined);
   else void show();
 },[head.data]);
 useEffect(()=>{
   if(!toast)return;
   const timer=window.setTimeout(()=>setToast(null),5000);
   return()=>window.clearTimeout(timer);
 },[toast]);
 return <context.Provider value={{reconnecting}}>{children}
   <div role="status" className={toast?styles.toast:undefined}>{toast?(locale==='ko'?korean:labels)[toast.kind][0]:null}</div>
 </context.Provider>;
}

export function NotificationBell() {
 const {t}=useLocale();
 const {data}=usePage('all');
 const count=data?.unreadCount??0;
 const popup=useRef<HTMLDetailsElement>(null);
 return <details className={styles.bell} ref={popup} onKeyDown={event=>{
   if(event.key==='Escape'&&popup.current){popup.current.open=false;popup.current.querySelector('summary')?.focus();}
 }}>
   <summary className="icon" aria-label={count?t(`Thông báo, ${count} chưa đọc`,`읽지 않은 알림 ${count}개`):t('Thông báo','알림')}><Bell size={19}/>
     {count>0&&<span className={styles.badge}>{count>99?'99+':count}</span>}
   </summary>
   <section className={styles.dropdown} aria-label={t('Thông báo','알림')}>
     <NotificationList compact close={()=>{if(popup.current)popup.current.open=false;}}/>
   </section>
 </details>;
}

export function NotificationCenter() {
 return <section className={styles.center}><NotificationList/></section>;
}

function NotificationList({compact=false,close}:{compact?:boolean;close?:()=>void}) {
 const [filter,setFilter]=useState<Filter>('all');
 const [pages,setPages]=useState<string[]>([]);
 const page=usePage(filter,pages.at(-1)??null),head=usePage('all');
 const {reconnecting}=useContext(context);
 const {api}=useSession(),cache=useQueryClient();
 const mark=useMutation({mutationFn:(id:string|null)=>api.write(id?`${base}/${id}/read`:base+'/read-all','empty',{}),
   onSuccess:async()=>{
     if(typeof BroadcastChannel==='function'){
       const channel=new BroadcastChannel('superez-admin-notifications');
       channel.postMessage('refresh');
       channel.close();
     }
     await cache.invalidateQueries({queryKey:cacheKey});
   },
 });
 const {locale,t}=useLocale();
 const Heading=compact?'h2':'h1';
 return <>
   <div className={styles.heading}><Heading>{t('Thông báo','알림')}</Heading>
     <button disabled={mark.isPending||!head.data?.unreadCount} onClick={()=>mark.mutate(null)}>{t('Đánh dấu tất cả đã đọc','모두 읽음 처리')}</button>
   </div>
   <div className="actions">{(['all','unread'] as const).map(value=><button key={value} aria-pressed={filter===value}
     onClick={()=>{setFilter(value);setPages([]);}}>{value==='all'?t('Tất cả','전체'):t('Chưa đọc','읽지 않음')}</button>)}</div>
   {reconnecting&&<p className="muted" role="status">{t('Đang kết nối lại. Danh sách vẫn tự tải lại.','다시 연결 중입니다. 목록은 자동으로 갱신됩니다.')}</p>}
   {mark.isError&&<p role="alert">{t('Chưa thể cập nhật trạng thái đọc.','읽음 상태를 변경하지 못했습니다.')}</p>}
   {page.isPending&&<p role="status">{t('Đang tải thông báo…','알림을 불러오는 중…')}</p>}
   {page.isError&&<div role="alert">{t('Không tải được thông báo.','알림을 불러오지 못했습니다.')} <button onClick={()=>void page.refetch()}>{t('Thử lại','다시 시도')}</button></div>}
   {page.isSuccess&&!page.data.items.length&&<p className="muted">{t('Không có thông báo.','알림이 없습니다.')}</p>}
   <ul className={styles.list}>{page.data?.items.slice(0,compact?6:25).map(item=>{
     const [title,description]=(locale==='ko'?korean:labels)[item.kind];
     const Icon=labels[item.kind][2];
     return <li key={item.id} data-unread={!item.readAt}>
       <Icon size={18} aria-hidden="true"/><div><strong>{title}</strong><p>{description}</p>
         <time dateTime={item.createdAt}>{time(locale).format(new Date(item.createdAt))}</time>
         {item.leadId&&<div><Link to={'/leads/'+item.leadId} onClick={close}>{t('Mở Lead','상담 보기')}</Link></div>}
       </div>
       {!item.readAt&&<button disabled={mark.isPending} onClick={()=>mark.mutate(item.id)}>{t('Đã đọc','읽음 처리')}</button>}
     </li>;
   })}</ul>
   {compact?<Link to="/notifications" onClick={close}>{t('Xem tất cả thông báo','모든 알림 보기')}</Link>:<div className="actions">
     {pages.length>0&&<button onClick={()=>setPages(pages.slice(0,-1))}>{t('Trang trước','이전')}</button>}
     {page.data?.nextCursor&&<button onClick={()=>setPages([...pages,page.data!.nextCursor!])}>{t('Trang sau','다음')}</button>}
   </div>}
 </>;
}
