import useEditorPreview from './useEditorPreview';
import {useParams,useSearchParams} from 'react-router-dom';
import {useState,useEffect} from 'react';
import GolfExperience from '../../features/commerce/product-detail/golf/GolfExperience';
import {productPlaceLabel} from './marketplaceData';

export default function GolfPreview(){
  const {productId}=useParams(),[params]=useSearchParams();
  const [saved,set]=useState();
  const data=useEditorPreview(productId,saved);
  const locale=params.get('lang')==='ko'?'ko':'vi';
  const tr=(ko,vi)=>locale==='ko'?ko:vi;
  useEffect(()=>{
    const abort=new AbortController();
    fetch('/api/v1/admin/catalog/golf/'+encodeURIComponent(productId)+'/preview',{cache:'no-store',signal:abort.signal})
      .then(r=>r.ok?r.json():null).then(set).catch(()=>{if(!abort.signal.aborted)set(null)});
    return ()=>abort.abort();
  },[productId]);
  if(!data)return <main>{data===undefined?'…':tr('관리자 로그인이 필요합니다.','Vui lòng đăng nhập Admin.')}</main>;
  return <GolfExperience preview product={data} tr={tr} locale={locale} place={productPlaceLabel(data,locale)} returnTo="/marketplace?category=golf"/>;
}
