import {useEffect,useState} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {Link,Navigate,useLocation,useNavigate,useParams} from 'react-router-dom';
import {useSession} from '../../app/session';
import {useLocale} from '../../app/locale';
import {ErrorMessage,Heading,Modal,Panel,StateView} from '../../ui/components';
import {categoryName,destinations,isEditorKind} from './model';
import {ComingSoon} from './ProductWorkspace';
import {ProductContent} from './ProductContent';
import {PrivateTourStart} from './PrivateTourStart';
import type {CatalogDraft,TourFinance} from './drafts';
import css from './products.module.css';

const placeIds=['ha-noi','da-nang','sa-pa','ha-long','ninh-binh','hue','nha-trang','da-lat','ho-chi-minh','phu-quoc'];
const labels={nameKo:'Tên tiếng Hàn',nameVi:'Tên tiếng Việt',summaryKo:'Mô tả ngắn tiếng Hàn',summaryVi:'Mô tả ngắn tiếng Việt',
  overviewKo:'Mô tả chi tiết tiếng Hàn',overviewVi:'Mô tả chi tiết tiếng Việt'};
const labelsKo={nameKo:'한국어 상품명',nameVi:'베트남어 상품명',summaryKo:'한국어 요약',summaryVi:'베트남어 요약',
  overviewKo:'한국어 상세 설명',overviewVi:'베트남어 상세 설명'};
const formats=[['multi-day','Nhiều ngày','여러 날'],['day','Trong ngày','당일'],['half-day','Nửa ngày','반일'],
  ['single-use','Một lần','1회'],['flexible','Linh hoạt','유연']] as const;

export function ProductEditor(){
  const {category,productId}=useParams(),{api,state}=useSession();
  const query=useQuery({queryKey:['catalog-draft',state.kind==='ready'?state.identity.id:null,productId],enabled:Boolean(productId),
    queryFn:({signal})=>api.get<CatalogDraft>('/catalog/drafts/'+productId,'catalog_draft',signal)});
  if(!category||!isEditorKind(category))return <Navigate to="/products" replace/>;
  if(category==='private-tours'&&!productId)return <PrivateTourStart/>;
  if(productId&&query.isPending)return <StateView kind="loading"/>;
  if(query.isError)return <div className="pad"><ErrorMessage error={query.error}/><button onClick={()=>void query.refetch()}>Thử lại</button></div>;
  if(query.data&&query.data.category!==category)return <Navigate to={'/products/'+query.data.category+'/'+query.data.id} replace/>;
  return <Editor key={productId??category} category={category} existing={query.data}/>;
}

