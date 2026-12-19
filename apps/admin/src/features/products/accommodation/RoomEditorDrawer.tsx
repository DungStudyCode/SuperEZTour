import {useEffect,useMemo,useState} from 'react';
import {
  Bath,
  BedDouble,
  Check,
  Eye,
  FileText,
  Home,
  Image as ImageIcon,
  Maximize2,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  Tv,
  Users,
  Wind,
  X,
} from 'lucide-react';
import {useLocale} from '../../../app/locale';
import {Modal} from '../../../ui/components';
import {adminMediaUrl} from '../MediaLibrary';
import type {MediaAsset,VideoInputFields} from '../media/types';
import {RoomBedroomEditor} from './RoomBedroomEditor';
import {AccommodationMediaWorkspace} from './AccommodationMediaWorkspace';
import {
  AMENITY_GROUPS,
  BED_TYPES,
  ROOM_AMENITIES,
  ROOM_CATEGORIES,
  ROOM_UNIT_TYPES,
  roomAreaLabel,
  roomUnitType,
  validateRoomCapacity,
} from './roomManagerModel';
import type {AmenityGroupId,BedType,RoomCategory,RoomStatus,RoomTypeItem,UnitType} from './roomManagerModel';
import sharedCss from '../products.module.css';
import css from './RoomManager.module.css';

type DrawerTab='general'|'beds'|'amenities'|'media'|'visibility';

interface RoomEditorDrawerProps {
  initialRoom:RoomTypeItem;
  isNew:boolean;
  onSave:(room:RoomTypeItem)=>void;
  onClose:()=>void;
}

const GROUP_ICON:Record<AmenityGroupId,typeof BedDouble>={
  bedroom:BedDouble,
  bathroom:Bath,
  entertainment:Tv,
  equipment:Wind,
  'private-space':Home,
};

