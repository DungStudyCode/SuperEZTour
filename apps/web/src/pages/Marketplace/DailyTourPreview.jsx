import {useParams,useSearchParams} from 'react-router-dom';
import {useState,useEffect} from 'react';
import DailyTourExperience from '../../features/commerce/product-detail/daily-tour/DailyTourExperience';
import {productPlaceLabel} from './marketplaceData';

export default function DailyTourPreview(){
  const {productId}=useParams(),[params]=useSearchParams();
  const [data,set]=useState();
  const locale=params.get('lang')==='ko'?'ko':'vi';
  const tr=(ko,vi)=>locale==='ko'?ko:vi;
  useEffect(()=>{
    const abort=new AbortController();
    fetch('/api/v1/admin/catalog/daily-tours/'+encodeURIComponent(productId)+'/preview',{cache:'no-store',signal:abort.signal})
      .then(r=>r.ok?r.json():null).then(set).catch(()=>{if(!abort.signal.aborted)set(null)});
    return ()=>abort.abort();
  },[productId]);
  if(!data)return <main>{data===undefined?'…':tr('관리자 로그인이 필요합니다.','Vui lòng đăng nhập Admin.')}</main>;
  return <DailyTourExperience preview product={data} tr={tr} locale={locale} place={productPlaceLabel(data,locale)} returnTo="/marketplace?category=daily-tours"/>;
}
