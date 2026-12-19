import {TimePicker} from '../../../../../../packages/ui/TimePicker';
import {
  AlertCircle,
  Archive,
  BedDouble,
  CheckCircle2,
  CircleDollarSign,
  EyeOff,
  FileText,
  Globe,
  Info,
  Plus,
  Sparkles,
  Truck,
} from 'lucide-react';
import {useLocale} from '../../../app/locale';
import type {CatalogContent,CatalogDraft} from '../drafts';
import type {PropertyAmenity} from './amenities/amenitiesModel';
import {TourContentGroups} from '../TourContentGroups';
import {TourPlacements} from '../TourOverview';
import sharedCss from '../products.module.css';
import css from './AccommodationWorkspace.module.css';

export type NearbyPlaceCategory='airport'|'beach'|'landmark'|'dining'|'shopping'|'golf'|'transit'|'other';
export type NearbyTravelMode='drive'|'walk';

export type AccommodationNearbyPlaceDraft={
  id:string;
  nameVi:string;
  nameKo:string;
  category:NearbyPlaceCategory;
  distanceKm:number|null;
  travelMinutes:number|null;
  travelMode:NearbyTravelMode|null;
  latitude:string;
  longitude:string;
};

export type MediaRightsStatus='verified'|'demo-licensed'|'unverified';

export type AccommodationExtendedState={
  propertyType:string;
  starRating:string;
  district:string;
  districtKo:string;
  address:string;
  addressKo:string;
  latitude:string;
  longitude:string;
  mediaRightsStatus?:MediaRightsStatus;
  nearbyPlaces:AccommodationNearbyPlaceDraft[];
  checkInTime:string;
  checkOutTime:string;
  childPolicyNote:string;
  childPolicyNoteKo:string;
  extraBedNote:string;
  extraBedNoteKo:string;
  cancellationNote:string;
  cancellationNoteKo:string;
  propertyAmenities?:PropertyAmenity[];
  hotelAmenities:string[];
  roomAmenities:string[];
  supplierName:string;
  supplierContact:string;
  supplierEmail:string;
  internalCostNote:string;
};

export const INITIAL_EXTENDED_STATE:AccommodationExtendedState={
  propertyType:'',
  starRating:'',
  district:'',
  districtKo:'',
  address:'',
  addressKo:'',
  latitude:'',
  longitude:'',
  nearbyPlaces:[],
  checkInTime:'15:00',
  checkOutTime:'12:00',
  childPolicyNote:'',
  childPolicyNoteKo:'',
  extraBedNote:'',
  extraBedNoteKo:'',
  cancellationNote:'',
  cancellationNoteKo:'',
  hotelAmenities:[],
  roomAmenities:[],
  supplierName:'',
  supplierContact:'',
  supplierEmail:'',
  internalCostNote:'',
};

const HOTEL_AMENITIES:[string,string,string][]=[
  ['pool','Hồ bơi ngoài trời','야외 수영장'],
  ['private-beach','Bãi biển riêng','프라이빗 비치'],
  ['spa','Spa & Xông hơi','스파 & 사우나'],
  ['gym','Phòng gym','피트니스 센터'],
  ['restaurant','Nhà hàng & Bar','레스토랑 & 바'],
  ['kids-club','Khu vui chơi trẻ em','키즈 클럽'],
  ['airport-shuttle','Đưa đón sân bay','공항 셔틀'],
  ['wifi','Wi-Fi tốc độ cao','초고속 Wi-Fi'],
  ['parking','Bãi đỗ xe riêng','전용 주차장'],
];

const ROOM_AMENITIES:[string,string,string][]=[
  ['balcony','Ban công riêng','전용 발코니'],
  ['bathtub','Bồn tắm nằm','욕조'],
  ['ocean-view','Hướng biển','오션뷰'],
  ['minibar','Minibar','미니바'],
  ['safe','Két sắt an toàn','객실 금고'],
  ['workspace','Bàn làm việc','업무용 책상'],
];

