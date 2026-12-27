import {MarketPreview,MarketFields} from './MarketPricing';
import {productRegistry} from '@superez/contracts/marketplace';
import {TierPicker} from './TierPicker';
import {ProductEditorHeader,ProductEditorNavigation,useUnsavedProductWarning} from './ProductEditorLayout';
import {WebsiteChannels,WebsiteChecks} from './WebsiteControls';
import {MediaScope} from './media/mediaQuery';
import {Lifecycle} from './Lifecycle';
import {GolfEditor} from './golf/Golf';
import {HoneymoonEditor} from './Honeymoon';
import {DailyTourEditor} from './daily-tour/DailyTour';
import {MixedMediaOrder,mixedMediaItems,replaceKindOrder} from './media/MixedMediaOrder';
import {adminMediaUrl} from './MediaLibrary';
import {useEffect,useRef,useState} from 'react';

import {useQuery,useQueryClient} from '@tanstack/react-query';
import {Navigate,useLocation,useNavigate,useParams} from 'react-router-dom';
import {useSession} from '../../app/session';
import {AdminError,type AdminFieldIssue} from '../../api/client';
import {useLocale} from '../../app/locale';
import {ErrorMessage,Modal,Panel,StateView} from '../../ui/components';
import {categoryName,isEditorKind} from './model';

import {TourOverview} from './TourOverview';
import {TourContentGroups,hasInvalidEditorContent} from './TourContentGroups';
import {TourWebsiteDistribution,type TourWebsiteStatus} from './TourWebsiteDistribution';
import {TourClassificationEditor,type ClassificationFieldsState} from './TourClassificationEditor';
import {evaluateProductCompleteness,evaluateWebsiteVisibility,formatTourDuration,getDestinationLabel} from './tourOverviewModel';
import {checkPricingTierConflict,validateDurationInputs,validateGuestRange,validateProductCode,validateSlug} from './tourClassificationModel';
import {ProductContent} from './ProductContent';
import {ProductContentEditor} from './content/ProductContentEditor';
import {validateIntroSave} from './content/ContentValidation';
import {ProductMediaManager} from './media/ProductMediaManager';
import type {MediaAsset,MediaImageItem,MediaVideoItem,VideoInputFields} from './media/types';
import {TourPricingManager,TourWebsitePrice} from './TourPricingManager';
import {TourItineraryBuilder} from './itinerary/TourItineraryBuilder';
import {hydrateItinerary,resolveExpectedDayCount,validateItineraryClient} from './itinerary/tourItineraryModel';
import {PrivateTourStart} from './PrivateTourStart';
import {DuplicateTourDialog} from './DuplicateTourDialog';
import {AccommodationWorkspace} from './accommodation/AccommodationWorkspace';
import type {CatalogDraft,TourItinerary,TourPricing} from './drafts';
import {liveTourPricing} from './drafts';

function PendingTourPrice({pricing,currency}:{pricing:TourPricing;currency:'KRW'|'VND'}){
  const {t}=useLocale();
  const [settled,setSettled]=useState(pricing);
  useEffect(()=>{
    const timer=setTimeout(()=>setSettled(pricing),450);
    return ()=>clearTimeout(timer);
  },[pricing]);
  if(settled!==pricing)return <span>{t('Đang nhập…','입력 중…')}</span>;
  const value=liveTourPricing(pricing);
  if(value.mode==='tiered'&&(!value.tiers.length||value.tiers.some(tier=>!tier.amount||tier.to<tier.from))||
    value.mode==='fixed'&&!value.fixed||value.mode==='group'&&!value.groupAmount)
    return <span>{t('Chưa đủ giá','요금 입력 필요')}</span>;
  return <TourWebsitePrice pricing={pricing} currency={currency}/>;
}
import css from './products.module.css';


export function ProductEditor(){return <Lifecycle><ProductEditorContent/></Lifecycle>}
function ProductEditorContent(){
  const {category,productId}=useParams(),{api,state}=useSession();
  const query=useQuery({queryKey:['catalog-draft',state.kind==='ready'?state.identity.id:null,productId],enabled:!!category&&!!productRegistry[category]&&category!=='golf'&&category!=='honeymoon'&&category!=='daily-tours'&&Boolean(productId),
    queryFn:({signal})=>api.get<CatalogDraft>('/catalog/drafts/'+productId,'catalog_draft',signal)});
  if(category==='golf')return <GolfEditor key={productId||'new'} id={productId}/>;
  if(category==='honeymoon')return <HoneymoonEditor key={productId||'new'} id={productId}/>;
  if(category==='daily-tours')return <DailyTourEditor key={productId||'new'} id={productId}/>;
  if(!category||!productRegistry[category]||(!productId&&!isEditorKind(category)&&productRegistry[category]?.capabilities.create!=='REQUIRED'))return <Navigate to="/products" replace/>;
  if(!productId&&(category==='private-tours'||productRegistry[category]?.editor==='catalog'))return <PrivateTourStart category={category}/>;
  if(productId&&query.isPending)return <StateView kind="loading"/>;
  if(query.isError)return <div className="pad"><ErrorMessage error={query.error}/><button onClick={()=>void query.refetch()}>Thử lại</button></div>;
  if(query.data&&query.data.category!==category)return <Navigate to={'/products/'+query.data.category+'/'+query.data.id} replace/>;
  if(!Object.hasOwn(productRegistry,category))return <Navigate to="/products" replace/>;
  if(category==='accommodation')return <AccommodationWorkspace key={productId??'accommodation'} existing={query.data}/>;
  return <Editor key={productId??category} category={category} existing={query.data}/>;
}

