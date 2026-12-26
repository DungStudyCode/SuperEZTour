import {useEffect,useState,useId} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Copy,ExternalLink,CheckCircle2,AlertCircle,Home,MapPin,Store,EyeOff,Pause,Globe} from 'lucide-react';
import {useSession} from '../../app/session';
import {useLocale} from '../../app/locale';
import './websiteControls.css';

export function ProductIdentity({record,detail=false}:{record:RecordState;detail?:boolean}){
  const {t}=useLocale();
  const [result,setResult]=useState('');
  useEffect(()=>{if(result){const timer=setTimeout(()=>setResult(''),2200);return ()=>clearTimeout(timer)}},[result]);
  const href=detail&&record.publication==='published'&&record.slug?'/marketplace/products/'+encodeURIComponent(record.slug):null;
  async function copy(text:string){
    try{await navigator.clipboard.writeText(text);setResult(t('Đã sao chép','복사 완료'))}
    catch{setResult(t('Không thể sao chép','복사 실패'))}
  }
  if(!record.productCode&&!href)return null;
  return <span className="sez-identity">
    {record.productCode&&<button type="button" title={t('Sao chép mã sản phẩm','상품 코드 복사')} onClick={()=>void copy(record.productCode!)}>
      <Copy size={13}/>{record.productCode}</button>}
    {href&&<><a href={href} target="_blank" rel="noopener noreferrer"><ExternalLink size={13}/>{t('Xem sản phẩm','상품 보기')}</a>
      <button type="button" onClick={()=>void copy(new URL(href,location.origin).href)}><Copy size={13}/>{t('Sao chép liên kết','링크 복사')}</button></>}
    {result&&<small role="status">{result}</small>}
  </span>
}