/* Module 3: Hạng phòng */
export function RoomsModule(){
  const {t}=useLocale();
  return (
    <section className={css.moduleCard} aria-label={t('Hạng phòng','객실 유형')}>
      <div className={css.moduleHead}>
        <div>
          <h2><BedDouble size={18}/> {t('Hạng phòng','객실 유형')}</h2>
          <p className={css.moduleDesc}>
            {t(
              'Quản lý danh sách hạng phòng thuộc cơ sở lưu trú này: loại giường, diện tích, sức chứa, hướng nhìn và ảnh riêng từng hạng phòng.',
              '이 숙소에 속한 객실 유형(침대 타입, 면적, 정원, 전망, 객실별 사진)을 관리합니다.',
            )}
          </p>
        </div>
        <button type="button" disabled title={t('Chờ tích hợp API Hạng phòng','객실 유형 API 연동 대기 중')}>
          <Plus size={15}/> {t('Thêm hạng phòng','객실 유형 추가')}
        </button>
      </div>

      <div className={css.protoBanner} role="note">
        <Info size={16}/>
        <div>
          <strong>{t('Khung cấu trúc (Chờ tích hợp Backend API)','구조 프로토타입 (백엔드 API 연동 대기)')}:</strong>{' '}
          {t(
            'Mỗi cơ sở lưu trú có thể quản lý nhiều hạng phòng độc lập với nhiều gói giá. Endpoint quản trị Hạng phòng chưa có trên Backend — không giả lập lưu thành công.',
            '각 숙소는 여러 객실 유형과 요금제를 독립적으로 관리합니다. 백엔드 객실 유형 API 연동 전이므로 저장을 가상 처리하지 않습니다.',
          )}
        </div>
      </div>

      <div className={css.itemGrid}>
        <div className={css.protoItem}>
          <div className={css.protoThumb}><BedDouble size={20}/></div>
          <div>
            <div className={css.protoItemTitle}>{t('Cấu trúc dữ liệu hạng phòng chuẩn bị tích hợp','연동 예정 객실 유형 데이터 구조')}</div>
            <div className={css.protoItemMeta}>
              {t(
                'Tên hạng phòng VI/KO · Loại giường (King/Twin/Villa) · Diện tích (m²) · Sức chứa (Người lớn / Trẻ em) · Hướng nhìn · Ảnh riêng hạng phòng',
                '객실명 VI/KO · 침대 유형(킹/트윈/빌라) · 면적(㎡) · 정원(성인/아동) · 전망 · 객실 전용 이미지',
              )}
            </div>
          </div>
          <span className={sharedCss.status}>{t('Chờ API','API 대기')}</span>
        </div>
      </div>
    </section>
  );
}