export function RoomEditorDrawer({initialRoom,isNew,onSave,onClose}:RoomEditorDrawerProps){
  const {t}=useLocale();
  const [tab,setTab]=useState<DrawerTab>('general');
  const [lang,setLang]=useState<'vi'|'ko'>('vi');
  const [draft,setDraft]=useState<RoomTypeItem>(()=>structuredClone(initialRoom));
  const [baseline]=useState(()=>JSON.stringify(initialRoom));
  const initialAmount=String(initialRoom.referencePrice?.amount??'');
  const initialCurrency=initialRoom.referencePrice?.currency??'KRW';
  const initialUnit=initialRoom.referencePrice?.unit??'ROOM_PER_NIGHT';
  const [priceAmount,setPriceAmount]=useState(initialAmount);
  const [priceCurrency,setPriceCurrency]=useState(initialCurrency);
  const [priceUnit,setPriceUnit]=useState(initialUnit);
  const [amenityQuery,setAmenityQuery]=useState('');
  const [highlightInput,setHighlightInput]=useState('');
  const [errorMsg,setErrorMsg]=useState<string|null>(null);
  const [confirmDiscard,setConfirmDiscard]=useState(false);

  const dirty=JSON.stringify(draft)!==baseline||priceAmount!==initialAmount||
    priceCurrency!==initialCurrency||priceUnit!==initialUnit;

  useEffect(()=>{
    const onKey=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){
        if(dirty)setConfirmDiscard(true);
        else onClose();
      }
    };
    window.addEventListener('keydown',onKey);
    return ()=>window.removeEventListener('keydown',onKey);
  },[dirty,onClose]);

  const [uploadCount,setUploadCount]=useState(0);
  const capacityErrorCode=useMemo(()=>validateRoomCapacity(draft),[draft]);

  const capacityErrorText=(code:string|null)=>{
    switch(code){
      case 'BEDS_REQUIRED': return t('Cần ít nhất 1 loại giường với số lượng ≥ 1.','최소 1개 이상의 침대 구성이 필요합니다.');
      case 'STANDARD_ADULTS_MIN': return t('Số người lớn tiêu chuẩn phải ≥ 1.','기준 성인 수는 1명 이상이어야 합니다.');
      case 'MAX_ADULTS_LT_STANDARD': return t('Số người lớn tối đa không được nhỏ hơn tiêu chuẩn.','최대 성인 수는 기준 성인 수보다 작을 수 없습니다.');
      case 'MAX_CHILDREN_NEG': return t('Số trẻ em tối đa không hợp lệ.','최대 아동 수가 유효하지 않습니다.');
      case 'MAX_GUESTS_LT_ADULTS': return t('Tổng sức chứa tối đa phải ≥ số người lớn tối đa.','총 최대 정원은 최대 성인 수 이상이어야 합니다.');
      case 'MAX_GUESTS_EXCEEDS_SUM': return t('Tổng sức chứa tối đa không vượt quá (Người lớn tối đa + Trẻ em tối đa).','총 최대 정원은 (최대 성인 + 최대 아동)을 초과할 수 없습니다.');
      default: return null;
    }
  };

  function requestClose(){
    if(dirty){setConfirmDiscard(true);return;}
    onClose();
  }

  function handleSave(){
    if(uploadCount>0)return;
    const amountText=priceAmount.trim();
    const amount=Number(amountText);
    const precision=priceCurrency==='USD'?/^\d+(?:\.\d{1,2})?$/:/^\d+$/;
    if(amountText&&(!precision.test(amountText)||amount<=0||amount>2147483647)){
      setErrorMsg(t('Nhập giá tham khảo từ trên 0 đến 2.147.483.647. KRW và VND dùng số nguyên, USD tối đa 2 chữ số thập phân.',
        '참고 가격은 0 초과 2,147,483,647 이하로 입력하세요. KRW와 VND는 정수, USD는 소수점 둘째 자리까지 입력할 수 있습니다.'));
      setTab('general');
      return;
    }
    if(!draft.nameVi.trim()){
      setErrorMsg(t('Vui lòng nhập tên hạng phòng (Tiếng Việt).','객실명(베트남어)을 입력하세요.'));
      setTab('general');
      return;
    }
    if(!draft.nameKo.trim()){
      setErrorMsg(t('Vui lòng nhập tên hạng phòng tiếng Hàn.','한국어 객실명을 입력하세요.'));
      setTab('general');
      return;
    }
    if(draft.areaSqm<=0){
      setErrorMsg(t('Diện tích phòng phải lớn hơn 0 m².','객실 면적은 0㎡보다 커야 합니다.'));
      setTab('general');
      return;
    }
    if(draft.areaSqmMax!=null&&draft.areaSqmMax<draft.areaSqm){
      setErrorMsg(t('Diện tích tối đa phải bằng hoặc lớn hơn diện tích tối thiểu.','최대 면적은 최소 면적 이상이어야 합니다.'));
      setTab('general');
      return;
    }
    if((draft.childAgeFrom==null)!==(draft.childAgeTo==null)||
      (draft.childAgeFrom!=null&&draft.childAgeTo!=null&&(draft.childAgeFrom>draft.childAgeTo||draft.maxChildren===0))){
      setErrorMsg(t('Nhập đủ khoảng tuổi hợp lệ cho phòng nhận trẻ em.','아동을 받는 객실의 유효한 연령 범위를 입력하세요.'));
      setTab('beds');
      return;
    }
    const bedrooms=draft.bedrooms??[];
    if(bedrooms.some(room=>!room.nameVi.trim()||!room.nameKo.trim()||room.configurations.some(
      config=>!config.beds.some(bed=>bed.type!=='extra-bed')||config.beds.some(bed=>bed.quantity<1||bed.quantity>50)
    ))){
      setErrorMsg(t('Mỗi phòng ngủ cần tên VI/KO và ít nhất một giường chính trong mỗi cấu hình.','침실마다 VI/KO 이름과 구성별 기본 침대가 필요합니다.'));
      setTab('beds');
      return;
    }
    if(capacityErrorCode){
      setErrorMsg(capacityErrorText(capacityErrorCode));
      setTab('beds');
      return;
    }
    setErrorMsg(null);
    const baseBeds=bedrooms.flatMap(room=>room.configurations[0].beds).flatMap(bed=>
      bed.type==='extra-bed'?[]:[{id:bed.id,type:bed.type,quantity:bed.quantity}]);
    onSave({
      ...draft,
      referencePrice:amountText?{amount,currency:priceCurrency,unit:priceUnit}:null,
      ...(bedrooms.length?{beds:baseBeds}:{}),
      unitType:roomUnitType(draft),
      nameVi:draft.nameVi.trim(),
      nameKo:draft.nameKo.trim(),
      code:draft.code.trim().toUpperCase(),
    });
  }

  const toggleAmenity=(id:string)=>{
    setDraft(prev=>({
      ...prev,
      amenities:prev.amenities.includes(id)
        ? prev.amenities.filter(x=>x!==id)
        : [...prev.amenities,id],
    }));
  };

  const addHighlight=()=>{
    const text=highlightInput.trim();
    if(!text)return;
    if(lang==='vi')setDraft(prev=>({...prev,highlightsVi:[...prev.highlightsVi,text]}));
    else setDraft(prev=>({...prev,highlightsKo:[...prev.highlightsKo,text]}));
    setHighlightInput('');
  };

  const handleAttachRoomAssets=(assets:MediaAsset[])=>{
    if(!assets.length)return;
    setDraft(prev=>{
      const next=[...prev.gallery];
      for(const a of assets){
        if(next.some(i=>i.assetId===a.id))continue;
        next.push({
          id:'room-img-'+a.id,
          url:'/api/v1/catalog/media/'+a.id,
          altVi:a.altVi||a.filename,
          altKo:a.altKo||a.filename,
          assetId:a.id,
          filename:a.filename,
          mime:a.mime,
          bytes:a.bytes,
          width:a.width,
          height:a.height,
          isPendingAttach:true,
        });
      }
      const cover=next.find(item=>item.id===prev.coverMediaId||item.url===prev.coverUrl)??next[0];
      return {...prev,gallery:next,coverUrl:cover?.url??null,coverMediaId:cover?.id??null};
    });
  };

  const handleAddRoomVideo=(input:VideoInputFields)=>{
    setDraft(prev=>({
      ...prev,
      videos:[
        ...prev.videos,
        {
          id:'room-vid-'+crypto.randomUUID(),
          url:input.assetId?'/api/v1/catalog/media/'+input.assetId:(input.url??''),
          altVi:input.titleVi||t('Video hạng phòng','객실 동영상'),
          altKo:input.titleKo||input.titleVi||'객실 동영상',
          assetId:input.assetId??null,
          filename:input.filename??null,
          mime:input.mime??null,
          isPendingAdd:true,
        },
      ],
    }));
  };

  const tabs:{id:DrawerTab;label:string;icon:typeof FileText}[]=[
    {id:'general',label:t('Thông tin chung','기본 정보'),icon:FileText},
    {id:'beds',label:t('Giường & sức chứa','침대 및 정원'),icon:BedDouble},
    {id:'amenities',label:t('Tiện nghi phòng','객실 편의시설'),icon:Sparkles},
    {id:'media',label:t('Hình ảnh & Video','이미지 및 동영상'),icon:ImageIcon},
    {id:'visibility',label:t('Hiển thị','노출 설정'),icon:Eye},
  ];

  const bedSummary=draft.beds.map(b=>{
    const found=BED_TYPES.find(([id])=>id===b.type);
    return `${b.quantity} ${found?t(found[1],found[2]):b.type}`;
  }).join(' + ');

  const currentHighlights=lang==='vi'?draft.highlightsVi:draft.highlightsKo;
  const qNorm=amenityQuery.trim().toLowerCase();

  return (
    <div
      className={css.drawerBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label={isNew?t('Thêm hạng phòng','객실 유형 추가'):t('Chỉnh sửa hạng phòng','객실 유형 수정')}
      onMouseDown={e=>{if(e.target===e.currentTarget)requestClose();}}
    >
      <div className={css.drawer}>
        <header className={css.drawerHeader}>
          <div>
            <h3>{isNew?t('Thêm hạng phòng mới','새 객실 유형 추가'):(draft.nameVi||draft.nameKo||t('Chỉnh sửa hạng phòng','객실 유형 수정'))}</h3>
            <p className={css.drawerSub}>
              {t('Áp dụng hạng phòng, sau đó lưu hồ sơ Lưu trú.','객실을 적용한 다음 숙소 변경 사항을 저장하세요.')}
            </p>
          </div>
          <button type="button" className={css.closeBtn} aria-label={t('Đóng','닫기')} onClick={requestClose}>
            <X size={17}/>
          </button>
        </header>

        <div className={css.drawerTabs} role="tablist">
          {tabs.map(item=>{
            const Icon=item.icon;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                className={css.drawerTab}
                aria-selected={tab===item.id}
                onClick={()=>setTab(item.id)}
              >
                <Icon size={14}/> {item.label}
              </button>
            );
          })}
        </div>

        <div className={css.drawerBody}>
          {errorMsg&&<div className={css.errorBox}>{errorMsg}</div>}

          {/* TAB 1: Thông tin chung */}
          {tab==='general'&&<>
            <div className={css.langToggle} role="group" aria-label={t('Ngôn ngữ nội dung','콘텐츠 언어')}>
              <button type="button" aria-pressed={lang==='vi'} onClick={()=>setLang('vi')}>Tiếng Việt</button>
              <button type="button" aria-pressed={lang==='ko'} onClick={()=>setLang('ko')}>한국어</button>
            </div>

            <div className={css.grid2}>
              <label className={css.field}>
                {lang==='vi'?t('Tên hạng phòng (VI) *','객실명 (VI) *'):t('Tên hạng phòng (KO)','객실명 (KO)')}
                <input
                  value={lang==='vi'?draft.nameVi:draft.nameKo}
                  placeholder={lang==='vi'?'VD: Deluxe Ocean Twin':'예: 디럭스 오션 트윈'}
                  onChange={e=>setDraft(prev=>lang==='vi'?{...prev,nameVi:e.target.value}:{...prev,nameKo:e.target.value})}
                />
              </label>
              <label className={css.field}>
                {t('Mã hạng phòng','객실 코드')}
                <input
                  value={draft.code}
                  placeholder="DLX-T"
                  onChange={e=>setDraft(prev=>({...prev,code:e.target.value}))}
                />
              </label>
              <label className={css.field}>
                {t('Kiểu đơn vị lưu trú','숙박 단위 유형')}
                <select value={roomUnitType(draft)} onChange={e=>setDraft(prev=>({...prev,unitType:e.target.value as UnitType}))}>
                  {ROOM_UNIT_TYPES.map(([id,vi,ko])=><option key={id} value={id}>{t(vi,ko)}</option>)}
                </select>
              </label>
              <label className={css.field}>
                {t('Loại phòng','객실 카테고리')}
                <select
                  value={draft.category}
                  onChange={e=>setDraft(prev=>({...prev,category:e.target.value as RoomCategory}))}
                >
                  {ROOM_CATEGORIES.map(([id,vi,ko])=><option key={id} value={id}>{t(vi,ko)}</option>)}
                </select>
              </label>
              {draft.category==='custom'?(
                <label className={css.field}>
                  {t('Tên loại phòng tùy chỉnh','사용자 지정 카테고리')}
                  <input
                    value={draft.customCategory??''}
                    placeholder={t('VD: Penthouse / Bungalow','예: 펜트하우스 / 방갈로')}
                    onChange={e=>setDraft(prev=>({...prev,customCategory:e.target.value}))}
                  />
                </label>
              ):(
                <label className={css.field}>
                  {t('Diện tích (m²) *','객실 면적 (㎡) *')}
                  <input
                    type="number"
                    min={1}
                    max={2000}
                    value={draft.areaSqm}
                    onChange={e=>setDraft(prev=>({...prev,areaSqm:Number(e.target.value)||0}))}
                  />
                </label>
              )}
              {draft.category==='custom'&&(
                <label className={css.field}>
                  {t('Diện tích (m²) *','객실 면적 (㎡) *')}
                  <input
                    type="number"
                    min={1}
                    max={2000}
                    value={draft.areaSqm}
                    onChange={e=>setDraft(prev=>({...prev,areaSqm:Number(e.target.value)||0}))}
                  />
                </label>
              )}
              <label className={css.field}>
                {t('Diện tích tối đa (m², tùy chọn)','최대 면적 (㎡, 선택)')}
                <input type="number" min={1} max={10000} step="any" value={draft.areaSqmMax??''}
                  onChange={e=>setDraft(prev=>({...prev,areaSqmMax:e.target.value===''?null:Number(e.target.value)}))}/>
              </label>
              <div>
                <label className={css.field}>
                  {t('Giá tham khảo (tùy chọn)','참고 가격 (선택)')}
                  <input inputMode={priceCurrency==='USD'?'decimal':'numeric'} value={priceAmount}
                    onChange={e=>setPriceAmount(e.target.value)}/>
                </label>
                {priceAmount&&<button type="button" onClick={()=>setPriceAmount('')}>
                  {t('Xóa giá tham khảo','참고 가격 지우기')}
                </button>}
              </div>
              <label className={css.field}>
                {t('Tiền tệ của giá tham khảo','참고 가격 통화')}
                <select value={priceCurrency} onChange={e=>setPriceCurrency(e.target.value as typeof priceCurrency)}>
                  <option value="KRW">KRW</option>
                  <option value="VND">VND</option>
                  <option value="USD">USD</option>
                </select>
              </label>
              <label className={css.field}>
                {t('Đơn vị của giá tham khảo','참고 가격 단위')}
                <select value={priceUnit} onChange={e=>setPriceUnit(e.target.value as typeof priceUnit)}>
                  <option value="ROOM_PER_NIGHT">{t('Mỗi phòng / đêm','객실당 / 1박')}</option>
                  <option value="UNIT_PER_NIGHT">{t('Mỗi căn / đêm','유닛당 / 1박')}</option>
                </select>
              </label>
              <label className={css.field}>
                {lang==='vi'?t('Hướng nhìn (VI)','전망 (VI)'):t('Hướng nhìn (KO)','전망 (KO)')}
                <input
                  value={lang==='vi'?draft.viewVi:draft.viewKo}
                  placeholder={lang==='vi'?t('VD: Hướng biển toàn cảnh','예: 파노라마 오션뷰'):'예: 파노라마 오션뷰'}
                  onChange={e=>setDraft(prev=>lang==='vi'?{...prev,viewVi:e.target.value}:{...prev,viewKo:e.target.value})}
                />
              </label>
            </div>

            <label className={css.field}>
              {lang==='vi'?t('Mô tả hạng phòng (VI)','객실 설명 (VI)'):t('Mô tả hạng phòng (KO)','객실 설명 (KO)')}
              <textarea
                rows={3}
                value={lang==='vi'?draft.descriptionVi:draft.descriptionKo}
                onChange={e=>setDraft(prev=>lang==='vi'?{...prev,descriptionVi:e.target.value}:{...prev,descriptionKo:e.target.value})}
              />
            </label>

            <div className={css.field}>
              <span>{lang==='vi'?t('Điểm nổi bật (VI)','주요 특징 (VI)'):t('Điểm nổi bật (KO)','주요 특징 (KO)')}</span>
              <div style={{display:'flex',gap:8}}>
                <input
                  style={{flex:1}}
                  value={highlightInput}
                  placeholder={t('Nhập điểm nổi bật rồi nhấn Thêm…','특징을 입력하고 추가를 누르세요…')}
                  onChange={e=>setHighlightInput(e.target.value)}
                  onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addHighlight();}}}
                />
                <button type="button" onClick={addHighlight}><Plus size={14}/> {t('Thêm','추가')}</button>
              </div>
              {currentHighlights.length>0&&(
                <div style={{display:'grid',gap:6,marginTop:6}}>
                  {currentHighlights.map((hl,idx)=>(
                    <div key={`${lang}-${idx}`} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,padding:'6px 10px',border:'1px solid var(--line)',borderRadius:6,fontSize:'0.82rem'}}>
                      <span style={{display:'inline-flex',alignItems:'center',gap:6}}><Check size={13} color="#16604a"/> {hl}</span>
                      <button
                        type="button"
                        style={{border:0,background:'transparent',padding:2,minHeight:0,cursor:'pointer',color:'#8a99b0'}}
                        onClick={()=>setDraft(prev=>lang==='vi'
                          ? {...prev,highlightsVi:prev.highlightsVi.filter((_,i)=>i!==idx)}
                          : {...prev,highlightsKo:prev.highlightsKo.filter((_,i)=>i!==idx)}
                        )}
                      >
                        <Trash2 size={13}/>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>}

          {/* TAB 2: Giường & sức chứa */}
          {tab==='beds'&&<>
            <RoomBedroomEditor bedrooms={draft.bedrooms??[]} legacyBeds={draft.beds}
              onChange={bedrooms=>setDraft(prev=>({...prev,bedrooms}))}/>
            {!draft.bedrooms?.length&&<>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}>
              <strong style={{fontSize:'0.88rem',color:'#19273c'}}>{t('Cấu hình giường','침대 구성')}</strong>
              <button
                type="button"
                onClick={()=>setDraft(prev=>({...prev,beds:[...prev.beds,{id:'bed-'+crypto.randomUUID(),type:'twin',quantity:1}]}))}
              >
                <Plus size={14}/> {t('Thêm loại giường','침대 유형 추가')}
              </button>
            </div>

            <div style={{display:'grid',gap:8}}>
              {draft.beds.map(bed=>(
                <div key={bed.id} className={css.bedRow}>
                  <select
                    value={bed.type}
                    onChange={e=>setDraft(prev=>({
                      ...prev,
                      beds:prev.beds.map(b=>b.id===bed.id?{...b,type:e.target.value as BedType}:b),
                    }))}
                  >
                    {BED_TYPES.map(([id,vi,ko])=><option key={id} value={id}>{t(vi,ko)}</option>)}
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    aria-label={t('Số lượng giường','침대 수량')}
                    value={bed.quantity}
                    onChange={e=>setDraft(prev=>({
                      ...prev,
                      beds:prev.beds.map(b=>b.id===bed.id?{...b,quantity:Math.max(1,Number(e.target.value)||1)}:b),
                    }))}
                  />
                  <button
                    type="button"
                    disabled={draft.beds.length<=1}
                    aria-label={t('Xóa dòng giường','침대 삭제')}
                    onClick={()=>setDraft(prev=>({...prev,beds:prev.beds.filter(b=>b.id!==bed.id)}))}
                  >
                    <Trash2 size={14}/>
                  </button>
                </div>
              ))}
            </div>

            </>}
            <div className={css.grid2}>
              <label className={css.field}>
                {t('Người lớn tiêu chuẩn *','기준 성인 수 *')}
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={draft.standardAdults}
                  onChange={e=>setDraft(prev=>({...prev,standardAdults:Number(e.target.value)||0}))}
                />
              </label>
              <label className={css.field}>
                {t('Người lớn tối đa *','최대 성인 수 *')}
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={draft.maxAdults}
                  onChange={e=>setDraft(prev=>({...prev,maxAdults:Number(e.target.value)||0}))}
                />
              </label>
              <label className={css.field}>
                {t('Trẻ em tối đa','최대 아동 수')}
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={draft.maxChildren}
                  onChange={e=>setDraft(prev=>({...prev,maxChildren:Math.max(0,Number(e.target.value)||0)}))}
                />
              </label>
              <label className={css.field}>
                {t('Tổng sức chứa tối đa *','총 최대 정원 *')}
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={draft.maxGuests}
                  onChange={e=>setDraft(prev=>({...prev,maxGuests:Number(e.target.value)||0}))}
                />
              </label>
            </div>

            <div className={css.grid2}>
              <label className={css.field}>
                {t('Tuổi trẻ em từ (tùy chọn)','아동 최소 연령 (선택)')}
                <input type="number" min={0} max={17} value={draft.childAgeFrom??''}
                  onChange={e=>setDraft(prev=>({...prev,childAgeFrom:e.target.value===''?null:Number(e.target.value)}))}/>
              </label>
              <label className={css.field}>
                {t('Tuổi trẻ em đến (bao gồm)','아동 최대 연령 (포함)')}
                <input type="number" min={0} max={17} value={draft.childAgeTo??''}
                  onChange={e=>setDraft(prev=>({...prev,childAgeTo:e.target.value===''?null:Number(e.target.value)}))}/>
              </label>
            </div>
            {capacityErrorCode&&(
              <div className={css.errorBox}>{capacityErrorText(capacityErrorCode)}</div>
            )}

            <p>{t('Để trống giường phụ để kế thừa chính sách cơ sở. Chỉ nhập khác biệt tại đây.','엑스트라 베드 조건은 비워두면 숙소 정책이 적용됩니다. 객실별 차이만 입력하세요.')}</p>
            <div className={css.grid2}>
              <label className={css.field}>
                {t('Điều kiện riêng (VI)','객실별 조건 (VI)')}
                <textarea value={draft.roomPolicyVi??''} onChange={e=>setDraft(prev=>({...prev,roomPolicyVi:e.target.value}))}/>
              </label>
              <label className={css.field}>
                {t('Điều kiện riêng (KO)','객실별 조건 (KO)')}
                <textarea value={draft.roomPolicyKo??''} onChange={e=>setDraft(prev=>({...prev,roomPolicyKo:e.target.value}))}/>
              </label>
              <label className={css.field}>
                {t('Chính sách giường phụ (VI)','엑스트라 베드 정책 (VI)')}
                <textarea
                  rows={2}
                  value={draft.extraBedPolicyVi}
                  onChange={e=>setDraft(prev=>({...prev,extraBedPolicyVi:e.target.value}))}
                />
              </label>
              <label className={css.field}>
                {t('Chính sách giường phụ (KO)','엑스트라 베드 정책 (KO)')}
                <textarea
                  rows={2}
                  value={draft.extraBedPolicyKo}
                  onChange={e=>setDraft(prev=>({...prev,extraBedPolicyKo:e.target.value}))}
                />
              </label>
            </div>
          </>}

          {/* TAB 3: Tiện nghi trong phòng */}
          {tab==='amenities'&&<>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}>
              <div className={css.searchBox} style={{maxWidth:320}}>
                <Search size={14}/>
                <input
                  type="search"
                  value={amenityQuery}
                  placeholder={t('Tìm tiện nghi trong phòng…','객실 편의시설 검색…')}
                  onChange={e=>setAmenityQuery(e.target.value)}
                />
              </div>
              <span className={css.countPill}>
                {t('Đã chọn','선택됨')}: {draft.amenities.length}
              </span>
            </div>

            {AMENITY_GROUPS.map(([groupId,vi,ko])=>{
              const Icon=GROUP_ICON[groupId];
              const items=ROOM_AMENITIES.filter(a=>
                a.group===groupId &&
                (!qNorm||a.vi.toLowerCase().includes(qNorm)||a.ko.toLowerCase().includes(qNorm))
              );
              if(!items.length)return null;
              return (
                <div key={groupId} className={css.amenityGroup}>
                  <h4 style={{display:'inline-flex',alignItems:'center',gap:6}}>
                    <Icon size={15} color="#a44827"/> {t(vi,ko)}
                  </h4>
                  <div className={css.amenityGrid}>
                    {items.map(item=>(
                      <label key={item.id} className={css.amenityItem}>
                        <input
                          type="checkbox"
                          checked={draft.amenities.includes(item.id)}
                          onChange={()=>toggleAmenity(item.id)}
                        />
                        <span>{t(item.vi,item.ko)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </>}

          {/* TAB 4: Hình ảnh & Video riêng của hạng phòng (reuses AccommodationMediaWorkspace) */}
          {tab==='media'&&(
            <AccommodationMediaWorkspace
              gallery={draft.gallery}
              videos={draft.videos}
              coverUrl={draft.coverUrl}
              coverRequired={false}
              coverInGallery
              locked={false}
              onGalleryChange={next=>setDraft(prev=>({...prev,gallery:next}))}
              onVideosChange={next=>setDraft(prev=>({...prev,videos:next}))}
              onSelectCover={choice=>setDraft(prev=>({...prev,coverUrl:choice?.url??null,
                coverMediaId:choice?.mediaId??prev.gallery.find(item=>item.assetId&&item.assetId===choice?.assetId)?.id??null}))}
              onAttachAssets={handleAttachRoomAssets}
              onUploadingChange={uploading=>setUploadCount(count=>Math.max(0,count+(uploading?1:-1)))}
              onAddVideo={handleAddRoomVideo}
            />
          )}

          {/* TAB 5: Hiển thị */}
          {tab==='visibility'&&<>
            <div className={css.grid2}>
              <label className={css.field}>
                {t('Trạng thái hạng phòng','객실 노출 상태')}
                <select
                  value={draft.status}
                  onChange={e=>setDraft(prev=>({...prev,status:e.target.value as RoomStatus}))}
                >
                  <option value="draft">{t('Nháp','초안')}</option>
                  <option value="visible">{t('Hiển thị','노출')}</option>
                  <option value="hidden">{t('Đã ẩn','숨김')}</option>
                </select>
              </label>
              <label className={css.field}>
                {t('Thứ tự hiển thị','표시 순서')}
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={draft.displayOrder}
                  onChange={e=>setDraft(prev=>({...prev,displayOrder:Math.max(1,Number(e.target.value)||1)}))}
                />
              </label>
            </div>

            <label className={css.amenityItem} style={{width:'fit-content'}}>
              <input
                type="checkbox"
                checked={draft.featured}
                onChange={e=>setDraft(prev=>({...prev,featured:e.target.checked}))}
              />
              <Star size={14} color="#b7791f" fill={draft.featured?'#b7791f':'none'}/>
              <span>{t('Đánh dấu hạng phòng nổi bật','추천 객실로 강조 표시')}</span>
            </label>

            <div>
              <h4 style={{margin:'0 0 8px',fontSize:'0.86rem',color:'#19273c'}}>
                {t('Xem trước thẻ hạng phòng trên Customer Website','고객 웹사이트 객실 카드 미리보기')}
              </h4>
              <div className={css.previewCard}>
                <div className={css.previewThumb}>
                  {draft.coverUrl?(
                    <img src={adminMediaUrl(draft.coverUrl)} alt=""/>
                  ):(
                    <BedDouble size={24}/>
                  )}
                </div>
                <div className={css.previewContent}>
                  <div style={{display:'flex',alignItems:'center',gap:6,flexWrap:'wrap'}}>
                    <h4>{t(draft.nameVi||'Hạng phòng mới',draft.nameKo||draft.nameVi||'새 객실')}</h4>
                    {draft.featured&&<span className={sharedCss.status} data-value="draft">{t('Nổi bật','추천')}</span>}
                  </div>
                  <div className={css.specsRow}>
                    <span className={css.specItem}><Maximize2 size={12}/> {roomAreaLabel(draft)}</span>
                    <span className={css.specItem}><BedDouble size={12}/> {bedSummary}</span>
                    <span className={css.specItem}><Users size={12}/> {t(`Tối đa ${draft.maxGuests} khách`,`최대 ${draft.maxGuests}인`)}</span>
                  </div>
                  <p>{t(draft.descriptionVi||t('Chưa có mô tả hạng phòng.','객실 설명이 없습니다.'),draft.descriptionKo||draft.descriptionVi||t('Chưa có mô tả hạng phòng.','객실 설명이 없습니다.'))}</p>
                </div>
              </div>
            </div>
          </>}
        </div>

        <footer className={css.drawerFooter}>
          <span className={css.footerNote}>
            {dirty
              ? t('Có thay đổi hạng phòng chưa áp dụng','적용되지 않은 객실 변경사항 있음')
              : t('Chưa có thay đổi mới','변경사항 없음')}
          </span>
          <div className={css.footerBtns}>
            <button type="button" onClick={requestClose}>{t('Hủy','취소')}</button>
            <button type="button" className={css.addBtn} disabled={uploadCount>0} onClick={handleSave}>
              {t('Lưu hạng phòng','객실 저장')}
            </button>
          </div>
        </footer>
      </div>

      {confirmDiscard&&(
        <Modal
          title={t('Đóng khi chưa lưu hạng phòng?','저장하지 않고 닫으시겠습니까?')}
          description={t('Các thay đổi chưa lưu trong biểu mẫu này sẽ bị bỏ qua.','저장하지 않은 변경사항이 사라집니다.')}
          close={()=>setConfirmDiscard(false)}
        >
          <div className={sharedCss.dialogActions}>
            <button type="button" onClick={()=>setConfirmDiscard(false)}>{t('Tiếp tục sửa','계속 편집')}</button>
            <button type="button" className="primary" onClick={()=>{setConfirmDiscard(false);onClose();}}>
              {t('Bỏ thay đổi','변경사항 버리기')}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
