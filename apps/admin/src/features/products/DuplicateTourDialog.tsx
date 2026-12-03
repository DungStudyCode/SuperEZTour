import {useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {useNavigate} from 'react-router-dom';
import {useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import {ErrorMessage,Modal} from '../../ui/components';
import type {CatalogDraft} from './drafts';
import css from './products.module.css';

export function DuplicateTourDialog({source,listContext,close}:{
  source:Pick<CatalogDraft,'id'|'revision'>;
  listContext:unknown;
  close:()=>void;
}){
  const {t}=useLocale();
  const {api,state}=useSession();
  const navigate=useNavigate(),cache=useQueryClient();
  const [busy,setBusy]=useState(false),[error,setError]=useState<unknown>();

  async function duplicate(){
    if(busy)return;
    setBusy(true);
    setError(undefined);
    try{
      const {data}=await api.write<CatalogDraft>('/catalog/tours/'+source.id+'/duplicate','catalog_draft',{revision:source.revision});
      cache.setQueryData(['catalog-draft',state.kind==='ready'?state.identity.id:null,data.id],data);
      void cache.invalidateQueries({queryKey:['catalog-inventory']});
      close();
      navigate('/products/private-tours/'+data.id,{state:listContext});
    }catch(cause){setError(cause);}finally{setBusy(false);}
  }

  return <Modal title={t('Nhân bản tour','투어 복제')}
    description={t('Tạo một bản nháp mới để chỉnh sửa thông tin và giá.','정보와 가격을 수정할 수 있는 새 초안을 만듭니다.')}
    close={()=>{if(!busy)close();}}>
    <ErrorMessage error={error}/>
    <div className={css.dialogActions}>
      <button disabled={busy} onClick={close}>{t('Hủy','취소')}</button>
      <button className="primary" disabled={busy} onClick={()=>void duplicate()}>
        {busy?t('Đang tạo…','생성 중…'):t('Tạo bản sao','사본 만들기')}
      </button>
    </div>
  </Modal>;
}
