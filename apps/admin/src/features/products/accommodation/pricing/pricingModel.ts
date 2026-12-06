import type {RoomTypeItem} from '../roomManagerModel';

export type CurrencyCode='KRW'|'VND'|'USD';
export type MealPlanKind='room-only'|'bed-breakfast'|'half-board'|'full-board'|'custom';
export type RuleKind='base'|'weekend'|'season'|'holiday'|'custom';
export type SurchargeKind=
  |'extra-adult'|'child-age'|'extra-bed'|'extra-breakfast'|'gala-dinner'
  |'early-checkin'|'late-checkout'|'addon'|'custom';
export type SurchargeUnit='guest'|'child'|'room'|'night'|'once'|'stay';

export interface RatePlan {
  id:string;
  roomId:string;
  mealPlan:MealPlanKind;
  nameVi:string;
  nameKo:string;
  costAmount:number;
  costCurrency:CurrencyCode;
  saleAmount:number;
  currency:CurrencyCode;
  pricingMethod:'direct'|'markup';
  markupPercent?:number;
  minNights:number;
  maxNights?:number|null;
  cancellationPolicyId?:string|null;
  cancellationVi:string;
  cancellationKo:string;
  validFrom:string;
  validTo:string;
  status:'active'|'paused'|'draft';
  isDemo?:boolean;
}

export interface PricingRule {
  id:string;
  roomId:string;
  ratePlanId:string;
  kind:RuleKind;
  nameVi:string;
  nameKo:string;
  dateFrom:string;
  dateTo:string;
  weekdays?:number[]; // 0=Sun..6=Sat
  costAmount:number;
  saleAmount:number;
  currency:CurrencyCode;
  status:'active'|'paused';
}

export interface SurchargeRule {
  id:string;
  kind:SurchargeKind;
  nameVi:string;
  nameKo:string;
  roomId:string; // 'all' or RoomTypeItem.id
  ratePlanId:string; // 'all' or RatePlan.id
  conditionVi:string;
  conditionKo:string;
  ageFrom?:number;
  ageTo?:number;
  dateFrom:string;
  dateTo:string;
  costAmount:number;
  saleAmount:number;
  currency:CurrencyCode;
  unit:SurchargeUnit;
  mandatory:boolean;
  status:'active'|'paused';
}

export const MEAL_PLANS:[MealPlanKind,string,string][]=[
  ['room-only','Chỉ phòng (Room Only)','룸 온리 (Room Only)'],
  ['bed-breakfast','Kèm bữa sáng (B&B)','조식 포함 (B&B)'],
  ['half-board','Bán trú (Half Board)','하프보드 (Half Board)'],
  ['full-board','Trọn gói ăn uống (Full Board)','풀보드 (Full Board)'],
  ['custom','Gói giá tùy chỉnh','사용자 지정 요금제'],
];

export const RULE_KINDS:[RuleKind,string,string][]=[
  ['base','Giá cơ bản','기본 요금'],
  ['weekend','Giá cuối tuần','주말 요금'],
  ['season','Giá theo mùa','시즌 요금'],
  ['holiday','Giá ngày đặc biệt / Lễ Tết','공휴일 / 특별 요금'],
  ['custom','Tùy chỉnh theo khoảng ngày','기간 지정 요금'],
];

export const SURCHARGE_KINDS:[SurchargeKind,string,string][]=[
  ['extra-adult','Người lớn bổ sung','성인 추가'],
  ['child-age','Trẻ em theo độ tuổi','아동 연령별'],
  ['extra-bed','Giường phụ','엑스트라 베드'],
  ['extra-breakfast','Bữa sáng bổ sung','조식 추가'],
  ['gala-dinner','Bữa ăn bắt buộc dịp lễ','공휴일 의무 갈라 디너'],
  ['early-checkin','Nhận phòng sớm','얼리 체크인'],
  ['late-checkout','Trả phòng muộn','레이트 체크아웃'],
  ['addon','Dịch vụ bổ sung','추가 서비스'],
  ['custom','Phụ thu tùy chỉnh','기타 추가 요금'],
];