function Editor({category,existing}:{category:CatalogDraft['category'];existing?:CatalogDraft}){
  const {t,locale}=useLocale();
  const {api,state}=useSession(),navigate=useNavigate(),cache=useQueryClient();
  const location=useLocation();
  const timed=productRegistry[category]?.capabilities.timeValidation==='REQUIRED';
  const tour=productRegistry[category]?.editor==='tour';
  const [section,setSection]=useState<string>((!tour&&(location.state?.editorSection==='program'&&!timed||location.state?.editorSection==='finance'&&!existing?.marketSale)?'general':location.state?.editorSection)||'general');
  const [record,setRecord]=useState(existing);
  const [marketSale,setMarketSale]=useState(existing?.marketSale);
  const marketDirty=JSON.stringify(marketSale)!==JSON.stringify(record?.marketSale);
  const websiteStatus=useQuery({
    queryKey:['tour-website-status',record?.id,record?.revision],
    enabled:tour&&section==='website'&&Boolean(record?.id),
    queryFn:({signal})=>api.get<TourWebsiteStatus>('/catalog/drafts/'+record?.id+'/website-status','catalog_website_status',signal),
  });
  const [videos,setVideos]=useState<MediaVideoItem[]>(()=>existing?.videos??[]);
  const [videosBaseline,setVideosBaseline]=useState<MediaVideoItem[]>(()=>existing?.videos??[]);
  const videosDirty=JSON.stringify(videos)!==JSON.stringify(videosBaseline);
  const [placements,setPlacements]=useState(()=>existing?.placements??[]);
  const [placementBaseline,setPlacementBaseline]=useState(placements);
  const placementDirty=JSON.stringify([...placements].sort())!==JSON.stringify([...placementBaseline].sort());
  const [tourStyles,setTourStyles]=useState(()=>existing?.styles??[]);
  const [styleBaseline,setStyleBaseline]=useState(tourStyles);
  const stylesDirty=JSON.stringify([...tourStyles].sort())!==JSON.stringify([...styleBaseline].sort());
  const [additionalDestinations,setAdditionalDestinations]=useState<string[]>(()=>existing?.additionalDestinations??[]);
  const [additionalDestinationsBaseline,setAdditionalDestinationsBaseline]=useState<string[]>(additionalDestinations);
  const additionalDestinationsDirty=JSON.stringify([...additionalDestinations].sort())!==JSON.stringify([...additionalDestinationsBaseline].sort());
  const [gallery,setGallery]=useState<MediaImageItem[]>(()=>existing?.gallery??[]);
  const [galleryBaseline,setGalleryBaseline]=useState<MediaImageItem[]>(()=>existing?.gallery??[]);
  const galleryDirty=JSON.stringify(gallery)!==JSON.stringify(galleryBaseline);
  const [albumOrder,setAlbumOrder]=useState<string[]>();
  const album=mixedMediaItems(albumOrder??record?.mediaOrder,gallery,videos);
  const albumChanged=albumOrder!==undefined;
  const reorderAlbum=(ids:string[])=>{
    const positions=new Map(ids.map((id,index)=>[id,index]));
    const compare=(left:{id:string},right:{id:string})=>positions.get(left.id)!-positions.get(right.id)!;
    setAlbumOrder(ids);
    setGallery([...gallery].sort(compare));
    setVideos([...videos].sort(compare));
  };
  const changeGallery=(next:MediaImageItem[])=>{
    setAlbumOrder(replaceKindOrder(album,'image',next));
    setGallery(next);
  };
  const changeVideos=(next:MediaVideoItem[])=>{
    setAlbumOrder(replaceKindOrder(album,'video',next));
    setVideos(next);
  };
  const [coverChoice,setCoverChoice]=useState<{mediaId?:string;assetId?:string;url:string}|null>();
  const [mediaUploads,setMediaUploads]=useState(0);
  const [pricing,setPricing]=useState<TourPricing>(()=>existing?.pricing??{
    mode:existing?.priceMode==='fixed'?(existing?.priceUnit==='group'?'group':'fixed'):'quote-only',currency:existing?.priceCurrency??'KRW',
    minGuests:null,maxGuests:null,fixed:existing?.priceMode==='fixed'&&existing?.priceUnit!=='group'?existing.priceAmount??null:null,
    groupAmount:existing?.priceMode==='fixed'&&existing?.priceUnit==='group'?existing.priceAmount??null:null,tiers:[],
  });
  const [pricingBaseline,setPricingBaseline]=useState(pricing);
  const [modeChosen,chooseMode]=useState(false);
  const needsMode=tour&&!record?.pricing&&!record?.priceMode;
  const pricingDirty=(needsMode&&modeChosen)||JSON.stringify(pricing)!==JSON.stringify(pricingBaseline);
  const unconfigured=needsMode&&!pricingDirty;
  const [content,setContent]=useState(()=>existing?.content??[]);
  const [contentBaseline,setContentBaseline]=useState(()=>JSON.stringify(content));
  const [itinerary,setItinerary]=useState<TourItinerary>(()=>hydrateItinerary(existing?.itinerary,tour?existing?.content:[],existing?.serviceFormat,existing?.durationMinutes));
  const [itineraryBaseline,setItineraryBaseline]=useState(()=>JSON.stringify(itinerary));
  const [itineraryClientIssues,setItineraryClientIssues]=useState<AdminFieldIssue[]>([]);
  const [preview,setPreview]=useState(false);
  const [fields,setFields]=useState<ClassificationFieldsState>(()=>({
    productTier:existing?.productTier,slug:existing?.slug??('tour-'+crypto.randomUUID()),destination:existing?.destination??'',nameKo:existing?.nameKo??'',nameVi:existing?.nameVi??'',
    summaryKo:existing?.summaryKo??'',summaryVi:existing?.summaryVi??'',
    overviewKo:existing?.overviewKo??'',overviewVi:existing?.overviewVi??'',
    serviceFormat:existing?.serviceFormat??'',durationMinutes:existing?.durationMinutes?.toString()??'',
    durationNights:existing?.durationNights!=null?String(existing.durationNights):'',
    serviceMode:existing?.serviceMode??'',
    productCode:existing?.productCode??'',
  }));
  const [baseline,setBaseline]=useState(()=>JSON.stringify(fields));
  const [validationMessage,setValidationMessage]=useState<string|null>(null);
  const [introIssues,setIntroIssues]=useState<Record<string,string>>();
  const [busy,setBusy]=useState(false),[error,setError]=useState<unknown>(null),[saved,setSaved]=useState(false),[archive,setArchive]=useState(false);
  const pendingWrite=useRef(false);
  const retryDeadline=useRef(0);
  const [retrySeconds,setRetrySeconds]=useState(0);
  const pricingIssues=error instanceof AdminError?error.fields.filter(field=>field.path==='pricing'||field.path.startsWith('pricing.')):[];
  const itineraryIssues=itineraryClientIssues.length?itineraryClientIssues:(error instanceof AdminError?error.fields.filter(field=>field.path==='itinerary'||field.path.startsWith('itinerary.')):[]);
  const [duplicating,setDuplicating]=useState(false);
  const [publishAction,setPublishAction]=useState<'publish'|'unpublish'|null>(null);

  const contentDirty=contentBaseline!==JSON.stringify(content);
  const itineraryDirty=itineraryBaseline!==JSON.stringify(itinerary);
  const dirty=marketDirty||baseline!==JSON.stringify(fields)||contentDirty||itineraryDirty||pricingDirty||coverChoice!==undefined||albumChanged||galleryDirty||videosDirty||placementDirty||stylesDirty||additionalDestinationsDirty;
  const locked=busy||record?.publication==='archived';
  const saveBlocked=locked||mediaUploads>0||retrySeconds>0;
  const expectedDays=resolveExpectedDayCount(fields.serviceFormat,fields.durationMinutes);
  const itineraryExceedsDuration=expectedDays!==null&&itinerary.days.length>expectedDays;
  const coolingDown=retrySeconds>0;
  useEffect(()=>{
    if(!coolingDown)return;
    const tick=window.setInterval(()=>setRetrySeconds(Math.max(0,Math.ceil((retryDeadline.current-Date.now())/1000))),500);
    return ()=>window.clearInterval(tick);
  },[coolingDown]);
  function startWrite(){
    if(pendingWrite.current||Date.now()<retryDeadline.current)return false;
    pendingWrite.current=true;
    setBusy(true);setError(null);setSaved(false);
    return true;
  }
  function finishWrite(){
    pendingWrite.current=false;
    setBusy(false);
  }
  function handleWriteError(cause:unknown){
    setError(cause);
    if(!(cause instanceof AdminError))return;
    if(cause.status===429){
      const seconds=Math.max(1,Math.ceil(cause.retryAfter??60));
      retryDeadline.current=Date.now()+seconds*1000;
      setRetrySeconds(seconds);
    }
    if(!tour)return;
    if(cause.fields.some(field=>['durationMinutes','durationNights','pricing.minGuests','pricing.maxGuests'].includes(field.path)))setSection('classification');
    else if(cause.fields.some(field=>field.path==='pricing'||field.path.startsWith('pricing.')))setSection('finance');
    else if(cause.fields.some(field=>field.path==='itinerary'||field.path.startsWith('itinerary.')))setSection('program');
    showIntroIssues(cause.fields);
  }
  function showIntroIssues(issues:AdminFieldIssue[]){
    const mapped:Record<string,string>={};
    for(const {path,code} of issues){
      if(/^(name|summary|overview)(Vi|Ko)$/.test(path))mapped[path]=code;
      const highlight=/^content\.(\d+)\.(bodyVi|bodyKo)$/.exec(path);
      if(!highlight)continue;
      const item=content[Number(highlight[1])];
      if(item?.kind==='highlight')mapped[item.id+'.'+highlight[2]]=code;
    }
    if(!Object.keys(mapped).length)return false;
    setIntroIssues(mapped);
    setSection('intro');
    return true;
  }
  useUnsavedProductWarning(dirty);
  async function persist(archiving=false,publishNow=false){
    if(saveBlocked||pendingWrite.current)return;
    setValidationMessage(null);
    setIntroIssues(undefined);
    setItineraryClientIssues([]);
    if(!archiving&&(section==='intro'||contentDirty)&&showIntroIssues(validateIntroSave(fields,content)))return;
    if(!archiving&&contentDirty){
      const invalidServices=hasInvalidEditorContent(content.filter(item=>item.kind==='included'||item.kind==='excluded'));
      const invalidPolicies=hasInvalidEditorContent(content.filter(item=>item.kind==='policy'||item.kind==='faq'));
      if(invalidServices||invalidPolicies){
        setSection(invalidServices?'services':'policy');
        setValidationMessage(t('Bổ sung các ô VI/KO được đánh dấu trước khi lưu.','저장하기 전에 표시된 베트남어/한국어 항목을 입력하세요.'));
        return;
      }
    }
    if(!archiving&&timed&&itineraryDirty){
      const issues=validateItineraryClient(itinerary.days);
      if(issues.length){setItineraryClientIssues(issues);setSection('program');return;}
    }
    if(!archiving&&tour){
      if(fields.invalidDayDuration){setSection('classification');return;}
      const slugCheck=validateSlug(fields.slug);
      if(!slugCheck.valid){setValidationMessage(t(slugCheck.errorVi!,slugCheck.errorKo!));setSection('classification');return;}

      const durCheck=validateDurationInputs(fields.serviceFormat,fields.durationMinutes,fields.durationNights);
      if(!durCheck.valid){setValidationMessage(t(durCheck.errorVi!,durCheck.errorKo!));setSection('classification');return;}
      const guestCheck=validateGuestRange(pricing.minGuests,pricing.maxGuests);
      if(!guestCheck.valid){setValidationMessage(t(guestCheck.errorVi!,guestCheck.errorKo!));setSection('classification');return;}
      const tierConflict=checkPricingTierConflict(pricing,pricing.minGuests,pricing.maxGuests);
      if(pricingDirty&&tierConflict.outOfBoundsCount>0){
        setValidationMessage(t('Có bậc giá nằm ngoài quy mô đoàn. Điều chỉnh khoảng khách tại Quản lý giá.',
          '인원 범위를 벗어난 요금 구간이 있습니다. 가격 관리에서 인원 구간을 수정하세요.'));
        setSection('finance');
        return;
      }
    }
    if(!startWrite())return;
    try{
      const normalizedFormat=fields.serviceFormat||null;
      const normalizedMinutes=normalizedFormat==='flexible'?null:(fields.durationMinutes?Number(fields.durationMinutes):null);
      const normalizedNights=normalizedFormat==='multi-day'?(fields.durationNights.trim()?Number(fields.durationNights):null):null;
      const body={productTier:fields.productTier,slug:fields.slug.trim(),destination:fields.destination,nameKo:fields.nameKo.trim()||null,
        nameVi:fields.nameVi.trim()||null,summaryKo:fields.summaryKo.trim()||null,summaryVi:fields.summaryVi.trim()||null,
        overviewKo:fields.overviewKo.trim()||null,overviewVi:fields.overviewVi.trim()||null,
        ...(category==='private-tours'?{serviceFormat:normalizedFormat,durationMinutes:normalizedMinutes,
          durationNights:normalizedNights,serviceMode:fields.serviceMode||null}:{})};
      const result=archiving&&record
        ? await api.write<CatalogDraft>('/catalog/drafts/'+record.id+'/archive','catalog_draft',{revision:record.revision})
        : record
          ? await api.write<CatalogDraft>('/catalog/drafts/'+record.id,'catalog_draft',
            {...body,revision:record.revision,...(publishNow?{publishNow:true}:{}),...(contentDirty?{content}:{}),...(itineraryDirty?{itinerary}:{}),...(pricingDirty?{pricing}:{}),...(marketDirty?{marketSale}:{}),
              ...(coverChoice?.mediaId?{coverMediaId:coverChoice.mediaId}:{}),
              ...(coverChoice?.assetId&&!coverChoice.mediaId?{coverAssetId:coverChoice.assetId}:{}),
              ...(coverChoice===null?{clearCover:true}:{}),
              ...(albumChanged||galleryDirty||videosDirty||coverChoice!==undefined?{mediaOrder:album.map(item=>item.key)}:{}),
              ...(galleryDirty?{galleryEdit:gallery.filter(image=>!image.isPendingAttach).map(({id,altKo,altVi,captionKo,captionVi,replaceAssetId})=>({
                id,altKo,altVi,captionKo:captionKo?.trim()||null,captionVi:captionVi?.trim()||null,
                ...(replaceAssetId?{replaceAssetId}:{}),
              }))}:{}),
              ...(videosDirty?{videoEdit:videos.filter(video=>!video.isPendingAdd).map(({id,altKo,altVi,url,assetId})=>({
                id,altKo,altVi,...(assetId?{assetId}:{url}),
              }))}:{}),
              ...(placementDirty?{placements}:{}),...(stylesDirty?{styles:tourStyles}:{}),
              ...(additionalDestinationsDirty?{additionalDestinations}:{}),
              ...(videosDirty?{addVideos:videos.filter(video=>video.isPendingAdd).map(({url,assetId,altVi,altKo})=>({
                ...(assetId?{assetId}:{url}),titleVi:altVi,titleKo:altKo,
              }))}:{}),
              ...(gallery.some(image=>image.isPendingAttach)?{
                attachAssetIds:gallery.filter(image=>image.isPendingAttach).map(image=>image.assetId!),
              }:{})},{method:'PATCH'})
          : await api.write<CatalogDraft>('/catalog/drafts','catalog_draft',{...body,category});
      const syncedFields={productTier:result.data.productTier,
        slug:result.data.slug,destination:result.data.destination,nameKo:result.data.nameKo??'',nameVi:result.data.nameVi??'',
        summaryKo:result.data.summaryKo??'',summaryVi:result.data.summaryVi??'',
        overviewKo:result.data.overviewKo??'',overviewVi:result.data.overviewVi??'',
        serviceFormat:result.data.serviceFormat??'',durationMinutes:result.data.durationMinutes?.toString()??'',
        durationNights:result.data.durationNights!=null?String(result.data.durationNights):'',
        serviceMode:result.data.serviceMode??'',productCode:result.data.productCode??'',
      };
      setMarketSale(result.data.marketSale);setRecord(result.data);setFields(syncedFields);setBaseline(JSON.stringify(syncedFields));setSaved(true);setArchive(false);
      const savedContent=result.data.content??content;
      setContent(savedContent);
      setContentBaseline(JSON.stringify(savedContent));
      const savedItinerary=result.data.itinerary??(itineraryDirty?itinerary:hydrateItinerary(undefined,savedContent,syncedFields.serviceFormat,syncedFields.durationMinutes));
      setItinerary(savedItinerary);
      setItineraryBaseline(JSON.stringify(savedItinerary));
      const savedPricing=result.data.pricing??pricing;
      setPricing(savedPricing);
      setPricingBaseline(savedPricing);
      chooseMode(false);
      setPlacementBaseline(placements);
      setStyleBaseline(tourStyles);
      const savedAdditional=result.data.additionalDestinations??additionalDestinations;
      setAdditionalDestinations(savedAdditional);setAdditionalDestinationsBaseline(savedAdditional);
      setCoverChoice(undefined);
      setAlbumOrder(undefined);
      const savedGallery=result.data.gallery??[];
      setGallery(savedGallery);setGalleryBaseline(savedGallery);
      const savedVideos=result.data.videos??[];
      setVideos(savedVideos);setVideosBaseline(savedVideos);
      cache.setQueryData(['catalog-draft',state.kind==='ready'?state.identity.id:null,result.data.id],result.data);
      void cache.invalidateQueries({queryKey:['catalog-drafts']});
      void cache.invalidateQueries({queryKey:['catalog-inventory']});
      if(!record)navigate('/products/'+category+'/'+result.data.id,{replace:true});
    }catch(e){
      handleWriteError(e);setArchive(false);
    }
    finally{finishWrite();}
  }
  async function togglePublication(action:'publish'|'unpublish'|'pause'|'resume'){
    if(!record||saveBlocked||dirty)return;
    if(action==='publish'&&tour&&itineraryExceedsDuration){
      setPublishAction(null);setSection('program');
      setValidationMessage(t('Lịch trình vượt thời lượng. Xử lý các ngày vượt trước khi công khai.','일정이 투어 기간을 초과합니다. 초과 일차를 정리한 뒤 공개하세요.'));
      return;
    }
    if(!startWrite())return;
    try{
      const sales=action==='resume'||action==='pause';
      const endpoint='/catalog/products/'+record.id+'/'+(sales?'sales':action);
      const result=await api.write<CatalogDraft>(endpoint,'catalog_draft',{revision:record.revision,...(sales?{active:action==='resume'}:{})});
      setMarketSale(result.data.marketSale);setRecord(result.data);setPublishAction(null);setSaved(true);
      cache.setQueryData(['catalog-draft',state.kind==='ready'?state.identity.id:null,result.data.id],result.data);
      void cache.invalidateQueries({queryKey:['catalog-drafts']});
      void cache.invalidateQueries({queryKey:['catalog-inventory']});
    }catch(e){handleWriteError(e);setPublishAction(null);}
    finally{finishWrite();}
  }
  const overviewCover=coverChoice===null?null:coverChoice?.url??record?.coverUrl;
  const handleAttachAssets=(assets:MediaAsset[])=>{
    setGallery(prev=>{
      const next=[...prev];
      for(const asset of assets){
        const url='/api/v1/catalog/media/'+asset.id;
        if(next.some(image=>image.assetId===asset.id||image.url===url))continue;
        next.push({...asset,id:'pending-asset-'+asset.id,url,altKo:asset.altKo||asset.filename,altVi:asset.altVi||asset.filename,assetId:asset.id,isPendingAttach:true});
      }
      return next;
    });
  };
  const handleAddVideo=(video:VideoInputFields)=>{
    setVideos(prev=>[...prev,{
      id:crypto.randomUUID(),url:video.assetId?'/api/v1/catalog/media/'+video.assetId:video.url!,
      altKo:video.titleKo,altVi:video.titleVi,assetId:video.assetId,filename:video.filename,mime:video.mime,isPendingAdd:true,
    }]);
  };
  const structuredDays=itinerary.days.filter(day=>day.titleVi.trim()&&day.titleKo.trim()).length;
  const overview=<TourOverview structuredDays={structuredDays} itineraryExceedsDuration={itineraryExceedsDuration} cover={overviewCover} gallery={gallery} videos={videos}
    pricing={pricing} pricingDirty={pricingDirty} hasSavedPricing={Boolean(record?.pricing)}
    priceAmount={record?.priceAmount} priceCurrency={record?.priceCurrency} priceMode={record?.priceMode} priceUnit={record?.priceUnit}
    fields={fields} additionalDestinations={additionalDestinations} styles={tourStyles} contentItems={content} placements={placements}
    publication={record?.publication??'draft'} salesStatus={record?.salesStatus} open={setSection}/>;
  function openWebsiteIssue(key:string){
    if(['cover','cover-alt','media'].includes(key)||key.startsWith('gallery'))setSection('media');
    else if(['pricing.minGuests','pricing.maxGuests'].includes(key))setSection('classification');
    else if(key.startsWith('pricing.')||key==='marketSale')setSection('finance');
    else if(key==='destination'||key.startsWith('duration')||key==='slug')setSection('classification');
    else if(key==='pricing'&&(tour||marketSale))setSection('finance');
    else if(key.startsWith('itinerary')&&timed)setSection('program');
    else setSection('intro');
  }
  const readinessInput={
    serviceFormat:fields.serviceFormat,durationMinutes:fields.durationMinutes,fields,cover:overviewCover,gallery,
    pricing,pricingDirty,hasSavedPricing:Boolean(record?.pricing),savedPriceMode:record?.priceMode,
    savedPriceAmount:record?.priceAmount,contentItems:content,structuredDays,itineraryExceedsDuration,
  };
  const visibility=record&&evaluateWebsiteVisibility({...readinessInput,publication:record.publication,salesStatus:record.salesStatus,placements,hasStructuredItinerary:structuredDays>0});
  const allSections=[
    ['general','Tổng quan','개요'],['classification','Thông tin & phân loại','정보 및 분류'],
    ['finance','Quản lý giá','가격 관리'],['media','Hình ảnh & Video','이미지 및 영상'],['intro','Nội dung giới thiệu','소개 콘텐츠'],
    ['serviceDetails','Thông tin dịch vụ','서비스 정보'],['program','Lịch trình','일정'],['services','Bao gồm / Không gồm','포함 / 불포함'],
    ['policy','Chính sách & FAQ','정책 및 FAQ'],['website','Hiển thị website','웹사이트 표시'],
  ] as const;
  const sections=allSections.filter(([key])=>key==='serviceDetails'?!tour:tour||key==='program'&&timed||key==='finance'&&marketSale||!['program','finance'].includes(key));
  const durationIssue=tour?validateDurationInputs(fields.serviceFormat,fields.durationMinutes,fields.durationNights).field:undefined;
  const guestIssue=tour?validateGuestRange(pricing.minGuests,pricing.maxGuests).field:undefined;
  const activeSection=sections.find(([id])=>id===section);
  return <MediaScope.Provider value={{destination:fields.destination,category:category,ids:[...gallery,...videos].map(x=>x.assetId||x.url.match(/[a-f0-9]{64}/)?.[0]||'')}}><div className={css.tourWorkspace}>
    <ProductEditorHeader searchName={fields.nameVi||fields.nameKo} reuse={{items:content,append:items=>setContent([...content,...items])}} openIssue={openWebsiteIssue}
      issues={[...(!fields.nameKo.trim()||!fields.nameVi.trim()?['name']:[]),
        ...(!fields.summaryKo.trim()||!fields.summaryVi.trim()?['summary']:[]),
        ...(!fields.overviewKo.trim()||!fields.overviewVi.trim()?['overview']:[]),
        ...(!fields.destination?['destination']:[]),
        ...(durationIssue?[durationIssue]:[]),...(guestIssue?['pricing.'+guestIssue]:[]),
        ...itineraryIssues.map(field=>field.path),...Object.keys(introIssues??{}),
        ...(!overviewCover?['cover']:[]),...(!dirty?websiteStatus.data?.issues??[]:[])]}
      draftValues={{fields,marketSale,content,itinerary,pricing,modeChosen,coverChoice,albumOrder,gallery,videos,placements,tourStyles,additionalDestinations}} restoreDraft={raw=>{
      const values=JSON.parse(raw);
      setFields(values.fields);
      setMarketSale(values.marketSale);
      setContent(values.content);
      setItinerary(values.itinerary);
      setPricing(values.pricing);
      chooseMode(Boolean(values.modeChosen));
      setCoverChoice(values.coverChoice);
      setAlbumOrder(values.albumOrder);
      setGallery(values.gallery);
      setVideos(values.videos);
      setPlacements(values.placements);
      setTourStyles(values.tourStyles);
      setAdditionalDestinations(values.additionalDestinations);
    }} saving={busy} saveError={error}
    home={'/products/'+category} listState={location.state}
      title={t(fields.nameVi||fields.nameKo,fields.nameKo||fields.nameVi)||categoryName(category)}
      archive={tour?()=>setArchive(true):undefined} publishDisabled={tour&&!visibility?.isEligibleToPublish}
      record={{...record,productTier:fields.productTier}} dirty={dirty} disabled={saveBlocked} inquiry={tour?pricing.mode==='quote-only':record?.priceMode==='quote-only'||!productRegistry[category].priced}
      preview={record?()=>setPreview(true):undefined}
      save={()=>document.querySelector<HTMLFormElement>('#product-editor-form')?.requestSubmit()}
      extra={record&&record.publication!=='archived'&&<button type="button" disabled={busy||dirty}
        onClick={()=>setDuplicating(true)}>{t('Nhân bản sản phẩm','상품 복제')}</button>}
      onAction={record?action=>{
        if(action==='hide')setPublishAction('unpublish');
        else if(action==='publish'&&dirty)void persist(false,true);
        else void togglePublication(action);
      }:undefined}/>
    {error instanceof AdminError&&error.status===429&&<p role="alert" className={css.error}>
      {retrySeconds>0?t(`Bạn có thể thử lưu lại sau ${retrySeconds} giây. Dữ liệu đang nhập được giữ nguyên.`,
        `${retrySeconds}초 후 다시 저장할 수 있습니다. 입력한 내용은 유지됩니다.`):
        t('Bạn có thể thử lưu lại. Dữ liệu đang nhập được giữ nguyên.','다시 저장할 수 있습니다. 입력한 내용은 유지됩니다.')}
    </p>}
    <div className="pe-layout">
    <ProductEditorNavigation customer={{category,record,days:itinerary.days.map(day=>({id:day.id,title:{vi:day.titleVi,ko:day.titleKo},
        summary:{vi:day.overviewVi,ko:day.overviewKo},activities:day.activities.map(a=>({id:a.id,time:a.startTime,end:a.endTime,description:{vi:a.descriptionVi,ko:a.descriptionKo},title:{vi:a.titleVi,ko:a.titleKo}}))})),name:{vi:fields.nameVi,ko:fields.nameKo},summary:{vi:fields.summaryVi,ko:fields.summaryKo},overview:{vi:fields.overviewVi,ko:fields.overviewKo},
      cover:overviewCover?adminMediaUrl(overviewCover):null,detail:tour&&pricing.mode==='quote-only'?lang=>unconfigured?(lang==='vi'?'Chưa chọn cách tính giá':'요금 방식 미선택'):(lang==='vi'?'Liên hệ tư vấn':'상담 문의'):undefined,
      price:tour?(pricing.mode==='quote-only'||guestIssue?undefined:currency=><PendingTourPrice pricing={pricing} currency={currency}/>):marketSale?currency=><MarketPreview currency={currency} values={[marketSale]}/>:undefined}} labels={sections.map(([,vi,ko])=>t(vi,ko))}
      active={sections.findIndex(([key])=>key===section)} select={i=>setSection(sections[i][0])}
      warnings={!tour?sections.flatMap(([key],i)=>key==='intro'&&(!fields.nameVi||!fields.nameKo)||key==='media'&&!overviewCover||key==='program'&&itineraryIssues.length?[i]:[]):[!fields.nameVi||!fields.nameKo||validationMessage?1:-1,unconfigured||pricingIssues.length?2:-1,
        !overviewCover?3:-1,
        !fields.summaryVi.trim()||!fields.summaryKo.trim()||!fields.overviewVi.trim()||!fields.overviewKo.trim()||introIssues&&Object.keys(introIssues).length?4:-1,
        itineraryIssues.length||itineraryExceedsDuration||(!structuredDays&&!content.some(item=>item.kind==='section'))?5:-1]}/>
    <div className={css.editorMain}>
    <Panel title={activeSection?t(activeSection[1],activeSection[2]):t('Thông tin sản phẩm','상품 정보')}>
      {record?.coverUrl&&!tour&&section==='general'&&
        <img src={adminMediaUrl(record.coverUrl)} alt={t('Ảnh đại diện','대표 이미지')} width="240" loading="lazy"/>}
      <form id="product-editor-form" className="pad" onInvalidCapture={event=>{
        let panel=event.target instanceof HTMLElement?event.target.closest('details'):null;
        if(panel instanceof HTMLDetailsElement)panel.open=true;
      }} onSubmit={event=>{event.preventDefault();void persist();}}>
        {section==='classification'&&<TierPicker value={fields.productTier} onChange={productTier=>setFields(prev=>({...prev,productTier}))}/>}
        {tour&&section==='classification'&&<TourClassificationEditor
          productId={record?.id}
          hasBeenPublished={Boolean(record?.hasBeenPublished)}
          fields={fields}
          initialFields={{slug:record?.slug??'',serviceFormat:record?.serviceFormat??'',durationMinutes:record?.durationMinutes?.toString()??''}}
          additionalDestinations={additionalDestinations}
          styles={tourStyles}
          pricing={pricing}
          itineraryCount={itinerary.days.length||content.filter(item=>item.kind==='section').length}
          locked={locked}
          onFieldsChange={patch=>{setValidationMessage(null);setFields(prev=>({...prev,...patch}));}}
          onAdditionalDestinationsChange={setAdditionalDestinations}
          onStylesChange={setTourStyles}
          onPricingBoundsChange={patch=>{setValidationMessage(null);setPricing(prev=>({...prev,...patch}));}}
          openFinance={()=>setSection('finance')}
          openProgram={()=>setSection('program')}
        />}
        {!tour&&section==='general'&&record&&<>
          <h2>{fields.nameKo||fields.nameVi}</h2><p>{fields.nameVi}</p>
          <p>{getDestinationLabel(fields.destination,locale)}</p>
          <p>{fields.summaryKo}</p><p>{fields.summaryVi}</p>
          <WebsiteChecks record={record} dirty={dirty} open={openWebsiteIssue}/>
        </>}
        {!tour&&section==='classification'&&<p>{t('Điểm đến','여행지')} · {getDestinationLabel(fields.destination,locale)}</p>}
        {!tour&&section==='website'&&record&&<>
          <WebsiteChannels value={placements} change={setPlacements} locked={locked}/>
          <WebsiteChecks record={record} dirty={dirty} open={openWebsiteIssue}/>
        </>}
        {tour&&section==='general'&&overview}
        {tour&&section==='website'&&record&&<TourWebsiteDistribution
          visibility={visibility!}
          completeness={evaluateProductCompleteness({...readinessInput,destination:fields.destination,styles:tourStyles,videos})}
          destination={getDestinationLabel(fields.destination,locale)} slug={record.slug} dirty={dirty}
          productId={record.id} status={websiteStatus.data} statusError={websiteStatus.isError} retry={()=>void websiteStatus.refetch()}
          placementDirty={placementDirty} locked={locked} open={setSection}
          onToggle={key=>setPlacements(placements.includes(key)?placements.filter(item=>item!==key):[...placements,key])}/>}
        {section==='intro'&&<ProductContentEditor productId={record?.id} category={category}
          fields={{nameVi:fields.nameVi,nameKo:fields.nameKo,summaryVi:fields.summaryVi,summaryKo:fields.summaryKo,overviewVi:fields.overviewVi,overviewKo:fields.overviewKo}}
          highlights={content.filter(item=>item.kind==='highlight')} locked={locked} issues={introIssues}
          onFieldsChange={patch=>setFields(prev=>({...prev,...patch}))}
          onHighlightsChange={nextHighlights=>setContent(prev=>[...nextHighlights,...prev.filter(item=>item.kind!=='highlight')])}/>}
        {!tour&&section==='finance'&&marketSale&&<fieldset disabled={locked}>
          <legend>{t('Quản lý giá','가격 관리')}</legend>
          <MarketFields value={marketSale} change={next=>setMarketSale({...next,version:marketSale.version})}/>
        </fieldset>}
        {tour&&section==='finance'&&<TourPricingManager unconfigured={unconfigured} value={pricing} issues={pricingIssues} change={next=>{
          if(needsMode)chooseMode(true);
          setPricing(next);
          if(pricingIssues.length)setError(null);
        }} locked={locked}
          durationLabel={formatTourDuration(fields.serviceFormat,fields.durationMinutes,t('vi','ko') as 'vi'|'ko',fields.durationNights)}
          openClassification={()=>setSection('classification')}/>}
        {section==='media'&&<>
          <MixedMediaOrder items={album} locked={locked} onChange={reorderAlbum}/>
          <ProductMediaManager productId={record?.id} category={category}
          gallery={gallery} videos={videos} coverUrl={overviewCover} coverRequired={record?.publication==='published'}
          coverMediaId={coverChoice?.mediaId} coverAssetId={coverChoice?.assetId}
          locked={locked} onGalleryChange={changeGallery} onVideosChange={changeVideos}
          onUploadingChange={uploading=>setMediaUploads(count=>count+(uploading?1:-1))}
          onSelectCover={setCoverChoice} onAttachAssets={handleAttachAssets} onAddVideo={handleAddVideo}/></>}
        {timed&&section==='program'&&<TourItineraryBuilder
          value={itinerary}
          onChange={next=>{setItinerary(next);if(itineraryClientIssues.length)setItineraryClientIssues([]);if(itineraryIssues.length)setError(null);}}
          serviceFormat={fields.serviceFormat}
          durationMinutes={fields.durationMinutes}
          durationNights={fields.durationNights}
          productGallery={gallery}
          locked={locked}
          issues={itineraryIssues}
          onUploadingChange={uploading=>setMediaUploads(count=>count+(uploading?1:-1))}
          openClassification={()=>setSection('classification')}
        />}
        {(section==='services'||section==='policy')&&<TourContentGroups key={section} mode={section}
          items={content} onChange={setContent} locked={locked} revealInvalid={Boolean(validationMessage)}/>}
        {record&&!tour&&section==='serviceDetails'&&<ProductContent category={category} items={content} onChange={setContent} locked={locked}
          kinds={['section']}/>}
        {validationMessage&&<p className={css.error} role="alert">{validationMessage}</p>}
        {!(error instanceof AdminError&&error.status===429)&&<ErrorMessage error={error}/>}
        {error instanceof AdminError&&error.code==='CATALOG_REVISION_CONFLICT'&&<p role="status">
          {t('Dữ liệu đang chỉnh vẫn còn. Mở sản phẩm ở tab khác để đối chiếu bản mới nhất trước khi tải lại.',
            '편집 중인 내용은 유지됩니다. 새 탭에서 최신 상품을 확인한 뒤 새로고침하세요.')}
        </p>}
        {saved&&!dirty&&<p role="status">{t('Đã lưu thay đổi.','변경 사항을 저장했습니다.')}</p>}
      </form>
    </Panel>
    </div></div>
    {duplicating&&record&&<DuplicateTourDialog source={record} listContext={location.state} close={()=>setDuplicating(false)}/>}
    {preview&&record&&<Modal title={t('Xem nội dung đã lưu','저장된 콘텐츠 미리 보기')}
      description={record.productCode||record.slug} close={()=>setPreview(false)}>
      {tour&&<section aria-label={t('Giá xem trước','미리보기 요금')}>
        <h3>{t('Giá hiển thị trên website · Cấu hình hiện tại','웹사이트 표시 가격 · 현재 설정')}</h3>
        {unconfigured?t('Chưa chọn cách tính giá','요금 방식 미선택'):pricing.mode==='quote-only'?t('Liên hệ báo giá','요금 문의'):<>
          <TourWebsitePrice pricing={pricing} currency="KRW"/>
          <TourWebsitePrice pricing={pricing} currency="VND"/>
        </>}
      </section>}
      <article lang={locale}>
        {record.coverUrl&&<img src={adminMediaUrl(record.coverUrl)} alt="" width="240"/>}
        <h3>{t(record.nameVi||'',record.nameKo||'')}</h3>
        <p>{t(record.summaryVi||'',record.summaryKo||'')}</p>
        <p>{t(record.overviewVi||'',record.overviewKo||'')}</p>
        {record.content?.map(item=><section key={item.id}><h4>{t(item.headingVi||'',item.headingKo||'')}</h4><p>{t(item.bodyVi,item.bodyKo)}</p></section>)}
      </article>
    </Modal>}
    {archive&&<Modal title={t('Lưu trữ nháp','초안 보관')} description={t('Hồ sơ vẫn được giữ trong Catalog.','상품은 카탈로그에 보관됩니다.')} close={()=>setArchive(false)}>
      <div className="actions"><button onClick={()=>setArchive(false)}>{t('Hủy','취소')}</button>
        <button className="danger" disabled={busy} onClick={()=>void persist(true)}>{t('Xác nhận','확인')}</button></div>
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
  </div></MediaScope.Provider>;
}
