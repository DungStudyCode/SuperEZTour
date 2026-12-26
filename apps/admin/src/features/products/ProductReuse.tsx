import {useEffect,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {BookCopy} from 'lucide-react';
import {useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import {Modal} from '../../ui/components';
import {readInventory,type CatalogContent,type CatalogDraft} from './drafts';

type Item=Omit<CatalogContent,'id'>;
export type ReuseProps={items:Item[];append:(items:CatalogContent[])=>void;kinds?:Item['kind'][]};
const labels={
 included:['Bao gồm','포함'],excluded:['Không gồm','불포함'],policy:['Chính sách','정책'],
 faq:['FAQ','FAQ'],highlight:['Điểm nổi bật','하이라이트'],section:['Nội dung','내용']
} as const;
type Pair={vi:string;ko:string};
type Source={document:{dailyTour?:DailyText;course?:{servicePolicy?:{title:Pair;description:Pair}[];commonExclusions?:Pair[]}}&TextData};
type DailyText=Omit<TextData,'policies'>&{policies?:{title:Pair;description:Pair}[]};
export function dailyItems(data:DailyText){
 return textItems({...data,policies:data.policies?.map(x=>({title:x.title,body:x.description}))});
}
export function appendDaily(data:DailyText,items:Item[]){
 const added=appendText({},items);
 return {...data,includes:[...data.includes??[],...added.includes],excludes:[...data.excludes??[],...added.excludes],
 policies:[...data.policies??[],...added.policies.map(x=>({key:'d-'+crypto.randomUUID(),title:x.title,description:x.body}))],
 faq:[...data.faq??[],...added.faq.map(x=>({...x,key:'d-'+crypto.randomUUID()}))]};
}
type TextData={includes?:Pair[];excludes?:Pair[];policies?:{title:Pair;body:Pair}[];faq?:{question:Pair;answer:Pair}[]};
export function textItems(data:TextData):Item[]{
 const item=(kind:Item['kind'],body:Pair,heading?:Pair)=>({kind,headingVi:heading?.vi??null,headingKo:heading?.ko??null,bodyVi:body.vi,bodyKo:body.ko});
 return [
  ...(data.includes??[]).map(x=>item('included',x)),
  ...(data.excludes??[]).map(x=>item('excluded',x)),
  ...(data.policies??[]).map(x=>item('policy',x.body,x.title)),
  ...(data.faq??[]).map(x=>item('faq',x.answer,x.question))
 ];
}
export function asPairs(items:Item[],kind:Item['kind']){
 return items.filter(x=>x.kind===kind).map(x=>({vi:x.bodyVi,ko:x.bodyKo}));
}
export function appendText<T extends TextData>(data:T,items:Item[]){
 const heading=(x:Item)=>({vi:x.headingVi??'',ko:x.headingKo??''});
 const body=(x:Item)=>({vi:x.bodyVi,ko:x.bodyKo});
 return {...data,includes:[...data.includes??[],...asPairs(items,'included')],excludes:[...data.excludes??[],...asPairs(items,'excluded')],
 policies:[...data.policies??[],...items.filter(x=>x.kind==='policy').map(x=>({title:heading(x),body:body(x)}))],
 faq:[...data.faq??[],...items.filter(x=>x.kind==='faq').map(x=>({question:heading(x),answer:body(x)}))]};
}
const signature=(x:Item)=>JSON.stringify([x.kind,x.headingVi,x.headingKo,x.bodyVi,x.bodyKo]);
export function ProductReuse({category,id,name,disabled,reuse}:{category:string;id?:string;name:string;disabled:boolean;reuse?:ReuseProps}){
 const {t,locale}=useLocale(),{api,state}=useSession();
 const [open,show]=useState(false),[term,search]=useState(''),[query,setQuery]=useState('');
 const [source,choose]=useState(''),[selected,select]=useState<string[]>([]);
 const input=(open?term:name).trim().slice(0,120);
 useEffect(()=>{const timer=setTimeout(()=>setQuery(input),450);return()=>clearTimeout(timer)},[input]);
 const user=state.kind==='ready'?state.identity.id:null;
 const found=useQuery({queryKey:['catalog-inventory',user,category,'reuse',query],enabled:!!user&&(open||query.length>=3),
   queryFn:({signal})=>readInventory(api,new URLSearchParams({category,grid:'1',limit:'20',page:'1',...(query?{q:query}:{})}),signal),retry:false});
 const matches=(found.data?.items??[]).filter(x=>x.id!==id&&(x as typeof x&{grid?:{kind:string}}).grid?.kind===category&&x.publication!=='archived');
 const detail=useQuery({queryKey:['reuse-content',user,category,source],enabled:open&&!!source&&!!reuse,retry:false,
   queryFn:async({signal}):Promise<Item[]>=>{
     if(['daily-tours','honeymoon','golf'].includes(category)){
       const {document:d}=await api.get<Source>('/catalog/'+category+'/'+source,category==='daily-tours'?'daily_tour':category==='golf'?'golf':'honeymoon',signal);
       if(d.course)return textItems({excludes:d.course.commonExclusions,policies:d.course.servicePolicy?.map(x=>({title:x.title,body:x.description}))});
       return d.dailyTour?dailyItems(d.dailyTour):textItems(d);
     }
     const draft=await api.get<CatalogDraft>('/catalog/drafts/'+source,'catalog_draft',signal);
     return draft.category===category?draft.content??[]:[];
   }});
 const seen=new Set(reuse?.items.map(signature));
 const choices=(detail.data??[]).filter(x=>{
   if(!(reuse?.kinds??['included','excluded','policy','faq']).includes(x.kind)||seen.has(signature(x)))return false;
   seen.add(signature(x));return true;
 });
 const picked=choices.filter(x=>selected.includes(signature(x)));
 const similar=!open&&query===input&&input.length>=3&&matches.length>0;
 if(!reuse&&!similar&&!open)return null;
 function changeSource(value:string){choose(value);select([])}
 function close(){show(false);changeSource('');search('')}
 return <><button className="pe-reuse" type="button" disabled={disabled} onClick={()=>{search(similar?input:'');show(true)}}>
  <BookCopy size={15}/>{similar?t('Tên tương tự','유사 상품'):t('Thư viện nội dung','콘텐츠 라이브러리')}</button>
 {open&&<Modal title={t('Sản phẩm cùng loại','같은 유형 상품')} description={t('Chọn nguồn để đối chiếu nội dung.','비교할 상품을 선택하세요.')} close={close}>
  <div className="stack pe-library">
  <input type="search" placeholder={t('Tìm tên hoặc mã sản phẩm','상품명 또는 코드 검색')} value={term} maxLength={120} aria-label={t('Tìm sản phẩm','상품 검색')} onChange={e=>{search(e.target.value);changeSource('')}}/>
  {found.isError||detail.isError?<p role="alert">{t('Không tải được dữ liệu','불러오지 못했습니다')}</p>:found.isFetching||query!==input?t('Đang tìm…','검색 중…'):
   <select aria-label={t('Sản phẩm nguồn','원본 상품')} value={source} onChange={e=>changeSource(e.target.value)}>
    <option value="">{matches.length?t('Chọn sản phẩm','상품 선택'):t('Không có kết quả','결과 없음')}</option>
    {matches.map(x=><option key={x.id} value={x.id}>{x.productCode} · {locale==='vi'?x.nameVi||x.nameKo:x.nameKo||x.nameVi}</option>)}
   </select>}
  {source&&<a target="_blank" rel="noopener noreferrer" href={'/admin/products/'+category+'/'+source}>{t('Mở sản phẩm nguồn','원본 열기')}</a>}
  {source&&reuse&&<>{detail.isPending?t('Đang tải…','로딩 중…'):!detail.isError&&!choices.length?t('Không có nội dung mới','새 콘텐츠 없음'):null}
  {choices.map(x=>{const key=signature(x);return <label key={key}>
   <input type="checkbox" checked={selected.includes(key)} onChange={e=>select(e.target.checked?[...selected,key]:selected.filter(k=>k!==key))}/>
   <span><b>{t(labels[x.kind][0],labels[x.kind][1])}</b>
    <span lang="ko">{x.headingKo} {x.bodyKo}</span><span lang="vi">{x.headingVi} {x.bodyVi}</span></span></label>})}
  <button type="button" disabled={disabled||!picked.length||detail.isFetching||detail.isError} onClick={()=>{
    reuse.append(picked.map(({kind,headingVi,headingKo,bodyVi,bodyKo})=>({id:crypto.randomUUID(),kind,headingVi,headingKo,bodyVi,bodyKo})));close()
  }}>{t('Thêm vào sản phẩm','상품에 추가')} ({picked.length})</button></>}
  </div></Modal>}</>
}