/* Module 4: Bảng giá & phụ thu */
export function RatesModule({record}:{record?:CatalogDraft}){
  const {t,locale}=useLocale();
  const formattedRef=record?.priceAmount
    ? new Intl.NumberFormat(locale==='ko'?'ko-KR':'vi-VN',{
        style:'currency',currency:record.priceCurrency??'KRW',maximumFractionDigits:0,
      }).format(record.priceAmount)
    : null;

  return (
    <section className={css.moduleCard} aria-label={t('Bảng giá & phụ thu','요금제 및 추가 요금')}>
      <div className={css.moduleHead}>
        <div>
          <h2><CircleDollarSign size={18}/> {t('Bảng giá & phụ thu','요금제 및 추가 요금')}</h2>
          <p className={css.moduleDesc}>
            {t(
              'Thiết lập gói giá (Room Only / Bed & Breakfast / Half Board), giá theo ngày, mùa cao điểm, phụ thu và xem trước kết quả tính giá.',
              '요금제(룸 온리/조식 포함/하프보드), 날짜·시즌별 요금, 추가 요금 및 예상 요금 미리보기를 관리합니다.',
            )}
          </p>
        </div>
        <button type="button" disabled title={t('Chờ tích hợp API Bảng giá Lưu trú','숙소 요금 API 연동 대기 중')}>
          <Plus size={15}/> {t('Thêm gói giá','요금제 추가')}
        </button>
      </div>

      <div className={css.protoBanner} role="note">
        <Info size={16}/>
        <div>
          <strong>{t('Khung cấu trúc (Chờ tích hợp Backend API)','구조 프로토타입 (백엔드 API 연동 대기)')}:</strong>{' '}
          {t(
            'Bảng giá lưu trú tách biệt với dữ liệu cơ sở lưu trú và gắn theo từng hạng phòng + gói giá. API lưu trữ bảng giá lưu trú chưa khả dụng — không giả lập lưu.',
            '숙소 요금은 숙소 기본 정보와 분리되어 객실 유형 및 요금제별로 관리됩니다. 백엔드 API 연동 전이므로 저장을 가상 처리하지 않습니다.',
          )}
        </div>
      </div>

      <div className={css.formGrid3}>
        <div className={css.field}>
          <span>{t('Giá tham chiếu hiện tại trên Catalog','현재 카탈로그 참고 요금')}</span>
          <input
            readOnly
            value={
              record?.priceMode==='quote-only'
                ? t('Liên hệ báo giá','요금 문의')
                : formattedRef
                  ? `${formattedRef} ${t('/ phòng / đêm','/ 객실 / 1박')}`
                  : t('Chưa thiết lập','미설정')
            }
          />
          <span className={css.fieldHint}>{t('Đọc trực tiếp từ bản ghi Catalog hiện có','기존 카탈로그 레코드에서 직접 표시')}</span>
        </div>
        <div className={css.field}>
          <span>{t('Đơn vị tiền tệ','통화')}</span>
          <input readOnly value={record?.priceCurrency??'KRW'}/>
        </div>
        <div className={css.field}>
          <span>{t('Chế độ giá','요금 모드')}</span>
          <input readOnly value={record?.priceMode??'quote-only'}/>
        </div>
      </div>

      <hr className={css.divider}/>
      <div className={css.formGrid}>
        <div className={css.protoItem}>
          <div className={css.protoThumb}><CircleDollarSign size={18}/></div>
          <div>
            <div className={css.protoItemTitle}>{t('Gói giá & Giá theo ngày / mùa','요금제 및 날짜/시즌 요금')}</div>
            <div className={css.protoItemMeta}>
              {t('Gắn theo từng hạng phòng · Bữa sáng / Hủy linh hoạt · Mùa cao điểm / Cuối tuần','객실 유형별 연동 · 조식/취소 조건 · 성수기/주말 요금')}
            </div>
          </div>
          <span className={sharedCss.status}>{t('Chờ API','API 대기')}</span>
        </div>
        <div className={css.protoItem}>
          <div className={css.protoThumb}><CircleDollarSign size={18}/></div>
          <div>
            <div className={css.protoItemTitle}>{t('Phụ thu & Xem trước tính giá','추가 요금 및 요금 미리보기')}</div>
            <div className={css.protoItemMeta}>
              {t('Giường phụ · Phụ thu trẻ em · Phụ thu lễ Tết · Tính thử tổng tiền theo số đêm','엑스트라 베드 · 아동 추가 · 공휴일 할증 · 숙박 일수별 합계 미리보기')}
            </div>
          </div>
          <span className={sharedCss.status}>{t('Chờ API','API 대기')}</span>
        </div>
      </div>
    </section>
  );
}

