import {useEffect,useRef,useState} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {Plus} from 'lucide-react';
import {AdminError,apiQuery,item} from '../../api/client';
import type {Employee,EmployeePage,Issue} from '../../api/types';
import {useSession} from '../../app/session';
import {ErrorMessage,Heading,Modal,Panel,Pager,StateView} from '../../ui/components';
import {roleLabel} from '../../ui/format';
type Action='create'|'profile'|'change-role'|'disable'|'reactivate'|'reset-password'|'revoke-sessions';
const labels:Record<Action,string>={create:'Tạo nhân viên',profile:'Sửa tên hiển thị','change-role':'Đổi vai trò',disable:'Vô hiệu hóa',reactivate:'Kích hoạt lại','reset-password':'Đặt lại mật khẩu','revoke-sessions':'Thu hồi phiên'};
function Temporary({value,close}:{value:string;close:()=>void}){
 const done=useRef(close);done.current=close;
 useEffect(()=>{const hide=()=>done.current();const timer=window.setTimeout(hide,60000);
  const visibility=()=>{if(document.hidden)hide();};document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',hide);window.addEventListener('pagehide',hide);
  return()=>{window.clearTimeout(timer);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',hide);window.removeEventListener('pagehide',hide);};},[]);
 return <Modal title="Mật khẩu tạm" description="Chỉ hiển thị một lần. Mật khẩu tự ẩn khi rời trang hoặc sau 60 giây." close={close}>
  <div className="stack"><div className="secret credential">{value}</div><button className="primary" onClick={close}>Đã hiểu</button></div>
 </Modal>;
}
function EmployeeAction({action,employee,close,save}:{action:Action;employee?:Employee;close:()=>void;save:(password?:string)=>void}){
 const {api}=useSession();
 const [error,setError]=useState<unknown>(),[busy,setBusy]=useState(false);
 const abort=useRef<AbortController>();
 useEffect(()=>()=>abort.current?.abort(),[]);
 const stale=error instanceof AdminError&&(error.status===412||error.status===428);
 const title=labels[action];
 return <Modal title={title} description={employee?.displayName??'Tạo tài khoản nội bộ cho một nhân viên.'} close={()=>{if(!busy)close();}}>
 <form onSubmit={async e=>{
  e.preventDefault();if(busy||stale)return;
  const f=new FormData(e.currentTarget);
  const draft=action==='create'?{email:String(f.get('email')).trim(),displayName:String(f.get('displayName')).trim(),role:f.get('role')}:action==='profile'?{displayName:String(f.get('displayName')).trim()}:action==='change-role'?{role:f.get('role')}:{};
  const issue=action==='create'||action==='reset-password';const c=new AbortController();abort.current=c;
  setBusy(true);setError(null);
  try{
   const response=await api.write<Employee|Issue>(action==='create'?'/employees':'/employees/'+item(employee!.id)+'/'+action,issue?'auth_issue':'auth_employee',draft,
    {method:action==='profile'?'PATCH':'POST',version:employee?'"'+employee.version+'"':undefined,signal:c.signal});
   if(!c.signal.aborted)save(issue?(response.data as Issue).temporaryPassword:undefined);
  }catch(e){if(!c.signal.aborted)setError(e);}finally{if(!c.signal.aborted)setBusy(false);abort.current=undefined;}
 }}>
 {action==='create'&&<label>Email công việc<input type="email" name="email" maxLength={254} required/></label>}
 {(action==='create'||action==='profile')&&<label>Tên hiển thị<input name="displayName" maxLength={100} defaultValue={employee?.displayName} required/></label>}
 {(action==='create'||action==='change-role')&&<label>Vai trò<select name="role" defaultValue={employee?.role??'CONSULTANT'}><option value="CONSULTANT">Chuyên viên tư vấn</option><option value="ADMIN">Quản trị viên</option></select></label>}
 {['disable','reset-password','revoke-sessions','change-role'].includes(action)&&<p className="notice">Thao tác có thể thu hồi phiên đang hoạt động của nhân viên.</p>}
 <ErrorMessage error={error}/><div className="actions">
 {stale?<button type="button" onClick={()=>save()}>Tải lại danh sách</button>:<button className={action==='disable'?'danger':'primary'} disabled={busy}>{title}</button>}
 <button type="button" onClick={close} disabled={busy}>Hủy</button></div>
 </form></Modal>;
}
export function Employees(){
 const {api,state,refresh}=useSession(),cache=useQueryClient();
 const [after,setAfter]=useState(''),[previous,setPrevious]=useState<string[]>([]),[editing,setEditing]=useState<{action:Action;id?:string}>(),[secret,setSecret]=useState<string>();
 const id=state.kind==='ready'?state.identity.id:'';
 const list=useQuery({queryKey:['employees',id,after],queryFn:({signal})=>api.get<EmployeePage>('/employees'+apiQuery({after,limit:'25'}),'auth_list',signal)});
 const detail=useQuery({queryKey:['employee',id,editing?.id],queryFn:({signal})=>api.get<Employee>('/employees/'+item(editing!.id!),'auth_employee',signal),enabled:!!editing?.id,staleTime:0});
 function saved(password?:string){setEditing(undefined);setSecret(password);void cache.invalidateQueries({queryKey:['employees']});void cache.invalidateQueries({queryKey:['employee']});void refresh();}
 return <><Heading title="Nhân viên" subtitle="Quản lý tài khoản, vai trò và quyền truy cập." action={<button className="primary" onClick={()=>setEditing({action:'create'})}><Plus size={16}/> Tạo nhân viên</button>}/>
 <Panel title="Danh sách nhân viên">{list.isPending?<StateView kind="loading"/>:list.isError?<div className="pad stack"><ErrorMessage error={list.error}/><button onClick={()=>void list.refetch()}>Thử lại</button></div>:!list.data?.employees.length?<StateView kind="empty"/>:
 <div className="scroll-table"><table><thead><tr><th scope="col">Tên</th><th scope="col">Email</th><th scope="col">Vai trò</th><th scope="col">Trạng thái</th><th scope="col">Thao tác</th></tr></thead>
 <tbody>{list.data.employees.map(x=><tr key={x.id}><td>{x.displayName}</td><td>{x.email}</td><td>{roleLabel(x.role)}</td><td>{x.status==='ACTIVE'?'Đang hoạt động':'Đã vô hiệu hóa'}</td>
 <td><select aria-label={'Thao tác cho '+x.displayName} value="" onChange={e=>setEditing({action:e.target.value as Action,id:x.id})}><option value="" disabled>Chọn thao tác</option>
 {(['profile','change-role',x.status==='ACTIVE'?'disable':'reactivate','reset-password','revoke-sessions'] as Action[]).map(a=><option value={a} key={a}>{labels[a]}</option>)}</select></td></tr>)}</tbody></table></div>}
 <Pager previous={previous.length?()=>{setAfter(previous.at(-1)!);setPrevious(previous.slice(0,-1));}:undefined} next={list.data?.nextCursor?()=>{setPrevious([...previous,after]);setAfter(list.data!.nextCursor!);}:undefined}/>
 </Panel>
 {editing&&(editing.action==='create'||detail.data&&!detail.isFetching?<EmployeeAction key={editing.action+editing.id} action={editing.action} employee={detail.data} close={()=>setEditing(undefined)} save={saved}/>:<Modal title={labels[editing.action]} description="Đang kiểm tra phiên bản nhân viên." close={()=>setEditing(undefined)}>{detail.isError?<ErrorMessage error={detail.error}/>:<StateView kind="loading"/>}</Modal>)}
 {secret&&<Temporary value={secret} close={()=>setSecret(undefined)}/>}
 </>;
}
