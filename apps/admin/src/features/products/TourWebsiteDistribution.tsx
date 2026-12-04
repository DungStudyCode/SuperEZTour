import {Globe,Home,MapPin,Store} from 'lucide-react';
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
export type TourWebsiteStatus={revision:number;issues:string[];links:Partial<Record<keyof typeof channelIcons,string>>};
type Props={
  visibility:WebsiteVisibilitySummary; completeness:ProductCompletenessSummary; destination?:string|null;
  slug:string;productId:string;dirty:boolean;placementDirty:boolean;locked:boolean;
  status?:TourWebsiteStatus;statusError:boolean;retry:()=>void;
  open:(section:string)=>void;onToggle:(key:string)=>void;
};
export function TourWebsiteDistribution({visibility,completeness,destination,slug,productId,dirty,placementDirty,locked,status,statusError,retry,open,onToggle}:Props){
  const {t,locale}=useLocale();
  const [publicationVi,publicationKo]=publication[visibility.publication];
  const [salesVi,salesKo]=sales[visibility.salesStatus];
  const warnings=completeness.items.filter(item=>
    ['services','policy'].includes(item.id)&&item.status!=='complete');
  return <div className="stack">
    <section className={css.card} aria-label={t('Trạng thái sản phẩm','상품 상태')}>
      <header className={css.sectionHead}><h3>{t('Trạng thái sản phẩm','상품 상태')}</h3></header>
      <dl className={css.distribution}>
        <div><dt>{t('Công khai','공개 상태')}</dt><dd>{t(publicationVi,publicationKo)}</dd></div>
        <div><dt>{t('Kinh doanh','판매 상태')}</dt><dd>{t(salesVi,salesKo)}</dd></div>
        <div><dt>{t('Vị trí đã chọn','선택한 채널')}</dt><dd>{visibility.configuredCount} / 3</dd></div>
      </dl>
    </section>
    <section aria-label={t('Kênh phân phối','노출 채널')}>
      <div className={css.distribution}>
        {visibility.placements.map(item=>{
          const Icon=channelIcons[item.key];
          return <article key={item.key} className={css.card}>
            <header className={css.sectionHead}><h3><Icon size={18}/>{t(item.labelVi,item.labelKo)}</h3>
              <input type="checkbox" role="switch" checked={item.configured} disabled={locked}
                aria-label={t(item.labelVi,item.labelKo)} onChange={()=>onToggle(item.key)}/>
            </header>
            <p><strong>{item.configured?t('Đã cấu hình','설정됨'):t('Chưa cấu hình','설정 안 됨')}</strong>
              {placementDirty&&<small> · {t('Có thay đổi chưa lưu','저장하지 않은 변경 사항')}</small>}</p>
            <p>{!status?t('Chưa xác minh hiển thị','노출 여부 확인 전'):status.links[item.key]
              ?t('Đang hiển thị','노출 중'):t('Không hiển thị','노출 안 됨')}</p>
            {status?.links[item.key]&&<a target="_blank" rel="noopener noreferrer" href={status.links[item.key]}>
              {t('Mở vị trí hiển thị','노출 위치 열기')}</a>}
            <p className="muted">{item.key==='marketplace'?t('Danh sách sản phẩm trong Marketplace.','마켓플레이스 상품 목록.'):
              item.key==='homepage'?t('Khu vực Signature Journeys trên trang chủ.','홈의 시그니처 투어 영역.'):
                t('Danh sách tour trên trang điểm đến.','여행지 페이지의 투어 목록.')}</p>
            {item.key==='destination'&&destination&&<p>{destination}</p>}
          </article>;
        })}
      </div>
    </section>
    <section className={css.card} aria-label={t('Điều kiện công khai','공개 조건')}>
      <header className={css.sectionHead}><h3>{t('Điều kiện công khai','공개 조건')}</h3></header>
      <p>{t('Kiểm tra trên dữ liệu đã lưu.','저장된 데이터 기준입니다.')}</p>
      {statusError?<button type="button" onClick={retry}>{t('Không tải được checklist. Thử lại','공개 조건을 불러오지 못했습니다. 다시 시도')}</button>
        :!status?<p role="status">{t('Đang kiểm tra điều kiện công khai…','공개 조건 확인 중…')}</p>
          :!status.issues.length&&<p>{t('Đã đủ điều kiện công khai.','공개 조건을 충족합니다.')}</p>}
      <ul className={css.checks}>
        {status?.issues.map(key=>{
          const [vi,ko,section]=requiredTargets[key]??['Kiểm tra hồ sơ tour','상품 정보 확인','general'];
          return <li key={key}><span className={css.fieldError}>{t('Bắt buộc','필수')}</span>
            <button type="button" onClick={()=>open(section)}>{t(vi,ko)}</button></li>;
        })}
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
