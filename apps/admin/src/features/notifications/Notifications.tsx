import {createContext,useContext,useEffect,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Bell,ClipboardPlus,UserPlus,UserMinus,RefreshCw,Lock,LockOpen} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useSession} from '../../app/session';
import styles from './notifications.module.css';

const labels={
 CREATED:['Lead mới','Có yêu cầu tư vấn mới.',ClipboardPlus],
 ASSIGNED:['Lead được giao','Bạn được giao phụ trách một Lead.',UserPlus],
 UNASSIGNED:['Đã thu hồi phân công','Bạn không còn phụ trách Lead này.',UserMinus],
 STATUS:['Trạng thái đã đổi','Một Lead đã chuyển trạng thái.',RefreshCw],
 CLOSED:['Lead đã đóng','Một Lead đã được đóng.',Lock],
 CHAT:['Tin nhắn mới','Khách hàng vừa gửi tin nhắn.',RefreshCw],
 REMINDER:['Lịch nhắc tư vấn','Đã đến giờ chăm sóc khách hàng.',RefreshCw],
 REOPENED:['Lead đã mở lại','Một Lead đã được mở lại.',LockOpen],
} as const;
type Notice={id:string;kind:keyof typeof labels;createdAt:string;readAt:string|null;leadId:string|null};
type Page={items:Notice[];unreadCount:number;nextCursor:string|null};
type Filter='all'|'unread';
const base='/notifications';
const cacheKey=['notifications'];
const context=createContext({reconnecting:true});
const time=new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',hourCycle:'h23',numberingSystem:'latn'});

function usePage(filter:Filter,cursor:string|null=null) {
 const {api}=useSession();
 return useQuery({queryKey:[...cacheKey,filter,cursor],queryFn:({signal})=>{
   const query=new URLSearchParams({filter});
   if(cursor)query.set('cursor',cursor);
   return api.get<Page>(base+'?'+query,'notifications',signal);
 }});
}

export function NotificationProvider({children}:{children:ReactNode}) {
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
   <div role="status" className={toast?styles.toast:undefined}>{toast?labels[toast.kind][0]:null}</div>
 </context.Provider>;
}

export function NotificationBell() {
 const {data}=usePage('all');
 const count=data?.unreadCount??0;
 const popup=useRef<HTMLDetailsElement>(null);
 return <details className={styles.bell} ref={popup} onKeyDown={event=>{
   if(event.key==='Escape'&&popup.current){popup.current.open=false;popup.current.querySelector('summary')?.focus();}
 }}>
   <summary className="icon" aria-label={count?`Thông báo, ${count} chưa đọc`:'Thông báo'}><Bell size={19}/>
     {count>0&&<span className={styles.badge}>{count>99?'99+':count}</span>}
   </summary>
   <section className={styles.dropdown} aria-label="Thông báo">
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
 const Heading=compact?'h2':'h1';
 return <>
   <div className={styles.heading}><Heading>Thông báo</Heading>
     <button disabled={mark.isPending||!head.data?.unreadCount} onClick={()=>mark.mutate(null)}>Đánh dấu tất cả đã đọc</button>
   </div>
   <div className="actions">{(['all','unread'] as const).map(value=><button key={value} aria-pressed={filter===value}
     onClick={()=>{setFilter(value);setPages([]);}}>{value==='all'?'Tất cả':'Chưa đọc'}</button>)}</div>
   {reconnecting&&<p className="muted" role="status">Đang kết nối lại. Danh sách vẫn tự tải lại.</p>}
   {mark.isError&&<p role="alert">Chưa thể cập nhật trạng thái đọc.</p>}
   {page.isPending&&<p role="status">Đang tải thông báo…</p>}
   {page.isError&&<div role="alert">Không tải được thông báo. <button onClick={()=>void page.refetch()}>Thử lại</button></div>}
   {page.isSuccess&&!page.data.items.length&&<p className="muted">Không có thông báo.</p>}
   <ul className={styles.list}>{page.data?.items.slice(0,compact?6:25).map(item=>{
     const [title,description,Icon]=labels[item.kind];
     return <li key={item.id} data-unread={!item.readAt}>
       <Icon size={18} aria-hidden="true"/><div><strong>{title}</strong><p>{description}</p>
         <time dateTime={item.createdAt}>{time.format(new Date(item.createdAt))}</time>
         {item.leadId&&<div><Link to={'/leads/'+item.leadId} onClick={close}>Mở Lead</Link></div>}
       </div>
       {!item.readAt&&<button disabled={mark.isPending} onClick={()=>mark.mutate(item.id)}>Đã đọc</button>}
     </li>;
   })}</ul>
   {compact?<Link to="/notifications" onClick={close}>Xem tất cả thông báo</Link>:<div className="actions">
     {pages.length>0&&<button onClick={()=>setPages(pages.slice(0,-1))}>Trang trước</button>}
     {page.data?.nextCursor&&<button onClick={()=>setPages([...pages,page.data!.nextCursor!])}>Trang sau</button>}
   </div>}
 </>;
}