export const SURCHARGE_UNITS:[SurchargeUnit,string,string][]=[
  ['guest','Khách','인'],
  ['child','Trẻ em','아동'],
  ['room','Phòng','객실'],
  ['night','Đêm','박'],
  ['once','Lượt','회'],
  ['stay','Kỳ lưu trú','투숙당'],
];

// Reference display rates for prototype simulation only (real FX source to be integrated in Pricing Engine).
export const PROTO_FX_FROM_KRW:Record<CurrencyCode,number>={
  KRW:1,
  VND:18.2,
  USD:0.00072,
};

export function convertFromKrw(amountKrw:number,currency:CurrencyCode):number{
  if(currency==='KRW')return Math.round(amountKrw);
  if(currency==='VND')return Math.round((amountKrw*PROTO_FX_FROM_KRW.VND)/1000)*1000;
  return Math.round(amountKrw*PROTO_FX_FROM_KRW.USD*100)/100;
}

export function convertToKrw(amount:number,currency:CurrencyCode):number{
  if(currency==='KRW')return amount;
  return amount/PROTO_FX_FROM_KRW[currency];
}

export function convertCurrency(amount:number,from:CurrencyCode,to:CurrencyCode):number{
  if(from===to)return amount;
  return convertFromKrw(convertToKrw(amount,from),to);
}

export function formatMoney(amount:number,currency:CurrencyCode,locale:'vi'|'ko'):string{
  return new Intl.NumberFormat(locale==='ko'?'ko-KR':'vi-VN',{
    style:'currency',
    currency,
    maximumFractionDigits:currency==='USD'?2:0,
  }).format(amount);
}

export function calcMargin(cost:number,sale:number):{profit:number;marginPct:number}{
  const profit=sale-cost;
  const marginPct=sale>0?Math.round((profit/sale)*1000)/10:0;
  return {profit,marginPct};
}

export function calcMarginCrossCurrency(
  costAmount:number,
  costCurrency:CurrencyCode,
  saleAmount:number,
  saleCurrency:CurrencyCode,
):{convertedCost:number;profit:number;marginPct:number}{
  const convertedCost=convertCurrency(costAmount,costCurrency,saleCurrency);
  const {profit,marginPct}=calcMargin(convertedCost,saleAmount);
  return {convertedCost,profit,marginPct};
}

export function getDateValidityState(validFrom:string,validTo:string):'active'|'upcoming'|'expired'{
  const today=new Date().toISOString().slice(0,10);
  if(validTo&&today>validTo)return 'expired';
  if(validFrom&&today<validFrom)return 'upcoming';
  return 'active';
}

