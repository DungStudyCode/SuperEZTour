import {useState} from 'react';
import {useQueries,useQuery} from '@tanstack/react-query';
import {Link} from 'react-router-dom';
import {CalendarDays,Package} from 'lucide-react';
import {apiQuery} from '../../api/client';
import type {Dashboard} from '../../api/types';
import {statuses} from '../../api/types';
import {useSession} from '../../app/session';
import {Badge,ErrorMessage,Heading,Panel,StateView} from '../../ui/components';
import {dateTime,destinations,number,statusLabel} from '../../ui/format';
import {useInventory} from '../products/drafts';
import css from './dashboard.module.css';

function slices(from:string,to:string){
  const start=Date.parse(from),end=Date.parse(to),day=86_400_000;
  if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return [];
  const step=Math.ceil((end-start)/day/6)*day;
  const result:{from:string;to:string}[]=[];
  for(let time=start;time<end;time+=step)result.push({from:new Date(time).toISOString().slice(0,10),to:new Date(Math.min(end,time+step)).toISOString().slice(0,10)});
  return result;
}

function Bars({rows}:{rows:{label:string;count:number}[]}){
  const max=Math.max(1,...rows.map(r=>r.count));
  return <ul className={css.bars}>{rows.map(({label,count})=><li key={label}><span>{label}</span>
    <meter min={0} max={max} value={count} aria-label={label}/><strong>{number(count)}</strong></li>)}</ul>;
}

export function DashboardPage(){
  const {api,state}=useSession(),inventory=useInventory({page:'1'}),[range,setRange]=useState({from:'',to:''});
  const [validation,setValidation]=useState('');
  const [trendKey,setTrendKey]=useState('');
  const identity=state.kind==='ready'?state.identity:undefined;
  const admin=identity?.role==='ADMIN';
  const result=useQuery({queryKey:['dashboard',identity?.id,range],
    queryFn:({signal})=>api.get<Dashboard>('/dashboard/summary'+apiQuery(range),'lead_dashboard',signal)});
  const data=result.data;
  const periods=data?slices(data.from,data.to):[];
  const periodKey=data?`${data.from}/${data.to}`:'';
  const trendEnabled=Boolean(periodKey&&periodKey===trendKey);
  const trend=useQueries({queries:periods.map(period=>({queryKey:['dashboard',identity?.id,period],
    enabled:trendEnabled,
    queryFn:({signal}:{signal:AbortSignal})=>api.get<Dashboard>('/dashboard/summary'+apiQuery(period),'lead_dashboard',signal)}))});
  const kpis=data?[
    ['Tổng yêu cầu',data.receivedCount],['Lead mới',data.byStatus.NEW],['Đang tư vấn',data.byStatus.CONSULTING],
    ...(data.unassignedCount!==undefined?[['Chưa phân công',data.unassignedCount] as const]:[]),
  ] as const:[];
  return <><Heading title="Tổng quan"
    action={admin?<Link to="/products" className={css.quick}><Package size={16}/> Quản lý sản phẩm</Link>:undefined}/>
    <section className={css.scope}><div><span><CalendarDays size={16}/> Kỳ báo cáo CRM</span>
      <small>{data?`${data.from} – ${data.to} · Seoul`:'Chọn khoảng ngày hoặc xem 30 ngày gần nhất.'}</small></div>
      <form className={css.filters} onSubmit={e=>{
        e.preventDefault();const f=new FormData(e.currentTarget),from=String(f.get('from')),to=String(f.get('to'));
        if(from>=to){setValidation('Ngày kết thúc phải sau ngày bắt đầu.');return;}
        setValidation('');setRange({from,to});
      }}>
        <label>Từ ngày<input name="from" type="date" required/></label><label>Đến ngày (không gồm)<input name="to" type="date" required/></label>
        <button type="submit">Áp dụng</button><button type="reset" onClick={()=>{setRange({from:'',to:''});setValidation('');}}>30 ngày gần nhất</button>
      </form>
      {validation&&<p role="alert">{validation}</p>}
    </section>
    {result.isPending?<StateView kind="loading"/>:result.isError?<div className="stack"><ErrorMessage error={result.error}/><button onClick={()=>void result.refetch()}>Thử lại</button></div>:data&&<>
      <dl className={css.summary}>{kpis.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{number(value)}</dd></div>)}</dl>
      <div className={css.columns}>
        <div className={css.crmWorkspace}>
        <Panel title="Lead gần đây" action={<Link to="/leads">Xem danh sách</Link>}>{data.recent.length===0?<StateView kind="empty" message="Chưa có lead trong kỳ."/>:
          <ul className={css.recent}>{data.recent.map(x=><li key={x.id}>
            <Link to={'/leads/'+x.id}>{x.nameMasked||destinations[x.destination]||'Yêu cầu tư vấn'}<small>{dateTime(x.receivedAt)}</small></Link>
            <Badge status={x.status}/>
          </li>)}</ul>}</Panel>
        <Panel title="Yêu cầu tư vấn theo thời gian" action={!trendEnabled&&periods.length>0?<button type="button" onClick={()=>setTrendKey(periodKey)}>Tải xu hướng</button>:undefined}>
          {!trendEnabled?<StateView kind="empty" message="Chọn tải để xem số yêu cầu theo từng khoảng trong kỳ."/>
          :trend.some(x=>x.isError)?<StateView kind="error" message="Không tải được xu hướng CRM." retry={()=>trend.forEach(x=>void x.refetch())}/>
          :trend.some(x=>x.isPending)?<StateView kind="loading"/>
          :periods.length?<Bars rows={periods.map((p,i)=>({label:p.from.slice(5).split('-').reverse().join('/'),count:trend[i].data?.receivedCount??0}))}/>
          :<StateView kind="empty"/>}</Panel>
        </div>
        <aside className={css.crmWorkspace}>
        <Panel title="Cần xử lý"><div className={css.work}>
          <Link to="/leads?status=NEW"><span>Lead mới cần tiếp nhận</span><strong>{number(data.byStatus.NEW)}</strong></Link>
          {data.unassignedCount!==undefined&&<Link to="/leads?assignee=unassigned"><span>Lead chưa phân công</span><strong>{number(data.unassignedCount)}</strong></Link>}
          <Link to="/notifications"><span>Hoạt động hệ thống</span><strong>Thông báo →</strong></Link>
        </div></Panel>
        <Panel title="Phân bố trạng thái Lead"><Bars rows={statuses.map(status=>({label:statusLabel[status],count:data.byStatus[status]}))}/></Panel>
        {admin&&<Panel title="Tình trạng Catalog" action={<Link to="/products">Mở Catalog</Link>}>
          {inventory.isPending?<StateView kind="loading"/>:inventory.isError?<ErrorMessage error={inventory.error}/>:inventory.data&&<dl className={css.summary}>
            <div><dt>Tổng sản phẩm</dt><dd>{number(inventory.data.total)}</dd></div>
            <div><dt>Công khai</dt><dd>{number(inventory.data.counts.published)}</dd></div>
            <div><dt>Nháp</dt><dd>{number(inventory.data.counts.draft)}</dd></div>
            <div><dt>Lưu trữ</dt><dd>{number(inventory.data.counts.archived)}</dd></div>
          </dl>}
        </Panel>}
        </aside>
      </div>
    </>}
  </>;
}