/* Module 5: Tiện ích & dịch vụ */
export function AmenitiesModule({
  extended,
  onExtendedChange,
  content,
  onContentChange,
  locked,
}:{
  extended:AccommodationExtendedState;
  onExtendedChange:(patch:Partial<AccommodationExtendedState>)=>void;
  content:CatalogContent[];
  onContentChange:(next:CatalogContent[])=>void;
  locked:boolean;
}){
  const {t}=useLocale();
  const toggle=(list:string[],id:string)=>list.includes(id)?list.filter(x=>x!==id):[...list,id];

  return <>
    <section className={css.moduleCard} aria-label={t('Tiện ích khách sạn & phòng','숙소 및 객실 편의시설')}>
      <div className={css.moduleHead}>
        <div>
          <h2><Sparkles size={18}/> {t('Tiện ích & dịch vụ','편의시설 및 서비스')}</h2>
          <p className={css.moduleDesc}>
            {t(
              'Phân tách tiện ích cơ sở lưu trú, tiện nghi phòng và dịch vụ bao gồm / không bao gồm theo gói.',
              '숙소 공용 편의시설, 객실 편의시설, 포함/불포함 서비스를 구분해 관리합니다.',
            )}
          </p>
        </div>
      </div>

      <div className={css.protoBanner} role="note">
        <Info size={16}/>
        <div>
          <strong>{t('Trạng thái tích hợp','연동 상태')}:</strong>{' '}
          {t(
            'Tiện ích và dịch vụ được ghi cùng hồ sơ Lưu trú khi bấm Lưu thay đổi.',
            '숙소 편의시설과 서비스는 숙소 저장 시 함께 저장됩니다.',
          )}
        </div>
      </div>

      <h3 className={css.sectionTitle}>{t('Tiện ích cơ sở lưu trú','숙소 공용 편의시설')}</h3>
      <div className={css.amenityGrid}>
        {HOTEL_AMENITIES.map(([id,vi,ko])=>(
          <label key={id} className={css.amenityCheck}>
            <input
              type="checkbox"
              disabled={locked}
              checked={extended.hotelAmenities.includes(id)}
              onChange={()=>onExtendedChange({hotelAmenities:toggle(extended.hotelAmenities,id)})}
            />
            <span>{t(vi,ko)}</span>
          </label>
        ))}
      </div>

      <h3 className={css.sectionTitle}>{t('Tiện nghi tiêu chuẩn trong phòng','객실 기본 편의시설')}</h3>
      <div className={css.amenityGrid}>
        {ROOM_AMENITIES.map(([id,vi,ko])=>(
          <label key={id} className={css.amenityCheck}>
            <input
              type="checkbox"
              disabled={locked}
              checked={extended.roomAmenities.includes(id)}
              onChange={()=>onExtendedChange({roomAmenities:toggle(extended.roomAmenities,id)})}
            />
            <span>{t(vi,ko)}</span>
          </label>
        ))}
      </div>
    </section>

    <section className={css.moduleCard} aria-label={t('Dịch vụ bao gồm và không bao gồm','포함 및 불포함 서비스')}>
      <div className={css.moduleHead}>
        <div>
          <h2><Sparkles size={18}/> {t('Dịch vụ đi kèm & loại trừ (Lưu vào Catalog)','포함 및 불포함 서비스 (카탈로그 저장)')}</h2>
          <p className={css.moduleDesc}>
            {t(
              'Khai báo các dịch vụ đã bao gồm trong giá phòng (bữa sáng, đón sân bay, tiện ích miễn phí) và các chi phí phát sinh không bao gồm.',
              '객실 요금에 포함된 서비스(조식, 공항 픽업, 무료 시설)와 별도 부담 항목을 입력합니다.',
            )}
          </p>
        </div>
      </div>
      <TourContentGroups mode="services" items={content} locked={locked} onChange={onContentChange}/>
    </section>
  </>;
}

