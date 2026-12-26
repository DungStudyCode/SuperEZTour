import {useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {useNavigate} from 'react-router-dom';
import {useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import {ErrorMessage,Modal} from '../../ui/components';
import type {CatalogDraft} from './drafts';
import css from './products.module.css';

export function DuplicateTourDialog({source,listContext,close}:{
  source:Pick<CatalogDraft,'id'|'revision'|'category'>;
  listContext:unknown;
  close:()=>void;
}){
  const {t}=useLocale();
  const {api,state}=useSession();
  const navigate=useNavigate(),cache=useQueryClient();
  const [busy,setBusy]=useState(false),[error,setError]=useState<unknown>();

  const tour=source.category==='private-tours',stay=source.category==='accommodation';
  const [options,setOptions]=useState({pricing:true,itinerary:true,content:true,rooms:false});
  async function duplicate(){
    if(busy)return;
    setBusy(true);
    setError(undefined);
    try{
      const {data}=await api.write<CatalogDraft>('/catalog/'+(tour?'tours':'products')+'/'+source.id+'/duplicate','catalog_draft',{revision:source.revision,...options});
      cache.setQueryData(['catalog-draft',state.kind==='ready'?state.identity.id:null,data.id],data);
      void cache.invalidateQueries({queryKey:['catalog-inventory']});
      close();
      navigate('/products/'+data.category+'/'+data.id,{state:listContext});
    }catch(cause){setError(cause);}finally{setBusy(false);}
  }

  return <Modal title={tour?t('Nhân bản tour','투어 복제'):t('Nhân bản sản phẩm','상품 복제')}
    description={t('Tạo một bản nháp mới để chỉnh sửa thông tin và giá.','정보와 가격을 수정할 수 있는 새 초안을 만듭니다.')}
    close={()=>{if(!busy)close();}}>
    <fieldset className="pe-library stack" disabled={busy}>
      <legend>{t('Giữ thông tin cơ bản và album. Chọn thêm','기본 정보와 앨범 외에 복제할 항목')}</legend>
      {(['itinerary','pricing','content','rooms'] as const).filter(key=>key==='content'||(key==='rooms'?stay:key==='itinerary'?tour||source.category==='cruises':tour||['cruises','attraction-tickets'].includes(source.category))).map(key=><label key={key}>
        <input type="checkbox" checked={options[key]} onChange={e=>setOptions({...options,[key]:e.target.checked})}/>
        {key==='rooms'?t('Loại phòng và tiện nghi','객실 및 편의시설'):key==='itinerary'?t('Lịch trình','일정'):key==='pricing'?t('Giá và phụ thu','가격 및 추가 요금'):t('Quyền lợi, chính sách, FAQ và điểm nổi bật','혜택, 정책, FAQ 및 하이라이트')}
      </label>)}
    </fieldset>
    <ErrorMessage error={error}/>
    <div className={css.dialogActions}>
      <button disabled={busy} onClick={close}>{t('Hủy','취소')}</button>
      <button className="primary" disabled={busy} onClick={()=>void duplicate()}>
        {busy?t('Đang tạo…','생성 중…'):t('Tạo bản sao','사본 만들기')}
      </button>
    </div>
  </Modal>;
}
