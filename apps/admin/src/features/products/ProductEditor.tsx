import {adminMediaUrl} from './MediaLibrary';
import {useEffect,useState} from 'react';
import {Ellipsis} from 'lucide-react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {Link,Navigate,useLocation,useNavigate,useParams} from 'react-router-dom';
import {useSession} from '../../app/session';
import {useLocale} from '../../app/locale';
import {ErrorMessage,Heading,Modal,Panel,StateView} from '../../ui/components';
import {categoryName,destinations,isEditorKind} from './model';
import {ComingSoon} from './ProductWorkspace';
import {TourOverview,TourPlacements} from './TourOverview';
import {ProductContent} from './ProductContent';
import {ProductContentEditor} from './content/ProductContentEditor';
import {ProductMediaManager} from './media/ProductMediaManager';
import type {MediaAsset,MediaImageItem,MediaVideoItem,VideoInputFields} from './media/types';
import {TourPricingManager} from './TourPricingManager';
import {PrivateTourStart} from './PrivateTourStart';
import {DuplicateTourDialog} from './DuplicateTourDialog';
import type {CatalogDraft,TourPricing} from './drafts';
import css from './products.module.css';

const placeIds=['ha-noi','da-nang','sa-pa','ha-long','ninh-binh','hue','nha-trang','da-lat','ho-chi-minh','phu-quoc'];
const formats=[['multi-day','Nhiều ngày','여러 날'],['day','Trong ngày','당일'],['half-day','Nửa ngày','반일'],
  ['single-use','Một lần','1회'],['flexible','Linh hoạt','유연']] as const;
