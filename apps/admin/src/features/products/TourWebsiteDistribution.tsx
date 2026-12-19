import {WebsiteActions,WebsiteBadges,WebsiteChannels,WebsiteChecks} from './WebsiteControls';
﻿import {Globe,Home,MapPin,Store} from 'lucide-react';
import {useLocale} from '../../app/locale';
import type {WebsiteVisibilitySummary,ProductCompletenessSummary} from './tourOverviewModel';
import css from './TourEditorSections.module.css';

const channelIcons={marketplace:Store,homepage:Home,destination:MapPin};
const publication={draft:['Nháp','초안'],published:['Công khai','공개'],unpublished:['Đã gỡ công khai','비공개'],archived:['Lưu trữ','보관']} as const;
const sales={closed:['Đóng bán','판매 중지'],inquiry:['Nhận yêu cầu báo giá','견적 문의'],open:['Đang mở bán','판매 중']} as const;
const requiredTargets:Record<string,[string,string,string]>={
  name:['Tên tour VI/KO','베트남어·한국어 상품명','intro'],
  summary:['Tóm tắt VI/KO','베트남어·한국어 요약','intro'],
  overview:['Giới thiệu VI/KO','베트남어·한국어 소개','intro'],
  cover:['Ảnh đại diện','대표 이미지','media'],
  'cover-alt':['Mô tả ảnh đại diện VI/KO','베트남어·한국어 대표 이미지 설명','media'],
  duration:['Loại tour và thời lượng hợp lệ','투어 유형 및 기간 확인','classification'],
  itinerary:['Ít nhất một mục lịch trình','일정 한 개 이상','program'],
  pricing:['Cấu hình giá hợp lệ','요금 설정 확인','finance'],
  'itinerary-duration':['Lịch trình vượt thời lượng','총 기간을 초과한 일정','program'],
  review:['Rà soát dữ liệu nguồn','원본 콘텐츠 검토','general'],
};
export type TourWebsiteStatus={revision:number;issues:string[];checks?:string[];links:Partial<Record<keyof typeof channelIcons,string>>};
type Props={
  visibility:WebsiteVisibilitySummary; completeness:ProductCompletenessSummary; destination?:string|null;
  slug:string;productId:string;dirty:boolean;placementDirty:boolean;locked:boolean;
  status?:TourWebsiteStatus;statusError:boolean;retry:()=>void;
  open:(section:string)=>void;onToggle:(key:string)=>void;
};
export function TourWebsiteDistribution({visibility,completeness,destination,slug,productId,dirty,placementDirty,locked,status,statusError,retry,open,onToggle}:Props){
  const {t,locale}=useLocale();

  const warnings=completeness.items.filter(item=>
    ['services','policy'].includes(item.id)&&item.status!=='complete');
  return <div className="stack">
    <WebsiteBadges record={visibility}/>
    <WebsiteChannels homepage value={visibility.placements.filter(p=>p.configured).map(p=>p.key)}
      locked={locked} change={keys=>{const item=visibility.placements.find(p=>p.configured!==keys.includes(p.key));if(item)onToggle(item.key)}}/>
    {statusError?<button type="button" onClick={retry}>{t('Kiểm tra lại','다시 확인')}</button>:status?
      <WebsiteChecks record={{id:productId}} status={status} dirty={dirty} open={key=>open(requiredTargets[key]?.[2]||'general')}/>:<p>{t('Đang kiểm tra…','확인 중…')}</p>}
    <section className={css.card}>
      {Object.entries(status?.links||{}).map(([key,url])=><a className="link-button" key={key} href={url} target="_blank" rel="noreferrer">
        {key==='homepage'?t('Trang chủ','홈페이지'):key==='destination'?t('Điểm đến','여행지'):'Marketplace'}</a>)}
      <ul className={css.checks}>
        {warnings.map(item=><li key={item.id}><span className={css.warning}>{t('Khuyến nghị','권장')}</span>
          <button type="button" onClick={()=>open(item.targetSection??item.id)}>{t(item.labelVi,item.labelKo)}</button></li>)}
      </ul>
    </section>
    <section className={css.card} aria-label={t('Xem trên website','웹사이트 보기')}>
      <header className={css.sectionHead}><h3><Globe size={18}/>{t('Xem trên website','웹사이트 보기')}</h3></header>
      <p className="muted">{dirty?t('Có thay đổi chưa lưu. Bản xem trước và website dùng nội dung đã lưu.','저장하지 않은 변경 사항이 있습니다. 미리 보기와 웹사이트는 저장된 내용을 사용합니다.'):
        t('Bản xem trước dùng nội dung đã lưu.','미리 보기는 저장된 내용을 사용합니다.')}</p>
      <div className="actions"><a className="link-button" target="_blank" rel="noopener noreferrer"
        href={'/marketplace/admin-preview/'+productId+'?lang='+locale}>{t('Xem trước','미리 보기')}</a>
        {visibility.isPublished&&<a className="link-button" target="_blank" rel="noopener noreferrer" href={'/marketplace/products/'+encodeURIComponent(slug)}>
          {t('Mở Customer Website','고객 웹사이트 열기')}</a>}
      </div>
    </section>
  </div>;
}
