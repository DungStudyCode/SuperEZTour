import {useMemo,useState} from 'react';
import {AlertTriangle,Pencil,Plus,Trash2,X} from 'lucide-react';
import {useLocale} from '../../../../app/locale';
import {Modal} from '../../../../ui/components';
import type {RoomTypeItem} from '../roomManagerModel';
import sharedCss from '../../products.module.css';
import {
  convertFromKrw,
  formatMoney,
  simulateAccommodationStay,
  SURCHARGE_KINDS,
  SURCHARGE_UNITS,
} from './pricingModel';
import type {
  CurrencyCode,
  PricingRule,
  RatePlan,
  SimulationInput,
  SurchargeKind,
  SurchargeRule,
  SurchargeUnit,
} from './pricingModel';
import css from './AccommodationPricing.module.css';

/* ==================== TAB 3: SURCHARGE MANAGER ==================== */

interface SurchargeTabProps {
  rooms:RoomTypeItem[];
  plans:RatePlan[];
  surcharges:SurchargeRule[];
  onSurchargesChange:(next:SurchargeRule[])=>void;
}

export function SurchargeManagerTab({rooms,plans,surcharges,onSurchargesChange}:SurchargeTabProps){
  const {t,locale}=useLocale();
  const [drawer,setDrawer]=useState<{item:SurchargeRule;isNew:boolean}|null>(null);

  const kindLabel=(k:SurchargeKind)=>{const f=SURCHARGE_KINDS.find(([id])=>id===k);return f?t(f[1],f[2]):k;};
  const unitLabel=(u:SurchargeUnit)=>{const f=SURCHARGE_UNITS.find(([id])=>id===u);return f?t(f[1],f[2]):u;};
  const scopeLabel=(s:SurchargeRule)=>{
    if(s.roomId==='all'&&s.ratePlanId==='all')return t('Toàn bộ phòng & gói giá','전체 객실 및 요금제');
    const r=rooms.find(x=>x.id===s.roomId);
    const p=plans.find(x=>x.id===s.ratePlanId);
    return [r?t(r.nameVi,r.nameKo):t('Tất cả phòng','전체 객실'),p?t(p.nameVi,p.nameKo):t('Tất cả gói','전체 요금제')].join(' · ');
  };

  const openNew=()=>{
    setDrawer({
      isNew:true,
      item:{
        id:'sc-'+crypto.randomUUID(),
        kind:'addon',
        nameVi:'',
        nameKo:'',
        roomId:'all',
        ratePlanId:'all',
        conditionVi:'',
        conditionKo:'',
        dateFrom:'2026-12-01',
        dateTo:'2027-12-31',
        costAmount:30000,
        saleAmount:45000,
        currency:'KRW',
        unit:'guest',
        mandatory:false,
        status:'active',
      },
    });
  };

  return <>
    <div className={css.toolbar}>
      <span style={{fontSize:'0.83rem',color:'var(--muted)'}}>
        {t('Quản lý phụ thu người lớn, trẻ em theo độ tuổi, giường phụ, lễ Tết, nhận/trả phòng và dịch vụ bổ sung.',
          '성인 추가, 연령별 아동, 엑스트라 베드, 공휴일 갈라, 얼리/레이트 체크아웃 및 부가 서비스를 관리합니다.')}
      </span>
      <button type="button" className={css.primaryBtn} onClick={openNew}>
        <Plus size={15}/> {t('Thêm phụ thu','추가 요금 등록')}
      </button>
    </div>

    <div className={css.tableWrap}>
      <table className={css.table}>
        <thead>
          <tr>
            <th>{t('Tên phụ thu','추가 요금명')}</th>
            <th>{t('Loại','유형')}</th>
            <th>{t('Phạm vi áp dụng','적용 대상')}</th>
            <th>{t('Thời gian','적용 기간')}</th>
            <th>{t('Giá nhập / Bán','매입 / 판매가')}</th>
            <th>{t('Đơn vị','단위')}</th>
            <th>{t('Trạng thái','상태')}</th>
            <th>{t('Thao tác','작업')}</th>
          </tr>
        </thead>
        <tbody>
          {surcharges.map(sc=>(
            <tr key={sc.id}>
              <td>
                <strong>{t(sc.nameVi,sc.nameKo)}</strong>
                {(sc.conditionVi||sc.conditionKo)&&(
                  <small style={{display:'block',color:'var(--muted)',fontSize:'0.75rem'}}>
                    {t(sc.conditionVi,sc.conditionKo)}
                  </small>
                )}
              </td>
              <td><span className={sharedCss.status}>{kindLabel(sc.kind)}</span></td>
              <td style={{fontSize:'0.79rem'}}>{scopeLabel(sc)}</td>
              <td className={css.num} style={{fontSize:'0.77rem',color:'#53647d'}}>{sc.dateFrom} → {sc.dateTo}</td>
              <td className={css.num}>
                <span style={{color:'var(--muted)'}}>{formatMoney(sc.costAmount,sc.currency,locale)}</span>
                {' / '}
                <strong>{formatMoney(sc.saleAmount,sc.currency,locale)}</strong>
              </td>
              <td>{unitLabel(sc.unit)}</td>
              <td>
                <span className={sharedCss.status} data-value={sc.status==='active'?'published':'archived'}>
                  {sc.status==='active'?t('Đang áp dụng','적용 중'):t('Tạm dừng','일시 중지')}
                </span>
              </td>
              <td>
                <div className={css.rowActions}>
                  <button type="button" className={css.iconBtn} title={t('Sửa','수정')} onClick={()=>setDrawer({item:sc,isNew:false})}><Pencil size={13}/></button>
                  <button type="button" className={css.iconBtn} title={t('Xóa','삭제')} onClick={()=>onSurchargesChange(surcharges.filter(x=>x.id!==sc.id))}><Trash2 size={13}/></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    {drawer&&(
      <SurchargeDrawer
        initial={drawer.item}
        isNew={drawer.isNew}
        rooms={rooms}
        plans={plans}
        onSave={saved=>{
          if(drawer.isNew)onSurchargesChange([...surcharges,saved]);
          else onSurchargesChange(surcharges.map(x=>x.id===saved.id?saved:x));
          setDrawer(null);
        }}
        onClose={()=>setDrawer(null)}
      />
    )}
  </>;
}

function SurchargeDrawer({
  initial,isNew,rooms,plans,onSave,onClose,
}:{
  initial:SurchargeRule;isNew:boolean;rooms:RoomTypeItem[];plans:RatePlan[];
  onSave:(s:SurchargeRule)=>void;onClose:()=>void;
}){
  const {t}=useLocale();
  const [draft,setDraft]=useState<SurchargeRule>({...initial});
  const [baseline]=useState(()=>JSON.stringify(initial));
  const [discard,setDiscard]=useState(false);
  const dirty=JSON.stringify(draft)!==baseline;
  const closeReq=()=>{if(dirty)setDiscard(true);else onClose();};

  return (
    <div className={css.drawerBackdrop} role="dialog" aria-modal="true" onMouseDown={e=>{if(e.target===e.currentTarget)closeReq();}}>
      <div className={css.drawer}>
        <header className={css.drawerHeader}>
          <h3>{isNew?t('Thêm quy tắc phụ thu','추가 요금 규칙 등록'):t('Chỉnh sửa phụ thu','추가 요금 수정')}</h3>
          <button type="button" className={css.iconBtn} onClick={closeReq}><X size={16}/></button>
        </header>
        <div className={css.drawerBody}>
          <div className={css.grid2}>
            <label className={css.field}>
              {t('Loại phụ thu','추가 요금 유형')}
              <select value={draft.kind} onChange={e=>setDraft(p=>({...p,kind:e.target.value as SurchargeKind}))}>
                {SURCHARGE_KINDS.map(([id,vi,ko])=><option key={id} value={id}>{t(vi,ko)}</option>)}
              </select>
            </label>
            <label className={css.field}>
              {t('Đơn vị tính','청구 단위')}
              <select value={draft.unit} onChange={e=>setDraft(p=>({...p,unit:e.target.value as SurchargeUnit}))}>
                {SURCHARGE_UNITS.map(([id,vi,ko])=><option key={id} value={id}>{t(vi,ko)}</option>)}
              </select>
            </label>
            <label className={css.field}>
              {t('Tên phụ thu (VI) *','추가 요금명 (VI) *')}
              <input value={draft.nameVi} onChange={e=>setDraft(p=>({...p,nameVi:e.target.value}))}/>
            </label>
            <label className={css.field}>
              {t('Tên phụ thu (KO)','추가 요금명 (KO)')}
              <input value={draft.nameKo} onChange={e=>setDraft(p=>({...p,nameKo:e.target.value}))}/>
            </label>
            <label className={css.field}>
              {t('Hạng phòng áp dụng','적용 객실')}
              <select value={draft.roomId} onChange={e=>setDraft(p=>({...p,roomId:e.target.value}))}>
                <option value="all">{t('Tất cả hạng phòng','전체 객실')}</option>
                {rooms.map(r=><option key={r.id} value={r.id}>{t(r.nameVi,r.nameKo)}</option>)}
              </select>
            </label>
            <label className={css.field}>
              {t('Gói giá áp dụng','적용 요금제')}
              <select value={draft.ratePlanId} onChange={e=>setDraft(p=>({...p,ratePlanId:e.target.value}))}>
                <option value="all">{t('Tất cả gói giá','전체 요금제')}</option>
                {plans.map(p=><option key={p.id} value={p.id}>{t(p.nameVi,p.nameKo)}</option>)}
              </select>
            </label>
          </div>

          {draft.kind==='child-age'&&(
            <div className={css.grid2}>
              <label className={css.field}>
                {t('Tuổi từ','시작 연령')}
                <input type="number" min={0} max={17} value={draft.ageFrom??6} onChange={e=>setDraft(p=>({...p,ageFrom:Number(e.target.value)||0}))}/>
              </label>
              <label className={css.field}>
                {t('Tuổi đến','종료 연령')}
                <input type="number" min={0} max={17} value={draft.ageTo??11} onChange={e=>setDraft(p=>({...p,ageTo:Number(e.target.value)||0}))}/>
              </label>
            </div>
          )}

          <div className={css.grid2}>
            <label className={css.field}>
              {t('Giá nhập (KRW)','매입가 (KRW)')}
              <input type="number" min={0} value={draft.costAmount} onChange={e=>setDraft(p=>({...p,costAmount:Number(e.target.value)||0}))}/>
            </label>
            <label className={css.field}>
              {t('Giá bán (KRW)','판매가 (KRW)')}
              <input type="number" min={0} value={draft.saleAmount} onChange={e=>setDraft(p=>({...p,saleAmount:Number(e.target.value)||0}))}/>
            </label>
            <label className={css.field}>
              {t('Áp dụng từ ngày','적용 시작일')}
              <input type="date" value={draft.dateFrom} onChange={e=>setDraft(p=>({...p,dateFrom:e.target.value}))}/>
            </label>
            <label className={css.field}>
              {t('Áp dụng đến ngày','적용 종료일')}
              <input type="date" value={draft.dateTo} onChange={e=>setDraft(p=>({...p,dateTo:e.target.value}))}/>
            </label>
            <label className={css.field}>
              {t('Điều kiện áp dụng (VI)','적용 조건 (VI)')}
              <input value={draft.conditionVi} onChange={e=>setDraft(p=>({...p,conditionVi:e.target.value}))}/>
            </label>
            <label className={css.field}>
              {t('Điều kiện áp dụng (KO)','적용 조건 (KO)')}
              <input value={draft.conditionKo} onChange={e=>setDraft(p=>({...p,conditionKo:e.target.value}))}/>
            </label>
          </div>

          <label className={css.field} style={{maxWidth:220}}>
            {t('Trạng thái','상태')}
            <select value={draft.status} onChange={e=>setDraft(p=>({...p,status:e.target.value as SurchargeRule['status']}))}>
              <option value="active">{t('Đang áp dụng','적용 중')}</option>
              <option value="paused">{t('Tạm dừng','일시 중지')}</option>
            </select>
          </label>
        </div>

        <footer className={css.drawerFooter}>
          <span style={{fontSize:'0.77rem',color:'var(--muted)'}}>{t('Prototype — lưu tạm trong phiên','프로토타입 — 세션 내 임시 유지')}</span>
          <div style={{display:'flex',gap:8}}>
            <button type="button" onClick={closeReq}>{t('Hủy','취소')}</button>
            <button
              type="button"
              className={css.primaryBtn}
              disabled={!draft.nameVi.trim()}
              onClick={()=>onSave({...draft,nameVi:draft.nameVi.trim(),nameKo:draft.nameKo.trim()||draft.nameVi.trim()})}
            >
              {t('Lưu phụ thu','저장')}
            </button>
          </div>
        </footer>
      </div>

      {discard&&(
        <Modal title={t('Bỏ thay đổi chưa lưu?','저장하지 않고 닫으시겠습니까?')} description="" close={()=>setDiscard(false)}>
          <div className={sharedCss.dialogActions}>
            <button type="button" onClick={()=>setDiscard(false)}>{t('Tiếp tục sửa','계속 편집')}</button>
            <button type="button" className="primary" onClick={()=>{setDiscard(false);onClose();}}>{t('Bỏ thay đổi','닫기')}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ==================== TAB 4: PRICING SIMULATOR ==================== */

interface PricingSimulatorTabProps {
  rooms:RoomTypeItem[];
  plans:RatePlan[];
  rules:PricingRule[];
  surcharges:SurchargeRule[];
}

export function PricingSimulatorTab({rooms,plans,rules,surcharges}:PricingSimulatorTabProps){
  const {t,locale}=useLocale();
  const [sim,setSim]=useState<SimulationInput>(()=>({
    roomId:plans[1]?.roomId??rooms[0]?.id??'',
    ratePlanId:plans[1]?.id??plans[0]?.id??'',
    checkIn:'2026-12-29',
    checkOut:'2027-01-01',
    roomCount:1,
    adults:2,
    childAges:[8],
    extraBeds:0,
    selectedAddonIds:[],
    displayCurrency:'KRW',
  }));

  const room=rooms.find(r=>r.id===sim.roomId);
  const roomPlans=plans.filter(p=>p.roomId===sim.roomId);
  const plan=roomPlans.find(p=>p.id===sim.ratePlanId)??roomPlans[0];

  const optionalAddons=surcharges.filter(s=>
    s.status==='active' &&
    !s.mandatory &&
    !['extra-adult','child-age','extra-bed'].includes(s.kind)
  );

  const result=useMemo(
    ()=>simulateAccommodationStay({...sim,ratePlanId:plan?.id??''},room,plan,rules,surcharges),
    [sim,room,plan,rules,surcharges],
  );

  const fmt=(krw:number)=>formatMoney(convertFromKrw(krw,sim.displayCurrency),sim.displayCurrency,locale);

  const setChildCount=(nextCount:number)=>{
    const count=Math.max(0,Math.min(8,nextCount));
    setSim(prev=>{
      const ages=[...prev.childAges];
      while(ages.length<count)ages.push(7);
      return {...prev,childAges:ages.slice(0,count)};
    });
  };

  return (
    <div className={css.simLayout}>
      {/* Left Column: Stay Configuration */}
      <div className={css.simCard}>
        <h3>{t('Cấu hình lưu trú tính thử','시뮬레이션 투숙 조건')}</h3>

        <div className={css.grid2}>
          <label className={css.field}>
            {t('Hạng phòng','객실 유형')}
            <select
              value={sim.roomId}
              onChange={e=>{
                const nextRoom=e.target.value;
                const firstPlan=plans.find(p=>p.roomId===nextRoom);
                setSim(p=>({...p,roomId:nextRoom,ratePlanId:firstPlan?.id??''}));
              }}
            >
              {rooms.map(r=><option key={r.id} value={r.id}>{t(r.nameVi,r.nameKo)}</option>)}
            </select>
          </label>
          <label className={css.field}>
            {t('Gói giá','요금제')}
            <select value={plan?.id??''} onChange={e=>setSim(p=>({...p,ratePlanId:e.target.value}))}>
              {roomPlans.map(p=><option key={p.id} value={p.id}>{t(p.nameVi,p.nameKo)}</option>)}
            </select>
          </label>
          <label className={css.field}>
            {t('Ngày nhận phòng','체크인')}
            <input type="date" value={sim.checkIn} onChange={e=>setSim(p=>({...p,checkIn:e.target.value}))}/>
          </label>
          <label className={css.field}>
            {t('Ngày trả phòng','체크아웃')}
            <input type="date" value={sim.checkOut} onChange={e=>setSim(p=>({...p,checkOut:e.target.value}))}/>
          </label>
        </div>

        <div className={css.grid3}>
          <label className={css.field}>
            {t('Số đêm (tự động)','숙박 일수')}
            <input readOnly value={`${result.nights} ${t('đêm','박')}`} style={{background:'#f6f8fb'}}/>
          </label>
          <label className={css.field}>
            {t('Số phòng','객실 수')}
            <input type="number" min={1} max={10} value={sim.roomCount} onChange={e=>setSim(p=>({...p,roomCount:Math.max(1,Number(e.target.value)||1)}))}/>
          </label>
          <label className={css.field}>
            {t('Giường phụ','엑스트라 베드')}
            <input type="number" min={0} max={5} value={sim.extraBeds} onChange={e=>setSim(p=>({...p,extraBeds:Math.max(0,Number(e.target.value)||0)}))}/>
          </label>
        </div>

        <div className={css.grid2}>
          <label className={css.field}>
            {t('Số người lớn','성인 수')}
            <input type="number" min={1} max={20} value={sim.adults} onChange={e=>setSim(p=>({...p,adults:Math.max(1,Number(e.target.value)||1)}))}/>
          </label>
          <label className={css.field}>
            {t('Số trẻ em','아동 수')}
            <input type="number" min={0} max={8} value={sim.childAges.length} onChange={e=>setChildCount(Number(e.target.value)||0)}/>
          </label>
        </div>

        {sim.childAges.length>0&&(
          <div className={css.field}>
            <span>{t('Độ tuổi từng trẻ em','아동별 연령')}</span>
            <div className={css.ageRow}>
              {sim.childAges.map((age,idx)=>(
                <span key={idx} className={css.ageChip}>
                  {t(`Trẻ ${idx+1}`,`아동 ${idx+1}`)}:
                  <input
                    type="number"
                    min={0}
                    max={17}
                    value={age}
                    onChange={e=>{
                      const val=Math.max(0,Math.min(17,Number(e.target.value)||0));
                      setSim(prev=>({...prev,childAges:prev.childAges.map((a,i)=>i===idx?val:a)}));
                    }}
                  />
                  {t('tuổi','세')}
                </span>
              ))}
            </div>
          </div>
        )}

        <div style={{fontSize:'0.79rem',color:'#485872',background:'#f5f8fc',padding:'8px 10px',borderRadius:6}}>
          {t(result.distributionNoteVi,result.distributionNoteKo)}
        </div>

        {optionalAddons.length>0&&(
          <div className={css.field}>
            <span>{t('Dịch vụ bổ sung','추가 서비스 선택')}</span>
            <div style={{display:'grid',gap:6}}>
              {optionalAddons.map(ad=>(
                <label key={ad.id} className={css.addonCheck}>
                  <span style={{display:'inline-flex',alignItems:'center',gap:8}}>
                    <input
                      type="checkbox"
                      checked={sim.selectedAddonIds.includes(ad.id)}
                      onChange={()=>setSim(prev=>({
                        ...prev,
                        selectedAddonIds:prev.selectedAddonIds.includes(ad.id)
                          ? prev.selectedAddonIds.filter(x=>x!==ad.id)
                          : [...prev.selectedAddonIds,ad.id],
                      }))}
                    />
                    <span>{t(ad.nameVi,ad.nameKo)}</span>
                  </span>
                  <strong className={css.num}>{fmt(ad.saleAmount)}</strong>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Detailed Simulation Breakdown */}
      <div className={css.simCard}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}>
          <h3>{t('Kết quả tính thử giá','요금 시뮬레이션 결과')}</h3>
          <select
            className={css.select}
            aria-label={t('Tiền tệ hiển thị','표시 통화')}
            value={sim.displayCurrency}
            onChange={e=>setSim(p=>({...p,displayCurrency:e.target.value as CurrencyCode}))}
          >
            <option value="KRW">KRW (₩ · {t('Ưu tiên','기본')})</option>
            <option value="VND">VND (₫)</option>
            <option value="USD">USD ($)</option>
          </select>
        </div>

        {sim.displayCurrency!=='KRW'&&(
          <div style={{fontSize:'0.76rem',color:'var(--muted)'}}>
            {t('Tỷ giá quy đổi minh họa (Prototype); tỷ giá chính thức sẽ kết nối nguồn xác thực trong Pricing Engine.',
              '프로토타입 참고 환율입니다. 공식 환율은 Pricing Engine의 검증된 환율 소스와 연동됩니다.')}
          </div>
        )}

        {(locale==='ko'?result.warningsKo:result.warningsVi).map((w,i)=>(
          <div key={i} className={css.warnBox}>
            <AlertTriangle size={15}/> <span>{w}</span>
          </div>
        ))}

        {/* Summary KPI Strip */}
        <div className={css.simSummaryGrid}>
          <div className={`${css.simStat} ${css.simStatAccent}`}>
            <span>{t('Tổng giá bán dự kiến','예상 총 판매가')}</span>
            <strong>{fmt(result.totalSale)}</strong>
          </div>
          <div className={css.simStat}>
            <span>{t('Tổng giá nhập','총 매입가')}</span>
            <strong>{fmt(result.totalCost)}</strong>
          </div>
          <div className={css.simStat}>
            <span>{t('Lợi nhuận dự kiến','예상 수익')}</span>
            <strong className={result.profit>=0?css.profitPos:css.profitNeg}>{fmt(result.profit)}</strong>
          </div>
          <div className={css.simStat}>
            <span>{t('Tỷ suất lợi nhuận','마진율')}</span>
            <strong className={result.profit>=0?css.profitPos:css.profitNeg}>{result.marginPct}%</strong>
          </div>
        </div>

        {/* Nightly Breakdown */}
        <div>
          <strong style={{display:'block',fontSize:'0.82rem',marginBottom:6,color:'#19273c'}}>
            {t('Chi tiết giá phòng từng đêm','일자별 객실 요금 내역')} ({sim.roomCount} {t('phòng','객실')})
          </strong>
          <div className={css.tableWrap}>
            <table className={css.table}>
              <thead>
                <tr>
                  <th>{t('Đêm','날짜')}</th>
                  <th>{t('Quy tắc áp dụng','적용 규칙')}</th>
                  <th>{t('Giá bán / phòng','객실당 판매가')}</th>
                  <th>{t('Thành tiền','소계')}</th>
                </tr>
              </thead>
              <tbody>
                {result.nightlyRows.map(n=>(
                  <tr key={n.date}>
                    <td className={css.num}>{n.date}</td>
                    <td>{n.rule?t(n.rule.nameVi,n.rule.nameKo):n.sale!=null?t('Giá cơ bản gói giá','요금제 기본가'):t('Chưa thiết lập','미설정')}</td>
                    <td className={css.num}>{n.sale!=null?fmt(n.sale):'—'}</td>
                    <td className={css.num}><strong>{n.sale!=null?fmt(n.sale*sim.roomCount):'—'}</strong></td>
                  </tr>
                ))}
                <tr style={{background:'#f8fafc',fontWeight:650}}>
                  <td colSpan={3}>{t('Tổng tiền phòng','객실 요금 합계')}</td>
                  <td className={css.num}>{fmt(result.roomSubtotalSale)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Surcharges Breakdown */}
        <div>
          <strong style={{display:'block',fontSize:'0.82rem',marginBottom:6,color:'#19273c'}}>
            {t('Chi tiết phụ thu','추가 요금 내역')}
          </strong>
          {result.surchargeLines.length===0?(
            <div style={{fontSize:'0.8rem',color:'var(--muted)'}}>{t('Không có phụ thu phát sinh cho cấu hình này.','적용되는 추가 요금이 없습니다.')}</div>
          ):(
            <div className={css.tableWrap}>
              <table className={css.table}>
                <thead>
                  <tr>
                    <th>{t('Khoản phụ thu','항목')}</th>
                    <th>{t('Số lượng','수량')}</th>
                    <th>{t('Giá nhập','매입가')}</th>
                    <th>{t('Giá bán','판매가')}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.surchargeLines.map(line=>(
                    <tr key={line.id}>
                      <td>{t(line.nameVi,line.nameKo)}</td>
                      <td className={css.num}>{line.qtyLabel}</td>
                      <td className={css.num}>{fmt(line.cost)}</td>
                      <td className={css.num}><strong>{fmt(line.sale)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