export function createInitialRatePlans(rooms:RoomTypeItem[]):RatePlan[]{
  const r0=rooms[0]?.id??'proto-room-superior-king';
  const r1=rooms[1]?.id??'proto-room-deluxe-twin';
  const r2=rooms[2]?.id??'proto-room-family-suite';
  const r3=rooms[3]?.id??'proto-room-ocean-suite';
  return [
    {
      id:'rp-sup-ro',roomId:r0,mealPlan:'room-only',
      nameVi:'Superior King · Room Only',nameKo:'슈페리어 킹 · 룸 온리',
      costAmount:2650000,costCurrency:'VND',saleAmount:185000,currency:'KRW',pricingMethod:'direct',minNights:1,maxNights:null,
      cancellationVi:'Miễn phí hủy trước 5 ngày',cancellationKo:'체크인 5일 전까지 무료 취소',
      validFrom:'2026-12-01',validTo:'2027-06-30',status:'active',isDemo:true,
    },
    {
      id:'rp-sup-bb',roomId:r0,mealPlan:'bed-breakfast',
      nameVi:'Superior King · Kèm bữa sáng',nameKo:'슈페리어 킹 · 조식 포함',
      costAmount:3050000,costCurrency:'VND',saleAmount:215000,currency:'KRW',pricingMethod:'direct',minNights:1,maxNights:14,
      cancellationVi:'Miễn phí hủy trước 7 ngày',cancellationKo:'체크인 7일 전까지 무료 취소',
      validFrom:'2026-12-01',validTo:'2027-06-30',status:'active',isDemo:true,
    },
    {
      id:'rp-dlx-bb',roomId:r1,mealPlan:'bed-breakfast',
      nameVi:'Deluxe Twin · Kèm bữa sáng',nameKo:'디럭스 트윈 · 조식 포함',
      costAmount:210000,costCurrency:'KRW',saleAmount:268000,currency:'KRW',pricingMethod:'direct',minNights:1,maxNights:null,
      cancellationVi:'Miễn phí hủy trước 7 ngày',cancellationKo:'체크인 7일 전까지 무료 취소',
      validFrom:'2026-12-01',validTo:'2027-06-30',status:'active',isDemo:true,
    },
    {
      id:'rp-dlx-hb',roomId:r1,mealPlan:'half-board',
      nameVi:'Deluxe Twin · Half Board (Sáng + Tối)',nameKo:'디럭스 트윈 · 하프보드(조/석식)',
      costAmount:265000,costCurrency:'KRW',saleAmount:335000,currency:'KRW',pricingMethod:'direct',minNights:2,maxNights:10,
      cancellationVi:'Miễn phí hủy trước 10 ngày',cancellationKo:'체크인 10일 전까지 무료 취소',
      validFrom:'2026-12-01',validTo:'2027-06-30',status:'active',isDemo:true,
    },
    {
      id:'rp-fam-bb',roomId:r2,mealPlan:'bed-breakfast',
      nameVi:'Family Suite · Gia đình kèm bữa sáng',nameKo:'패밀리 스위트 · 패밀리 조식 포함',
      costAmount:360000,costCurrency:'KRW',saleAmount:455000,currency:'KRW',pricingMethod:'direct',minNights:2,maxNights:null,
      cancellationVi:'Miễn phí hủy trước 10 ngày',cancellationKo:'체크인 10일 전까지 무료 취소',
      validFrom:'2026-12-01',validTo:'2027-06-30',status:'active',isDemo:true,
    },
    {
      id:'rp-ocn-fb',roomId:r3,mealPlan:'full-board',
      nameVi:'Ocean View Suite · Full Board VIP',nameKo:'오션뷰 스위트 · 풀보드 VIP',
      costAmount:375,costCurrency:'USD',saleAmount:650000,currency:'KRW',pricingMethod:'direct',minNights:2,maxNights:7,
      cancellationVi:'Không hoàn hủy trong vòng 14 ngày',cancellationKo:'14일 이내 취소 불가',
      validFrom:'2026-12-01',validTo:'2027-06-30',status:'draft',isDemo:true,
    },
  ];
}

export function createInitialPricingRules(plans:RatePlan[]):PricingRule[]{
  const p0=plans[1]??plans[0];
  const p1=plans[2]??plans[0];
  if(!p0)return [];
  const rules:PricingRule[]=[
    {
      id:'rule-sup-wknd',roomId:p0.roomId,ratePlanId:p0.id,kind:'weekend',
      nameVi:'Phụ trội cuối tuần (T6–T7)',nameKo:'주말 요금 (금–토)',
      dateFrom:'2026-12-01',dateTo:'2027-03-31',weekdays:[5,6],
      costAmount:188000,saleAmount:242000,currency:'KRW',status:'active',
    },
    {
      id:'rule-sup-peak',roomId:p0.roomId,ratePlanId:p0.id,kind:'season',
      nameVi:'Mùa cao điểm Giáng Sinh & Năm mới',nameKo:'연말연시 성수기 요금',
      dateFrom:'2026-12-20',dateTo:'2027-01-05',
      costAmount:220000,saleAmount:285000,currency:'KRW',status:'active',
    },
    {
      id:'rule-sup-ny',roomId:p0.roomId,ratePlanId:p0.id,kind:'holiday',
      nameVi:'Đêm Giao thừa 31/12',nameKo:'12월 31일 연말 특별 요금',
      dateFrom:'2026-12-31',dateTo:'2026-12-31',
      costAmount:260000,saleAmount:340000,currency:'KRW',status:'active',
    },
  ];
  if(p1&&p1.id!==p0.id){
    rules.push({
      id:'rule-dlx-wknd',roomId:p1.roomId,ratePlanId:p1.id,kind:'weekend',
      nameVi:'Cuối tuần Deluxe Twin',nameKo:'디럭스 트윈 주말 요금',
      dateFrom:'2026-12-01',dateTo:'2027-03-31',weekdays:[5,6],
      costAmount:235000,saleAmount:298000,currency:'KRW',status:'active',
    });
  }
  return rules;
}