function Editor({category,existing}:{category:CatalogDraft['category'];existing?:CatalogDraft}){
  const {t}=useLocale();
  const {api,state}=useSession(),navigate=useNavigate(),cache=useQueryClient();
  const location=useLocation();
  const tour=category==='private-tours';
  const [section,setSection]=useState<string>(location.state?.editorSection==='intro'?'intro':'general');
  const [record,setRecord]=useState(existing);
  const [coverChoice,setCoverChoice]=useState<string>();
  const [finance,setFinance]=useState<TourFinance>(()=>({
    unit:existing?.finance?.unit??'person',costAmount:existing?.finance?.costAmount??null,
    costCurrency:existing?.finance?.costCurrency??'KRW',saleAmount:existing?.finance?.saleAmount??null,
    saleCurrency:existing?.finance?.saleCurrency??'KRW',
  }));
  const [financeBaseline,setFinanceBaseline]=useState(finance);
  const financeDirty=JSON.stringify(finance)!==JSON.stringify(financeBaseline);
  const [contentLocale,setContentLocale]=useState<'Vi'|'Ko'>('Vi');
  const [content,setContent]=useState(()=>existing?.content??[]);
  const [contentBaseline,setContentBaseline]=useState(()=>JSON.stringify(content));
  const [preview,setPreview]=useState(false);
  const [fields,setFields]=useState(()=>({
    slug:existing?.slug??'',destination:existing?.destination??'',nameKo:existing?.nameKo??'',nameVi:existing?.nameVi??'',
    summaryKo:existing?.summaryKo??'',summaryVi:existing?.summaryVi??'',
    overviewKo:existing?.overviewKo??'',overviewVi:existing?.overviewVi??'',
    serviceFormat:existing?.serviceFormat??'',durationMinutes:existing?.durationMinutes?.toString()??'',
  }));
  const [baseline,setBaseline]=useState(()=>JSON.stringify(fields));
  const [busy,setBusy]=useState(false),[error,setError]=useState<unknown>(null),[saved,setSaved]=useState(false),[archive,setArchive]=useState(false);
  const [publishAction,setPublishAction]=useState<'publish'|'unpublish'|null>(null);
  const contentDirty=contentBaseline!==JSON.stringify(content);
  const dirty=baseline!==JSON.stringify(fields)||contentDirty||financeDirty||Boolean(coverChoice);
  const locked=busy||record?.publication==='archived';
  useEffect(()=>{
    if(!dirty)return;
    const unload=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};
    window.addEventListener('beforeunload',unload);
    return ()=>window.removeEventListener('beforeunload',unload);
  },[dirty]);
  async function persist(archiving=false){
    if(locked)return;
    setBusy(true);setError(null);setSaved(false);
    try{
      const body={slug:fields.slug,destination:fields.destination,nameKo:fields.nameKo.trim()||null,
        nameVi:fields.nameVi.trim()||null,summaryKo:fields.summaryKo.trim()||null,summaryVi:fields.summaryVi.trim()||null,
        overviewKo:fields.overviewKo.trim()||null,overviewVi:fields.overviewVi.trim()||null,
        ...(category==='private-tours'?{serviceFormat:fields.serviceFormat||null,durationMinutes:fields.durationMinutes?Number(fields.durationMinutes):null}:{})};
      const result=archiving&&record
        ? await api.write<CatalogDraft>('/catalog/drafts/'+record.id+'/archive','catalog_draft',{revision:record.revision})
        : record
          ? await api.write<CatalogDraft>('/catalog/drafts/'+record.id,'catalog_draft',
            {...body,revision:record.revision,...(contentDirty?{content}:{}),...(financeDirty?{finance}:{}),
              ...(coverChoice?{coverMediaId:coverChoice}:{})},{method:'PATCH'})
          : await api.write<CatalogDraft>('/catalog/drafts','catalog_draft',{...body,category});
      setRecord(result.data);setBaseline(JSON.stringify(fields));setSaved(true);setArchive(false);
      setContentBaseline(JSON.stringify(content));
      setFinanceBaseline(finance);
      setCoverChoice(undefined);
      cache.setQueryData(['catalog-draft',state.kind==='ready'?state.identity.id:null,result.data.id],result.data);
      void cache.invalidateQueries({queryKey:['catalog-drafts']});
      void cache.invalidateQueries({queryKey:['catalog-inventory']});
      if(!record)navigate('/products/'+category+'/'+result.data.id,{replace:true});
    }catch(e){setError(e);setArchive(false);}
    finally{setBusy(false);}
  }
  async function togglePublication(action:'publish'|'unpublish'){
    if(!record||busy||dirty)return;
    setBusy(true);setError(null);setSaved(false);
    try{
      const endpoint=action==='publish'?'/catalog/products/'+record.id+'/publish':'/catalog/products/'+record.id+'/unpublish';
      const result=await api.write<CatalogDraft>(endpoint,'catalog_draft',{revision:record.revision});
      setRecord(result.data);setPublishAction(null);setSaved(true);
      cache.setQueryData(['catalog-draft',state.kind==='ready'?state.identity.id:null,result.data.id],result.data);
      void cache.invalidateQueries({queryKey:['catalog-drafts']});
      void cache.invalidateQueries({queryKey:['catalog-inventory']});
    }catch(e){setError(e);setPublishAction(null);}
    finally{setBusy(false);}
  }
  return <div className={tour?css.tourEditor:undefined}>
    <Link className={css.back} to={'/products/'+category} state={tour?location.state:undefined} onClick={event=>{
      if(dirty&&!window.confirm('Rời trình chỉnh sửa và bỏ thay đổi chưa lưu?'))event.preventDefault();
    }}>Về danh sách {categoryName(category).toLowerCase()}</Link>
    <Heading action={record&&<button type="button" onClick={()=>setPreview(true)}>{t('Xem nội dung đã lưu','저장된 콘텐츠 미리 보기')}</button>}
      title={record?.nameVi||record?.nameKo||'Hồ sơ '+categoryName(category).toLowerCase()}
      subtitle={record?.publication==='archived'?t('Đã lưu trữ','보관됨'):record?.publication==='published'?t('Đã công khai','공개됨'):
        record?.publication==='unpublished'?t('Đã gỡ công khai','비공개'):t('Nháp','초안')}/>
    {tour&&<nav className={css.editorTabs} aria-label={t('Các nhóm chỉnh sửa','편집 항목')}>
      {([['general','Thông tin chung','기본 정보'],['finance','Giá bán và lợi nhuận','판매가 및 이익'],['media','Hình ảnh','이미지'],['intro','Nội dung giới thiệu','소개'],
        ['program','Nội dung hành trình','일정 콘텐츠'],['services','Bao gồm và không bao gồm','포함 및 불포함'],
        ['policy','Chính sách và FAQ','정책 및 FAQ']] as const).map(([key,vi,ko])=>
        <button key={key} type="button" aria-pressed={section===key} onClick={()=>setSection(key)}>{t(vi,ko)}</button>)}
    </nav>}
    <Panel title={t('Thông tin sản phẩm','상품 정보')}>
      {record?.coverUrl&&(!tour||section==='general'||section==='media')&&
        <img src={record.coverUrl} alt={t('Ảnh đại diện','대표 이미지')} width="240" loading="lazy"/>}
      <form className="pad" onInvalidCapture={event=>{
        let panel=event.target instanceof HTMLElement?event.target.closest('details'):null;
        if(panel instanceof HTMLDetailsElement)panel.open=true;
      }} onSubmit={event=>{event.preventDefault();void persist();}}>
        {(!tour||section==='general')&&<div className={css.fields}>
          {tour?<details><summary>{t('Thiết lập nâng cao','고급 설정')}</summary>
            <label>{t('Đường dẫn sản phẩm','상품 경로')}<input value={fields.slug} readOnly/></label>
          </details>:<label>Slug<input required maxLength={80} pattern="[a-z][a-z0-9-]*" value={fields.slug} disabled={locked} onChange={e=>setFields({...fields,slug:e.target.value})}/></label>}
          <label>{t('Điểm đến','여행지')}<select required value={fields.destination} disabled={locked} onChange={e=>setFields({...fields,destination:e.target.value})}>
            <option value="">{t('Chọn điểm đến','여행지 선택')}</option>{destinations.map((place,index)=><option key={placeIds[index]} value={placeIds[index]}>{place}</option>)}
          </select></label>
          {category==='private-tours'&&<>
            <label>{t('Loại tour','투어 유형')}<select value={fields.serviceFormat} disabled={locked} onChange={e=>setFields({...fields,serviceFormat:e.target.value})}>
              <option value="">{t('Chưa xác định','미정')}</option>{formats.map(([value,vi,ko])=><option key={value} value={value}>{t(vi,ko)}</option>)}
            </select></label>
            {fields.serviceFormat==='multi-day'
              ? <label>{t('Số ngày','일수')}<input type="number" min="2" max="30" step="1"
                value={fields.durationMinutes?Number(fields.durationMinutes)/1440:''}
                disabled={locked} onChange={e=>setFields({...fields,durationMinutes:e.target.value?String(Number(e.target.value)*1440):''})}/></label>
              : <label>{t('Thời lượng (giờ)','소요 시간 (시간)')}<input type="number" min="0" max="24" step="any"
                value={fields.durationMinutes?Number((Number(fields.durationMinutes)/60).toFixed(4)):''}
                disabled={locked} onChange={e=>setFields({...fields,durationMinutes:e.target.value?String(Math.round(Number(e.target.value)*60)):''})}/></label>}
          </>}
        </div>}
        {(!tour||section==='intro')&&<div className={css.fields}>
          <div className={css.wide} role="group" aria-label={t('Ngôn ngữ nội dung','상품 콘텐츠 언어')}>
            <button type="button" aria-pressed={contentLocale==='Vi'} onClick={()=>setContentLocale('Vi')}>Tiếng Việt</button>
            <button type="button" aria-pressed={contentLocale==='Ko'} onClick={()=>setContentLocale('Ko')}>한국어</button>
          </div>
          {(Object.keys(labels) as (keyof typeof labels)[]).filter(key=>key.endsWith(contentLocale)).map(key=><label className={css.wide} key={key}>{t(labels[key],labelsKo[key])}
            {tour&&key.startsWith('name')?<input maxLength={180} disabled={locked} value={fields[key]} onChange={e=>setFields({...fields,[key]:e.target.value})}/>:
              <textarea maxLength={12000} disabled={locked} value={fields[key]} onChange={e=>setFields({...fields,[key]:e.target.value})}/>}
          </label>)}
        </div>}
        {tour&&section==='finance'&&<fieldset className={css.fields} disabled={locked}>
          <legend>{t('Giá tham chiếu nội bộ','내부 참고 가격')}</legend>
          <label>{t('Đơn vị tính','가격 단위')}<select value={finance.unit} onChange={e=>setFinance({...finance,unit:e.target.value==='group'?'group':'person'})}>
            <option value="person">{t('Theo người','1인 기준')}</option><option value="group">{t('Theo nhóm','팀 기준')}</option>
          </select></label>
          {(['cost','sale'] as const).map(field=><div key={field}>
            <label>{field==='cost'?t('Giá vốn','원가'):t('Giá bán dự kiến','예상 판매가')}
              <input type="number" min={field==='cost'?0:1} max={2147483647} step="1" value={finance[field+'Amount' as 'costAmount'|'saleAmount']??''}
                onChange={e=>setFinance({...finance,[field+'Amount']:e.target.value===''?null:Number(e.target.value)})}/>
            </label>
            <label>{t('Tiền tệ','통화')}<select value={finance[field+'Currency' as 'costCurrency'|'saleCurrency']}
              onChange={e=>setFinance({...finance,[field+'Currency']:e.target.value})}><option>KRW</option><option>VND</option></select></label>
          </div>)}
          {!financeDirty&&record?.finance&&<p className={css.wide}>{record.finance.profit===null||record.finance.margin===null
            ?t('Chưa tính được lợi nhuận. Cần giá vốn và giá bán cùng tiền tệ.','이익을 계산하려면 같은 통화의 원가와 판매가가 필요합니다.')
            :t('Lợi nhuận gộp dự kiến','예상 매출총이익')+' '+new Intl.NumberFormat(undefined,{style:'currency',currency:record.finance.saleCurrency}).format(record.finance.profit)+' · '+record.finance.margin.toFixed(2)+'%'}</p>}
        </fieldset>}
        {tour&&section==='media'&&<section aria-label={t('Ảnh hiện có','저장된 이미지')}>
          <h3>{t('Ảnh hiện có','저장된 이미지')} ({record?.gallery?.length??0})</h3>
          <div className={css.editorGallery}>{record?.gallery?.map(image=>
            <div key={image.id}><a href={image.url} target="_blank" rel="noreferrer">
              <img src={image.url} alt={t(image.altVi,image.altKo)} loading="lazy"/>
            </a><button type="button" disabled={locked||image.url===record.coverUrl}
              aria-pressed={coverChoice===image.id} onClick={()=>setCoverChoice(coverChoice===image.id?undefined:image.id)}>
              {image.url===record.coverUrl?t('Ảnh hiện tại','현재 이미지'):t('Chọn ảnh đại diện','대표 이미지 선택')}
            </button></div>)}</div>
        </section>}
        {record&&(!tour||!['general','finance','media'].includes(section))&&<ProductContent items={content} onChange={setContent} locked={locked}
          kinds={tour?({intro:['highlight'],program:['section'],services:['included','excluded'],policy:['policy','faq']} as const)[section as 'intro'|'program'|'services'|'policy']:undefined}/>}
        <ErrorMessage error={error}/>
        {saved&&!dirty&&<p role="status">Đã lưu vào Catalog.</p>}
        {dirty&&<p className="muted">Thay đổi chưa lưu</p>}
        <div className="actions">
          <button className="primary" disabled={locked}>{t('Lưu thay đổi','변경 저장')}</button>
          {record&&(record.publication==='draft'||record.publication==='unpublished')&&
            <button type="button" disabled={busy||dirty} onClick={()=>setPublishAction('publish')}>{t('Công khai','공개')}</button>}
          {record&&record.publication==='published'&&
            <button type="button" disabled={busy||dirty} onClick={()=>setPublishAction('unpublish')}>{t('Gỡ công khai','비공개 전환')}</button>}
          {record&&record.publication==='draft'&&<button type="button" disabled={busy||dirty} onClick={()=>setArchive(true)}>{t('Lưu trữ','보관')}</button>}
        </div>
      </form>
    </Panel>
    <ComingSoon title="Nội dung mở rộng" description="Media, bảng giá, công khai và cấu hình theo ngành hàng đang phát triển." product/>
    {preview&&record&&<Modal title={t('Xem nội dung đã lưu','저장된 콘텐츠 미리 보기')}
      description={t('Bản đọc nội bộ tiếng Hàn.','내부 한국어 콘텐츠 보기.')} close={()=>setPreview(false)}>
      <article lang="ko">
        {record.coverUrl&&<img src={record.coverUrl} alt="" width="240"/>}
        <h3>{record.nameKo}</h3><p>{record.summaryKo}</p><p>{record.overviewKo}</p>
        {record.content?.map(item=><section key={item.id}>{item.headingKo&&<h4>{item.headingKo}</h4>}<p>{item.bodyKo}</p></section>)}
      </article>
    </Modal>}
    {archive&&<Modal title="Lưu trữ nháp" description="Hồ sơ vẫn được giữ trong Catalog." close={()=>setArchive(false)}>
      <div className="actions"><button onClick={()=>setArchive(false)}>Hủy</button>
        <button className="danger" disabled={busy} onClick={()=>void persist(true)}>Xác nhận</button></div>
    </Modal>}
    {publishAction&&record&&<Modal
      title={publishAction==='publish'?t('Công khai sản phẩm','상품 공개'):t('Gỡ công khai sản phẩm','상품 비공개 전환')}
      description={publishAction==='publish'
        ?t('Sản phẩm đạt điều kiện sẽ hiển thị ngay trên Customer Website.','조건을 충족한 상품이 고객 웹사이트에 즉시 공개됩니다.')
        :t('Sản phẩm sẽ không còn hiển thị trên Customer Website công khai.','상품이 공개 고객 웹사이트에서 숨겨집니다.')}
      close={()=>{if(!busy)setPublishAction(null);}}>
      <div className="actions">
        <button type="button" onClick={()=>setPublishAction(null)}>{t('Hủy','취소')}</button>
        <button type="button" className={publishAction==='publish'?'primary':'danger'} disabled={busy}
          onClick={()=>void togglePublication(publishAction)}>
          {publishAction==='publish'?t('Xác nhận công khai','공개 확인'):t('Xác nhận gỡ công khai','비공개 확인')}
        </button>
      </div>
    </Modal>}
  </div>;
}
