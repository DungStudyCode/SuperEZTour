import {useState} from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarRange,
  CircleDollarSign,
  Copy,
  FileText,
  Info,
  Layers,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {useLocale} from '../../../../app/locale';
import {Modal} from '../../../../ui/components';
import type {CatalogContent} from '../../drafts';
import type {RoomTypeItem} from '../roomManagerModel';
import sharedCss from '../../products.module.css';
import {
  calcMarginCrossCurrency,
  convertCurrency,
  formatMoney,
  getDateValidityState,
  MEAL_PLANS,
} from './pricingModel';
import type {CurrencyCode,MealPlanKind,RatePlan} from './pricingModel';
import css from './AccommodationPricing.module.css';

interface RatePlanTabProps {
  rooms:RoomTypeItem[];
  plans:RatePlan[];
  policyItems:CatalogContent[];
  initialRoomFilter?:string;
  onPlansChange:(next:RatePlan[])=>void;
  onOpenPolicies:()=>void;
}

export function RatePlanTab({
  rooms,
  plans,
  policyItems,
  initialRoomFilter='',
  onPlansChange,
  onOpenPolicies,
}:RatePlanTabProps){
  const {t,locale}=useLocale();
  const [roomFilter,setRoomFilter]=useState(initialRoomFilter);
  const [query,setQuery]=useState('');
  const [drawer,setDrawer]=useState<{plan:RatePlan;isNew:boolean}|null>(null);
  const [deleteTarget,setDeleteTarget]=useState<RatePlan|null>(null);

  const roomName=(id:string)=>{
    const r=rooms.find(x=>x.id===id);
    return r?t(r.nameVi||r.nameKo,r.nameKo||r.nameVi):id;
  };
  const mealLabel=(m:MealPlanKind)=>{
    const f=MEAL_PLANS.find(([id])=>id===m);
    return f?t(f[1],f[2]):m;
  };

  const qNorm=query.trim().toLowerCase();
  const filtered=plans.filter(p=>{
    if(roomFilter&&p.roomId!==roomFilter)return false;
    if(qNorm){
      const hay=`${p.nameVi} ${p.nameKo} ${roomName(p.roomId)}`.toLowerCase();
      if(!hay.includes(qNorm))return false;
    }
    return true;
  });

  const openNew=()=>{
    const defaultRoom=roomFilter||rooms[0]?.id||'';
    setDrawer({
      isNew:true,
      plan:{
        id:'rp-'+crypto.randomUUID(),
        roomId:defaultRoom,
        mealPlan:'bed-breakfast',
        nameVi:'',
        nameKo:'',
        costAmount:2500000,
        costCurrency:'VND',
        saleAmount:180000,
        currency:'KRW',
        pricingMethod:'direct',
        markupPercent:25,
        minNights:1,
        maxNights:null,
        cancellationPolicyId:policyItems[0]?.id??null,
        cancellationVi:policyItems[0]?.headingVi??policyItems[0]?.bodyVi??'',
        cancellationKo:policyItems[0]?.headingKo??policyItems[0]?.bodyKo??'',
        validFrom:'2026-12-01',
        validTo:'2027-06-30',
        status:'draft',
        isDemo:true,
      },
    });
  };

  const duplicatePlan=(src:RatePlan)=>{
    onPlansChange([
      ...plans,
      {
        ...src,
        id:'rp-'+crypto.randomUUID(),
        nameVi:`${src.nameVi} (Bản sao)`,
        nameKo:`${src.nameKo} (복사본)`,
        status:'draft',
        isDemo:true,
      },
    ]);
  };

  return <>
    <div className={css.toolbar}>
      <div className={css.filters}>
        <div className={css.searchWrap}>
          <Search size={14}/>
          <input
            type="search"
            value={query}
            placeholder={t('Tìm theo tên gói giá hoặc hạng phòng…','요금제 또는 객실명 검색…')}
            onChange={e=>setQuery(e.target.value)}
          />
        </div>
        <select className={css.select} value={roomFilter} onChange={e=>setRoomFilter(e.target.value)}>
          <option value="">{t('Tất cả hạng phòng','전체 객실 유형')}</option>
          {rooms.map(r=><option key={r.id} value={r.id}>{t(r.nameVi,r.nameKo)}</option>)}
        </select>
      </div>
      <button type="button" className={css.primaryBtn} onClick={openNew}>
        <Plus size={15}/> {t('Thêm gói giá','요금제 추가')}
      </button>
    </div>

    {filtered.length===0?(
      <div style={{padding:'28px 16px',textAlign:'center',border:'1px dashed var(--line)',borderRadius:8,color:'var(--muted)',fontSize:'0.85rem'}}>
        {t('Chưa có gói giá phù hợp. Nhấn “Thêm gói giá” để tạo mới.','조건에 맞는 요금제가 없습니다. “요금제 추가”를 눌러 추가하세요.')}
      </div>
    ):(
      <div className={css.tableWrap}>
        <table className={css.table}>
          <thead>
            <tr>
              <th>{t('Hạng phòng','객실 유형')}</th>
              <th>{t('Tên gói giá','요금제명')}</th>
              <th>{t('Giá nhập','매입가')}</th>
              <th>{t('Giá bán','판매가')}</th>
              <th>{t('Lợi nhuận / Biên LN','수익 / 마진율')}</th>
              <th>{t('Hiệu lực','유효 기간')}</th>
              <th>{t('Trạng thái','상태')}</th>
              <th>{t('Thao tác','작업')}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(plan=>{
              const {profit,marginPct}=calcMarginCrossCurrency(plan.costAmount,plan.costCurrency,plan.saleAmount,plan.currency);
              const validity=getDateValidityState(plan.validFrom,plan.validTo);
              return (
                <tr key={plan.id}>
                  <td><strong>{roomName(plan.roomId)}</strong></td>
                  <td>
                    <div>{t(plan.nameVi,plan.nameKo)}</div>
                    <small style={{color:'var(--muted)',fontSize:'0.75rem'}}>
                      {mealLabel(plan.mealPlan)} · {t(`Tối thiểu ${plan.minNights} đêm`,`최소 ${plan.minNights}박`)}
                      {plan.maxNights?` · ${t(`Tối đa ${plan.maxNights} đêm`,`최대 ${plan.maxNights}박`)}`:''}
                    </small>
                  </td>
                  <td className={css.num}>{formatMoney(plan.costAmount,plan.costCurrency,locale)}</td>
                  <td className={css.num}><strong>{formatMoney(plan.saleAmount,plan.currency,locale)}</strong></td>
                  <td className={css.num}>
                    <span className={profit>=0?css.profitPos:css.profitNeg}>
                      {formatMoney(profit,plan.currency,locale)} ({marginPct}%)
                    </span>
                  </td>
                  <td className={css.num} style={{fontSize:'0.77rem',color:'#53647d'}}>
                    <div>{plan.validFrom} → {plan.validTo}</div>
                    <small style={{color:validity==='expired'?'#b42318':validity==='upcoming'?'#854d0e':'#16604a'}}>
                      {validity==='expired'?t('Đã hết hạn','기간 만료'):validity==='upcoming'?t('Sắp hiệu lực','적용 예정'):t('Trong thời hạn','유효 기간 내')}
                    </small>
                  </td>
                  <td>
                    <span className={sharedCss.status} data-value={plan.status==='active'?'published':plan.status==='paused'?'archived':'draft'}>
                      {plan.status==='active'?t('Kích hoạt','활성'):plan.status==='paused'?t('Tạm dừng','일시 중지'):t('Nháp','초안')}
                    </span>
                  </td>
                  <td>
                    <div className={css.rowActions}>
                      <button type="button" className={css.iconBtn} title={t('Chỉnh sửa','수정')} onClick={()=>setDrawer({plan,isNew:false})}>
                        <Pencil size={13}/>
                      </button>
                      <button type="button" className={css.iconBtn} title={t('Nhân bản','복제')} onClick={()=>duplicatePlan(plan)}>
                        <Copy size={13}/>
                      </button>
                      <button type="button" className={css.iconBtn} title={t('Xóa','삭제')} onClick={()=>setDeleteTarget(plan)}>
                        <Trash2 size={13}/>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    )}

    {drawer&&(
      <RatePlanDrawer
        initial={drawer.plan}
        isNew={drawer.isNew}
        rooms={rooms}
        policyItems={policyItems}
        onOpenPolicies={()=>{setDrawer(null);onOpenPolicies();}}
        onSave={saved=>{
          if(drawer.isNew)onPlansChange([...plans,saved]);
          else onPlansChange(plans.map(p=>p.id===saved.id?saved:p));
          setDrawer(null);
        }}
        onClose={()=>setDrawer(null)}
      />
    )}

    {deleteTarget&&(
      <Modal
        title={t('Xóa gói giá minh họa?','예시 요금제를 삭제하시겠습니까?')}
        description={t(deleteTarget.nameVi,deleteTarget.nameKo)}
        close={()=>setDeleteTarget(null)}
      >
        <div className={sharedCss.dialogActions}>
          <button type="button" onClick={()=>setDeleteTarget(null)}>{t('Hủy','취소')}</button>
          <button
            type="button"
            className="primary"
            onClick={()=>{onPlansChange(plans.filter(p=>p.id!==deleteTarget.id));setDeleteTarget(null);}}
          >
            {t('Xác nhận xóa','삭제 확인')}
          </button>
        </div>
      </Modal>
    )}
  </>;
}

function RatePlanDrawer({
  initial,
  isNew,
  rooms,
  policyItems,
  onOpenPolicies,
  onSave,
  onClose,
}:{
  initial:RatePlan;
  isNew:boolean;
  rooms:RoomTypeItem[];
  policyItems:CatalogContent[];
  onOpenPolicies:()=>void;
  onSave:(p:RatePlan)=>void;
  onClose:()=>void;
}){
  const {t,locale}=useLocale();
  const [draft,setDraft]=useState<RatePlan>(()=>({
    ...initial,
    costCurrency:initial.costCurrency??initial.currency??'KRW',
    pricingMethod:initial.pricingMethod??'direct',
    markupPercent:initial.markupPercent??25,
    maxNights:initial.maxNights??null,
  }));
  const [baseline]=useState(()=>JSON.stringify(initial));
  const [err,setErr]=useState<string|null>(null);
  const [discardOpen,setDiscardOpen]=useState(false);

  const dirty=JSON.stringify(draft)!==baseline;

  const convertedCost=convertCurrency(draft.costAmount,draft.costCurrency,draft.currency);
  const computedSale=draft.pricingMethod==='markup'
    ? (draft.currency==='USD'
        ? Math.round(convertedCost*(1+(draft.markupPercent??0)/100)*100)/100
        : Math.round(convertedCost*(1+(draft.markupPercent??0)/100)))
    : draft.saleAmount;

  const {profit,marginPct}=calcMarginCrossCurrency(draft.costAmount,draft.costCurrency,computedSale,draft.currency);
  const belowCost=computedSale>0&&computedSale<convertedCost;
  const dateValidity=getDateValidityState(draft.validFrom,draft.validTo);

  const requestClose=()=>{if(dirty)setDiscardOpen(true);else onClose();};

  const submit=()=>{
    if(!draft.roomId){setErr(t('Vui lòng chọn hạng phòng áp dụng.','적용 객실 유형을 선택하세요.'));return;}
    if(!draft.nameVi.trim()){setErr(t('Vui lòng nhập tên gói giá (Tiếng Việt).','요금제명(VI)을 입력하세요.'));return;}
    if(draft.costAmount<0||computedSale<=0){setErr(t('Giá nhập phải ≥ 0 và giá bán phải > 0.','매입가는 0 이상, 판매가는 0보다 커야 합니다.'));return;}
    if(draft.minNights<1){setErr(t('Số đêm tối thiểu phải ≥ 1.','최소 숙박 일수는 1박 이상이어야 합니다.'));return;}
    if(draft.maxNights!=null&&draft.maxNights<draft.minNights){
      setErr(t('Số đêm tối đa không được nhỏ hơn số đêm tối thiểu.','최대 숙박 일수는 최소 숙박 일수보다 작을 수 없습니다.'));
      return;
    }
    if(!draft.validFrom||!draft.validTo||draft.validTo<draft.validFrom){
      setErr(t('Ngày kết thúc hiệu lực phải bằng hoặc sau ngày bắt đầu.','유효 종료일은 시작일 이후여야 합니다.'));
      return;
    }
    setErr(null);
    const chosenPolicy=policyItems.find(p=>p.id===draft.cancellationPolicyId);
    onSave({
      ...draft,
      nameVi:draft.nameVi.trim(),
      nameKo:draft.nameKo.trim()||draft.nameVi.trim(),
      saleAmount:computedSale,
      cancellationVi:chosenPolicy?(chosenPolicy.headingVi||chosenPolicy.bodyVi):draft.cancellationVi,
      cancellationKo:chosenPolicy?(chosenPolicy.headingKo||chosenPolicy.bodyKo):draft.cancellationKo,
    });
  };

  return (
    <div className={css.drawerBackdrop} role="dialog" aria-modal="true" onMouseDown={e=>{if(e.target===e.currentTarget)requestClose();}}>
      <div className={css.drawer}>
        <header className={css.drawerHeader}>
          <div>
            <h3>{isNew?t('Thêm gói giá mới','새 요금제 추가'):t('Chỉnh sửa gói giá','요금제 수정')}</h3>
            <span style={{fontSize:'0.76rem',color:'var(--muted)'}}>
              {t('Đơn vị: phòng / đêm · Dữ liệu minh họa Prototype','단위: 객실 / 1박 · 프로토타입 데이터')}
            </span>
          </div>
          <button type="button" className={css.iconBtn} aria-label={t('Đóng','닫기')} onClick={requestClose}>
            <X size={16}/>
          </button>
        </header>

        <div className={css.drawerBody}>
          {err&&<div className={css.dangerAlert}><AlertTriangle size={15}/> <span>{err}</span></div>}

          {/* GROUP 1: Thông tin gói giá */}
          <section className={css.drawerGroup}>
            <div className={css.drawerGroupHead}>
              <h4><Layers size={15}/> {t('1. Thông tin gói giá','1. 요금제 기본 정보')}</h4>
            </div>
            <div className={css.grid2}>
              <label className={css.field}>
                {t('Hạng phòng áp dụng *','적용 객실 유형 *')}
                <select value={draft.roomId} onChange={e=>setDraft(p=>({...p,roomId:e.target.value}))}>
                  {rooms.map(r=><option key={r.id} value={r.id}>{t(r.nameVi,r.nameKo)}</option>)}
                </select>
              </label>
              <label className={css.field}>
                {t('Chế độ ăn uống','식사 조건')}
                <select value={draft.mealPlan} onChange={e=>setDraft(p=>({...p,mealPlan:e.target.value as MealPlanKind}))}>
                  {MEAL_PLANS.map(([id,vi,ko])=><option key={id} value={id}>{t(vi,ko)}</option>)}
                </select>
              </label>
              <label className={css.field}>
                {t('Tên gói giá (Tiếng Việt) *','요금제명 (VI) *')}
                <input
                  value={draft.nameVi}
                  placeholder={t('VD: Deluxe Twin · Kèm bữa sáng','예: 디럭스 트윈 · 조식 포함')}
                  onChange={e=>setDraft(p=>({...p,nameVi:e.target.value}))}
                />
              </label>
              <label className={css.field}>
                {t('Tên gói giá (Tiếng Hàn)','요금제명 (KO)')}
                <input
                  value={draft.nameKo}
                  placeholder="예: 디럭스 트윈 · 조식 포함"
                  onChange={e=>setDraft(p=>({...p,nameKo:e.target.value}))}
                />
              </label>
            </div>
          </section>

          {/* GROUP 2: Thiết lập giá */}
          <section className={css.drawerGroup}>
            <div className={css.drawerGroupHead}>
              <h4><CircleDollarSign size={15}/> {t('2. Thiết lập giá','2. 요금 설정')}</h4>
              <span className={sharedCss.status}>{t('Đơn vị: phòng / đêm','단위: 객실 / 1박')}</span>
            </div>

            <div className={css.methodToggle} role="group" aria-label={t('Phương thức tính giá bán','판매가 계산 방식')}>
              <button
                type="button"
                aria-pressed={draft.pricingMethod==='direct'}
                onClick={()=>setDraft(p=>({...p,pricingMethod:'direct',saleAmount:computedSale}))}
              >
                {t('Nhập giá bán trực tiếp','판매가 직접 입력')}
              </button>
              <button
                type="button"
                aria-pressed={draft.pricingMethod==='markup'}
                onClick={()=>setDraft(p=>({...p,pricingMethod:'markup'}))}
              >
                {t('Tính theo Markup (%)','마크업(%) 계산')}
              </button>
            </div>

            <div className={css.grid2}>
              <label className={css.field}>
                {t('Giá nhập / phòng / đêm','매입가 / 객실 / 1박')}
                <div className={css.moneyInputRow}>
                  <input
                    type="number"
                    min={0}
                    step={draft.costCurrency==='USD'?'0.01':'1000'}
                    value={draft.costAmount}
                    onChange={e=>setDraft(p=>({...p,costAmount:Math.max(0,Number(e.target.value)||0)}))}
                  />
                  <select
                    aria-label={t('Tiền tệ giá nhập','매입 통화')}
                    value={draft.costCurrency}
                    onChange={e=>setDraft(p=>({...p,costCurrency:e.target.value as CurrencyCode}))}
                  >
                    <option value="VND">VND</option>
                    <option value="KRW">KRW</option>
                    <option value="USD">USD</option>
                  </select>
                </div>
              </label>

              {draft.pricingMethod==='direct'?(
                <label className={css.field}>
                  {t('Giá bán / phòng / đêm *','판매가 / 객실 / 1박 *')}
                  <div className={css.moneyInputRow}>
                    <input
                      type="number"
                      min={0}
                      step={draft.currency==='USD'?'0.01':'1000'}
                      value={draft.saleAmount}
                      onChange={e=>setDraft(p=>({...p,saleAmount:Math.max(0,Number(e.target.value)||0)}))}
                    />
                    <select
                      aria-label={t('Tiền tệ giá bán','판매 통화')}
                      value={draft.currency}
                      onChange={e=>setDraft(p=>({...p,currency:e.target.value as CurrencyCode}))}
                    >
                      <option value="KRW">KRW</option>
                      <option value="VND">VND</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                </label>
              ):(
                <label className={css.field}>
                  {t('Tỷ lệ Markup (%) & Tiền tệ bán','마크업(%) 및 판매 통화')}
                  <div className={css.moneyInputRow}>
                    <input
                      type="number"
                      min={-50}
                      max={500}
                      step="0.5"
                      value={draft.markupPercent??25}
                      onChange={e=>setDraft(p=>({...p,markupPercent:Number(e.target.value)||0}))}
                    />
                    <select
                      aria-label={t('Tiền tệ giá bán','판매 통화')}
                      value={draft.currency}
                      onChange={e=>setDraft(p=>({...p,currency:e.target.value as CurrencyCode}))}
                    >
                      <option value="KRW">KRW</option>
                      <option value="VND">VND</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                </label>
              )}
            </div>

            {draft.costCurrency!==draft.currency&&(
              <div className={css.demoBanner} role="note">
                <Info size={14}/>
                <span>
                  {t(
                    `Đang quy đổi ${draft.costCurrency} → ${draft.currency} theo tỷ giá minh họa (Prototype). Tỷ giá chính thức sẽ lấy từ cấu hình hệ thống khi tích hợp Backend.`,
                    `프로토타입 예시 환율로 ${draft.costCurrency} → ${draft.currency} 환산 중입니다. 공식 환율은 백엔드 연동 시 시스템 설정에서 불러옵니다.`,
                  )}
                </span>
              </div>
            )}

            <div className={css.marginPanel}>
              <div>
                <span>{t('Giá vốn quy đổi','환산 원가')} ({draft.currency})</span>
                <strong>{formatMoney(convertedCost,draft.currency,locale)}</strong>
              </div>
              <div>
                <span>{t('Giá bán / phòng / đêm','판매가 / 객실 / 1박')}</span>
                <strong>{formatMoney(computedSale,draft.currency,locale)}</strong>
              </div>
              <div>
                <span>{t('Lợi nhuận gộp · Biên LN','매출총이익 · 마진율')}</span>
                <strong className={profit>=0?css.profitPos:css.profitNeg}>
                  {formatMoney(profit,draft.currency,locale)} ({marginPct}%)
                </strong>
              </div>
            </div>

            {belowCost&&(
              <div className={css.dangerAlert} role="alert">
                <AlertTriangle size={15}/>
                <span>
                  {t(
                    'Cảnh báo: Giá bán đang thấp hơn giá vốn quy đổi (lợi nhuận âm). Hãy kiểm tra lại giá nhập, tỷ lệ markup hoặc đơn vị tiền tệ.',
                    '경고: 판매가가 환산 원가보다 낮습니다(적자). 매입가, 마크업 또는 통화를 다시 확인하세요.',
                  )}
                </span>
              </div>
            )}
          </section>

          {/* GROUP 3: Điều kiện áp dụng */}
          <section className={css.drawerGroup}>
            <div className={css.drawerGroupHead}>
              <h4><CalendarRange size={15}/> {t('3. Điều kiện áp dụng','3. 적용 조건')}</h4>
            </div>
            <div className={css.grid2}>
              <label className={css.field}>
                {t('Số đêm tối thiểu *','최소 숙박 일수 *')}
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={draft.minNights}
                  onChange={e=>setDraft(p=>({...p,minNights:Math.max(1,Number(e.target.value)||1)}))}
                />
              </label>
              <label className={css.field}>
                {t('Số đêm tối đa (tùy chọn)','최대 숙박 일수 (선택)')}
                <input
                  type="number"
                  min={1}
                  max={90}
                  placeholder={t('Không giới hạn','제한 없음')}
                  value={draft.maxNights??''}
                  onChange={e=>setDraft(p=>({...p,maxNights:e.target.value.trim()===''?null:Math.max(1,Number(e.target.value)||1)}))}
                />
              </label>
              <label className={css.field}>
                {t('Hiệu lực từ ngày *','적용 시작일 *')}
                <input type="date" value={draft.validFrom} onChange={e=>setDraft(p=>({...p,validFrom:e.target.value}))}/>
              </label>
              <label className={css.field}>
                {t('Hiệu lực đến ngày *','적용 종료일 *')}
                <input type="date" value={draft.validTo} onChange={e=>setDraft(p=>({...p,validTo:e.target.value}))}/>
              </label>
            </div>
          </section>

          {/* GROUP 4: Chính sách & trạng thái */}
          <section className={css.drawerGroup}>
            <div className={css.drawerGroupHead}>
              <h4><FileText size={15}/> {t('4. Chính sách & trạng thái','4. 정책 및 상태')}</h4>
            </div>

            {policyItems.length===0?(
              <div className={css.emptyPolicyBox}>
                <span>
                  {t(
                    'Chưa có chính sách hủy nào trong module Chính sách & FAQ của cơ sở lưu trú này.',
                    '이 숙소의 정책 및 FAQ 모듈에 등록된 취소 정책이 아직 없습니다.',
                  )}
                </span>
                <button type="button" onClick={onOpenPolicies} style={{display:'inline-flex',alignItems:'center',gap:5}}>
                  {t('Đi tới Chính sách & FAQ','정책 및 FAQ로 이동')} <ArrowRight size={13}/>
                </button>
              </div>
            ):(
              <label className={css.field}>
                {t('Chính sách hủy áp dụng (chọn từ Chính sách & FAQ)','적용 취소 정책 (정책 및 FAQ에서 선택)')}
                <select
                  value={draft.cancellationPolicyId??''}
                  onChange={e=>setDraft(p=>({...p,cancellationPolicyId:e.target.value||null}))}
                >
                  <option value="">{t('Chọn chính sách hủy…','취소 정책 선택…')}</option>
                  {policyItems.map(item=>(
                    <option key={item.id} value={item.id}>
                      {t(item.headingVi||item.bodyVi.slice(0,80),item.headingKo||item.bodyKo.slice(0,80))}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className={css.grid2}>
              <label className={css.field}>
                {t('Trạng thái kích hoạt','활성화 상태')}
                <select value={draft.status} onChange={e=>setDraft(p=>({...p,status:e.target.value as RatePlan['status']}))}>
                  <option value="active">{t('Đang kích hoạt','활성화됨')}</option>
                  <option value="draft">{t('Nháp','초안')}</option>
                  <option value="paused">{t('Tạm dừng','일시 중지')}</option>
                </select>
              </label>
              <div className={css.field}>
                <span>{t('Hiệu lực thực tế theo ngày','날짜 기준 실제 유효 상태')}</span>
                <div style={{display:'flex',alignItems:'center',minHeight:34}}>
                  <span
                    className={sharedCss.status}
                    data-value={dateValidity==='active'?'published':dateValidity==='upcoming'?'draft':'archived'}
                  >
                    {dateValidity==='active'
                      ? t('Đang trong thời hạn hiệu lực','유효 기간 내')
                      : dateValidity==='upcoming'
                        ? t('Chưa tới ngày hiệu lực','적용 예정')
                        : t('Đã hết hạn hiệu lực','기간 만료')}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>

        <footer className={css.drawerFooter}>
          <span style={{fontSize:'0.77rem',color:'var(--muted)'}}>
            {dirty
              ? t('Có thay đổi chưa lưu (Prototype — không ghi CSDL)','저장되지 않은 변경사항 있음 (프로토타입)')
              : t('Prototype — chỉ lưu tạm trong phiên','프로토타입 — 세션 내 임시 유지')}
          </span>
          <div style={{display:'flex',gap:8}}>
            <button type="button" onClick={requestClose}>{t('Hủy','취소')}</button>
            <button type="button" className={css.primaryBtn} onClick={submit}>{t('Lưu gói giá','요금제 저장')}</button>
          </div>
        </footer>
      </div>

      {discardOpen&&(
        <Modal title={t('Bỏ thay đổi chưa lưu?','저장하지 않고 닫으시겠습니까?')} description="" close={()=>setDiscardOpen(false)}>
          <div className={sharedCss.dialogActions}>
            <button type="button" onClick={()=>setDiscardOpen(false)}>{t('Tiếp tục sửa','계속 편집')}</button>
            <button type="button" className="primary" onClick={()=>{setDiscardOpen(false);onClose();}}>{t('Bỏ thay đổi','닫기')}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