export const INITIAL_SURCHARGES:SurchargeRule[]=[
  {
    id:'sc-extra-adult',kind:'extra-adult',
    nameVi:'Phụ thu người lớn thứ 3',nameKo:'성인 3인째 추가 요금',
    roomId:'all',ratePlanId:'all',
    conditionVi:'Áp dụng khi vượt số người lớn tiêu chuẩn của phòng',
    conditionKo:'객실 기준 성인 수 초과 시 적용',
    dateFrom:'2026-12-01',dateTo:'2027-12-31',
    costAmount:48000,saleAmount:65000,currency:'KRW',unit:'night',mandatory:true,status:'active',
  },
  {
    id:'sc-child-6-11',kind:'child-age',
    nameVi:'Phụ thu trẻ em 6–11 tuổi (ngủ chung)',nameKo:'아동 6–11세 추가 (기존 침대)',
    roomId:'all',ratePlanId:'all',
    conditionVi:'Trẻ từ 6 đến 11 tuổi dùng chung giường có bữa sáng',
    conditionKo:'만 6–11세 기존 침대 이용 및 조식 포함',
    ageFrom:6,ageTo:11,
    dateFrom:'2026-12-01',dateTo:'2027-12-31',
    costAmount:22000,saleAmount:32000,currency:'KRW',unit:'child',mandatory:true,status:'active',
  },
  {
    id:'sc-extra-bed',kind:'extra-bed',
    nameVi:'Giường phụ tiêu chuẩn resort',nameKo:'리조트 표준 엑스트라 베드',
    roomId:'all',ratePlanId:'all',
    conditionVi:'Kê tối đa 1 giường phụ mỗi phòng theo chính sách hạng phòng',
    conditionKo:'객실 정책에 따라 객실당 최대 1개 추가',
    dateFrom:'2026-12-01',dateTo:'2027-12-31',
    costAmount:55000,saleAmount:75000,currency:'KRW',unit:'night',mandatory:false,status:'active',
  },
  {
    id:'sc-gala-nye',kind:'gala-dinner',
    nameVi:'Tiệc Gala Giao thừa bắt buộc (31/12)',nameKo:'12/31 연말 의무 갈라 디너',
    roomId:'all',ratePlanId:'all',
    conditionVi:'Bắt buộc cho khách lưu trú qua đêm 31/12',
    conditionKo:'12월 31일 투숙객 필수 적용',
    dateFrom:'2026-12-31',dateTo:'2026-12-31',
    costAmount:95000,saleAmount:125000,currency:'KRW',unit:'guest',mandatory:true,status:'active',
  },
  {
    id:'sc-late-out',kind:'late-checkout',
    nameVi:'Trả phòng muộn đến 18:00',nameKo:'레이트 체크아웃 (18:00까지)',
    roomId:'all',ratePlanId:'all',
    conditionVi:'Tùy tình trạng phòng trống thực tế',
    conditionKo:'당일 객실 상황에 따라 적용',
    dateFrom:'2026-12-01',dateTo:'2027-12-31',
    costAmount:60000,saleAmount:85000,currency:'KRW',unit:'room',mandatory:false,status:'active',
  },
];