/* Module 6: Chính sách & FAQ */
export function PoliciesFaqModule({
  extended,
  onExtendedChange,
  content,
  onContentChange,
  locked,
}:{
  extended:AccommodationExtendedState;
  onExtendedChange:(patch:Partial<AccommodationExtendedState>)=>void;
  content:CatalogContent[];
  onContentChange:(next:CatalogContent[])=>void;
  locked:boolean;
}){
  const {t,locale}=useLocale();
  return <>
    <section className={css.moduleCard} aria-label={t('Quy định lưu trú','숙소 이용 규정')}>
      <div className={css.moduleHead}>
        <div>
          <h2><FileText size={18}/> {t('Quy định Check-in / Check-out & lưu trú','체크인/체크아웃 및 숙박 규정')}</h2>
          <p className={css.moduleDesc}>
            {t(
              'Cấu trúc nhanh khung giờ nhận/trả phòng, quy định trẻ em, giường phụ và hoàn hủy.',
              '체크인/아웃 시간, 아동 규정, 엑스트라 베드 및 취소/환불 규정을 구성합니다.',
            )}
          </p>
        </div>
      </div>

      <div className={css.protoBanner} role="note">
        <Info size={16}/>
        <div>
          {t(
            'Lưu chính sách chung, FAQ và giờ nhận/trả phòng ở đây. Điều kiện riêng của từng hạng phòng chỉnh tại Hạng phòng.',
            '공통 정책, FAQ, 체크인 및 체크아웃을 저장합니다. 객실별 조건은 객실 유형에서 편집합니다.',
          )}
        </div>
      </div>

      <div className={css.formGrid}>
        <label className={css.field}>
          {t('Giờ nhận phòng (Check-in)','체크인 시간')}
          <TimePicker locale={locale} disabled={locked} value={extended.checkInTime} onValueChange={time=>onExtendedChange({checkInTime:time})}/>
        </label>
        <label className={css.field}>
          {t('Giờ trả phòng (Check-out)','체크아웃 시간')}
          <TimePicker locale={locale} disabled={locked} value={extended.checkOutTime} onValueChange={time=>onExtendedChange({checkOutTime:time})}/>
        </label>
        <label className={css.field}>
          {t('Chính sách trẻ em','아동 정책')}
          <input disabled={locked} value={extended.childPolicyNote} placeholder={t('VD: Miễn phí trẻ dưới 6 tuổi ngủ chung giường','예: 만 6세 미만 기존 침대 이용 시 무료')}
            onChange={e=>onExtendedChange({childPolicyNote:e.target.value})}/>
        </label>
        <label className={css.field}>
          {t('Chính sách trẻ em (KO)','아동 정책 (KO)')}
          <input disabled={locked} value={extended.childPolicyNoteKo}
            onChange={e=>onExtendedChange({childPolicyNoteKo:e.target.value})}/>
        </label>
        <label className={css.field}>
          {t('Quy định giường phụ','엑스트라 베드 규정')}
          <input disabled={locked} value={extended.extraBedNote} placeholder={t('VD: Tối đa 1 giường phụ/phòng','예: 객실당 최대 1개 추가 가능')}
            onChange={e=>onExtendedChange({extraBedNote:e.target.value})}/>
        </label>
        <label className={css.field}>
          {t('Quy định giường phụ (KO)','엑스트라 베드 규정 (KO)')}
          <input disabled={locked} value={extended.extraBedNoteKo}
            onChange={e=>onExtendedChange({extraBedNoteKo:e.target.value})}/>
        </label>
        <label className={`${css.field} ${css.fullSpan}`}>
          {t('Tóm tắt hủy phòng & hoàn tiền','취소 및 환불 요약')}
          <input disabled={locked} value={extended.cancellationNote} placeholder={t('VD: Miễn phí hủy trước 7 ngày nhận phòng','예: 체크인 7일 전까지 무료 취소')}
            onChange={e=>onExtendedChange({cancellationNote:e.target.value})}/>
        </label>
        <label className={css.field}>
          {t('Tóm tắt hoàn hủy (KO)','취소 및 환불 요약 (KO)')}
          <input disabled={locked} value={extended.cancellationNoteKo}
            onChange={e=>onExtendedChange({cancellationNoteKo:e.target.value})}/>
        </label>
      </div>
    </section>

    <section className={css.moduleCard} aria-label={t('Chính sách & FAQ song ngữ','정책 및 FAQ')}>
      <div className={css.moduleHead}>
        <div>
          <h2><FileText size={18}/> {t('Chính sách & Câu hỏi thường gặp (Lưu vào Catalog)','정책 및 자주 묻는 질문 (카탈로그 저장)')}</h2>
          <p className={css.moduleDesc}>
            {t('Nội dung chính sách chi tiết và FAQ song ngữ VI/KO hiển thị trực tiếp trên Customer Website.',
              '고객 웹사이트에 표시되는 상세 정책과 VI/KO FAQ를 관리합니다.')}
          </p>
        </div>
      </div>
      <TourContentGroups mode="policy" items={content} locked={locked} onChange={onContentChange}/>
    </section>
  </>;
}

