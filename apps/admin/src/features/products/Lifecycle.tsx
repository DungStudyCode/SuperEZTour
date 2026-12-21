import {Trash2} from 'lucide-react';
import './productLifecycle.css';
import {marketCategory} from '@superez/contracts/marketplace';
import {createContext,useContext,useState,type ReactNode} from 'react';
import {Link,useNavigate,useParams} from 'react-router-dom';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useSession} from '../../app/session';
import {useLocale,categoryKo} from '../../app/locale';
import {Modal,ErrorMessage,StateView} from '../../ui/components';
import {categoryName} from './model';
import {adminMediaUrl} from './MediaLibrary';

type Item={id:string;slug?:string;serviceFormat?:string|null;name:string;code:string;cover:string|null;category:string;publication:string;
 revision:number;deletedAt:string|null;actor:string|null;canPurge:boolean};
type Action='delete'|'restore'|'purge'|'archive';
type Selection={id:string;action:Action;item?:Item};
const Select=createContext<(s:Selection)=>void>(()=>{});
export function DeleteProduct({id,disabled=false,close}:{id:string;disabled?:boolean;close?:()=>void}){
 const select=useContext(Select),{t}=useLocale();
 return <div className="product-trash-action">
   <button type="button" disabled={disabled} onClick={()=>{close?.();select({id,action:'delete'})}}>
     <Trash2 size={15} aria-hidden="true"/>{t('Chuyển vào thùng rác','휴지통으로 이동')}
   </button>
 </div>;
}
export function EditorLifecycleActions({id,archive,disabled}:{id:string;archive:boolean;disabled:boolean}){
 const select=useContext(Select),{t}=useLocale();
 return <>
 {archive&&<button type="button" disabled={disabled} onClick={()=>select({id,action:'archive'})}>{t('Lưu trữ','보관')}</button>}
 <DeleteProduct id={id} disabled={disabled}/>
 </>;
}
export function Lifecycle({children,list=false}:{children:ReactNode;list?:boolean}){
 const {category,productId}=useParams(),{api,state}=useSession(),{t}=useLocale();
 const [selected,set]=useState<Selection>(),[busy,lock]=useState(false),[error,fail]=useState<unknown>();
 const cache=useQueryClient(),navigate=useNavigate();
 const trash=list&&category==='trash',admin=state.kind==='ready'&&state.identity.role==='ADMIN';
 const id=selected?.id;
 const query=useQuery({queryKey:['product-lifecycle',trash,id,state.kind==='ready'?state.identity.id:null],
   enabled:admin&&(trash||Boolean(id)),retry:false,
   queryFn:({signal})=>api.get<Item[]>(trash?'/catalog/trash':'/catalog/products/'+id+'/info','catalog_lifecycle',signal)});
 if(!admin)return null;
 const item=selected?.item??query.data?.[0];
 const labels={delete:t('Chuyển vào thùng rác','휴지통으로 이동'),purge:t('Xóa vĩnh viễn','영구 삭제'),
 restore:t('Khôi phục','복원'),archive:t('Lưu trữ','보관')};
 const status:Record<string,string>={draft:t('Nháp','초안'),published:t('Công khai','공개'),unpublished:t('Đã gỡ','비공개'),archived:t('Lưu trữ','보관')};
 function close(){if(!busy){set(undefined);fail(undefined)}}
 async function submit(){
   if(!selected||!item||busy||item.id!==selected.id)return;
   lock(true);fail(undefined);
   try{
    if(selected.action==='archive'){
      const result=await api.write<{results:{id:string;status:string}[]}>('/catalog/inventory/actions','catalog_grid_result',
        {action:'archive',items:[{id:item.id,revision:item.revision}]});
      if(!result.data.results.some(r=>r.id===item.id&&r.status==='OK'))throw new Error('Archive failed');
    }else await api.write('/catalog/products/'+item.id+'/'+selected.action,'empty',{revision:item.revision});
    set(undefined);
    if(productId)navigate('/products/'+category,{replace:true});
    // The editor can still be mounted until navigation commits. A deleted draft
    // is no longer readable, so mark its queries stale without fetching it.
    if(selected.action==='delete'){
      await cache.invalidateQueries({predicate:q=>q.queryKey.includes(item.id),refetchType:'none'});
      await cache.invalidateQueries({predicate:q=>!q.queryKey.includes(item.id)});
    }else await cache.invalidateQueries();
   }catch(e){fail(e)}finally{lock(false)}
 }
 return <Select.Provider value={set}>
 {trash&&<div className="actions pad"><Link to="/products">{t('Danh sách sản phẩm','상품 목록')}</Link></div>}
 {trash?<section className="pad"><h1>{t('Thùng rác','휴지통')}</h1>
 {query.isPending?<StateView kind="loading"/>:query.isError?<ErrorMessage error={query.error}/>:!query.data.length?<StateView kind="empty"/>:
 query.data.map(row=><article key={row.id} className="pad" style={{borderBottom:'1px solid #ddd',overflowWrap:'anywhere'}}>
 <strong>{row.name}</strong> · {t(categoryName(marketCategory(row)),categoryKo[marketCategory(row)]??row.category)} · {status[row.publication]}
 <p>{row.actor} · {new Date(row.deletedAt!).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short',hourCycle:'h23',numberingSystem:'latn'})}</p>
 <div className="actions"><button onClick={()=>set({id:row.id,item:row,action:'restore'})}>{labels.restore}</button>
 {row.canPurge&&<button onClick={()=>set({id:row.id,item:row,action:'purge'})}>{labels.purge}</button>}</div>
 </article>)}</section>:children}
 {selected&&<Modal title={labels[selected.action]+'?'} close={close}
 description={selected.action==='delete'?t('Sản phẩm sẽ ngừng hiển thị. Bạn có thể khôi phục từ thùng rác.','상품이 숨겨집니다. 휴지통에서 복원할 수 있습니다.'):
 selected.action==='restore'?t('Khôi phục ở chế độ không công khai.','비공개로 복원됩니다.'):
 selected.action==='purge'?t('Không thể hoàn tác thao tác này.','이 작업은 취소할 수 없습니다.'):
 t('Sản phẩm sẽ không còn hiển thị trên website khách hàng.','고객 사이트에서 더 이상 표시되지 않습니다.')}>
 {query.isError?<ErrorMessage error={query.error}/>:item?<div className="actions pad">
 {item.cover?<img width="92" height="64" style={{objectFit:'cover'}} src={adminMediaUrl(item.cover)} alt=""/>:<span>{t("Chưa có ảnh","이미지 없음")}</span>}
 <strong>{item.name}</strong><span>{item.code}</span></div>:<StateView kind={query.isPending?'loading':'empty'}/>}
 {Boolean(error)&&<ErrorMessage error={error}/>}
 <div className="actions"><button disabled={busy} onClick={close}>{t('Hủy','취소')}</button>
 <button className={selected.action==='delete'||selected.action==='purge'?'danger':undefined} disabled={busy||!item||query.isError||query.isFetching} onClick={()=>void submit()}>{labels[selected.action]}</button></div>
 </Modal>}
 </Select.Provider>
}