export function detectRuleOverlaps(rules:PricingRule[],roomId:string,ratePlanId:string):{a:PricingRule;b:PricingRule}[]{
  const active=rules.filter(r=>r.status==='active'&&r.roomId===roomId&&r.ratePlanId===ratePlanId);
  const overlaps:{a:PricingRule;b:PricingRule}[]=[];
  for(let i=0;i<active.length;i++){
    for(let j=i+1;j<active.length;j++){
      const a=active[i],b=active[j];
      if(a.dateFrom<=b.dateTo&&b.dateFrom<=a.dateTo){
        overlaps.push({a,b});
      }
    }
  }
  return overlaps;
}

export interface DayPriceResolution {
  date:string;
  tier:'normal'|'weekend'|'season'|'holiday'|'unset';
  cost:number|null;
  sale:number|null;
  rule:PricingRule|null;
  matchedCount:number;
}

const PRECEDENCE:Record<RuleKind,number>={holiday:5,custom:4,season:3,weekend:2,base:1};

export function resolveDayPrice(dateStr:string,plan:RatePlan|undefined,rules:PricingRule[]):DayPriceResolution{
  if(!plan)return {date:dateStr,tier:'unset',cost:null,sale:null,rule:null,matchedCount:0};
  const d=new Date(dateStr+'T00:00:00Z');
  const dow=d.getUTCDay();
  const matched=rules.filter(r=>{
    if(r.status!=='active'||r.roomId!==plan.roomId||r.ratePlanId!==plan.id)return false;
    if(dateStr<r.dateFrom||dateStr>r.dateTo)return false;
    if(r.weekdays&&r.weekdays.length>0&&!r.weekdays.includes(dow))return false;
    return true;
  });
  if(matched.length>0){
    const sorted=[...matched].sort((a,b)=>PRECEDENCE[b.kind]-PRECEDENCE[a.kind]);
    const winner=sorted[0];
    const tier=winner.kind==='holiday'?'holiday':winner.kind==='season'||winner.kind==='custom'?'season':winner.kind==='weekend'?'weekend':'normal';
    return {date:dateStr,tier,cost:winner.costAmount,sale:winner.saleAmount,rule:winner,matchedCount:matched.length};
  }
  if(dateStr>=plan.validFrom&&dateStr<=plan.validTo&&plan.saleAmount>0){
    const costKrw=Math.round(convertToKrw(plan.costAmount,plan.costCurrency));
    const saleKrw=Math.round(convertToKrw(plan.saleAmount,plan.currency));
    return {date:dateStr,tier:'normal',cost:costKrw,sale:saleKrw,rule:null,matchedCount:0};
  }
  return {date:dateStr,tier:'unset',cost:null,sale:null,rule:null,matchedCount:0};
}

export interface SimulationInput {
  roomId:string;
  ratePlanId:string;
  checkIn:string;
  checkOut:string;
  roomCount:number;
  adults:number;
  childAges:number[];
  extraBeds:number;
  selectedAddonIds:string[];
  displayCurrency:CurrencyCode;
}

export interface SimulationResult {
  nights:number;
  nightlyRows:DayPriceResolution[];
  roomSubtotalCost:number;
  roomSubtotalSale:number;
  surchargeLines:{id:string;nameVi:string;nameKo:string;qtyLabel:string;cost:number;sale:number}[];
  totalCost:number;
  totalSale:number;
  profit:number;
  marginPct:number;
  distributionNoteVi:string;
  distributionNoteKo:string;
  warningsVi:string[];
  warningsKo:string[];
}