/* Module 7: Nhà cung cấp */
export function SupplierModule({
  extended,
  onExtendedChange,
  locked,
}:{
  extended:AccommodationExtendedState;
  onExtendedChange:(patch:Partial<AccommodationExtendedState>)=>void;
  locked:boolean;
}){
  const {t}=useLocale();
  return (
    <section className={css.moduleCard} aria-label={t('Nhà cung cấp','공급업체')}>
      <div className={css.moduleHead}>
        <div>
          <h2><Truck size={18}/> {t('Nhà cung cấp & thông tin nội bộ','공급업체 및 내부 정보')}</h2>
          <p className={css.moduleDesc}>
            {t(
              'Lưu trữ thông tin đối tác khách sạn/resort, đầu mối đặt phòng, giá vốn hợp đồng và ghi chú vận hành nội bộ (không hiển thị công khai).',
              '파트너 숙소 정보, 예약 담당자, 계약 원가 및 내부 운영 메모를 관리합니다(비공개).',
            )}
          </p>
        </div>
      </div>

      <div className={css.protoBanner} role="note">
        <Info size={16}/>
        <div>
          <strong>{t('Dữ liệu nội bộ','내부 데이터')}:</strong>{' '}
          {t(
            'Thông tin nhà cung cấp được lưu trong hồ sơ Admin nội bộ.',
            '공급업체 정보는 관리자용 내부 숙소 정보에 저장됩니다.',
          )}
        </div>
      </div>

      <div className={css.formGrid}>
        <label className={css.field}>
          {t('Tên đối tác / Đơn vị vận hành','파트너사 / 운영사명')}
          <input disabled={locked} value={extended.supplierName} placeholder={t('VD: Tập đoàn / Ban quản lý resort','예: 리조트 운영사명')}
            onChange={e=>onExtendedChange({supplierName:e.target.value})}/>
        </label>
        <label className={css.field}>
          {t('Đầu mối liên hệ đặt phòng','예약 담당자 연락처')}
          <input disabled={locked} value={extended.supplierContact} placeholder={t('Tên & số điện thoại nội bộ','담당자명 및 연락처')}
            onChange={e=>onExtendedChange({supplierContact:e.target.value})}/>
        </label>
        <label className={css.field}>
          {t('Email đặt phòng (Reservation)','예약 이메일')}
          <input type="email" disabled={locked} value={extended.supplierEmail} placeholder="reservation@partner.example"
            onChange={e=>onExtendedChange({supplierEmail:e.target.value})}/>
        </label>
        <label className={css.field}>
          {t('Ghi chú giá vốn & hợp đồng nội bộ','원가 및 내부 계약 메모')}
          <input disabled={locked} value={extended.internalCostNote} placeholder={t('Mã hợp đồng, tỷ lệ hoa hồng, điều khoản allotment','계약 코드, 수수료율, 얼롯먼트 조건')}
            onChange={e=>onExtendedChange({internalCostNote:e.target.value})}/>
        </label>
      </div>
    </section>
  );
}