export type RecordState={productTier?:string|null;productCode?:string|null;slug?:string;publication?:string;salesStatus?:string;id?:string;revision?:number};
export type Action='publish'|'resume'|'pause'|'hide';
const labels:Record<string,[string,string]>={
  published:['Công khai','공개'],draft:['Nháp','초안'],unpublished:['Đã ẩn','비공개'],archived:['Lưu trữ','보관'],
  open:['Đang bán','판매 중'],closed:['Ngừng bán','판매 중지'],inquiry:['Nhận tư vấn','상담 접수 중'],
  minGuests:['Số khách tối thiểu','최소 인원'],maxGuests:['Số khách tối đa','최대 인원'],
  durationNights:['Số đêm','숙박 일수'],slug:['Đường dẫn sản phẩm','상품 경로'],
  highlights:['Điểm nổi bật','주요 특징'],includes:['Bao gồm','포함'],excludes:['Không gồm','불포함'],
  stays:['Gói lưu trú','숙소 패키지'],staysDefault:['Gói lưu trú mặc định','기본 숙소 패키지'],
  occasions:['Dịp đặc biệt','여행 목적'],occasionsDefault:['Dịp mặc định','기본 여행 목적'],
  question:['Câu hỏi','질문'],answer:['Câu trả lời','답변'],
  credit:['Nguồn ảnh','이미지 출처'],alt:['Mô tả ảnh','대체 텍스트'],caption:['Chú thích ảnh','사진 설명'],
  rightsProof:['Quyền sử dụng ảnh','이미지 사용권'],image:['Ảnh','사진'],facilities:['Tiện ích','편의시설'],
  startName:['Tên sản phẩm','상품명'],
  name:['Tên VI và KO','베트남어·한국어 이름'],summary:['Tóm tắt VI và KO','베트남어·한국어 요약'],
  overview:['Giới thiệu VI và KO','베트남어·한국어 소개'],cover:['Ảnh đại diện','대표 이미지'],
  'cover-alt':['Mô tả ảnh đại diện VI và KO','대표 사진 설명'],media:['Quyền sử dụng hình ảnh','이미지 사용 권한'],
  pricing:['Cấu hình giá','요금 설정'],price:['Giá bán','판매가'],duration:['Thời lượng','기간'],
  itinerary:['Nội dung và thời gian lịch trình','일정 및 시간'],'itinerary-duration':['Số ngày trong lịch trình','일정 일수'],
  review:['Xác minh nguồn','출처 확인'],document:['Nội dung sản phẩm','상품 내용'],destination:['Điểm đến','여행지'],
  gallery:['Album và quyền sử dụng ảnh','앨범 및 이미지 권한'],coverId:['Ảnh đại diện','대표 이미지'],
  subtitle:['Tiêu đề phụ','부제'],nights:['Số đêm','숙박 일수'],terrain:['Địa hình','지형'],holes:['Số hố','홀 수'],par:['Par','파'],
  address:['Địa chỉ','주소'],durationMinutes:['Thời lượng','소요 시간'],title:['Tiêu đề','제목'],description:['Mô tả','설명'],
  experiences:['Trải nghiệm','체험'],faq:['Câu hỏi thường gặp','자주 묻는 질문'],policies:['Chính sách','정책'],
  days:['Lịch trình','일정'],packages:['Gói dịch vụ','상품 옵션'],tiers:['Bảng giá','요금표'],
  marketplace:['Marketplace','마켓플레이스'],homepage:['Trang chủ','홈페이지']
};
export function WebsiteBadges({record}:{record:RecordState}){
  const {t}=useLocale();
  const pub=record.publication||'draft',sales=pub==='published'?record.salesStatus||'closed':'closed';
  return <div className="sez-badges">{[pub,sales].map(key=><span key={key} data-state={key}>{t(...(labels[key]||labels.closed))}</span>)}</div>
}
export function WebsiteChannels({value,change,locked,homepage=false}:{value:string[];change:(keys:string[])=>void;locked?:boolean;homepage?:boolean}){
  const {t}=useLocale();
  const channels=[['marketplace',Store],['destination',MapPin],['homepage',Home]] as const;
  return <section className="sez-channels">
    <h3>{t('Vị trí hiển thị','노출 위치')}</h3>
    {channels.filter(([key])=>key!=='homepage'||homepage).map(([key,Icon])=>{
      const on=value.includes(key);
      return <button type="button" role="switch" aria-checked={on} disabled={locked} key={key}
        onClick={()=>change(on?value.filter(k=>k!==key):[...value,key])}>
        <Icon size={18}/><span>{t(...labels[key])}</span><i aria-hidden="true"/>
      </button>
    })}
  </section>
}
type Result={issues:string[];checks?:string[];revision?:number};
export function usePublicationCheck(record:RecordState,kind?:'daily'|'honeymoon'|'golf',document?:unknown,status?:Result,enabled=true){
  const {api}=useSession();
  const instance=useId();
  const body=kind?JSON.stringify({kind,document}):'';
  const [request,setPayload]=useState({body,n:0});
  const payload=request.body;
  useEffect(()=>{if(payload===body)return;const timer=setTimeout(()=>setPayload(old=>({body,n:old.n+1})),350);return ()=>clearTimeout(timer)},[body,payload]);
  const query=useQuery({queryKey:['publication-check',record.id,record.revision,kind,instance,request.n],
    enabled:enabled&&!status&&payload===body&&!!(kind||record.id),retry:false,gcTime:0,refetchOnWindowFocus:false,
    queryFn:({signal})=>kind?api.write<Result>('/catalog/publication-check','catalog_website_status',JSON.parse(payload),{signal}).then(r=>r.data):api.get<Result>('/catalog/drafts/'+record.id+'/website-status','catalog_website_status',signal)});
  const result=status||query.data;
  return {result,loading:!result||body!==payload||query.isFetching,error:query.isError&&!status,retry:query.refetch};
}
export function WebsiteChecks({record,kind,document,dirty,status,open}:{record:RecordState;kind?:'daily'|'honeymoon'|'golf';document?:unknown;dirty?:boolean;status?:Result;open?:(key:string)=>void}){
  const check=usePublicationCheck(record,kind,document,status);
  return <PublicationChecklist check={check} savedOnly={!kind} hasRecord={!!record.id} dirty={dirty} open={open}/>;
}
export function publicationLabel(key:string){
 const path=key.replace(/^document[.](dailyTour[.])?/,'').replace(/(Vi|Ko)$/,'');
 const parts=path.split('.');
 const label=labels[path]||labels[parts.at(-1)!]||labels[parts[0]]||labels.document;
 const indexes=parts.filter(part=>/^\d+$/.test(part)).map(n=>Number(n)+1);
 const position=indexes.length?' · '+indexes.join(' / '):'';
 return [label[0]+position,label[1]+position] as const;
}
export function focusPublicationField(key:string){
 requestAnimationFrame(()=>{
   const root=document.querySelector('.pe-header')?.parentElement;
   if(!root)return;
   const path=key.replace(/^document[.](dailyTour[.])?/,'').replace(/(Vi|Ko)$/,lang=>'.'+lang.toLowerCase());
   const controls=Array.from(root.querySelectorAll<HTMLElement>(
     'input:not([type=hidden]),textarea,select,[contenteditable=true],button:not(.pe-header *,.pe-nav *,.sez-checks *)'
   )).filter(el=>!el.matches(':disabled'));
   const matching=controls.filter(el=>{
     if(el.getAttribute('data-itinerary-field')===key||el.getAttribute('data-pricing-field')===key)return true;
     const name=(el.closest('[data-field]')?.getAttribute('data-field')||el.getAttribute('name')||'').replace(/^document[.](dailyTour[.])?/,'');
     return name===path||name.startsWith(path+'.');
   });
   const invalid=(el:HTMLElement)=>el.matches('[aria-invalid=true],:invalid');
   const aliases:Record<string,string>={
     'pricing.minGuests':'#cls-min-guests','pricing.maxGuests':'#cls-max-guests',
     durationMinutes:'#cls-day-hours,#cls-multi-days',durationNights:'#cls-multi-days',slug:'#cls-slug',
     overview:'[contenteditable=true]',destination:'#cls-primary-destination',
     duration:'#cls-day-hours,#cls-multi-days,[name=classification-tour-type]',
     pricing:'[name=tour-pricing-mode]',coverId:'input[type=file]',cover:'input[type=file]'
   };
   const target=matching.find(invalid)??matching.find(el=>el.matches('input,textarea')&&!(el as HTMLInputElement).value)
     ??matching[0]??controls.find(el=>aliases[path]&&el.matches(aliases[path])&&(el.getClientRects().length||el.closest('details')))
     ??controls.find(invalid)??controls.find(el=>el.getClientRects().length&&!el.closest('.ez-tier-picker'));
   if(!target)return;
   for(let el=target.parentElement;el&&el!==root;el=el.parentElement)if(el instanceof HTMLDetailsElement)el.open=true;
   target.focus({preventScroll:true});
   target.scrollIntoView({block:'center'});
 });
}