const styles:Record<string,[string,string]>={family:['Gia đình','가족'],couple:['Cặp đôi','커플'],wellness:['Nghỉ dưỡng','웰니스'],
  culture:['Văn hóa','문화'],outdoor:['Ngoài trời','야외'],luxury:['Cao cấp','럭셔리'],food:['Ẩm thực','미식']};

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
  const [queuedAssets,setQueuedAssets]=useState<MediaAsset[]>([]);
  const [pendingVideos,setPendingVideos]=useState<VideoInputFields[]>([]);
  const [videos,setVideos]=useState<MediaVideoItem[]>(()=>existing?.videos??[]);
  const [videosBaseline,setVideosBaseline]=useState<MediaVideoItem[]>(()=>existing?.videos??[]);
  const videosDirty=JSON.stringify(videos)!==JSON.stringify(videosBaseline);
  const [placements,setPlacements]=useState(()=>existing?.placements??[]);
  const [placementBaseline,setPlacementBaseline]=useState(placements);
  const placementDirty=JSON.stringify([...placements].sort())!==JSON.stringify([...placementBaseline].sort());
  const [tourStyles,setTourStyles]=useState(()=>existing?.styles??[]);
  const [styleBaseline,setStyleBaseline]=useState(tourStyles);
  const stylesDirty=JSON.stringify([...tourStyles].sort())!==JSON.stringify([...styleBaseline].sort());
  const [gallery,setGallery]=useState<MediaImageItem[]>(()=>existing?.gallery??[]);
  const [galleryBaseline,setGalleryBaseline]=useState<MediaImageItem[]>(()=>existing?.gallery??[]);
  const galleryDirty=JSON.stringify(gallery)!==JSON.stringify(galleryBaseline);
  const [coverChoice,setCoverChoice]=useState<{mediaId?:string;assetId?:string;url:string}>();
  const [pricing,setPricing]=useState<TourPricing>(()=>existing?.pricing??{
    mode:existing?.priceMode==='fixed'?'fixed':'quote-only',currency:existing?.priceCurrency??'KRW',
    minGuests:null,maxGuests:null,fixed:existing?.priceMode==='fixed'?existing.priceAmount??null:null,tiers:[],
  });
  const [pricingBaseline,setPricingBaseline]=useState(pricing);
  const pricingDirty=JSON.stringify(pricing)!==JSON.stringify(pricingBaseline);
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
  const [duplicating,setDuplicating]=useState(false);
  const [publishAction,setPublishAction]=useState<'publish'|'unpublish'|null>(null);
  const [actionMenu,setActionMenu]=useState(false);
  const contentDirty=contentBaseline!==JSON.stringify(content);
  const dirty=baseline!==JSON.stringify(fields)||contentDirty||pricingDirty||Boolean(coverChoice)||galleryDirty||videosDirty||placementDirty||stylesDirty||Boolean(pendingVideos.length||queuedAssets.length);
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
            {...body,revision:record.revision,...(contentDirty?{content}:{}),...(pricingDirty?{pricing}:{}),
              ...(coverChoice?.mediaId?{coverMediaId:coverChoice.mediaId}:{}),
              ...(coverChoice?.assetId&&!coverChoice.mediaId?{coverAssetId:coverChoice.assetId}:{}),
              ...(galleryDirty?{galleryEdit:gallery.map(({id,altKo,altVi,captionKo,captionVi,replaceAssetId})=>({
                id,altKo,altVi,captionKo:captionKo?.trim()||null,captionVi:captionVi?.trim()||null,
                ...(replaceAssetId?{replaceAssetId}:{}),
              }))}:{}),
              ...(videosDirty?{videoEdit:videos.map(({id,altKo,altVi,url,assetId})=>({
                id,altKo,altVi,...(assetId?{assetId}:{url}),
              }))}:{}),
              ...(placementDirty?{placements}:{}),...(stylesDirty?{styles:tourStyles}:{}),
              ...(pendingVideos.length?{addVideos:pendingVideos.map(({url,assetId,titleVi,titleKo})=>({...(assetId?{assetId}:{url}),titleVi,titleKo}))}:{}),
              ...(queuedAssets.length?{attachAssetIds:queuedAssets.map(a=>a.id)}:{})},{method:'PATCH'})
          : await api.write<CatalogDraft>('/catalog/drafts','catalog_draft',{...body,category});
      setRecord(result.data);setBaseline(JSON.stringify(fields));setSaved(true);setArchive(false);
      setContentBaseline(JSON.stringify(content));
      setPricingBaseline(pricing);
      setPlacementBaseline(placements);
      setStyleBaseline(tourStyles);
      setCoverChoice(undefined);
      setPendingVideos([]);
      setQueuedAssets([]);
      const savedGallery=result.data.gallery??[];
      setGallery(savedGallery);setGalleryBaseline(savedGallery);
      const savedVideos=result.data.videos??[];
      setVideos(savedVideos);setVideosBaseline(savedVideos);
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
  const status=record?.publication==='archived'?t('Đã lưu trữ','보관됨'):record?.publication==='published'?t('Đã công khai','공개됨'):
    record?.publication==='unpublished'?t('Đã gỡ công khai','비공개'):t('Nháp','초안');
  const actions=<>
    {record&&<button type="button" onClick={()=>setPreview(true)}>{t('Xem trước','미리 보기')}</button>}
    <button form="product-editor-form" className="primary" disabled={locked}>{busy?t('Đang lưu…','저장 중…'):
      record?.publication==='draft'?t('Lưu nháp','초안 저장'):t('Lưu thay đổi','변경 저장')}</button>
    {record&&record.publication!=='archived'&&<div className={css.editorActionMenu}>
      <button type="button" aria-label={t('Thao tác sản phẩm','상품 작업')} aria-expanded={actionMenu} onClick={()=>setActionMenu(!actionMenu)}><Ellipsis size={18}/></button>
      {actionMenu&&<div className={css.editorActions} onKeyDown={e=>{if(e.key==='Escape')setActionMenu(false);}}>
        <button type="button" disabled={busy||dirty} onClick={()=>{setActionMenu(false);setPublishAction(record.publication==='published'?'unpublish':'publish');}}>
          {record.publication==='published'?t('Gỡ công khai','비공개 전환'):t('Công khai','공개')}
        </button>
        {category==='private-tours'&&<button type="button" disabled={busy||dirty}
          onClick={()=>{setActionMenu(false);setDuplicating(true);}}>{t('Nhân bản tour','투어 복제')}</button>}
        {record.publication==='draft'&&<button type="button" disabled={busy||dirty} onClick={()=>{setActionMenu(false);setArchive(true);}}>{t('Lưu trữ sản phẩm','상품 보관')}</button>}
      </div>}
    </div>}
  </>;
  const overviewCover=coverChoice?.url??record?.coverUrl;
  const displayedGallery:MediaImageItem[]=[
    ...gallery,
    ...queuedAssets
      .filter(a=>!gallery.some(g=>g.assetId===a.id||g.url==='/api/v1/catalog/media/'+a.id))
      .map(a=>({
        id:'pending-asset-'+a.id,
        url:'/api/v1/catalog/media/'+a.id,
        altKo:a.filename,
        altVi:a.filename,
        assetId:a.id,
        filename:a.filename,
        mime:a.mime,
        bytes:a.bytes,
        width:a.width,
        height:a.height,
        isPendingAttach:true,
      })),
  ];
  const displayedVideos:MediaVideoItem[]=[
    ...videos,
    ...pendingVideos.map((v,idx)=>({
      id:'pending-video-'+idx+'-'+(v.assetId??v.url??''),
      url:v.assetId?'/api/v1/catalog/media/'+v.assetId:(v.url??''),
      altKo:v.titleKo,
      altVi:v.titleVi,
      assetId:v.assetId??null,
      filename:v.filename??null,
      mime:v.mime??null,
      isPendingAdd:true,
    })),
  ];
  const handleGalleryChange=(next:MediaImageItem[])=>{
    const nextPendingIds=new Set(next.filter(i=>i.isPendingAttach&&i.assetId).map(i=>i.assetId!));
    setQueuedAssets(prev=>prev.filter(a=>nextPendingIds.has(a.id)));
    setGallery(next.filter(i=>!i.isPendingAttach));
  };
  const handleVideosChange=(next:MediaVideoItem[])=>{
    const keptPendingKeys=new Set(next.filter(v=>v.isPendingAdd).map(v=>v.id));
    setPendingVideos(prev=>prev.filter((v,idx)=>keptPendingKeys.has('pending-video-'+idx+'-'+(v.assetId??v.url??''))));
    setVideos(next.filter(v=>!v.isPendingAdd));
  };
  const handleAttachAssets=(assets:MediaAsset[])=>{
    setQueuedAssets(prev=>{
      const map=new Map(prev.map(a=>[a.id,a]));
      for(const a of assets){
        if(!gallery.some(g=>g.assetId===a.id)&&!map.has(a.id))map.set(a.id,a);
      }
      return Array.from(map.values()).slice(0,30);
    });
  };
  const handleAddVideo=(video:VideoInputFields)=>{
    setPendingVideos(prev=>[...prev,video].slice(0,10));
  };
  const overview=<TourOverview category={category} cover={overviewCover} gallery={displayedGallery} videos={displayedVideos}
    pricing={pricing} pricingDirty={pricingDirty} hasSavedPricing={Boolean(record?.pricing)}
    priceAmount={record?.priceAmount} priceCurrency={record?.priceCurrency} priceMode={record?.priceMode}
    fields={fields} styles={tourStyles} contentItems={content} placements={placements}
    publication={record?.publication??'draft'} salesStatus={record?.salesStatus} open={setSection}/>;
  const sections=[
    ['general','Tổng quan','개요'],['classification','Thông tin & phân loại','정보 및 분류'],
    ['finance','Quản lý giá','가격 관리'],['media','Hình ảnh & Video','이미지 및 영상'],['intro','Nội dung giới thiệu','소개 콘텐츠'],
    ['program','Lịch trình','일정'],['services','Bao gồm / Không gồm','포함 / 불포함'],
    ['policy','Chính sách & FAQ','정책 및 FAQ'],['website','Hiển thị website','웹사이트 표시'],
  ] as const;
  const activeSection=sections.find(([id])=>id===section);
  return <div className={tour?css.tourWorkspace:undefined}>
    <div className={tour?css.tourHeader:undefined}>
    <Link className={css.back} to={'/products/'+category} state={tour?location.state:undefined} onClick={event=>{
      if(dirty&&!window.confirm(t('Rời trình chỉnh sửa và bỏ thay đổi chưa lưu?','저장하지 않은 변경 사항을 취소할까요?')))event.preventDefault();
    }}>{tour?t('Về danh sách tour','투어 목록으로'):'Về danh sách '+categoryName(category).toLowerCase()}</Link>
    <Heading action={tour?<div className="actions">{actions}</div>:record&&<button type="button" onClick={()=>setPreview(true)}>{t('Xem nội dung đã lưu','저장된 콘텐츠 미리 보기')}</button>}
      title={record?.nameVi||record?.nameKo||'Hồ sơ '+categoryName(category).toLowerCase()}
      subtitle={status}/>
    {tour&&dirty&&<p className="muted">{t('Thay đổi chưa lưu','저장하지 않은 변경 사항')}</p>}
    </div>
    <div className={tour?css.editorColumns:undefined}>
    {tour&&<nav className={css.editorNav} aria-label={t('Các nhóm chỉnh sửa','편집 항목')}>
      {sections.map(([key,vi,ko])=>
        <button key={key} type="button" aria-pressed={section===key} onClick={()=>setSection(key)}>{t(vi,ko)}</button>)}
    </nav>}
    <div className={tour?css.editorMain:undefined}>
    <Panel title={tour&&activeSection?t(activeSection[1],activeSection[2]):t('Thông tin sản phẩm','상품 정보')}>
      {record?.coverUrl&&!tour&&
        <img src={adminMediaUrl(record.coverUrl)} alt={t('Ảnh đại diện','대표 이미지')} width="240" loading="lazy"/>}
      <form id="product-editor-form" className="pad" onInvalidCapture={event=>{
        let panel=event.target instanceof HTMLElement?event.target.closest('details'):null;
        if(panel instanceof HTMLDetailsElement)panel.open=true;
      }} onSubmit={event=>{event.preventDefault();void persist();}}>
        {(!tour||section==='classification')&&<div className={css.fields}>
          {tour&&<>
            <label>{t('Tên tiếng Việt','베트남어 상품명')}<input maxLength={180} disabled={locked} value={fields.nameVi}
              onChange={e=>setFields({...fields,nameVi:e.target.value})}/></label>
            <label>{t('Tên tiếng Hàn','한국어 상품명')}<input maxLength={180} disabled={locked} value={fields.nameKo}
              onChange={e=>setFields({...fields,nameKo:e.target.value})}/></label>
          </>}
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
            <div className={css.wide}><fieldset className={css.placementOptions} disabled={locked}>
              <legend>{t('Phong cách du lịch','여행 스타일')}</legend>
              {Object.entries(styles).map(([key,names])=><label key={key}><input type="checkbox" checked={tourStyles.includes(key)}
                onChange={e=>setTourStyles(e.target.checked?[...tourStyles,key]:tourStyles.filter(style=>style!==key))}/>{t(...names)}</label>)}
            </fieldset></div>
            {(['minGuests','maxGuests'] as const).map(key=><label key={key}>
              {key==='minGuests'?t('Số khách tối thiểu','최소 인원'):t('Số khách tối đa','최대 인원')}
              <input type="number" min={1} max={1000} step={1} disabled={locked} value={pricing[key]??''}
                onChange={e=>setPricing({...pricing,[key]:e.target.value===''?null:Number(e.target.value)})}/>
            </label>)}
          </>}
        </div>}
        {tour&&section==='general'&&overview}
        {tour&&section==='website'&&<TourPlacements placements={placements} onPlacements={setPlacements} locked={locked}/>}
        {(!tour||section==='intro')&&<ProductContentEditor productId={record?.id} category={category}
          fields={{nameVi:fields.nameVi,nameKo:fields.nameKo,summaryVi:fields.summaryVi,summaryKo:fields.summaryKo,overviewVi:fields.overviewVi,overviewKo:fields.overviewKo}}
          highlights={content.filter(item=>item.kind==='highlight')} locked={locked}
          onFieldsChange={patch=>setFields(prev=>({...prev,...patch}))}
          onHighlightsChange={nextHighlights=>setContent(prev=>[...nextHighlights,...prev.filter(item=>item.kind!=='highlight')])}/>}
        {tour&&section==='finance'&&<TourPricingManager value={pricing} change={setPricing} locked={locked} openClassification={()=>setSection('classification')}/>}
        {((tour&&section==='media')||(!tour&&Boolean(record)))&&<ProductMediaManager productId={record?.id} category={category}
          gallery={displayedGallery} videos={displayedVideos} coverUrl={overviewCover}
          coverMediaId={coverChoice?.mediaId} coverAssetId={coverChoice?.assetId}
          locked={locked} onGalleryChange={handleGalleryChange} onVideosChange={handleVideosChange}
          onSelectCover={setCoverChoice} onAttachAssets={handleAttachAssets} onAddVideo={handleAddVideo}/>}
        {record&&(!tour||['program','services','policy'].includes(section))&&<ProductContent items={content} onChange={setContent} locked={locked}
          kinds={tour?({program:['section'],services:['included','excluded'],policy:['policy','faq']} as const)[section as 'program'|'services'|'policy']:(['included','excluded','section','policy','faq'] as const)}/>}
        <ErrorMessage error={error}/>
        {saved&&!dirty&&<p role="status">{t('Đã lưu thay đổi.','변경 사항을 저장했습니다.')}</p>}
        {!tour&&dirty&&<p className="muted">Thay đổi chưa lưu</p>}
        <div className="actions">
          {!tour&&<button className="primary" disabled={locked}>{t('Lưu thay đổi','변경 저장')}</button>}
          {!tour&&<>
          {record&&(record.publication==='draft'||record.publication==='unpublished')&&
            <button type="button" disabled={busy||dirty} onClick={()=>setPublishAction('publish')}>{t('Công khai','공개')}</button>}
          {record&&record.publication==='published'&&
            <button type="button" disabled={busy||dirty} onClick={()=>setPublishAction('unpublish')}>{t('Gỡ công khai','비공개 전환')}</button>}
          </>}
          {!tour&&record&&record.publication==='draft'&&<button type="button" disabled={busy||dirty} onClick={()=>setArchive(true)}>{t('Lưu trữ','보관')}</button>}
        </div>
      </form>
    </Panel>
    {!tour&&<ComingSoon title="Nội dung mở rộng" description="Media, bảng giá, công khai và cấu hình theo ngành hàng đang phát triển." product/>}
    </div></div>
    {duplicating&&record&&<DuplicateTourDialog source={record} listContext={location.state} close={()=>setDuplicating(false)}/>}
    {preview&&record&&<Modal title={t('Xem nội dung đã lưu','저장된 콘텐츠 미리 보기')}
      description={t('Bản đọc nội bộ tiếng Hàn.','내부 한국어 콘텐츠 보기.')} close={()=>setPreview(false)}>
      <article lang="ko">
        {record.coverUrl&&<img src={adminMediaUrl(record.coverUrl)} alt="" width="240"/>}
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
