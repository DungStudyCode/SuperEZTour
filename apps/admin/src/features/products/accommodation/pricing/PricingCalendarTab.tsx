import {useMemo,useState} from 'react';
import {AlertTriangle,ChevronLeft,ChevronRight,Copy,Pencil,Plus,Trash2} from 'lucide-react';
import {useLocale} from '../../../../app/locale';
import type {RoomTypeItem} from '../roomManagerModel';
import sharedCss from '../../products.module.css';
import {detectRuleOverlaps,formatMoney,resolveDayPrice,RULE_KINDS} from './pricingModel';
import type {PricingRule,RatePlan,RuleKind} from './pricingModel';
import css from './AccommodationPricing.module.css';

interface PricingCalendarTabProps {
  rooms:RoomTypeItem[];
  plans:RatePlan[];
  rules:PricingRule[];
  onRulesChange:(next:PricingRule[])=>void;
}

const WEEKDAYS_VI=['CN','T2','T3','T4','T5','T6','T7'];
const WEEKDAYS_KO=['일','월','화','수','목','금','토'];

export function PricingCalendarTab({rooms,plans,rules,onRulesChange}:PricingCalendarTabProps){
  const {t,locale}=useLocale();
  const [selectedRoomId,setSelectedRoomId]=useState<string>(()=>plans[1]?.roomId??plans[0]?.roomId??rooms[0]?.id??'');
  const roomPlans=plans.filter(p=>p.roomId===selectedRoomId);
  const [selectedPlanId,setSelectedPlanId]=useState<string>(()=>plans[1]?.id??plans[0]?.id??'');
  const activePlan=roomPlans.find(p=>p.id===selectedPlanId)??roomPlans[0];

  const [year,setYear]=useState(2026);
  const [month,setMonth]=useState(11); // 0-indexed: 11 = Dec 2026
  const [rangeStart,setRangeStart]=useState<string|null>(null);
  const [rangeEnd,setRangeEnd]=useState<string|null>(null);

  // Bulk / quick edit state
  const [bulkKind,setBulkKind]=useState<RuleKind>('custom');
  const [bulkNameVi,setBulkNameVi]=useState('');
  const [bulkCost,setBulkCost]=useState(200000);
  const [bulkSale,setBulkSale]=useState(260000);
  const [editingRuleId,setEditingRuleId]=useState<string|null>(null);

  const planRules=useMemo(
    ()=>rules.filter(r=>activePlan&&r.roomId===activePlan.roomId&&r.ratePlanId===activePlan.id),
    [rules,activePlan],
  );
  const overlaps=useMemo(
    ()=>activePlan?detectRuleOverlaps(rules,activePlan.roomId,activePlan.id):[],
    [rules,activePlan],
  );

  const daysInMonth=new Date(Date.UTC(year,month+1,0)).getUTCDate();
  const firstDow=new Date(Date.UTC(year,month,1)).getUTCDay();

  const shiftMonth=(delta:number)=>{
    const d=new Date(Date.UTC(year,month+delta,1));
    setYear(d.getUTCFullYear());
    setMonth(d.getUTCMonth());
  };

  const handleDayClick=(dateStr:string)=>{
    if(!rangeStart||(rangeStart&&rangeEnd)){
      setRangeStart(dateStr);
      setRangeEnd(null);
      const current=resolveDayPrice(dateStr,activePlan,rules);
      setBulkCost(current.cost??activePlan?.costAmount??180000);
      setBulkSale(current.sale??activePlan?.saleAmount??230000);
      setEditingRuleId(null);
    }else if(dateStr<rangeStart){
      setRangeEnd(rangeStart);
      setRangeStart(dateStr);
    }else{
      setRangeEnd(dateStr);
    }
  };

  const isSelected=(ds:string)=>{
    if(!rangeStart)return false;
    if(!rangeEnd)return ds===rangeStart;
    return ds>=rangeStart&&ds<=rangeEnd;
  };

  const applyBulkRule=()=>{
    if(!activePlan||!rangeStart)return;
    const from=rangeStart;
    const to=rangeEnd??rangeStart;
    const nameVi=bulkNameVi.trim()||`${t('Điều chỉnh giá','요금 조정')} ${from}${to!==from?` → ${to}`:''}`;
    if(editingRuleId){
      onRulesChange(rules.map(r=>r.id===editingRuleId?{
        ...r,kind:bulkKind,nameVi,nameKo:nameVi,dateFrom:from,dateTo:to,
        costAmount:bulkCost,saleAmount:bulkSale,
      }:r));
      setEditingRuleId(null);
    }else{
      onRulesChange([
        ...rules,
        {
          id:'rule-'+crypto.randomUUID(),
          roomId:activePlan.roomId,
          ratePlanId:activePlan.id,
          kind:bulkKind,
          nameVi,
          nameKo:nameVi,
          dateFrom:from,
          dateTo:to,
          weekdays:bulkKind==='weekend'?[5,6]:undefined,
          costAmount:bulkCost,
          saleAmount:bulkSale,
          currency:activePlan.currency,
          status:'active',
        },
      ]);
    }
    setBulkNameVi('');
    setRangeStart(null);
    setRangeEnd(null);
  };

  const startEditRule=(r:PricingRule)=>{
    setEditingRuleId(r.id);
    setBulkKind(r.kind);
    setBulkNameVi(r.nameVi);
    setRangeStart(r.dateFrom);
    setRangeEnd(r.dateTo);
    setBulkCost(r.costAmount);
    setBulkSale(r.saleAmount);
  };

  const duplicateRule=(r:PricingRule)=>{
    onRulesChange([...rules,{...r,id:'rule-'+crypto.randomUUID(),nameVi:`${r.nameVi} (Copy)`,nameKo:`${r.nameKo} (복사)`}]);
  };

  const monthTitle=new Intl.DateTimeFormat(locale==='ko'?'ko-KR':'vi-VN',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(year,month,1)));
  const ruleKindLabel=(k:RuleKind)=>{const f=RULE_KINDS.find(([id])=>id===k);return f?t(f[1],f[2]):k;};

  return <>
    <div className={css.calendarControls}>
      <div className={css.filters}>
        <select
          className={css.select}
          aria-label={t('Chọn hạng phòng','객실 선택')}
          value={selectedRoomId}
          onChange={e=>{
            const nextRoom=e.target.value;
            setSelectedRoomId(nextRoom);
            const firstPlan=plans.find(p=>p.roomId===nextRoom);
            setSelectedPlanId(firstPlan?.id??'');
          }}
        >
          {rooms.map(r=><option key={r.id} value={r.id}>{t(r.nameVi,r.nameKo)}</option>)}
        </select>

        <select
          className={css.select}
          aria-label={t('Chọn gói giá','요금제 선택')}
          value={activePlan?.id??''}
          onChange={e=>setSelectedPlanId(e.target.value)}
        >
          {roomPlans.length===0&&<option value="">{t('Chưa có gói giá','요금제 없음')}</option>}
          {roomPlans.map(p=><option key={p.id} value={p.id}>{t(p.nameVi,p.nameKo)}</option>)}
        </select>
      </div>

      <div className={css.monthNav}>
        <button type="button" className={css.iconBtn} aria-label={t('Tháng trước','이전 달')} onClick={()=>shiftMonth(-1)}>
          <ChevronLeft size={16}/>
        </button>
        <span className={css.monthLabel}>{monthTitle}</span>
        <button type="button" className={css.iconBtn} aria-label={t('Tháng sau','다음 달')} onClick={()=>shiftMonth(1)}>
          <ChevronRight size={16}/>
        </button>
      </div>
    </div>

    <div className={css.legend}>
      <span className={css.legendItem}><span className={`${css.swatch} ${css.swNormal}`}/> {t('Ngày thường','평일')}</span>
      <span className={css.legendItem}><span className={`${css.swatch} ${css.swWeekend}`}/> {t('Cuối tuần','주말')}</span>
      <span className={css.legendItem}><span className={`${css.swatch} ${css.swSeason}`}/> {t('Cao điểm / Mùa','성수기/시즌')}</span>
      <span className={css.legendItem}><span className={`${css.swatch} ${css.swHoliday}`}/> {t('Lễ Tết / Đặc biệt','공휴일/특별')}</span>
      <span className={css.legendItem}><span className={`${css.swatch} ${css.swUnset}`}/> {t('Chưa thiết lập','미설정')}</span>
    </div>

    {overlaps.length>0&&(
      <div className={css.warnBox} role="alert">
        <AlertTriangle size={16}/>
        <div>
          <strong>{t('Cảnh báo trùng khoảng thời gian quy tắc giá','요금 규칙 기간 중복 경고')}:</strong>{' '}
          {t(
            `Phát hiện ${overlaps.length} cặp quy tắc trùng ngày (VD: “${overlaps[0].a.nameVi}” và “${overlaps[0].b.nameVi}”). Hệ thống không tự cộng chồng giá; thứ tự ưu tiên chính thức sẽ xác nhận trong Pricing Engine contract.`,
            `${overlaps.length}건의 날짜 중복 규칙이 있습니다. 요금은 자동 합산되지 않으며 최종 우선순위는 Pricing Engine 계약에서 확정됩니다.`,
          )}
        </div>
      </div>
    )}

    {/* 7-column Monthly Grid */}
    <div className={css.calGrid}>
      {(locale==='ko'?WEEKDAYS_KO:WEEKDAYS_VI).map(wd=>(
        <div key={wd} className={css.calWeekday}>{wd}</div>
      ))}
      {Array.from({length:firstDow}).map((_,i)=><div key={`e-${i}`} className={css.calEmpty}/>)}
      {Array.from({length:daysInMonth}).map((_,i)=>{
        const day=i+1;
        const ds=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
        const res=resolveDayPrice(ds,activePlan,rules);
        return (
          <button
            key={ds}
            type="button"
            className={css.calCell}
            data-tier={res.tier}
            data-selected={isSelected(ds)?'true':undefined}
            onClick={()=>handleDayClick(ds)}
          >
            <div className={css.calDayTop}>
              <span>{day}</span>
              {res.matchedCount>1&&<AlertTriangle size={11} color="#b45309"/>}
            </div>
            {res.sale!=null?(
              <span className={css.calPrice}>
                {activePlan?.currency==='KRW'?`₩${Math.round(res.sale/1000)}k`:formatMoney(res.sale,activePlan?.currency??'KRW',locale)}
              </span>
            ):(
              <span className={css.calUnsetText}>—</span>
            )}
          </button>
        );
      })}
    </div>

    {/* Bulk / Range Rate Editor */}
    <div className={css.bulkBar}>
      <label>
        {t('Khoảng ngày đã chọn','선택 기간')}
        <input
          readOnly
          style={{width:190,background:'#fff'}}
          value={rangeStart?`${rangeStart}${rangeEnd&&rangeEnd!==rangeStart?` → ${rangeEnd}`:''}`:t('Click chọn 1 ngày hoặc 2 ngày','날짜 클릭 (1일 또는 구간)')}
        />
      </label>
      <label>
        {t('Loại quy tắc','규칙 유형')}
        <select value={bulkKind} onChange={e=>setBulkKind(e.target.value as RuleKind)}>
          {RULE_KINDS.map(([id,vi,ko])=><option key={id} value={id}>{t(vi,ko)}</option>)}
        </select>
      </label>
      <label>
        {t('Tên quy tắc','규칙명')}
        <input style={{width:170}} value={bulkNameVi} placeholder={t('VD: Mùa hè cao điểm','예: 여름 성수기')} onChange={e=>setBulkNameVi(e.target.value)}/>
      </label>
      <label>
        {t('Giá nhập','매입가')}
        <input type="number" style={{width:105}} value={bulkCost} onChange={e=>setBulkCost(Number(e.target.value)||0)}/>
      </label>
      <label>
        {t('Giá bán','판매가')}
        <input type="number" style={{width:105}} value={bulkSale} onChange={e=>setBulkSale(Number(e.target.value)||0)}/>
      </label>
      <button type="button" className={css.primaryBtn} disabled={!activePlan||!rangeStart} onClick={applyBulkRule}>
        <Plus size={14}/> {editingRuleId?t('Cập nhật quy tắc','규칙 수정'):t('Áp dụng giá hàng loạt','일괄 요금 적용')}
      </button>
    </div>

    {/* Pricing Rules Table */}
    <div className={css.tableWrap}>
      <table className={css.table}>
        <thead>
          <tr>
            <th>{t('Loại quy tắc','유형')}</th>
            <th>{t('Tên quy tắc giá','규칙명')}</th>
            <th>{t('Thời gian áp dụng','적용 기간')}</th>
            <th>{t('Giá nhập','매입가')}</th>
            <th>{t('Giá bán','판매가')}</th>
            <th>{t('Trạng thái','상태')}</th>
            <th>{t('Thao tác','작업')}</th>
          </tr>
        </thead>
        <tbody>
          {planRules.length===0?(
            <tr>
              <td colSpan={7} style={{textAlign:'center',color:'var(--muted)',padding:18}}>
                {t('Chưa có quy tắc giá riêng — đang dùng giá cơ bản của gói giá.','별도 요금 규칙이 없어 요금제 기본가를 사용 중입니다.')}
              </td>
            </tr>
          ):planRules.map(rule=>(
            <tr key={rule.id}>
              <td><span className={sharedCss.status}>{ruleKindLabel(rule.kind)}</span></td>
              <td><strong>{t(rule.nameVi,rule.nameKo)}</strong></td>
              <td className={css.num}>{rule.dateFrom} → {rule.dateTo}</td>
              <td className={css.num}>{formatMoney(rule.costAmount,rule.currency,locale)}</td>
              <td className={css.num}><strong>{formatMoney(rule.saleAmount,rule.currency,locale)}</strong></td>
              <td>
                <span className={sharedCss.status} data-value={rule.status==='active'?'published':'archived'}>
                  {rule.status==='active'?t('Đang bật','활성'):t('Tạm tắt','비활성')}
                </span>
              </td>
              <td>
                <div className={css.rowActions}>
                  <button type="button" className={css.iconBtn} title={t('Sửa','수정')} onClick={()=>startEditRule(rule)}><Pencil size={13}/></button>
                  <button type="button" className={css.iconBtn} title={t('Sao chép','복사')} onClick={()=>duplicateRule(rule)}><Copy size={13}/></button>
                  <button type="button" className={css.iconBtn} title={t('Xóa','삭제')} onClick={()=>onRulesChange(rules.filter(x=>x.id!==rule.id))}><Trash2 size={13}/></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>;
}
