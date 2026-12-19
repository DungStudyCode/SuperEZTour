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

type RecordState={productCode?:string|null;slug?:string;publication?:string;salesStatus?:string;id?:string;revision?:number};
type Action='publish'|'resume'|'pause'|'hide';
const labels:Record<string,[string,string]>={
  published:['Công khai','공개'],draft:['Nháp','초안'],unpublished:['Đã ẩn','비공개'],archived:['Lưu trữ','보관'],
  open:['Đang bán','판매 중'],closed:['Ngừng bán','판매 중지'],inquiry:['Nhận tư vấn','상담 접수 중'],
  name:['Tên VI và KO','베트남어·한국어 이름'],summary:['Tóm tắt VI và KO','베트남어·한국어 요약'],
  overview:['Giới thiệu VI và KO','베트남어·한국어 소개'],cover:['Ảnh đại diện','대표 이미지'],
  'cover-alt':['Mô tả ảnh đại diện VI và KO','대표 사진 설명'],media:['Quyền sử dụng hình ảnh','이미지 사용 권한'],
  pricing:['Cấu hình giá','요금 설정'],price:['Giá bán','판매가'],duration:['Thời lượng','기간'],
  itinerary:['Nội dung và thời gian lịch trình','일정 및 시간'],'itinerary-duration':['Số ngày trong lịch trình','일정 일수'],
  review:['Xác minh nguồn','출처 확인'],document:['Nội dung sản phẩm','상품 내용'],destination:['Điểm đến','여행지'],
  gallery:['Album và quyền sử dụng ảnh','앨범 및 이미지 권한'],coverId:['Ảnh đại diện','대표 이미지'],
  days:['Lịch trình','일정'],packages:['Gói dịch vụ','상품 옵션'],tiers:['Bảng giá','요금표'],
  marketplace:['Marketplace','마켓플레이스'],homepage:['Trang chủ','홈페이지']
};
export function WebsiteBadges({record}:{record:RecordState}){
  const {t}=useLocale();
  const pub=record.publication||'draft',sales=pub==='published'?record.salesStatus||'closed':'closed';
  return <div className="sez-badges">{[pub,sales].map(key=><span key={key} data-state={key}>{t(...(labels[key]||labels.closed))}</span>)}</div>
}
export function WebsiteActions({record,inquiry,disabled,dirty,onAction,displayOnly=false}:{
  record:RecordState;inquiry?:boolean;disabled?:boolean;dirty?:boolean;displayOnly?:boolean;onAction:(action:Action)=>void;
}){
  const {t}=useLocale();
  const published=record.publication==='published',active=published&&['open','inquiry'].includes(record.salesStatus||'');
  if(record.publication==='archived')return null;
  return <><ProductIdentity record={record} detail/><div className="sez-publish">
    {!active&&!(displayOnly&&published)&&<button type="button" className="primary" disabled={disabled||(published&&dirty)}
      onClick={()=>onAction(published?'resume':'publish')}><Globe size={15}/>
      {published?(inquiry?t('Nhận tư vấn trở lại','상담 재개'):t('Mở bán lại','판매 재개')):displayOnly?t('Công khai','공개'):inquiry?t('Công khai & nhận tư vấn','공개 및 상담 접수'):t('Công khai & mở bán','공개 및 판매 시작')}</button>}
    {active&&<button type="button" disabled={disabled||dirty} onClick={()=>onAction('pause')}><Pause size={14}/>{record.salesStatus==='inquiry'?t('Tạm ngừng tư vấn','상담 일시 중지'):t('Tạm ngừng bán','판매 일시 중지')}</button>}
    {published&&<button type="button" disabled={disabled||dirty} onClick={()=>onAction('hide')}><EyeOff size={14}/>{t('Ẩn sản phẩm','상품 숨기기')}</button>}
  </div></>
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
export function WebsiteChecks({record,kind,document,dirty,status,open}:{record:RecordState;kind?:'daily'|'honeymoon'|'golf';document?:unknown;dirty?:boolean;status?:Result;open?:(key:string)=>void}){
  const {api}=useSession(),{t}=useLocale();
  const instance=useId();
  const body=kind?JSON.stringify({kind,document}):'';
  const [request,setPayload]=useState({body,n:0});
  const payload=request.body;
  useEffect(()=>{if(payload===body)return;const timer=setTimeout(()=>setPayload(old=>({body,n:old.n+1})),350);return ()=>clearTimeout(timer)},[body,payload]);
  const query=useQuery({queryKey:['publication-check',record.id,record.revision,kind,instance,request.n],
    enabled:!status&&!!(kind||record.id),retry:false,gcTime:0,refetchOnWindowFocus:false,
    queryFn:({signal})=>kind?api.write<Result>('/catalog/publication-check','catalog_website_status',JSON.parse(payload),{signal}).then(r=>r.data):api.get<Result>('/catalog/drafts/'+record.id+'/website-status','catalog_website_status',signal)});
  const result=status||query.data;
  return <section className="sez-checks">
    <h3>{t('Điều kiện công khai','공개 조건')}</h3>
    {!kind&&dirty&&<p>{t('Kiểm tra trên bản đã lưu. Khi công khai, hệ thống kiểm tra lại mọi thay đổi.','저장본 기준입니다. 공개할 때 수정 내용도 다시 검사합니다.')}</p>}
    {!record.id&&!kind?<p>{t('Sẽ kiểm tra khi tạo sản phẩm.','상품 생성 시 확인합니다.')}</p>:
      query.isError&&!status?<button type="button" onClick={()=>void query.refetch()}>{t('Kiểm tra lại','다시 확인')}</button>:
      !result||body!==payload||query.isFetching?<p>{t('Đang kiểm tra…','확인 중…')}</p>:
      [...new Set([...(result.checks||[]),...result.issues])].map(key=>{
        const failed=result.issues.includes(key);
        const label=labels[key]||labels[key.split('.').at(-1)!]||labels[key.split('.')[0]];
        const text=key==='inquiry'?t('Hồ sơ nhận tư vấn','상담 프로필'):label?t(...label):t('Kiểm tra nội dung','내용 확인');
        return <div key={key} data-error={failed}>
          {failed?<AlertCircle size={16}/>:<CheckCircle2 size={16}/>}
          {failed&&open?<button type="button" onClick={()=>open(key)}>{text}</button>:text}
          {failed&&!labels[key]&&key!=='inquiry'&&<small>{key}</small>}
        </div>
      })}
  </section>
}
