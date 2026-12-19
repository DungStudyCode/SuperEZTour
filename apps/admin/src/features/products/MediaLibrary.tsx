import {useState} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import {Heading,ErrorMessage} from '../../ui/components';
import {MediaScope} from './media/mediaQuery';
import {LibraryButton,MediaBrowser} from './media/MediaLibraryPicker';
import {DESTINATION_LABELS} from './tourOverviewModel';
export {adminMediaUrl} from './media/uploadService';

type Slots={items:{slot:string;assetId:string|null;revision:number}[]};
export function MediaLibraryPage(){
 const {t,locale}=useLocale(),{api}=useSession(),cache=useQueryClient();
 const [slot,setSlot]=useState('homepage'),[busy,lock]=useState(false),[error,fail]=useState<unknown>();
 const [supported,setSupported]=useState(false);
 const path='/catalog/site-media';
 const query=useQuery({queryKey:['site-media'],enabled:supported,queryFn:({signal})=>api.get<Slots>(path,'media_details',signal)});
 const current=query.data?.items.find(x=>x.slot===slot);
 async function save(assetId:string|null){
   if(!confirm(t('Cập nhật ảnh đang hiển thị trên website?','웹사이트의 이미지를 변경할까요?')))return;
   lock(true);fail(null);
   try{
     const {data}=await api.write<Slots>(path,'media_details',{slot,assetId,revision:current?.revision??0});
     cache.setQueryData(['site-media'],data);
     void cache.invalidateQueries({queryKey:['media-detail']});
   }catch(e){fail(e)}finally{lock(false)}
 }
 return <><Heading title={t('Thư viện Media','미디어 라이브러리')}/>
  {supported&&<div className="ml-placements">
    <select disabled={busy} aria-label={t('Vị trí website','웹사이트 위치')} value={slot} onChange={e=>setSlot(e.target.value)}>
      <option value="homepage">{t('Trang chủ · Ảnh bìa','홈 · 대표 이미지')}</option>
      <option value="website">{t('Website · Ảnh chia sẻ','웹사이트 · 공유 이미지')}</option>
      {Object.entries(DESTINATION_LABELS).map(([id,n])=><option value={'destination:'+id} key={id}>{t('Điểm đến','여행지')} · {n[locale]}</option>)}
    </select>
    {current?.assetId&&<img width={55} height={40} src={'/api/v1/admin/catalog/media/'+current.assetId+'/thumbnail'} alt=""/>}
    <MediaScope.Provider value={{destination:slot.startsWith('destination:')?slot.slice(12):undefined}}><LibraryButton mode="single" disabled={busy||!query.data} choose={items=>save(items[0].id)} label={t('Chọn ảnh hiển thị','표시 이미지 선택')}/></MediaScope.Provider>
    {current?.assetId&&<button disabled={busy} onClick={()=>save(null)}>{t('Gỡ ảnh khỏi vị trí','배치 해제')}</button>}
    <ErrorMessage error={error||query.error}/>
  </div>}
  <MediaBrowser onSupport={setSupported}/>
 </>;
}
