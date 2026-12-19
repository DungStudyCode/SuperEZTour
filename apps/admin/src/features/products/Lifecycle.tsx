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
type Action='delete'|'restore'|'purge'|'unpublish';
type Selection={id:string;action:Action;item?:Item};
const Select=createContext<(s:Selection)=>void>(()=>{});
export function DeleteProduct({id}:{id:string}){
 const select=useContext(Select),{t}=useLocale();
 return <button type="button" onClick={()=>select({id,action:'delete'})}>{t('Xóa sản phẩm','상품 삭제')}</button>;
}
export function ExtraActions({id,published}:{id:string;published:boolean}){
 const select=useContext(Select),{t}=useLocale();
 return <details><summary aria-label={t('Thao tác','작업')}>⋯</summary>
 {published&&<button type="button" onClick={()=>select({id,action:'unpublish'})}>{t('Ngừng hiển thị','비공개 전환')}</button>}
 <DeleteProduct id={id}/></details>;
}
export function Lifecycle({children}:{children:ReactNode}){
 const {category,productId}=useParams(),{api,state}=useSession(),{t}=useLocale();
 const [selected,set]=useState<Selection>(),[busy,lock]=useState(false),[error,fail]=useState<unknown>();
 const cache=useQueryClient(),navigate=useNavigate();
 const trash=category==='trash',admin=state.kind==='ready'&&state.identity.role==='ADMIN';
 const id=selected?.id??productId;
 const query=useQuery({queryKey:['product-lifecycle',trash,id,state.kind==='ready'?state.identity.id:null],
   enabled:admin&&(trash||Boolean(id)),retry:false,
   queryFn:({signal})=>api.get<Item[]>(trash?'/catalog/trash':'/catalog/products/'+id+'/info','catalog_lifecycle',signal)});
 if(!admin)return null;
 const item=selected?.item??query.data?.[0];
 const labels={delete:t('Xóa sản phẩm','상품 삭제'),purge:t('Xóa vĩnh viễn','영구 삭제'),
 restore:t('Khôi phục','복원'),unpublish:t('Ngừng hiển thị','비공개 전환')};
 const status:Record<string,string>={draft:t('Nháp','초안'),published:t('Công khai','공개'),unpublished:t('Đã gỡ','비공개'),archived:t('Lưu trữ','보관')};
 function close(){if(!busy){set(undefined);fail(undefined)}}
 async function submit(){
   if(!selected||!item||busy||item.id!==selected.id)return;
   lock(true);fail(undefined);
   try{
    await api.write('/catalog/products/'+item.id+'/'+selected.action,selected.action==='unpublish'?'catalog_draft':'empty',{revision:item.revision});
    set(undefined);
    if(productId)navigate('/products/'+category,{replace:true});
    await cache.invalidateQueries();
   }catch(e){fail(e)}finally{lock(false)}
 }
 return <Select.Provider value={set}>
 {(trash||productId)&&<div className="actions pad">
 <Link to={trash?'/products':'/products/trash'}>{trash?t('Danh sách sản phẩm','상품 목록'):t('Thùng rác','휴지통')}</Link>
 {productId&&item&&<ExtraActions id={productId} published={item.publication==='published'}/>}
 </div>}
 {trash?<section className="pad"><h1>{t('Thùng rác','휴지통')}</h1>
 {query.isPending?<StateView kind="loading"/>:query.isError?<ErrorMessage error={query.error}/>:!query.data.length?<StateView kind="empty"/>:
 query.data.map(row=><article key={row.id} className="pad" style={{borderBottom:'1px solid #ddd',overflowWrap:'anywhere'}}>
 <strong>{row.name}</strong> · {t(categoryName(marketCategory(row)),categoryKo[marketCategory(row)]??row.category)} · {status[row.publication]}
 <p>{row.actor} · {new Date(row.deletedAt!).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short',hourCycle:'h23',numberingSystem:'latn'})}</p>
 <div className="actions"><button onClick={()=>set({id:row.id,item:row,action:'restore'})}>{labels.restore}</button>
 {row.canPurge&&<button onClick={()=>set({id:row.id,item:row,action:'purge'})}>{labels.purge}</button>}</div>
 </article>)}</section>:children}
 {selected&&<Modal title={labels[selected.action]+'?'} close={close}
 description={selected.action==='restore'?t('Khôi phục ở chế độ không công khai.','비공개로 복원됩니다.'):
 selected.action==='purge'?t('Không thể hoàn tác thao tác này.','이 작업은 취소할 수 없습니다.'):
 t('Sản phẩm sẽ không còn hiển thị trên website khách hàng.','고객 사이트에서 더 이상 표시되지 않습니다.')}>
 {query.isError?<ErrorMessage error={query.error}/>:item?<div className="actions pad">
 {item.cover?<img width="92" height="64" style={{objectFit:'cover'}} src={adminMediaUrl(item.cover)} alt=""/>:<span>{t("Chưa có ảnh","이미지 없음")}</span>}
 <strong>{item.name}</strong><span>{item.code}</span></div>:<StateView kind={query.isPending?'loading':'empty'}/>}
 {Boolean(error)&&<ErrorMessage error={error}/>}
 <div className="actions"><button disabled={busy} onClick={close}>{t('Hủy','취소')}</button>
 <button disabled={busy||!item||query.isError||query.isFetching} onClick={()=>void submit()}>{labels[selected.action]}</button></div>
 </Modal>}
 </Select.Provider>
}
