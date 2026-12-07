import type {MediaImageItem,MediaVideoItem} from '../media/types';
import type {AccommodationReferencePrice} from '@superez/contracts';

export type RoomStatus='draft'|'visible'|'hidden';
export type RoomCategory='standard'|'superior'|'deluxe'|'suite'|'family'|'villa'|'custom';
export type BedType='king'|'queen'|'twin'|'double'|'sofa-bed'|'bunk';

export interface BedConfigItem {
  id:string;
  type:BedType;
  quantity:number;
}

export type UnitType='hotel-room'|'suite'|'residence'|'villa';
export type BedroomBed=Omit<BedConfigItem,'type'>&{type:BedType|'extra-bed'};
export interface Bedroom {
  id:string;
  nameVi:string;
  nameKo:string;
  configurations:{id:string;beds:BedroomBed[]}[];
}

export const ROOM_UNIT_TYPES:[UnitType,string,string][]=[
  ['hotel-room','Phòng khách sạn','호텔 객실'],
  ['suite','Suite','스위트'],
  ['residence','Residence','레지던스'],
  ['villa','Villa','빌라'],
];

export function roomUnitType(room:RoomTypeItem):UnitType{
  if(room.unitType)return room.unitType;
  if(room.category==='villa')return 'villa';
  if(room.category==='suite'||room.category==='family')return 'suite';
  if(room.category==='custom'&&/^residence$/i.test(room.customCategory?.trim()??''))return 'residence';
  return 'hotel-room';
}

export function roomAreaLabel(room:RoomTypeItem){
  return (room.areaSqmMax!=null&&room.areaSqmMax!==room.areaSqm
    ? `${room.areaSqm}–${room.areaSqmMax}` : String(room.areaSqm))+' m²';
}

export interface RoomTypeItem {
  referencePrice?:AccommodationReferencePrice|null;
  id:string;
  code:string;
  nameVi:string;
  nameKo:string;
  category:RoomCategory;
  customCategory?:string;
  areaSqm:number;
  areaSqmMax?:number|null;
  unitType?:UnitType;
  bedrooms?:Bedroom[];
  childAgeFrom?:number|null;
  childAgeTo?:number|null;
  roomPolicyVi?:string;
  roomPolicyKo?:string;
  viewVi:string;
  viewKo:string;
  descriptionVi:string;
  descriptionKo:string;
  highlightsVi:string[];
  highlightsKo:string[];
  beds:BedConfigItem[];
  standardAdults:number;
  maxAdults:number;
  maxChildren:number;
  maxGuests:number;
  extraBedPolicyVi:string;
  extraBedPolicyKo:string;
  amenities:string[];
  coverUrl:string|null;
  coverMediaId?:string|null;
  gallery:MediaImageItem[];
  videos:MediaVideoItem[];
  status:RoomStatus;
  displayOrder:number;
  featured:boolean;
  ratePlanCount:number;
  isDemo?:boolean;
}

export const ROOM_CATEGORIES:[RoomCategory,string,string][]=[
  ['standard','Standard','스탠다드'],
  ['superior','Superior','슈페리어'],
  ['deluxe','Deluxe','디럭스'],
  ['suite','Suite','스위트'],
  ['family','Family','패밀리'],
  ['villa','Villa','빌라'],
  ['custom','Tùy chỉnh','직접 입력'],
];

export const BED_TYPES:[BedType,string,string][]=[
  ['king','Giường King','킹 베드'],
  ['queen','Giường Queen','퀸 베드'],
  ['twin','Giường đơn (Twin)','트윈 베드'],
  ['double','Giường đôi (Double)','더블 베드'],
  ['sofa-bed','Sofa giường','소파 베드'],
  ['bunk','Giường tầng','이층 침대'],
];

export type AmenityGroupId='bedroom'|'bathroom'|'entertainment'|'equipment'|'private-space';

export interface RoomAmenityDef {
  id:string;
  group:AmenityGroupId;
  vi:string;
  ko:string;
}

export const AMENITY_GROUPS:[AmenityGroupId,string,string][]=[
  ['bedroom','Phòng ngủ','침실'],
  ['bathroom','Phòng tắm','욕실'],
  ['entertainment','Giải trí','엔터테인먼트'],
  ['equipment','Thiết bị','객실 설비'],
  ['private-space','Không gian riêng','프라이빗 공간'],
];

