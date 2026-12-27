import {useCallback} from 'react';
import {Inbox,type ChatResult} from '../../../../../packages/ui/Chat';
import {tierKeys} from '@superez/contracts/marketplace';
import {useLocale} from '../../app/locale';
import {useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {getCoreRowModel,useReactTable,flexRender,createColumnHelper} from '@tanstack/react-table';
import {Link,useNavigate,useParams,useSearchParams} from 'react-router-dom';
import {Search} from 'lucide-react';
import {apiQuery} from '../../api/client';
import {isUuid} from '../../api/params';
import {statuses} from '../../api/types';
import type {Lead,Page} from '../../api/types';
import {useSession} from '../../app/session';
import {Badge,ErrorMessage,Heading,Modal,Panel,Pager,StateView} from '../../ui/components';
import {dateTime,destinations,statusLabel} from '../../ui/format';
import {LeadDrawer} from './LeadDrawer';
import style from './leads.module.css';
const helper=createColumnHelper<Lead>();
const keys=['tier','reference','status','destination','from','to','assignee','assigneeId','sort'] as const;
export function LeadsPage(){
 const {t,locale}=useLocale();
 const {api,state}=useSession(),{leadId}=useParams(),navigate=useNavigate(),[search,setSearch]=useSearchParams();
 const chatCall=useCallback(async(payload:Record<string,unknown>)=>(await api.write<ChatResult>('/chat','lead_chat',payload)).data,[api]);
 const [pages,setPages]=useState<string[]>([]);
 const [validation,setValidation]=useState('');
 const allowed=state.kind==='ready'&&state.identity.role==='ADMIN';
 const shape=Object.fromEntries(keys.map(k=>[k,search.get(k)??'']));
 const cursor=search.get('cursor')??'';
 const result=useQuery({queryKey:['leads',state.kind==='ready'?state.identity.id:'',search.toString()],queryFn:({signal})=>api.get<Page<Lead>>('/leads'+apiQuery({...shape,cursor}),'lead_list',signal)});
 function toPage(value:string){const p=new URLSearchParams(search);if(value)p.set('cursor',value);else p.delete('cursor');setSearch(p);}
 const query=search.toString()?'?'+search.toString():'';
 const table=useReactTable({data:result.data?.items??[],columns:[
 helper.accessor('reference',{header:t('Mã lead','상담 번호'),cell:c=><Link className="link-button" to={'/leads/'+c.row.original.id+query}>{c.getValue()}</Link>}),
 helper.accessor('status',{header:t('Trạng thái','상태'),cell:c=><Badge status={c.getValue()}/>}),
 helper.accessor('destination',{header:t('Điểm đến','여행지'),cell:c=>destinations[c.getValue()]??c.getValue()}),
 helper.accessor('receivedAt',{header:t('Tiếp nhận · Seoul','접수 시간 · 서울'),cell:c=>dateTime(c.getValue())}),
 helper.accessor('nameMasked',{header:t('Khách hàng','고객'),cell:c=>c.getValue()??'—'}),
 helper.accessor('contactMasked',{header:t('Liên hệ','연락처'),cell:c=>c.getValue()??'—'}),
 helper.accessor('assigneeId',{header:t('Phân công','담당자'),cell:c=>c.getValue()?'Đã phân công':'Chưa phân công'}),
 ],getCoreRowModel:getCoreRowModel(),manualPagination:true,manualSorting:true,manualFiltering:true});
 return <><Heading title={t('Quản lý lead','상담 관리')} subtitle={allowed?t('Theo dõi và xử lý yêu cầu tư vấn.','상담 요청을 확인하고 관리하세요.'):t('Các lead đang được giao cho bạn.','배정된 상담 요청입니다.')}/>
 <Panel title={t('Hội thoại tư vấn','상담 메시지')}>
 <div className={style.inbox}><Inbox admin ko={locale==='ko'} call={chatCall} open={id=>navigate('/leads/'+id+query)}/></div>
 </Panel>
 <Panel title={t('Danh sách lead','상담 목록')}><form key={keys.map(k=>shape[k]).join('|')} className={style.filters} onSubmit={e=>{
  e.preventDefault();const data=new FormData(e.currentTarget);const params=new URLSearchParams();
  const ref=String(data.get('reference')??'').trim().toUpperCase();
  if(ref&&!/^[A-Z0-9][A-Z0-9._-]{1,39}$/.test(ref)){setValidation(t('Nhập mã lead hoặc mã sản phẩm.','상담 또는 상품 코드를 입력하세요.'));return;}
  if(Boolean(data.get('from'))!==Boolean(data.get('to'))){setValidation('Chọn cả ngày bắt đầu và ngày kết thúc.');return;}
  for(const k of keys){const value=k==='reference'?ref:String(data.get(k)??'');if(value)params.set(k,value);}
  setValidation('');setPages([]);setSearch(params);
 }}>
 <label>{t("Mã lead hoặc mã sản phẩm","상담 코드 또는 상품 코드")}<input name="reference" placeholder="SEZ-… / PT-PQC-0001" defaultValue={shape.reference}/></label>
 <label>{t('Phân hạng','서비스 등급')}<select name="tier" defaultValue={shape.tier}><option value="">{t('Tất cả','전체')}</option>{tierKeys.map(v=><option key={v} value={v}>EZ {v}</option>)}<option value="ADVICE">{t('Cần tư vấn thêm','상담 필요')}</option></select></label>
 <label>Trạng thái<select name="status" defaultValue={shape.status}><option value="">Tất cả</option>{statuses.map(s=><option key={s} value={s}>{statusLabel[s]}</option>)}</select></label>
 <label>Điểm đến<select name="destination" defaultValue={shape.destination}><option value="">Tất cả</option>{Object.entries(destinations).map(([k,label])=><option key={k} value={k}>{label}</option>)}</select></label>
 <label>Từ ngày<input type="date" name="from" defaultValue={shape.from}/></label><label>Đến ngày<input type="date" name="to" defaultValue={shape.to}/></label>
 {allowed&&<label>Phân công<select name="assignee" defaultValue={shape.assignee}><option value="">Tất cả</option><option value="unassigned">Chưa phân công</option><option value="mine">Của tôi</option></select></label>}
 <label>Sắp xếp<select name="sort" defaultValue={shape.sort||'newest'}><option value="newest">Mới nhất</option><option value="oldest">Cũ nhất</option></select></label>
 <div className="actions"><button className="primary"><Search size={15}/> Lọc</button><button type="button" onClick={()=>{setValidation('');setPages([]);setSearch({});}}>Bỏ lọc</button></div>
 {validation&&<p className={style.validation} role="alert">{validation}</p>}
 </form>
 {keys.some(k=>k!=='sort'&&shape[k])&&<div className="pad actions" aria-label="Bộ lọc đang dùng">
 {keys.filter(k=>k!=='sort'&&shape[k]).map(k=><button key={k} type="button" onClick={()=>{
  const p=new URLSearchParams(search);p.delete(k);p.delete('cursor');if(k==='from'||k==='to'){p.delete('from');p.delete('to');}
  setPages([]);setSearch(p);
 }}>Bỏ {k==='status'?statusLabel[shape[k] as keyof typeof statusLabel]??shape[k]:destinations[shape[k]]??shape[k]}</button>)}
 </div>}
 {result.isPending?<StateView kind="loading"/>:result.isError?<div className="pad stack"><ErrorMessage error={result.error}/><button onClick={()=>void result.refetch()}>Thử lại</button></div>:!result.data?.items.length?<StateView kind="empty" message="Không tìm thấy lead."/>:
 <div className="scroll-table"><table><thead>{table.getHeaderGroups().map(g=><tr key={g.id}>{g.headers.map(h=><th scope="col" key={h.id}>{flexRender(h.column.columnDef.header,h.getContext())}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map(row=><tr key={row.original.id}>{row.getVisibleCells().map(c=><td key={c.id}>{flexRender(c.column.columnDef.cell,c.getContext())}</td>)}</tr>)}</tbody></table></div>}
 <Pager previous={pages.length?()=>{toPage(pages[pages.length-1]);setPages(pages.slice(0,-1));}:cursor?()=>toPage(''):undefined} next={result.data?.nextCursor?()=>{setPages([...pages,cursor]);toPage(result.data!.nextCursor!);}:undefined}/>
 </Panel>
 {leadId&&(isUuid(leadId)?<LeadDrawer key={leadId} id={leadId} close={()=>navigate('/leads'+query,{replace:true})}/>:<Modal drawer title="Không tìm thấy lead" description="Mã lead không hợp lệ." close={()=>navigate('/leads'+query,{replace:true})}><StateView kind="empty"/></Modal>)}
 </>;
}
