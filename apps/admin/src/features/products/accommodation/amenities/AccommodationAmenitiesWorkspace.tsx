import {useState} from 'react';
import {
  Accessibility,
  ArrowDown,
  ArrowUp,
  Trash2,
  ArrowRight,
  Baby,
  BedDouble,
  Bike,
  Car,
  CircleDollarSign,
  Clock,
  Coffee,
  Dumbbell,
  Eye,
  Info,
  Layers,
  Luggage,
  Monitor,
  Pencil,
  Plane,
  Plus,
  Search,
  Shield,
  Smartphone,
  Sparkles,
  Star,
  Umbrella,
  Users,
  Utensils,
  Waves,
  Wifi,
  Wine,
  X,
} from 'lucide-react';
import {Modal} from '../../../../ui/components';
import {useLocale} from '../../../../app/locale';
import {adminMediaUrl} from '../../MediaLibrary';
import sharedCss from '../../products.module.css';
import {ROOM_AMENITIES} from '../roomManagerModel';
import type {RoomTypeItem} from '../roomManagerModel';
import {MEAL_PLANS} from '../pricing/pricingModel';
import type {RatePlan,SurchargeRule} from '../pricing/pricingModel';
import {
  AMENITY_CATEGORIES,
  AMENITY_CONDITIONS,
  resolveRatePlanBenefits,
} from './amenitiesModel';
import type {
  AmenityCategoryId,
  AmenityCondition,
  AmenityIconKey,
  PropertyAmenity,
} from './amenitiesModel';
import css from './AccommodationAmenitiesWorkspace.module.css';

type AmenitiesTab='property'|'rooms'|'plans'|'preview';

export interface AccommodationAmenitiesWorkspaceProps {
  amenities:PropertyAmenity[];
  locked:boolean;
  rooms:RoomTypeItem[];
  plans:RatePlan[];
  surcharges:SurchargeRule[];
  onAmenitiesChange:(next:PropertyAmenity[])=>void;
  onOpenRooms:()=>void;
  onOpenRates:()=>void;
}

const ICON_MAP:Record<AmenityIconKey,typeof Sparkles>={
  waves:Waves,
  sparkles:Sparkles,
  dumbbell:Dumbbell,
  umbrella:Umbrella,
  utensils:Utensils,
  coffee:Coffee,
  wine:Wine,
  baby:Baby,
  users:Users,
  plane:Plane,
  car:Car,
  bike:Bike,
  wifi:Wifi,
  clock:Clock,
  concierge:Sparkles,
  luggage:Luggage,
  accessibility:Accessibility,
  elevator:Layers,
  shield:Shield,
};