export const ROOM_AMENITIES:RoomAmenityDef[]=[
  // Phòng ngủ
  {id:'king-linen',group:'bedroom',vi:'Chăn ga cotton cao cấp',ko:'고급 코튼 침구'},
  {id:'blackout-curtains',group:'bedroom',vi:'Rèm cản sáng 100%',ko:'암막 커튼'},
  {id:'pillow-menu',group:'bedroom',vi:'Tùy chọn gối ngủ',ko:'베개 선택 서비스'},
  {id:'crib-available',group:'bedroom',vi:'Hỗ trợ nôi em bé',ko:'유아용 침대 지원'},
  // Phòng tắm
  {id:'bathtub',group:'bathroom',vi:'Bồn tắm nằm riêng',ko:'독립 욕조'},
  {id:'rain-shower',group:'bathroom',vi:'Vòi sen mưa',ko:'레인 샤워기'},
  {id:'bathrobe',group:'bathroom',vi:'Áo choàng tắm & dép',ko:'목욕 가운 및 슬리퍼'},
  {id:'luxury-toiletries',group:'bathroom',vi:'Đồ dùng vệ sinh cao cấp',ko:'프리미엄 어메니티'},
  // Giải trí
  {id:'smart-tv',group:'entertainment',vi:'Smart TV 55 inch',ko:'55인치 스마트 TV'},
  {id:'high-speed-wifi',group:'entertainment',vi:'Wi-Fi tốc độ cao riêng',ko:'전용 초고속 Wi-Fi'},
  {id:'bluetooth-speaker',group:'entertainment',vi:'Loa Bluetooth',ko:'블루투스 스피커'},
  // Thiết bị
  {id:'air-con',group:'equipment',vi:'Điều hòa 2 chiều độc lập',ko:'개별 냉난방 에어컨'},
  {id:'minibar',group:'equipment',vi:'Minibar & tủ lạnh',ko:'미니바 및 냉장고'},
  {id:'coffee-machine',group:'equipment',vi:'Máy pha cà phê viên nén',ko:'캡슐 커피 머신'},
  {id:'in-room-safe',group:'equipment',vi:'Két sắt điện tử',ko:'객실 전자 금고'},
  {id:'workspace-desk',group:'equipment',vi:'Bàn làm việc riêng',ko:'업무용 책상'},
  // Không gian riêng
  {id:'private-balcony',group:'private-space',vi:'Ban công riêng',ko:'프라이빗 발코니'},
  {id:'living-area',group:'private-space',vi:'Phòng khách tách biệt',ko:'독립 거실 공간'},
  {id:'private-pool',group:'private-space',vi:'Hồ bơi riêng',ko:'프라이빗 풀'},
  {id:'dining-nook',group:'private-space',vi:'Khu bàn ăn gia đình',ko:'패밀리 다이닝 공간'},
];

export function validateRoomCapacity(room:Pick<RoomTypeItem,'standardAdults'|'maxAdults'|'maxChildren'|'maxGuests'|'beds'>):string|null{
  if(!room.beds.length||room.beds.some(b=>b.quantity<1))return 'BEDS_REQUIRED';
  if(room.standardAdults<1)return 'STANDARD_ADULTS_MIN';
  if(room.maxAdults<room.standardAdults)return 'MAX_ADULTS_LT_STANDARD';
  if(room.maxChildren<0)return 'MAX_CHILDREN_NEG';
  if(room.maxGuests<room.maxAdults)return 'MAX_GUESTS_LT_ADULTS';
  if(room.maxGuests>room.maxAdults+room.maxChildren)return 'MAX_GUESTS_EXCEEDS_SUM';
  return null;
}

