import {useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Link} from 'react-router-dom';
import {Activity,ContactRound,UserRound} from 'lucide-react';
import {apiQuery} from '../../api/client';
import type {Dashboard} from '../../api/types';
import {statuses} from '../../api/types';
import {useSession} from '../../app/session';
import {Badge,ErrorMessage,Heading,Panel,StateView} from '../../ui/components';
import {dateTime,number,statusLabel} from '../../ui/format';
import css from './dashboard.module.css';
export function DashboardPage(){
 const {api,state}=useSession(),[range,setRange]=useState({from:'',to:''});
 const result=useQuery({queryKey:['dashboard',state.kind==='ready'?state.identity.id:'',range],queryFn:({signal})=>api.get<Dashboard>('/dashboard/summary'+apiQuery(range),'lead_dashboard',signal)});
 const data=result.data;
 return <><Heading title="Tổng quan" subtitle="Theo dõi các yêu cầu tư vấn theo kỳ báo cáo."/>
 <form className={css.filters} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);setRange({from:String(f.get('from')),to:String(f.get('to'))});}}>
 <label>Từ ngày<input name="from" type="date" required/></label><label>Đến ngày (không gồm)<input name="to" type="date" required/></label><button type="submit">Áp dụng</button><button type="reset" onClick={()=>setRange({from:'',to:''})}>30 ngày gần nhất</button>
 </form>
 {result.isPending?<StateView kind="loading"/>:result.isError?<div className="stack"><ErrorMessage error={result.error}/><button onClick={()=>void result.refetch()}>Thử lại</button></div>:data&&<>
 <p className="muted">{data.from} – {data.to} (không gồm ngày cuối) · Seoul · Cập nhật {dateTime(data.asOf)}</p>
 <div className={css.cards}><article><ContactRound size={21}/><span>Lead tiếp nhận</span><strong>{number(data.receivedCount)}</strong></article>
 <article><Activity size={21}/><span>Đang tư vấn</span><strong>{number(data.byStatus.CONSULTING)}</strong></article>
 {data.unassignedCount!==undefined&&<article><UserRound size={21}/><span>Chưa phân công</span><strong>{number(data.unassignedCount)}</strong></article>}</div>
 <div className={css.columns}><Panel title="Theo trạng thái">{data.receivedCount===0?<StateView kind="empty" message="Không có lead trong kỳ."/>:
 <ul className={css.bars}>{statuses.map(status=><li key={status}><span>{statusLabel[status]}</span><meter min={0} max={data.receivedCount} value={data.byStatus[status]} aria-label={statusLabel[status]}/><strong>{number(data.byStatus[status])}</strong></li>)}</ul>}</Panel>
 <Panel title="Lead gần đây" action={<Link to="/leads">Xem danh sách</Link>}>{data.recent.length===0?<StateView kind="empty"/>:
 <ul className={css.recent}>{data.recent.map(x=><li key={x.id}><Link to={'/leads/'+x.id}>{x.reference}</Link><Badge status={x.status}/><small>{dateTime(x.receivedAt)}</small></li>)}</ul>}</Panel></div></>}
 </>;
}
