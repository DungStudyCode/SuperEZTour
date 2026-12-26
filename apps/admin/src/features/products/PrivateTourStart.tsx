import {TierPicker} from './TierPicker';
import {ProductEditorNavigation,ProductEditorHeader,useNewProductBackup,useUnsavedProductWarning} from './ProductEditorLayout';
import {useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {useLocation,useNavigate} from 'react-router-dom';
import {useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import {ErrorMessage,Modal,Panel} from '../../ui/components';
import type {CatalogDraft} from './drafts';
import {destinations} from './model';
import css from './products.module.css';

export const tourDestinations=['ha-noi','da-nang','sa-pa','ha-long','ninh-binh','hue','nha-trang','da-lat','ho-chi-minh','phu-quoc'];
const korean=['하노이','다낭','사파','하롱','닌빈','후에','나트랑','달랏','호찌민','푸꾸옥'];

export function PrivateTourStart({category='private-tours',close,listContext}:{category?:string;close?:()=>void;listContext?:Record<string,unknown>}={}){
  const {t,locale}=useLocale(),{api,state}=useSession(),navigate=useNavigate(),cache=useQueryClient();
  const routeState=useLocation().state;
  const listState=listContext??routeState;
  const home='/products/'+category;
  const backup=useNewProductBackup(home);
  const [input,setInput]=useState<Record<string,string>>({});
  const [attempt,setAttempt]=useState(()=>crypto.randomUUID());
  const [nameLocale,setNameLocale]=useState(locale);
  const [format,setFormat]=useState('day');
  const [busy,setBusy]=useState(false),[error,setError]=useState<unknown>();
  const tour=category==='private-tours';
  const title=!tour?t('Thêm sản phẩm','상품 추가'):t('Thêm tour mới','새 투어 추가');
  const [productTier,setTier]=useState<string|null>(null);
  const [dirty,setDirty]=useState(false);
  useUnsavedProductWarning(dirty);
  function dismiss(){
    if(close&&!busy&&(!dirty||confirm(t('Bỏ thay đổi chưa lưu?','저장하지 않은 변경 사항을 취소할까요?'))))close();
  }
  const draft={input,attempt,format,nameLocale,productTier};
  function restore(raw:string){
    const data=JSON.parse(raw);
    setAttempt(data.attempt);setFormat(data.format);setNameLocale(data.nameLocale);
    setTier(data.productTier);setInput(data.input);setDirty(true);
  }
  const issues=[
    ...(!input.name?.trim()?['startName']:[]),
    ...(!input.destination?['destination']:[]),
    ...(tour&&(format==='multi-day'?!(Number(input.days)>=2&&Number(input.days)<=30):
      !input.hours||Number(input.hours)*60+Number(input.minutes||0)<=0)?['duration']:[])
  ];
  const formContent=<form onChange={()=>setDirty(true)} id="private-start"  className={close?'stack':'pad stack'} onSubmit={async event=>{
        event.preventDefault();
        if(busy)return;
        const form=new FormData(event.currentTarget);
        setBusy(true);setError(undefined);
        try {
          const minutes=format==='multi-day'?Number(form.get('days'))*1440:Number(form.get('hours'))*60+Number(form.get('minutes'));
          const name=String(form.get('name')).trim();
          if(!name)return;
          const result=!tour?await api.write<CatalogDraft>('/catalog/drafts','catalog_draft',{
            category,productTier,destination:form.get('destination'),nameVi:nameLocale==='vi'?name:null,
            nameKo:nameLocale==='ko'?name:null,summaryVi:null,summaryKo:null,
          }):await api.write<CatalogDraft>('/catalog/tours','catalog_draft',{
            productTier,attempt,name:String(form.get('name')).trim(),locale:nameLocale,format,durationMinutes:minutes,destination:form.get('destination'),
          });
          backup.clear();
          cache.setQueryData(['catalog-draft',state.kind==='ready'?state.identity.id:null,result.data.id],result.data);
          void cache.invalidateQueries({queryKey:['catalog-inventory']});
          navigate('/products/'+category+'/'+result.data.id,{replace:!close,state:listState});
        }catch(cause){setError(cause);}finally{setBusy(false);}
      }}>
        <fieldset className={css.fields} disabled={busy}>
          <TierPicker value={productTier} onChange={v=>{setTier(v);setDirty(true)}}/><label>{!tour?t('Tên sản phẩm','상품명'):t('Tên tour','투어 이름')}<input name="name" data-field="startName" value={input.name??''} onChange={e=>setInput({...input,name:e.target.value})} required maxLength={180}/></label>
          <label>{!tour?t('Ngôn ngữ','언어'):t('Ngôn ngữ của tên tour','투어 이름 언어')}<select value={nameLocale} onChange={e=>setNameLocale(e.target.value==='ko'?'ko':'vi')}>
            <option value="vi">Tiếng Việt</option><option value="ko">한국어</option>
          </select></label>
          <label>{t('Điểm đến','여행지')}<select name="destination" value={input.destination??''} onChange={e=>setInput({...input,destination:e.target.value})} required>
            <option value="">{t('Chọn điểm đến','여행지 선택')}</option>
            {tourDestinations.map((value,index)=><option key={value} value={value}>{t(destinations[index],korean[index])}</option>)}
          </select></label>
          {tour&&<><label>{t('Loại tour','투어 유형')}<select value={format} onChange={e=>setFormat(e.target.value)}>
            <option value="day">{t('Trong ngày','당일')}</option><option value="half-day">{t('Nửa ngày','반일')}</option>
            <option value="multi-day">{t('Nhiều ngày','여러 날')}</option>
          </select></label>
          {format==='multi-day'
            ? <label>{t('Số ngày','일수')}<input data-field="duration" name="days" value={input.days??''} onChange={e=>setInput({...input,days:e.target.value})} type="number" required min="2" max="30"/></label>
            : <><label>{t('Số giờ','시간')}<input data-field="duration" name="hours" value={input.hours??''} onChange={e=>setInput({...input,hours:e.target.value})} type="number" required min="0" max="24"/></label>
              <label>{t('Số phút bổ sung','추가 분')}<input name="minutes" value={input.minutes??''} onChange={e=>setInput({...input,minutes:e.target.value})} type="number" min="0" max="59"/></label></>}
          </>}
        </fieldset>
        <ErrorMessage error={error}/>
        <div className={css.dialogActions}>
          {close&&<button type="button" disabled={busy} onClick={dismiss}>{t('Hủy','취소')}</button>}
          <button hidden={!close} className="primary" disabled={busy}>{busy?t('Đang lưu…','저장 중…'):t('Tạo tour và tiếp tục','투어를 만들고 계속')}</button>
        </div>
      </form>;
  if(close)return <Modal drawer title={title}
    description={t('Nhập thông tin cơ bản để tạo tour nháp.','기본 정보를 입력하여 투어 초안을 만드세요.')}
    close={dismiss}>
    <div className={css.drawerBody}>{formContent}</div>
  </Modal>;
  return <div className={css.tourEditor}>
    <ProductEditorHeader searchName={input.name} issues={issues} draftValues={draft} restoreDraft={restore} saving={busy} saveError={error} title={title} record={{productTier}} home={'/products/'+category} listState={listState} dirty={dirty} disabled={busy}
      save={()=>document.querySelector<HTMLFormElement>('#private-start')?.requestSubmit()}/>
    <div className="pe-layout">
      <ProductEditorNavigation customer={{category,name:{[nameLocale]:input.name}}} labels={[t('Thông tin cơ bản','기본 정보')]}
        active={0} warnings={issues.length?[0]:[]} select={()=>document.querySelector<HTMLInputElement>('#private-start [name=name]')?.focus()}/>
      <Panel title={t('Thông tin cơ bản','기본 정보')}>{formContent}</Panel>
    </div>
  </div>;
}
