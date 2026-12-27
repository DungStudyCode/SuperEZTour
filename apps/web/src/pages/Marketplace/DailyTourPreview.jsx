import useEditorPreview from './useEditorPreview';
import {useParams,useSearchParams} from 'react-router-dom';
import {useState,useEffect} from 'react';
import DailyTourExperience from '../../features/commerce/product-detail/daily-tour/DailyTourExperience';
import {productPlaceLabel} from './marketplaceData';

import Honeymoon from '../../features/commerce/product-detail/Honeymoon';
export default function DailyTourPreview({honeymoon=false}){
  const Renderer=honeymoon?Honeymoon:DailyTourExperience;
  const {productId}=useParams(),[params,setParams]=useSearchParams();
  const [saved,set]=useState();
  const data=useEditorPreview(productId,saved);
  const locale=params.get('lang')==='vi'?'vi':'ko';
  const tr=(ko,vi)=>locale==='ko'?ko:vi;
  useEffect(()=>{
    const abort=new AbortController();
    let loading=false;
    async function refresh(){
      if(loading)return;
      loading=true;
      try{
        const response=await fetch('/api/v1/admin/catalog/'+(honeymoon?'honeymoon':'daily-tours')+'/'+encodeURIComponent(productId)+'/preview',{cache:'no-store',signal:abort.signal});
        const next=response.ok?await response.json():null;
        if(!abort.signal.aborted)set(next);
      }catch{if(!abort.signal.aborted)set(null)}
      finally{loading=false}
    }
    set(undefined);
    refresh();
    window.addEventListener('focus',refresh);
    return ()=>{abort.abort();window.removeEventListener('focus',refresh)};
  },[productId,honeymoon]);
  if(!data)return <main className="daily-access">{data===undefined?'…':<a href="/admin/login" target="_blank" rel="noreferrer">{tr('관리자 로그인 후 이 탭으로 돌아오세요.','Đăng nhập Admin rồi quay lại tab này.')}</a>}</main>;
  return <><nav className="daily-locales">{['ko','vi'].map(lang=><button key={lang} aria-pressed={locale===lang} onClick={()=>setParams({lang},{replace:true,preventScrollReset:true})}>{lang==='ko'?'한국어':'Tiếng Việt'}</button>)}</nav>
    <Renderer key={data.id+'-'+data.revision} preview product={data} tr={tr} locale={locale} place={productPlaceLabel(data,locale)} returnTo="/marketplace?category=daily-tours"/></>;
}