function SignatureDuotoneIcon({category}:{category:AmenityCategoryId}){
  // Signature Duotone SVG Icons (Navy #173C62, Sky #EAF3FA, Brand Orange #E77936)
  const paths:Record<AmenityCategoryId,{main:string;accent:string}>={
    leisure:{main:'M4 16c2-2 4-2 6 0s4 2 6 0 4-2 4-2M7 11a5 5 0 0 1 10 0',accent:'M12 4v2m5.5 1.5-1.5 1.5M6.5 7.5 8 9'},
    dining:{main:'M7 4v7a3 3 0 0 0 6 0V4M10 14v6M17 4v16',accent:'M17 4c2 0 3 2 3 5s-1 5-3 5'},
    family:{main:'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 9v-2a4 4 0 0 1 8 0v2',accent:'M16 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm-2 8v-1.5a3.5 3.5 0 0 1 7 0V20'},
    transport:{main:'M5 13l2-5h10l2 5v5h-2v-2H7v2H5v-5Z',accent:'M8 14h.01M16 14h.01'},
    general:{main:'M12 3l8 4v5c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V7l8-4Z',accent:'M9.5 12.2 11.3 14 15 10.2'},
    accessibility:{main:'M12 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm-5 4h10M12 10v5l-3 5m3-5 3 5',accent:'M6 15a6 6 0 0 0 12 0'},
  };
  const p=paths[category];
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{flex:'none'}}>
      <rect width="24" height="24" rx="7" fill="#EAF3FA"/>
      <path d={p.main} stroke="#173C62" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
      <path d={p.accent} stroke="#E77936" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function AccommodationAmenitiesWorkspace({
  amenities,
  locked,
  rooms,
  plans,
  surcharges,
  onAmenitiesChange,
  onOpenRooms,
  onOpenRates,
}:AccommodationAmenitiesWorkspaceProps){
  const {t}=useLocale();
  const [tab,setTab]=useState<AmenitiesTab>('property');
  const [catFilter,setCatFilter]=useState<AmenityCategoryId|''>('');
  const [search,setSearch]=useState('');
  const [drawer,setDrawer]=useState<{item:PropertyAmenity;isNew:boolean}|null>(null);

  // Preview tab controls
  const [previewLang,setPreviewLang]=useState<'vi'|'ko'>('vi');
  const [previewDevice,setPreviewDevice]=useState<'desktop'|'mobile'>('desktop');

  const [remove,setRemove]=useState<PropertyAmenity|null>(null);
  const [duplicate,setDuplicate]=useState(false);
  const move=(id:string,direction:number)=>{
    const index=amenities.findIndex(item=>item.id===id);
    const next=[...amenities];
    const [item]=next.splice(index,1);
    next.splice(index+direction,0,item);
    onAmenitiesChange(next);
  };

  const selectedCount=amenities.filter(a=>a.selected).length;
  const featuredCount=amenities.filter(a=>a.selected&&a.featured).length;

  const qNorm=search.trim().toLowerCase();
  const filteredAmenities=amenities.filter(a=>{
    if(catFilter&&a.category!==catFilter)return false;
    if(qNorm&&!a.nameVi.toLowerCase().includes(qNorm)&&!a.nameKo.toLowerCase().includes(qNorm))return false;
    return true;
  });

  const condLabel=(c:AmenityCondition,lang:'vi'|'ko')=>{
    const f=AMENITY_CONDITIONS.find(([id])=>id===c);
    return f?(lang==='ko'?f[2]:f[1]):c;
  };
  const mealLabel=(m:RatePlan['mealPlan'])=>{
    const f=MEAL_PLANS.find(([id])=>id===m);
    return f?t(f[1],f[2]):m;
  };

  const openNewAmenity=()=>{
    setDrawer({
      isNew:true,
      item:{
        id:'pa-custom-'+crypto.randomUUID(),
        category:catFilter||'leisure',
        icon:'sparkles',
        nameVi:'',
        nameKo:'',
        noteVi:'',
        noteKo:'',
        condition:'free',
        selected:true,
        featured:false,
        isCustom:true,
      },
    });
  };

  const paidPropertyServices=amenities.filter(a=>a.selected&&a.condition==='paid');
  const activeSurcharges=surcharges.filter(s=>s.status==='active');

  const previewFeatured=amenities.filter(a=>a.selected&&a.featured);
  const previewList=previewFeatured.length?previewFeatured:amenities.filter(a=>a.selected).slice(0,6);

  const tabs:{id:AmenitiesTab;label:string;icon:typeof Sparkles}[]=[
    {id:'property',label:t('Tiện ích cơ sở lưu trú','숙소 편의시설'),icon:Sparkles},
    {id:'rooms',label:t('Tiện nghi hạng phòng','객실 편의시설'),icon:BedDouble},
    {id:'plans',label:t('Dịch vụ theo gói giá','요금제별 혜택'),icon:CircleDollarSign},
    {id:'preview',label:t('Xem trước Customer Website','고객 웹사이트 미리보기'),icon:Eye},
  ];

  return (
    <section className={css.panel} aria-label={t('Tiện ích & dịch vụ lưu trú','숙소 편의시설 및 서비스')}>
      <div className={css.topHeader}>
        <h2><Sparkles size={18}/> {t('Tiện ích & dịch vụ','편의시설 및 서비스')}</h2>
        <div className={css.summaryStrip}>
          <span className={css.summaryPill}>{t('Đã chọn','선택')}: <strong>{selectedCount}</strong></span>
          <span className={css.summaryPill}>{t('Nổi bật','주요')}: <strong>{featuredCount}</strong></span>
          <span className={css.summaryPill}>{t('Hạng phòng','객실')}: <strong>{rooms.length}</strong></span>
          <span className={css.summaryPill}>{t('Gói giá','요금제')}: <strong>{plans.length}</strong></span>
        </div>
      </div>

      <div className={css.demoBanner} role="note">
        <Info size={15}/>
        <div>
          <strong>{t('Lưu tiện ích cơ sở','숙소 편의시설 저장')}</strong>{' '}
          {t(
            'Bấm Lưu thay đổi ở đầu trang để ghi tiện ích vào hồ sơ. Tiện nghi phòng lấy từ Hạng phòng. Quyền lợi theo gói giá vẫn dùng dữ liệu thử trong phiên.',
            '페이지 상단에서 변경사항을 저장하면 숙소 편의시설에 반영됩니다. 객실 편의시설은 객실 유형에서 가져오며 요금제 혜택은 세션 테스트 데이터입니다.',
          )}
        </div>
      </div>

      <div className={css.tabBar} role="tablist">
        {tabs.map(item=>{
          const Icon=item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              className={css.tabBtn}
              aria-selected={tab===item.id}
              onClick={()=>setTab(item.id)}
            >
              <Icon size={15}/> {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Tiện ích cơ sở lưu trú */}
      {tab==='property'&&<>
        <div className={css.toolbar}>
          <div className={css.chipBar} role="group" aria-label={t('Lọc nhóm tiện ích','편의시설 카테고리 필터')}>
            <button type="button" className={css.catChip} aria-pressed={!catFilter} onClick={()=>setCatFilter('')}>
              {t('Tất cả','전체')} ({amenities.length})
            </button>
            {AMENITY_CATEGORIES.map(([id,vi,ko])=>(
              <button
                key={id}
                type="button"
                className={css.catChip}
                aria-pressed={catFilter===id}
                onClick={()=>setCatFilter(id)}
              >
                {t(vi,ko)}
              </button>
            ))}
          </div>

          <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
            <div className={css.searchWrap}>
              <Search size={14}/>
              <input
                type="search"
                value={search}
                placeholder={t('Tìm tiện ích…','편의시설 검색…')}
                onChange={e=>setSearch(e.target.value)}
              />
            </div>
            <button type="button" className={css.primaryBtn} disabled={locked||amenities.length>=60} onClick={()=>{setDuplicate(false);openNewAmenity();}}>
              <Plus size={15}/> {t('Thêm tiện ích','편의시설 추가')}
            </button>
          </div>
        </div>

        <div className={css.amenityList}>
          {!filteredAmenities.length&&<p>{t('Chưa có tiện ích phù hợp.','해당 편의시설이 없습니다.')}</p>}
          {filteredAmenities.map(item=>{
            const index=amenities.indexOf(item);
            const Icon=ICON_MAP[item.icon]??Sparkles;
            return (
              <div key={item.id} className={css.amenityRow} data-selected={item.selected?'true':undefined}>
                <input
                  type="checkbox"
                  className={css.amenityCheck}
                  checked={item.selected}
                  disabled={locked}
                  aria-label={t(item.nameVi,item.nameKo)}
                  onChange={()=>onAmenitiesChange(amenities.map(a=>a.id===item.id?{...a,selected:!a.selected}:a))}
                />
                <div className={css.iconBox}><Icon size={16}/></div>
                <div style={{minWidth:0}}>
                  <div className={css.amenityName}>{t(item.nameVi,item.nameKo)}</div>
                  {(item.noteVi||item.noteKo)&&(
                    <div className={css.amenityNote}>{t(item.noteVi,item.noteKo)}</div>
                  )}
                </div>
                <select
                  className={css.condSelect}
                  aria-label={t('Điều kiện sử dụng','이용 조건')}
                  value={item.condition}
                  disabled={locked}
                  onChange={e=>onAmenitiesChange(amenities.map(a=>a.id===item.id?{...a,condition:e.target.value as AmenityCondition}:a))}
                >
                  {AMENITY_CONDITIONS.map(([id,vi,ko])=><option key={id} value={id}>{t(vi,ko)}</option>)}
                </select>
                <button
                  type="button"
                  className={css.starBtn}
                  aria-pressed={item.featured}
                  disabled={locked}
                  title={t('Đánh dấu nổi bật trên Customer Website','고객 웹사이트 주요 편의시설 표시')}
                  onClick={()=>onAmenitiesChange(amenities.map(a=>a.id===item.id?{...a,featured:!a.featured,selected:true}:a))}
                >
                  <Star size={14} fill={item.featured?'currentColor':'none'}/>
                </button>
                <div className="actions">
                  <button type="button" className={css.iconBtn} disabled={locked||index===0}
                    aria-label={t('Đưa tiện ích lên','편의시설 위로')} onClick={()=>move(item.id,-1)}><ArrowUp size={13}/></button>
                  <button type="button" className={css.iconBtn} disabled={locked||index===amenities.length-1}
                    aria-label={t('Đưa tiện ích xuống','편의시설 아래로')} onClick={()=>move(item.id,1)}><ArrowDown size={13}/></button>
                  <button type="button" className={css.iconBtn} disabled={locked}
                    aria-label={t('Chỉnh sửa tiện ích','편의시설 수정')} onClick={()=>{setDuplicate(false);setDrawer({item,isNew:false});}}><Pencil size={13}/></button>
                  <button type="button" className={css.iconBtn} disabled={locked}
                    aria-label={t('Xóa tiện ích','편의시설 삭제')} onClick={()=>setRemove(item)}><Trash2 size={13}/></button>
                </div>
              </div>
            );
          })}
        </div>
      </>}

      {/* TAB 2: Tiện nghi hạng phòng (Single Source of Truth — links to Module 3) */}
      {tab==='rooms'&&<>
        <div className={css.toolbar}>
          <span style={{fontSize:'0.82rem',color:'var(--muted)'}}>
            {t(
              'Ban công, hướng nhìn, loại giường, bồn tắm và tiện nghi riêng được quản lý tập trung tại từng Hạng phòng để tránh trùng lặp.',
              '발코니, 전망, 침대 유형, 욕조 등 객실 전용 편의시설은 중복 관리를 피하기 위해 객실 유형 모듈에서 일괄 관리합니다.',
            )}
          </span>
          <button type="button" onClick={onOpenRooms} style={{display:'inline-flex',alignItems:'center',gap:6}}>
            {t('Mở module Hạng phòng','객실 유형 모듈 열기')} <ArrowRight size={14}/>
          </button>
        </div>

        <div className={css.amenityList}>
          {rooms.map(room=>{
            const matchedDefs=ROOM_AMENITIES.filter(d=>room.amenities.includes(d.id));
            return (
              <div key={room.id} className={css.roomRow}>
                <div className={css.roomThumb}>
                  {room.coverUrl?<img src={adminMediaUrl(room.coverUrl)} alt=""/>:<BedDouble size={20}/>}
                </div>
                <div style={{minWidth:0}}>
                  <div className={css.amenityName}>
                    {t(room.nameVi,room.nameKo)}{' '}
                    <span className={sharedCss.status} style={{marginLeft:6}}>
                      {room.amenities.length} {t('tiện nghi phòng','개 객실 편의시설')}
                    </span>
                  </div>
                  <div className={css.amenityNote}>
                    {room.areaSqm} m² · {t(room.viewVi||room.viewKo,room.viewKo||room.viewVi)}
                  </div>
                  {matchedDefs.length>0&&(
                    <div className={css.tagWrap}>
                      {matchedDefs.slice(0,6).map(d=>(
                        <span key={d.id} className={css.miniTag}>{t(d.vi,d.ko)}</span>
                      ))}
                      {matchedDefs.length>6&&(
                        <span className={css.miniTag}>+{matchedDefs.length-6}</span>
                      )}
                    </div>
                  )}
                </div>
                <button type="button" onClick={onOpenRooms} style={{display:'inline-flex',alignItems:'center',gap:5,whiteSpace:'nowrap'}}>
                  {t('Chỉnh sửa tại Hạng phòng','객실에서 수정')} <ArrowRight size={13}/>
                </button>
              </div>
            );
          })}
        </div>
      </>}

      {/* TAB 3: Dịch vụ theo gói giá (reads directly from Rate Plans & Surcharges) */}
      {tab==='plans'&&<>
        <div className={css.toolbar}>
          <span style={{fontSize:'0.82rem',color:'var(--muted)'}}>
            {t(
              'Tổng hợp quyền lợi bao gồm theo gói phòng, dịch vụ tính phí của cơ sở lưu trú và các khoản phụ thu hiện hành (đọc trực tiếp từ Bảng giá & phụ thu).',
              '요금제별 포함 혜택, 숙소 유료 서비스 및 적용 가능한 추가 요금을 한눈에 확인합니다(요금제 모듈 직접 연동).',
            )}
          </span>
          <button type="button" onClick={onOpenRates} style={{display:'inline-flex',alignItems:'center',gap:6}}>
            {t('Mở Bảng giá & phụ thu','요금제 및 추가 요금 열기')} <ArrowRight size={14}/>
          </button>
        </div>

        <div className={css.tableWrap}>
          <table className={css.table}>
            <thead>
              <tr>
                <th>{t('Hạng phòng & Gói giá','객실 및 요금제')}</th>
                <th>{t('Quyền lợi bao gồm trong gói','요금제 포함 혜택')}</th>
                <th>{t('Dịch vụ tính phí riêng','별도 유료 서비스')}</th>
                <th>{t('Phụ thu áp dụng','적용 추가 요금')}</th>
              </tr>
            </thead>
            <tbody>
              {plans.map(plan=>{
                const room=rooms.find(r=>r.id===plan.roomId);
                const benefits=resolveRatePlanBenefits(plan.mealPlan);
                const planSurcharges=activeSurcharges.filter(
                  s=>(s.roomId==='all'||s.roomId===plan.roomId)&&(s.ratePlanId==='all'||s.ratePlanId===plan.id)
                );
                return (
                  <tr key={plan.id}>
                    <td>
                      <strong>{room?t(room.nameVi,room.nameKo):plan.roomId}</strong>
                      <div style={{fontSize:'0.8rem',color:'#314561',marginTop:2}}>{t(plan.nameVi,plan.nameKo)}</div>
                      <span className={sharedCss.status} style={{marginTop:4}}>{mealLabel(plan.mealPlan)}</span>
                    </td>
                    <td>
                      <ul className={css.bulletList}>
                        {(t('vi','ko')==='ko'?benefits.includedKo:benefits.includedVi).map((b,i)=><li key={i}>{b}</li>)}
                      </ul>
                    </td>
                    <td>
                      <ul className={css.bulletList}>
                        {paidPropertyServices.slice(0,3).map(s=><li key={s.id}>{t(s.nameVi,s.nameKo)}</li>)}
                        {(t('vi','ko')==='ko'?benefits.excludedKo:benefits.excludedVi).slice(0,2).map((b,i)=><li key={`e-${i}`}>{b}</li>)}
                      </ul>
                    </td>
                    <td>
                      {planSurcharges.length===0?(
                        <span style={{color:'var(--muted)',fontSize:'0.79rem'}}>{t('Không có','없음')}</span>
                      ):(
                        <ul className={css.bulletList}>
                          {planSurcharges.slice(0,4).map(sc=>(
                            <li key={sc.id}>{t(sc.nameVi,sc.nameKo)}</li>
                          ))}
                        </ul>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </>}

      {/* TAB 4: Customer Website Preview (Signature Duotone SVG Icons, VI/KO, Desktop/Mobile) */}
      {tab==='preview'&&<>
        <div className={css.previewToolbar}>
          <div className={css.segToggle} role="group" aria-label={t('Ngôn ngữ xem trước','미리보기 언어')}>
            <button type="button" aria-pressed={previewLang==='vi'} onClick={()=>setPreviewLang('vi')}>Tiếng Việt</button>
            <button type="button" aria-pressed={previewLang==='ko'} onClick={()=>setPreviewLang('ko')}>한국어</button>
          </div>
          <div className={css.segToggle} role="group" aria-label={t('Kích thước màn hình','화면 크기')}>
            <button type="button" aria-pressed={previewDevice==='desktop'} onClick={()=>setPreviewDevice('desktop')}>
              <Monitor size={14}/> Desktop
            </button>
            <button type="button" aria-pressed={previewDevice==='mobile'} onClick={()=>setPreviewDevice('mobile')}>
              <Smartphone size={14}/> Mobile
            </button>
          </div>
        </div>

        <div className={css.previewFrame} data-device={previewDevice}>
          <h3 className={css.previewHeading}>
            {previewLang==='ko'?'숙소 주요 편의시설 및 서비스':'Tiện ích & dịch vụ nổi bật tại cơ sở lưu trú'}
          </h3>
          <p className={css.previewSub}>
            {previewLang==='ko'
              ?'선택된 대표 편의시설만 고객에게 표시됩니다(내부 원가·계약 정보 비노출).'
              :'Chỉ hiển thị các tiện ích công khai dành cho khách hàng (không lộ giá nhập hoặc dữ liệu nội bộ).'}
          </p>

          {previewList.length===0?(
            <div style={{padding:20,textAlign:'center',color:'var(--muted)',fontSize:'0.84rem'}}>
              {previewLang==='ko'?'선택된 편의시설이 없습니다.':'Chưa có tiện ích nào được chọn để hiển thị.'}
            </div>
          ):(
            <div className={css.sigGrid}>
              {previewList.map(item=>(
                <div key={item.id} className={css.sigCard}>
                  <SignatureDuotoneIcon category={item.category}/>
                  <div style={{minWidth:0}}>
                    <div className={css.sigName}>{previewLang==='ko'?item.nameKo:item.nameVi}</div>
                    <span className={css.sigCond} data-cond={item.condition}>
                      {condLabel(item.condition,previewLang)}
                    </span>
                    {(previewLang==='ko'?item.noteKo:item.noteVi)&&(
                      <div className={css.sigNote}>{previewLang==='ko'?item.noteKo:item.noteVi}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </>}

      {remove&&<Modal title={t('Xóa tiện ích?','편의시설을 삭제하시겠습니까?')} description={t(remove.nameVi,remove.nameKo)}
        close={()=>setRemove(null)}>
        <button type="button" disabled={locked} onClick={()=>{
          onAmenitiesChange(amenities.filter(item=>item.id!==remove.id));
          setRemove(null);
        }}>{t('Áp dụng xóa','삭제 적용')}</button>
      </Modal>}

      {/* Add / Edit Property Amenity Drawer */}
      {drawer&&(
        <AmenityEditDrawer
          initial={drawer.item}
          isNew={drawer.isNew}
          duplicate={duplicate}
          onSave={saved=>{
            const normalize=(value:string)=>value.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
            if(amenities.some(item=>item.id!==saved.id&&(
              normalize(item.nameVi)===normalize(saved.nameVi)||normalize(item.nameKo)===normalize(saved.nameKo)
            ))){
              setDuplicate(true);
              return;
            }
            if(drawer.isNew)onAmenitiesChange([...amenities,saved]);
            else onAmenitiesChange(amenities.map(a=>a.id===saved.id?saved:a));
            setDrawer(null);
          }}
          onClose={()=>setDrawer(null)}
        />
      )}
    </section>
  );
}

function AmenityEditDrawer({
  initial,isNew,duplicate,onSave,onClose,
}:{
  initial:PropertyAmenity;isNew:boolean;duplicate:boolean;onSave:(a:PropertyAmenity)=>void;onClose:()=>void;
}){
  const {t}=useLocale();
  const [draft,setDraft]=useState<PropertyAmenity>({...initial});

  return (
    <div className={css.drawerBackdrop} role="dialog" aria-modal="true" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
      <div className={css.drawer}>
        {duplicate&&<p role="alert">{t('Tên tiện ích đã tồn tại.','이미 등록된 편의시설명입니다.')}</p>}
        <header className={css.drawerHeader}>
          <h3>{isNew?t('Thêm tiện ích cơ sở lưu trú','숙소 편의시설 추가'):t('Chỉnh sửa tiện ích','편의시설 수정')}</h3>
          <button type="button" className={css.iconBtn} onClick={onClose}><X size={16}/></button>
        </header>
        <div className={css.drawerBody}>
          <label className={css.field}>
            {t('Nhóm tiện ích','편의시설 그룹')}
            <select value={draft.category} onChange={e=>setDraft(p=>({...p,category:e.target.value as AmenityCategoryId}))}>
              {AMENITY_CATEGORIES.map(([id,vi,ko])=><option key={id} value={id}>{t(vi,ko)}</option>)}
            </select>
          </label>
          <label className={css.field}>
            {t('Tên tiện ích (VI) *','편의시설명 (VI) *')}
            <input value={draft.nameVi} onChange={e=>setDraft(p=>({...p,nameVi:e.target.value}))}/>
          </label>
          <label className={css.field}>
            {t('Tên tiện ích (KO)','편의시설명 (KO)')}
            <input value={draft.nameKo} onChange={e=>setDraft(p=>({...p,nameKo:e.target.value}))}/>
          </label>
          <label className={css.field}>
            {t('Điều kiện sử dụng','이용 조건')}
            <select value={draft.condition} onChange={e=>setDraft(p=>({...p,condition:e.target.value as AmenityCondition}))}>
              {AMENITY_CONDITIONS.map(([id,vi,ko])=><option key={id} value={id}>{t(vi,ko)}</option>)}
            </select>
          </label>
          <label className={css.field}>
            {t('Ghi chú hiển thị (VI)','표시 메모 (VI)')}
            <input value={draft.noteVi} onChange={e=>setDraft(p=>({...p,noteVi:e.target.value}))}/>
          </label>
          <label className={css.field}>
            {t('Ghi chú hiển thị (KO)','표시 메모 (KO)')}
            <input value={draft.noteKo} onChange={e=>setDraft(p=>({...p,noteKo:e.target.value}))}/>
          </label>
          <label style={{display:'flex',alignItems:'center',gap:8,fontSize:'0.83rem',cursor:'pointer'}}>
            <input
              type="checkbox"
              className={css.amenityCheck}
              checked={draft.featured}
              onChange={e=>setDraft(p=>({...p,featured:e.target.checked,selected:true}))}
            />
            <span>{t('Đánh dấu tiện ích nổi bật trên Customer Website','고객 웹사이트 주요 편의시설로 강조')}</span>
          </label>
        </div>
        <footer className={css.drawerFooter}>
          <button type="button" onClick={onClose}>{t('Hủy','취소')}</button>
          <button
            type="button"
            className={css.primaryBtn}
            disabled={!draft.nameVi.trim()||!draft.nameKo.trim()}
            onClick={()=>onSave({...draft,nameVi:draft.nameVi.trim(),nameKo:draft.nameKo.trim()||draft.nameVi.trim()})}
          >
            {t('Áp dụng tiện ích','편의시설 적용')}
          </button>
        </footer>
      </div>
    </div>
  );
}