export function PublicationChecklist({check,savedOnly=false,hasRecord=true,dirty,open}:{
 check:ReturnType<typeof usePublicationCheck>;savedOnly?:boolean;hasRecord?:boolean;dirty?:boolean;open?:(key:string)=>void
}){
  const {t}=useLocale(),{result}=check;
  return <section className="sez-checks">
    <h3>{t('Điều kiện công khai','공개 조건')}</h3>
    {savedOnly&&dirty&&<p>{t('Kiểm tra trên bản đã lưu. Khi công khai, hệ thống kiểm tra lại mọi thay đổi.','저장본 기준입니다. 공개할 때 수정 내용도 다시 검사합니다.')}</p>}
    {!hasRecord&&savedOnly?<p>{t('Sẽ kiểm tra khi tạo sản phẩm.','상품 생성 시 확인합니다.')}</p>:
      check.error?<button type="button" onClick={()=>void check.retry()}>{t('Kiểm tra lại','다시 확인')}</button>:
      !result||check.loading?<p>{t('Đang kiểm tra…','확인 중…')}</p>:
      [...new Set([...(result.checks||[]),...result.issues])].map(key=>{
        const failed=result.issues.includes(key);
        const label=publicationLabel(key);
        const text=key==='inquiry'?t('Hồ sơ nhận tư vấn','상담 프로필'):label?t(...label):t('Kiểm tra nội dung','내용 확인');
        return <div key={key} data-error={failed}>
          {failed?<AlertCircle size={16}/>:<CheckCircle2 size={16}/>}
          {failed&&open?<button type="button" onClick={()=>{open(key);focusPublicationField(key)}}>{text}</button>:text}

        </div>
      })}
  </section>
}
