import React from 'react';

const NAVY = '#173C62';
const LIGHT_BLUE = '#E5F0F8';
const ORANGE = '#E77936';
const CHAMPAGNE = '#F6C29D';

function ActFrame({ size = 26, className = '', children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`isj-act-svg ${className}`.trim()}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** 1. Máy bay & đón sân bay */
export function ActivityPlaneIcon({ size = 26, className = '' }) {
  return (
    <ActFrame size={size} className={`isj-svg-plane ${className}`}>
      <circle cx="16" cy="16" r="11" fill={LIGHT_BLUE} />
      <path
        className="isj-plane-body"
        d="M24.2 8.2C23.5 7.5 22.1 7.9 20.4 9.2L17.4 11.4L9.2 9.4L7.6 11L13.8 14.3L11.2 16.9L8.4 16.5L7.2 17.7L10.8 19.3L12.4 22.9L13.6 21.7L13.2 18.9L15.8 16.3L19.1 22.5L20.7 20.9L18.7 12.7L20.9 9.7C22.2 8.5 24.7 8.7 24.2 8.2Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M18.7 12.7L22.5 9.2" stroke={ORANGE} strokeWidth="1.6" strokeLinecap="round" />
    </ActFrame>
  );
}

/** 2. Xe riêng & di chuyển */
export function ActivityVehicleIcon({ size = 26, className = '' }) {
  return (
    <ActFrame size={size} className={`isj-svg-vehicle ${className}`}>
      <path
        d="M6 19.5V15.2L8.8 10.5C9.3 9.7 10.1 9.2 11 9.2H21C21.9 9.2 22.7 9.7 23.2 10.5L26 15.2V19.5C26 20.3 25.3 21 24.5 21H7.5C6.7 21 6 20.3 6 19.5Z"
        fill={LIGHT_BLUE}
        stroke={NAVY}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M8.5 15H23.5" stroke={NAVY} strokeWidth="1.35" />
      <rect x="10.2" y="11.2" width="11.6" height="3.8" rx="1" fill="#FFFFFF" />
      <circle cx="10.5" cy="21.2" r="2.6" fill={CHAMPAGNE} stroke={NAVY} strokeWidth="1.45" className="isj-wheel" />
      <circle cx="21.5" cy="21.2" r="2.6" fill={CHAMPAGNE} stroke={NAVY} strokeWidth="1.45" className="isj-wheel" />
      <circle cx="22.8" cy="17.5" r="1.1" fill={ORANGE} />
    </ActFrame>
  );
}

/** 3. Khách sạn & lưu trú */
export function ActivityHotelIcon({ size = 26, className = '' }) {
  return (
    <ActFrame size={size} className={`isj-svg-hotel ${className}`}>
      <rect x="6.5" y="7" width="19" height="18.5" rx="2.8" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.5" />
      <path d="M10.5 11.5H13.5M18.5 11.5H21.5M10.5 15.5H13.5M18.5 15.5H21.5" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M13.2 25.5V20.5C13.2 19.6 13.9 19 14.8 19H17.2C18.1 19 18.8 19.6 18.8 20.5V25.5" fill={CHAMPAGNE} stroke={NAVY} strokeWidth="1.4" />
      <circle cx="16" cy="5" r="1.3" fill={ORANGE} />
    </ActFrame>
  );
}

/** 4. Nhà hàng & ẩm thực */
export function ActivityDiningIcon({ size = 26, className = '' }) {
  return (
    <ActFrame size={size} className={`isj-svg-dining ${className}`}>
      <path d="M6.5 21C6.5 15.2 10.7 11 16 11C21.3 11 25.5 15.2 25.5 21H6.5Z" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="16" cy="8.8" r="1.8" fill={ORANGE} stroke={NAVY} strokeWidth="1.3" />
      <path d="M5 23.8H27" stroke={NAVY} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M11.2 17.5C12.4 15.5 14.2 14.5 16 14.5" stroke={CHAMPAGNE} strokeWidth="1.6" strokeLinecap="round" />
    </ActFrame>
  );
}

/** 5. Tham quan & văn hóa */
export function ActivityCultureIcon({ size = 26, className = '' }) {
  return (
    <ActFrame size={size} className={`isj-svg-pin ${className}`}>
      <circle cx="16" cy="15" r="10" fill={LIGHT_BLUE} />
      <path
        className="isj-pin-drop"
        d="M16 6.2C12.2 6.2 9.2 9.2 9.2 12.9C9.2 17.8 16 24.8 16 24.8C16 24.8 22.8 17.8 22.8 12.9C22.8 9.2 19.8 6.2 16 6.2Z"
        fill={CHAMPAGNE}
        stroke={NAVY}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="12.8" r="2.7" fill={ORANGE} stroke={NAVY} strokeWidth="1.3" />
    </ActFrame>
  );
}

/** 6. Biển & nghỉ dưỡng */
export function ActivityBeachIcon({ size = 26, className = '' }) {
  return (
    <ActFrame size={size} className={`isj-svg-beach ${className}`}>
      <circle cx="21.5" cy="9.5" r="3.2" fill={CHAMPAGNE} stroke={ORANGE} strokeWidth="1.35" />
      <path d="M6.5 19.5C9.5 17.5 12.5 17.5 15.5 19.5C18.5 21.5 21.5 21.5 25.5 19.5" stroke={NAVY} strokeWidth="1.55" strokeLinecap="round" />
      <path d="M6.5 23.5C9.5 21.5 12.5 21.5 15.5 23.5C18.5 25.5 21.5 25.5 25.5 23.5" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.65" />
      <path d="M12.5 18V12.5M7 13C8.8 10.2 12 9 15 10.5C16.2 11.1 17 12 17.5 13H7Z" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.45" strokeLinejoin="round" />
    </ActFrame>
  );
}

/** 7. Golf */
export function ActivityGolfIcon({ size = 26, className = '' }) {
  return (
    <ActFrame size={size} className={`isj-svg-golf ${className}`}>
      <ellipse cx="16" cy="23.5" rx="9" ry="2.8" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.45" />
      <path d="M13 22.8V7.2" stroke={NAVY} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M13 7.5L23.5 11.2L13 14.8V7.5Z" fill={ORANGE} stroke={NAVY} strokeWidth="1.35" strokeLinejoin="round" />
    </ActFrame>
  );
}

/** 8. Mua sắm */
export function ActivityShoppingIcon({ size = 26, className = '' }) {
  return (
    <ActFrame size={size} className={`isj-svg-shop ${className}`}>
      <path d="M11.5 11.5V9.5C11.5 7.4 13.5 6 16 6C18.5 6 20.5 7.4 20.5 9.5V11.5" stroke={NAVY} strokeWidth="1.55" strokeLinecap="round" />
      <path d="M7.5 11.5H24.5L23.2 25H8.8L7.5 11.5Z" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.55" strokeLinejoin="round" />
      <circle cx="16" cy="18" r="2.2" fill={CHAMPAGNE} stroke={ORANGE} strokeWidth="1.35" />
    </ActFrame>
  );
}

/** 9. Hoạt động tự do — La bàn định hướng */
export function ActivityFreeTimeIcon({ size = 26, className = '' }) {
  return (
    <ActFrame size={size} className={`isj-svg-compass ${className}`}>
      <circle cx="16" cy="16" r="10.2" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.5" />
      <circle cx="16" cy="16" r="7" fill="#FFFFFF" />
      <g className="isj-compass-needle" style={{ transformOrigin: '16px 16px' }}>
        <path d="M14.5 14.5L11.5 20.5L17.5 17.5L14.5 14.5Z" fill={CHAMPAGNE} stroke={NAVY} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M14.5 14.5L20.5 11.5L17.5 17.5L14.5 14.5Z" fill={ORANGE} stroke={ORANGE} strokeWidth="1.15" strokeLinejoin="round" />
      </g>
      <circle cx="16" cy="16" r="1.2" fill="#FFFFFF" stroke={NAVY} strokeWidth="1.1" />
    </ActFrame>
  );
}

export function resolveActivityIcon(activity) {
  const text = [
    activity?.text?.vi,
    activity?.text?.ko,
    activity?.description?.vi,
    activity?.description?.ko,
    activity?.location,
  ].filter(Boolean).join(' ').toLowerCase();

  if (/sân bay|bay|tiễn|공항|항공|비행|출국|입국|airport|flight/.test(text)) return ActivityPlaneIcon;
  if (/golf|tee-time|골프|라운드/.test(text)) return ActivityGolfIcon;
  if (/mua sắm|chợ|쇼핑|시장|shopping|market/.test(text)) return ActivityShoppingIcon;
  if (/ăn |bữa|trưa|tối|sáng|nhà hàng|ẩm thực|조식|중식|석식|식사|다이닝|레스토랑|dinner|lunch|breakfast/.test(text)) return ActivityDiningIcon;
  if (/biển|bãi|spa|tắm|nghỉ dưỡng|bể bơi|해변|비치|스파|수영|휴식|beach|resort/.test(text)) return ActivityBeachIcon;
  if (/khách sạn|nhận phòng|trả phòng|check-in|check-out|호텔|체크인|체크아웃|숙소|풀빌라/.test(text)) return ActivityHotelIcon;
  if (/xe |đón |di chuyển|cáp treo|차량|픽업|이동|케이블카|transfer/.test(text)) return ActivityVehicleIcon;
  if (/tự do|dạo|tản bộ|자유|산책|여유/.test(text)) return ActivityFreeTimeIcon;
  return ActivityCultureIcon;
}

/* ==========================================================================
   SIGNATURE SERVICE COMPARISON DUOTONE SVG ICONS (24px)
   ========================================================================== */

/** Hướng dẫn viên — Tour Guide Duotone Icon */
export function ServiceGuideIcon({ size = 24, className = '' }) {
  return (
    <ActFrame size={size} className={`ssc-svc-svg ${className}`}>
      <circle cx="16" cy="16" r="10.5" fill={LIGHT_BLUE} />
      <circle cx="14" cy="11.2" r="3.1" fill="#FFFFFF" stroke={NAVY} strokeWidth="1.5" />
      <path
        d="M8.8 23.2C9.2 19.3 11.2 17.5 14 17.5C16.8 17.5 18.8 19.3 19.2 23.2"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M21.5 23V10.5" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M21.5 10.5L26.5 12.6L21.5 14.8V10.5Z" fill={ORANGE} stroke={NAVY} strokeWidth="1.25" strokeLinejoin="round" />
    </ActFrame>
  );
}

/** Vé tham quan — Attraction Ticket Duotone Icon */
export function ServiceTicketIcon({ size = 24, className = '' }) {
  return (
    <ActFrame size={size} className={`ssc-svc-svg ${className}`}>
      <path
        d="M5.5 10.5C5.5 9.4 6.4 8.5 7.5 8.5H24.5C25.6 8.5 26.5 9.4 26.5 10.5V13.5C25.1 13.5 24 14.6 24 16C24 17.4 25.1 18.5 26.5 18.5V21.5C26.5 22.6 25.6 23.5 24.5 23.5H7.5C6.4 23.5 5.5 22.6 5.5 21.5V18.5C6.9 18.5 8 17.4 8 16C8 14.6 6.9 13.5 5.5 13.5V10.5Z"
        fill={LIGHT_BLUE}
        stroke={NAVY}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M18.5 9V23" stroke={NAVY} strokeWidth="1.3" strokeDasharray="2.5 2.5" />
      <circle cx="13" cy="16" r="2.6" fill={CHAMPAGNE} stroke={ORANGE} strokeWidth="1.3" />
    </ActFrame>
  );
}

/** Bảo hiểm — Shield Duotone Icon */
export function ServiceShieldIcon({ size = 24, className = '' }) {
  return (
    <ActFrame size={size} className={`ssc-svc-svg ${className}`}>
      <path
        d="M16 5.5L25 9V15.5C25 21.1 21.2 25.2 16 26.8C10.8 25.2 7 21.1 7 15.5V9L16 5.5Z"
        fill={LIGHT_BLUE}
        stroke={NAVY}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M16 11.5V19.5M12 15.5H20" stroke={ORANGE} strokeWidth="1.75" strokeLinecap="round" />
    </ActFrame>
  );
}

/** Chi phí cá nhân — Wallet Duotone Icon */
export function ServiceWalletIcon({ size = 24, className = '' }) {
  return (
    <ActFrame size={size} className={`ssc-svc-svg ${className}`}>
      <rect x="5.5" y="9.5" width="21" height="15" rx="3.2" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.5" />
      <path d="M8.5 9.5V7.8C8.5 6.8 9.3 6 10.3 6H21.2" stroke={NAVY} strokeWidth="1.45" strokeLinecap="round" />
      <rect x="19" y="14.5" width="7.5" height="5" rx="1.6" fill={CHAMPAGNE} stroke={NAVY} strokeWidth="1.4" />
      <circle cx="21.5" cy="17" r="1" fill={ORANGE} />
    </ActFrame>
  );
}

export function resolveServiceIcon(entry) {
  const text = [
    entry?.heading?.vi,
    entry?.heading?.ko,
    entry?.body?.vi,
    entry?.body?.ko,
  ].filter(Boolean).join(' ').toLowerCase();

  if (/vé máy bay|máy bay|항공권|비행|flight/.test(text)) return ActivityPlaneIcon;
  if (/chi phí cá nhân|chi tiêu cá nhân|cá nhân|đồ uống|개인 경비|개인|팁/.test(text)) return ServiceWalletIcon;
  if (/bảo hiểm|thị thực|visa|보험|비자|insurance/.test(text)) return ServiceShieldIcon;
  if (/hướng dẫn viên|가이드|플래너|guide/.test(text)) return ServiceGuideIcon;
  if (/vé |cáp treo|tham quan|입장권|티켓|케이블카|ticket/.test(text)) return ServiceTicketIcon;
  if (/xe riêng|xe |tài xế|sân bay|차량|픽업|샌딩|기사|transfer/.test(text)) return ActivityVehicleIcon;
  if (/khách sạn|phòng|lưu trú|resort|villa|호텔|객실|숙박|리조트|풀빌라|업그레이드/.test(text)) return ActivityHotelIcon;
  if (/bữa |sáng|trưa|tối|ẩm thực|조식|중식|석식|식사|다이닝|meal/.test(text)) return ActivityDiningIcon;
  return ServiceShieldIcon;
}

/* ==========================================================================
   SIGNATURE POLICY & FAQ DUOTONE SVG ICONS (22px / 44px)
   ========================================================================== */

/** Điều kiện giá — Price Tag Duotone Icon */
export function PolicyPriceIcon({ size = 24, className = '' }) {
  return (
    <ActFrame size={size} className={`spn-pol-svg ${className}`}>
      <path
        d="M16.5 6H24.5C25.3 6 26 6.7 26 7.5V15.5L15.6 25.9C14.8 26.7 13.5 26.7 12.7 25.9L6.1 19.3C5.3 18.5 5.3 17.2 6.1 16.4L16.5 6Z"
        fill={LIGHT_BLUE}
        stroke={NAVY}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="21.2" cy="10.8" r="2" fill={ORANGE} stroke={NAVY} strokeWidth="1.25" />
      <path d="M11.5 16.5L15.5 20.5" stroke={CHAMPAGNE} strokeWidth="2" strokeLinecap="round" />
    </ActFrame>
  );
}

/** Điều kiện đặt & xác nhận — Calendar Check Duotone Icon */
export function PolicyBookingIcon({ size = 24, className = '' }) {
  return (
    <ActFrame size={size} className={`spn-pol-svg ${className}`}>
      <rect x="5" y="7.5" width="22" height="18.5" rx="3.2" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.5" />
      <path d="M5 12.5H27M10.5 5V9M21.5 5V9" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="16" cy="19" r="4.2" fill={CHAMPAGNE} />
      <path d="M13.6 19.1L15.3 20.8L18.7 17.3" stroke={ORANGE} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </ActFrame>
  );
}

/** Thay đổi, hủy & hoàn tiền — Refresh / Refund Duotone Icon */
export function PolicyCancelIcon({ size = 24, className = '' }) {
  return (
    <ActFrame size={size} className={`spn-pol-svg ${className}`}>
      <circle cx="16" cy="16" r="10.5" fill={LIGHT_BLUE} />
      <path
        d="M23.5 13.2A8 8 0 0 0 9.6 11.2M8.5 18.8A8 8 0 0 0 22.4 20.8"
        stroke={NAVY}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M23.5 9.2V13.4H19.3" stroke={ORANGE} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.5 22.8V18.6H12.7" stroke={ORANGE} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </ActFrame>
  );
}

/** Chính sách trẻ em — Child & Family Duotone Icon */
export function PolicyChildIcon({ size = 24, className = '' }) {
  return (
    <ActFrame size={size} className={`spn-pol-svg ${className}`}>
      <circle cx="16" cy="16" r="10.5" fill={LIGHT_BLUE} />
      <circle cx="12.2" cy="11.2" r="2.8" fill="#FFFFFF" stroke={NAVY} strokeWidth="1.45" />
      <path d="M7.8 23.2C8.1 19.6 9.8 17.8 12.2 17.8C14.6 17.8 16.3 19.6 16.6 23.2" fill="#FFFFFF" stroke={NAVY} strokeWidth="1.45" strokeLinecap="round" />
      <circle cx="20.4" cy="14.2" r="2.2" fill={CHAMPAGNE} stroke={NAVY} strokeWidth="1.4" />
      <path d="M17.2 23.2C17.4 20.6 18.6 19.4 20.4 19.4C22.2 19.4 23.4 20.6 23.6 23.2" fill={CHAMPAGNE} stroke={ORANGE} strokeWidth="1.45" strokeLinecap="round" />
    </ActFrame>
  );
}

/** Câu hỏi thường gặp — FAQ Duotone Icon */
export function PolicyFaqIcon({ size = 22, className = '' }) {
  return (
    <ActFrame size={size} className={`spn-faq-svg ${className}`}>
      <circle cx="16" cy="16" r="10.5" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.5" />
      <path
        d="M13.2 13C13.2 11.4 14.4 10.3 16 10.3C17.6 10.3 18.8 11.4 18.8 12.9C18.8 14.2 17.8 14.8 16.8 15.5C16.2 15.9 16 16.4 16 17.3"
        stroke={NAVY}
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <circle cx="16" cy="21" r="1.25" fill={ORANGE} />
    </ActFrame>
  );
}

export function resolvePolicyIcon(entry) {
  const text = [entry?.heading?.vi, entry?.heading?.ko, entry?.body?.vi, entry?.body?.ko]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (/trẻ em|어린이|아동|유아|child/.test(text)) return PolicyChildIcon;
  if (/hủy|hoàn|thay đổi|변경|취소|환불|cancel|refund/.test(text)) return PolicyCancelIcon;
  if (/đặt|xác nhận|예약|확정|booking|confirm/.test(text)) return PolicyBookingIcon;
  if (/giá|thanh toán|đặt cọc|요금|결제|price/.test(text)) return PolicyPriceIcon;
  return ServiceShieldIcon;
}