export function createEmptyRoom(order:number):RoomTypeItem{
  return {
    id:crypto.randomUUID(),
    code:'',
    nameVi:'',
    nameKo:'',
    category:'deluxe',
    areaSqm:42,
    viewVi:'Hướng phố',
    viewKo:'시티뷰',
    descriptionVi:'',
    descriptionKo:'',
    highlightsVi:[],
    highlightsKo:[],
    beds:[{id:'bed-'+crypto.randomUUID(),type:'king',quantity:1}],
    standardAdults:2,
    maxAdults:2,
    maxChildren:1,
    maxGuests:3,
    extraBedPolicyVi:'',
    extraBedPolicyKo:'',
    amenities:['king-linen','high-speed-wifi','air-con','in-room-safe'],
    coverUrl:null,
    gallery:[],
    videos:[],
    status:'draft',
    displayOrder:order,
    featured:false,
    ratePlanCount:0,
    isDemo:false,
  };
}

export const INITIAL_DEMO_ROOMS:RoomTypeItem[]=[
  {
    id:'proto-room-superior-king',
    code:'SUP-K',
    nameVi:'Superior King',
    nameKo:'슈페리어 킹',
    category:'superior',
    areaSqm:38,
    viewVi:'Hướng vườn nhiệt đới',
    viewKo:'트로피컬 가든뷰',
    descriptionVi:'Không gian thanh lịch với cửa kính tràn viền mở ra khu vườn xanh mát, phù hợp cho cặp đôi hoặc khách công tác.',
    descriptionKo:'싱그러운 정원이 펼쳐지는 통창과 세련된 인테리어로 커플 및 비즈니스 고객에게 적합한 객실입니다.',
    highlightsVi:['Ban công riêng hướng vườn','Phòng tắm vòi sen mưa','Giường King chuẩn 5 sao'],
    highlightsKo:['가든뷰 프라이빗 발코니','레인 샤워 욕실','5성급 킹 베드'],
    beds:[{id:'b-1',type:'king',quantity:1}],
    standardAdults:2,
    maxAdults:2,
    maxChildren:1,
    maxGuests:3,
    extraBedPolicyVi:'Không kê thêm giường phụ; hỗ trợ nôi em bé miễn phí.',
    extraBedPolicyKo:'엑스트라 베드 추가 불가, 유아용 침대 무료 지원.',
    amenities:['king-linen','blackout-curtains','rain-shower','smart-tv','high-speed-wifi','air-con','in-room-safe','private-balcony'],
    coverUrl:'/assets/marketplace/accommodation.jpg',
    gallery:[{id:'rm-g1',url:'/assets/marketplace/accommodation.jpg',altVi:'Superior King',altKo:'슈페리어 킹'}],
    videos:[],
    status:'visible',
    displayOrder:1,
    featured:false,
    ratePlanCount:2,
    isDemo:true,
  },
  {
    id:'proto-room-deluxe-twin',
    code:'DLX-T',
    nameVi:'Deluxe Twin',
    nameKo:'디럭스 트윈',
    category:'deluxe',
    areaSqm:46,
    viewVi:'Hướng hồ bơi & thành phố',
    viewKo:'풀 & 시티뷰',
    descriptionVi:'Thiết kế rộng rãi với hai giường đơn tách biệt, khu bàn trà cạnh cửa sổ và phòng tắm có bồn tắm nằm thư giãn.',
    descriptionKo:'여유로운 공간에 트윈 베드 2개, 창가 티 테이블, 독립 욕조가 마련된 객실입니다.',
    highlightsVi:['2 giường đơn rộng rãi','Bồn tắm nằm riêng biệt','Ban công nhìn ra hồ bơi'],
    highlightsKo:['여유로운 트윈 베드 2개','독립 욕조 완비','수영장 전망 발코니'],
    beds:[{id:'b-2',type:'twin',quantity:2}],
    standardAdults:2,
    maxAdults:3,
    maxChildren:1,
    maxGuests:3,
    extraBedPolicyVi:'Hỗ trợ 1 giường phụ cho khách thứ 3 (phụ thu theo gói giá).',
    extraBedPolicyKo:'3인 투숙 시 엑스트라 베드 1개 추가 가능(요금제별 추가 요금).',
    amenities:['king-linen','blackout-curtains','bathtub','rain-shower','bathrobe','smart-tv','high-speed-wifi','minibar','coffee-machine','private-balcony'],
    coverUrl:'/assets/marketplace/accommodation.jpg',
    gallery:[{id:'rm-g2',url:'/assets/marketplace/accommodation.jpg',altVi:'Deluxe Twin',altKo:'디럭스 트윈'}],
    videos:[],
    status:'visible',
    displayOrder:2,
    featured:false,
    ratePlanCount:3,
    isDemo:true,
  },
  {
    id:'proto-room-family-suite',
    code:'FAM-S',
    nameVi:'Family Suite',
    nameKo:'패밀리 스위트',
    category:'family',
    areaSqm:78,
    viewVi:'Hướng biển & vườn',
    viewKo:'오션 & 가든뷰',
    descriptionVi:'Gồm phòng ngủ chính giường King, khu phòng khách tách biệt có sofa giường và bàn ăn ấm cúng cho gia đình đa thế hệ.',
    descriptionKo:'킹 베드 마스터 침실과 소파 베드가 있는 독립 거실, 가족 다이닝 공간을 갖춘 패밀리 스위트입니다.',
    highlightsVi:['Phòng khách & phòng ngủ tách biệt','Sức chứa tối đa 5 khách','Miễn phí trẻ em dưới 6 tuổi'],
    highlightsKo:['침실과 거실 분리형 구조','최대 5인 투숙 가능','만 6세 미만 아동 무료'],
    beds:[{id:'b-3a',type:'king',quantity:1},{id:'b-3b',type:'twin',quantity:2},{id:'b-3c',type:'sofa-bed',quantity:1}],
    standardAdults:4,
    maxAdults:4,
    maxChildren:2,
    maxGuests:5,
    extraBedPolicyVi:'Hỗ trợ tối đa 1 giường phụ hoặc sử dụng sofa giường có sẵn.',
    extraBedPolicyKo:'엑스트라 베드 최대 1개 또는 객실 내 소파 베드 이용 가능.',
    amenities:['king-linen','crib-available','bathtub','rain-shower','bathrobe','luxury-toiletries','smart-tv','high-speed-wifi','minibar','coffee-machine','private-balcony','living-area','dining-nook'],
    coverUrl:'/assets/marketplace/accommodation.jpg',
    gallery:[{id:'rm-g3',url:'/assets/marketplace/accommodation.jpg',altVi:'Family Suite',altKo:'패밀리 스위트'}],
    videos:[],
    status:'visible',
    displayOrder:3,
    featured:true,
    ratePlanCount:3,
    isDemo:true,
  },
  {
    id:'proto-room-ocean-suite',
    code:'OCN-S',
    nameVi:'Ocean View Suite',
    nameKo:'오션뷰 스위트',
    category:'suite',
    areaSqm:92,
    viewVi:'Trực diện biển toàn cảnh',
    viewKo:'파노라마 오션뷰',
    descriptionVi:'Hạng phòng cao cấp nhất với tầm nhìn trực diện đại dương, ban công tắm nắng riêng và bồn tắm hướng biển sang trọng.',
    descriptionKo:'탁 트인 파노라마 오션뷰와 프라이빗 선베드 발코니, 오션뷰 욕조를 갖춘 최상위 스위트입니다.',
    highlightsVi:['Tầm nhìn trực diện biển 180°','Bồn tắm hướng biển','Đặc quyền Club Lounge'],
    highlightsKo:['180° 파노라마 오션뷰','오션뷰 독립 욕조','클럽 라운지 특전'],
    beds:[{id:'b-4',type:'king',quantity:1}],
    standardAdults:2,
    maxAdults:3,
    maxChildren:2,
    maxGuests:4,
    extraBedPolicyVi:'Hỗ trợ 1 giường phụ tiêu chuẩn resort cho người lớn hoặc trẻ em.',
    extraBedPolicyKo:'성인 또는 아동용 리조트 표준 엑스트라 베드 1개 추가 가능.',
    amenities:['king-linen','pillow-menu','bathtub','rain-shower','bathrobe','luxury-toiletries','smart-tv','high-speed-wifi','bluetooth-speaker','coffee-machine','private-balcony','living-area'],
    coverUrl:'/assets/marketplace/accommodation.jpg',
    gallery:[{id:'rm-g4',url:'/assets/marketplace/accommodation.jpg',altVi:'Ocean View Suite',altKo:'오션뷰 스위트'}],
    videos:[],
    status:'draft',
    displayOrder:4,
    featured:true,
    ratePlanCount:2,
    isDemo:true,
  },
];