/* Module 8: Hiển thị website */
export function WebsiteModule({
  record,
  fields,
  coverUrl,
  hasAttachedMedia=false,
  mediaRightsStatus='verified',
  onMediaRightsChange,
  placements,
  onPlacementsChange,
  dirty,
  locked,
  onPublish,
  onUnpublish,
  onArchive,
}:{
  record?:CatalogDraft;
  fields:{slug:string;destination:string;nameVi:string;nameKo:string;summaryVi:string;summaryKo:string;overviewVi:string;overviewKo:string};
  coverUrl:string|null;
  hasAttachedMedia?:boolean;
  mediaRightsStatus?:MediaRightsStatus;
  onMediaRightsChange?:(next:MediaRightsStatus)=>void;
  placements:string[];
  onPlacementsChange:(next:string[])=>void;
  dirty:boolean;
  locked:boolean;
  onPublish:()=>void;
  onUnpublish:()=>void;
  onArchive:()=>void;
}){
  const {t}=useLocale();
  const isMediaRightsBlocked=mediaRightsStatus==='unverified'&&hasAttachedMedia;
  const coverOptional=record?.salesStatus!=='open';
  const checks=[
    {label:t('Tên hiển thị VI & KO','VI/KO 표시명'),ok:Boolean(fields.nameVi.trim()&&fields.nameKo.trim())},
    {label:t('Slug & Điểm đến','슬러그 및 여행지'),ok:Boolean(fields.slug.trim()&&fields.destination)},
    {label:t('Mô tả ngắn VI & KO','VI/KO 짧은 설명'),ok:Boolean(fields.summaryVi.trim()&&fields.summaryKo.trim())},
    {label:t('Mô tả chi tiết VI & KO','VI/KO 상세 설명'),ok:Boolean(fields.overviewVi.trim()&&fields.overviewKo.trim())},
    {label:t('Ảnh đại diện cơ sở lưu trú','숙소 대표 이미지'),ok:Boolean(coverUrl)||coverOptional},
    {label:t('Vị trí hiển thị trên website','웹사이트 노출 위치'),ok:placements.length>0},
    {
      label:t('Quyền sử dụng media công khai','공개 미디어 저작권 상태'),
      ok:!isMediaRightsBlocked,
      blockedLabel:t('Chưa xác minh quyền media','미디어 저작권 미검증'),
    },
  ];
  const readyCount=checks.filter(c=>c.ok).length;

  return <>
    <section className={css.moduleCard} aria-label={t('Hiển thị website','웹사이트 노출')}>
      <div className={css.moduleHead}>
        <div>
          <h2><Globe size={18}/> {t('Hiển thị trên Customer Website','고객 웹사이트 노출')}</h2>
          <p className={css.moduleDesc}>
            {t(
              'Chọn các bề mặt hiển thị (Trang chủ, Marketplace, Trang điểm đến) và điều khiển trạng thái công khai.',
              '홈페이지, 마켓플레이스, 여행지 페이지 노출 위치와 공개 상태를 관리합니다.',
            )}
          </p>
        </div>
        {record?.publication==='published'&&(
          <a
            href={'/marketplace/products/'+encodeURIComponent(record.slug)}
            target="_blank"
            rel="noopener noreferrer"
            className="link-button"
          >
            <Globe size={15}/> {t('Mở trang công khai','공개 페이지 열기')}
          </a>
        )}
      </div>

      <div>
        <h3 className={css.sectionTitle} style={{marginBottom:8}}>{t('Vị trí hiển thị','노출 위치')}</h3>
        <TourPlacements placements={placements} locked={locked} onPlacements={onPlacementsChange}/>
      </div>

      <hr className={css.divider}/>

      <div>
        <h3 className={css.sectionTitle} style={{marginBottom:8}}>
          {t('Kiểm tra điều kiện xuất bản','공개 조건 확인')} ({readyCount}/{checks.length})
        </h3>
        <div className={css.checklist}>
          {checks.map(item=>(
            <div key={item.label} className={css.checkRow}>
              <span className={css.checkLabel}>
                {item.ok
                  ? <CheckCircle2 size={16} className={css.checkOk}/>
                  : <AlertCircle size={16} className={css.checkWarn}/>}
                <span>{item.label}</span>
              </span>
              <span className={sharedCss.status} data-value={item.ok?'published':'draft'}>
                {item.ok?t('Đạt','완료'):('blockedLabel' in item&&item.blockedLabel?item.blockedLabel:t('Cần bổ sung','보완 필요'))}
              </span>
            </div>
          ))}
        </div>
        {onMediaRightsChange&&(
          <div style={{marginTop:14}}>
            <label className={css.field} style={{maxWidth:420}}>
              {t('Quyền sử dụng media công khai','공개 미디어 저작권 상태')}
              <select
                disabled={locked}
                value={mediaRightsStatus}
                onChange={e=>onMediaRightsChange(e.target.value as MediaRightsStatus)}
              >
                <option value="verified">{t('Đã xác minh bản quyền (Verified)','저작권 검증 완료 (Verified)')}</option>
                <option value="demo-licensed">{t('Media Demo được phép công khai (Demo Release)','허가된 데모 미디어 (Demo Release)')}</option>
                <option value="unverified">{t('Chưa xác minh — khóa xuất bản (Unverified)','미검증 — 공개 차단 (Unverified)')}</option>
              </select>
            </label>
          </div>
        )}
        {isMediaRightsBlocked&&(
          <div className={css.protoBanner} role="note" style={{marginTop:12}}>
            <Info size={16}/>
            <div>
              {t(
                'Hệ thống đang chặn công khai vì quyền sử dụng media ở trạng thái Chưa xác minh. Hãy thay bằng media hợp lệ/media demo được cấp phép hoặc dùng các liên kết Protected Preview bên dưới.',
                '미디어 저작권 상태가 미검증이므로 공개가 차단됩니다. 허가된 미디어로 교체하거나 아래 보호된 미리보기 링크를 사용하세요.',
              )}
            </div>
          </div>
        )}
      </div>

      {record&&(
        <div>
          <h3 className={css.sectionTitle} style={{marginBottom:8}}>
            {t('Trải nghiệm luồng Customer (Protected Preview)','고객 흐름 보호 미리보기')}
          </h3>
          <div className={css.actionRow} style={{flexWrap:'wrap'}}>
            <a href={'/marketplace/admin-preview/accommodation/'+encodeURIComponent(record.id)+'?lang=vi'} target="_blank" rel="noopener noreferrer" className="link-button">
              <Globe size={14}/> {t('PDP (VI)','상세 (VI)')}
            </a>
            <a href={'/marketplace/admin-preview/accommodation/'+encodeURIComponent(record.id)+'?lang=ko'} target="_blank" rel="noopener noreferrer" className="link-button">
              <Globe size={14}/> {t('PDP (KO)','상세 (KO)')}
            </a>
            <a href={'/marketplace?category=accommodation&adminPreviewAccommodation='+encodeURIComponent(record.id)} target="_blank" rel="noopener noreferrer" className="link-button">
              <Globe size={14}/> {t('Marketplace Lưu trú','숙소 마켓플레이스')}
            </a>
            <a href={'/?adminPreviewAccommodation='+encodeURIComponent(record.id)} target="_blank" rel="noopener noreferrer" className="link-button">
              <Globe size={14}/> {t('Trang chủ','홈페이지')}
            </a>
            <a href={'/destinations/da-nang?adminPreviewAccommodation='+encodeURIComponent(record.id)} target="_blank" rel="noopener noreferrer" className="link-button">
              <Globe size={14}/> {t('Trang Đà Nẵng','다낭 페이지')}
            </a>
          </div>
        </div>
      )}

      {record&&(
        <>
          <hr className={css.divider}/>
          <div className={css.actionRow}>
            {(record.publication==='draft'||record.publication==='unpublished')&&(
              <button
                type="button"
                className={css.primarySaveBtn}
                disabled={locked||dirty}
                onClick={onPublish}
                title={dirty?t('Hãy lưu thay đổi trước khi công khai','공개하기 전에 변경사항을 저장하세요'):undefined}
              >
                <Globe size={15}/> {t('Công khai sản phẩm','상품 공개')}
              </button>
            )}
            {record.publication==='published'&&(
              <button
                type="button"
                disabled={locked||dirty}
                onClick={onUnpublish}
              >
                <EyeOff size={15}/> {t('Gỡ công khai','비공개 전환')}
              </button>
            )}
            {record.publication==='draft'&&(
              <button
                type="button"
                className={css.dangerBtn}
                disabled={locked}
                onClick={onArchive}
              >
                <Archive size={15}/> {t('Lưu trữ nháp','초안 보관')}
              </button>
            )}
            {dirty&&(
              <span className={css.fieldHint}>
                {t('Lưu thay đổi trước khi thay đổi trạng thái công khai.','공개 상태를 변경하려면 먼저 저장하세요.')}
              </span>
            )}
          </div>
        </>
      )}
    </section>
  </>;
}