export function simulateAccommodationStay(
  input:SimulationInput,
  room:RoomTypeItem|undefined,
  plan:RatePlan|undefined,
  rules:PricingRule[],
  surcharges:SurchargeRule[],
):SimulationResult{
  const warningsVi:string[]=[];
  const warningsKo:string[]=[];

  const start=new Date(input.checkIn+'T00:00:00Z');
  const end=new Date(input.checkOut+'T00:00:00Z');
  const nights=Number.isFinite(start.getTime())&&Number.isFinite(end.getTime())
    ? Math.max(0,Math.round((end.getTime()-start.getTime())/86400000))
    : 0;

  if(nights<=0){
    warningsVi.push('Ngày trả phòng phải sau ngày nhận phòng ít nhất 1 đêm.');
    warningsKo.push('체크아웃 날짜는 체크인보다 최소 1박 이후여야 합니다.');
  }
  if(plan&&nights>0&&nights<plan.minNights){
    warningsVi.push(`Gói giá yêu cầu lưu trú tối thiểu ${plan.minNights} đêm (hiện chọn ${nights} đêm).`);
    warningsKo.push(`선택한 요금제는 최소 ${plan.minNights}박 이상이어야 합니다(현재 ${nights}박).`);
  }
  if(plan?.maxNights&&nights>plan.maxNights){
    warningsVi.push(`Gói giá áp dụng tối đa ${plan.maxNights} đêm (hiện chọn ${nights} đêm).`);
    warningsKo.push(`선택한 요금제는 최대 ${plan.maxNights}박까지 적용됩니다(현재 ${nights}박).`);
  }

  const rooms=Math.max(1,input.roomCount);
  const totalGuests=input.adults+input.childAges.length;
  const adultsPerRoom=Math.ceil(input.adults/rooms);
  const childrenPerRoom=Math.ceil(input.childAges.length/rooms);
  const guestsPerRoom=Math.ceil(totalGuests/rooms);

  if(room){
    if(adultsPerRoom>room.maxAdults){
      warningsVi.push(`Vượt số người lớn tối đa mỗi phòng (${adultsPerRoom} > ${room.maxAdults}). Cần tăng số phòng hoặc đổi hạng phòng.`);
      warningsKo.push(`객실당 최대 성인 수를 초과했습니다(${adultsPerRoom} > ${room.maxAdults}). 객실 수를 늘리거나 객실 유형을 변경하세요.`);
    }
    if(childrenPerRoom>room.maxChildren){
      warningsVi.push(`Vượt số trẻ em tối đa mỗi phòng (${childrenPerRoom} > ${room.maxChildren}).`);
      warningsKo.push(`객실당 최대 아동 수를 초과했습니다(${childrenPerRoom} > ${room.maxChildren}).`);
    }
    if(guestsPerRoom>room.maxGuests){
      warningsVi.push(`Vượt tổng sức chứa tối đa mỗi phòng (${guestsPerRoom} > ${room.maxGuests} khách).`);
      warningsKo.push(`객실당 총 최대 정원을 초과했습니다(${guestsPerRoom} > ${room.maxGuests}인).`);
    }
  }

  const nightlyRows:DayPriceResolution[]=[];
  let roomSubtotalCost=0;
  let roomSubtotalSale=0;
  let missingDays=0;
  let overlapDays=0;

  for(let i=0;i<Math.min(nights,60);i++){
    const d=new Date(start.getTime()+i*86400000);
    const ds=d.toISOString().slice(0,10);
    const res=resolveDayPrice(ds,plan,rules);
    nightlyRows.push(res);
    if(res.sale==null||res.cost==null){
      missingDays++;
    }else{
      roomSubtotalCost+=res.cost*rooms;
      roomSubtotalSale+=res.sale*rooms;
    }
    if(res.matchedCount>1)overlapDays++;
  }

  if(missingDays>0){
    warningsVi.push(`Có ${missingDays} đêm chưa được thiết lập giá trong khoảng lưu trú.`);
    warningsKo.push(`투숙 기간 중 요금이 설정되지 않은 날짜가 ${missingDays}박 있습니다.`);
  }
  if(overlapDays>0){
    warningsVi.push(`Có ${overlapDays} đêm trùng nhiều quy tắc giá (đang áp dụng 1 quy tắc theo ưu tiên mẫu, không cộng chồng).`);
    warningsKo.push(`${overlapDays}박에 중복 요금 규칙이 있습니다(중복 합산 없이 단일 우선 규칙만 시뮬레이션 적용).`);
  }

  const surchargeLines:SimulationResult['surchargeLines']=[];
  const applicable=surcharges.filter(s=>
    s.status==='active' &&
    (s.roomId==='all'||s.roomId===input.roomId) &&
    (s.ratePlanId==='all'||s.ratePlanId===input.ratePlanId)
  );

  for(const s of applicable){
    const overlapsStay=nightlyRows.some(n=>n.date>=s.dateFrom&&n.date<=s.dateTo);
    if(!overlapsStay&&nights>0)continue;

    if(s.kind==='extra-adult'&&room){
      const extraAdults=Math.max(0,input.adults-room.standardAdults*rooms);
      if(extraAdults>0){
        const mult=s.unit==='night'?extraAdults*nights:extraAdults;
        surchargeLines.push({
          id:s.id,nameVi:s.nameVi,nameKo:s.nameKo,
          qtyLabel:`${extraAdults} × ${nights}N`,
          cost:s.costAmount*mult,sale:s.saleAmount*mult,
        });
      }
    }else if(s.kind==='child-age'){
      const matchedChildren=input.childAges.filter(age=>(s.ageFrom==null||age>=s.ageFrom)&&(s.ageTo==null||age<=s.ageTo)).length;
      if(matchedChildren>0){
        const mult=s.unit==='stay'||s.unit==='once'?matchedChildren:matchedChildren*nights;
        surchargeLines.push({
          id:s.id,nameVi:s.nameVi,nameKo:s.nameKo,
          qtyLabel:`${matchedChildren} TE × ${nights}N`,
          cost:s.costAmount*mult,sale:s.saleAmount*mult,
        });
      }
    }else if(s.kind==='extra-bed'&&input.extraBeds>0){
      const mult=s.unit==='night'?input.extraBeds*nights:input.extraBeds;
      surchargeLines.push({
        id:s.id,nameVi:s.nameVi,nameKo:s.nameKo,
        qtyLabel:`${input.extraBeds} × ${nights}N`,
        cost:s.costAmount*mult,sale:s.saleAmount*mult,
      });
    }else if(s.kind==='gala-dinner'&&s.mandatory){
      const galaNights=nightlyRows.filter(n=>n.date>=s.dateFrom&&n.date<=s.dateTo).length;
      if(galaNights>0){
        const mult=s.unit==='guest'?totalGuests*galaNights:rooms*galaNights;
        surchargeLines.push({
          id:s.id,nameVi:s.nameVi,nameKo:s.nameKo,
          qtyLabel:`${totalGuests} khách`,
          cost:s.costAmount*mult,sale:s.saleAmount*mult,
        });
      }
    }else if(input.selectedAddonIds.includes(s.id)){
      const mult=s.unit==='room'?rooms:s.unit==='guest'?totalGuests:s.unit==='night'?rooms*nights:1;
      surchargeLines.push({
        id:s.id,nameVi:s.nameVi,nameKo:s.nameKo,
        qtyLabel:`×${mult}`,
        cost:s.costAmount*mult,sale:s.saleAmount*mult,
      });
    }
  }

  const surchargeCost=surchargeLines.reduce((sum,x)=>sum+x.cost,0);
  const surchargeSale=surchargeLines.reduce((sum,x)=>sum+x.sale,0);
  const totalCost=roomSubtotalCost+surchargeCost;
  const totalSale=roomSubtotalSale+surchargeSale;
  const {profit,marginPct}=calcMargin(totalCost,totalSale);

  return {
    nights,
    nightlyRows,
    roomSubtotalCost,
    roomSubtotalSale,
    surchargeLines,
    totalCost,
    totalSale,
    profit,
    marginPct,
    distributionNoteVi:`Phân bổ dự kiến: ${rooms} phòng · ~${adultsPerRoom} người lớn${input.childAges.length?` + ${childrenPerRoom} trẻ em`:''} / phòng.`,
    distributionNoteKo:`예상 배정: ${rooms}객실 · 객실당 약 성인 ${adultsPerRoom}명${input.childAges.length?` + 아동 ${childrenPerRoom}명`:''}.`,
    warningsVi,
    warningsKo,
  };
}
