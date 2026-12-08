import React from 'react';

const NAVY = '#173C62';
const LIGHT_BLUE = '#E5F0F8';
const ORANGE = '#E77936';
const CHAMPAGNE = '#F6C29D';

function HeaderIconFrame({ size = 30, className = '', children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`sez-header-svg ${className}`.trim()}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** 1. Điểm đến — Bản đồ gấp kết hợp Location Pin */
export function HeaderDestinationMapIcon({ size = 30, className = '' }) {
  return (
    <HeaderIconFrame size={size} className={className}>
      {/* Folded map panels */}
      <path
        d="M4.5 11.2L11 8.8L18.5 11.4L25.5 8.8V23.2L18.5 25.8L11 23.2L4.5 25.6V11.2Z"
        fill={LIGHT_BLUE}
      />
      <path
        d="M11 8.8L18.5 11.4V25.8L11 23.2V8.8Z"
        fill="#FFFFFF"
      />
      <path
        d="M4.5 11.2L11 8.8L18.5 11.4L25.5 8.8V23.2L18.5 25.8L11 23.2L4.5 25.6V11.2Z"
        stroke={NAVY}
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 8.8V23.2M18.5 11.4V25.8"
        stroke={NAVY}
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      {/* Location pin halo & pin */}
      <circle cx="22.5" cy="10.2" r="5.5" fill={CHAMPAGNE} fillOpacity="0.48" />
      <path
        d="M22.5 5.2C19.95 5.2 17.9 7.22 17.9 9.75C17.9 13.05 22.5 17.4 22.5 17.4C22.5 17.4 27.1 13.05 27.1 9.75C27.1 7.22 25.05 5.2 22.5 5.2Z"
        fill={ORANGE}
        stroke={NAVY}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="22.5" cy="9.6" r="1.7" fill="#FFFFFF" />
    </HeaderIconFrame>
  );
}

/** 2. Thời lượng — Lịch kết hợp Đồng hồ */
export function HeaderDurationCalendarIcon({ size = 30, className = '' }) {
  return (
    <HeaderIconFrame size={size} className={className}>
      {/* Calendar body */}
      <rect x="4.5" y="7" width="19" height="17.5" rx="3.2" fill={LIGHT_BLUE} />
      <path
        d="M4.5 10.2C4.5 8.43 5.93 7 7.7 7H20.3C22.07 7 23.5 8.43 23.5 10.2V12H4.5V10.2Z"
        fill={CHAMPAGNE}
      />
      <rect
        x="4.5"
        y="7"
        width="19"
        height="17.5"
        rx="3.2"
        stroke={NAVY}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 12H23.5M9.5 4.8V8.4M18.5 4.8V8.4"
        stroke={NAVY}
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M8.8 16H11.5M8.8 19.6H12.5"
        stroke={NAVY}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Integrated Clock Dial */}
      <circle
        cx="22.2"
        cy="21.2"
        r="5.6"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth="1.45"
      />
      <circle cx="22.2" cy="21.2" r="3.9" fill={LIGHT_BLUE} />
      <path
        d="M22.2 18.6V21.2L24.1 22.3"
        stroke={ORANGE}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </HeaderIconFrame>
  );
}

/** 3. Quy mô đoàn — Nhóm khách du lịch */
export function HeaderGroupTravelersIcon({ size = 30, className = '' }) {
  return (
    <HeaderIconFrame size={size} className={className}>
      {/* Soft group backdrop */}
      <circle cx="16" cy="16" r="11" fill={LIGHT_BLUE} />
      {/* Secondary companion (right) */}
      <circle cx="21.6" cy="12.2" r="2.5" fill={CHAMPAGNE} stroke={NAVY} strokeWidth="1.35" />
      <path
        d="M19.5 22.5C19.7 19.7 21.1 18 23.2 18C25.2 18 26.6 19.5 26.8 22.5"
        fill={CHAMPAGNE}
        stroke={NAVY}
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Secondary companion (left) */}
      <circle cx="10.4" cy="12.2" r="2.5" fill="#FFFFFF" stroke={NAVY} strokeWidth="1.35" />
      <path
        d="M5.2 22.5C5.4 19.5 6.8 18 8.8 18C10.9 18 12.3 19.7 12.5 22.5"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Primary center traveler */}
      <circle cx="16" cy="11" r="3.1" fill="#FFFFFF" stroke={NAVY} strokeWidth="1.45" />
      <path
        d="M10.8 24C11.1 20.1 13.1 18 16 18C18.9 18 20.9 20.1 21.2 24H10.8Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      {/* Travel scarf / collar accent */}
      <path
        d="M13.9 18.6C14.6 19.5 17.4 19.5 18.1 18.6"
        stroke={ORANGE}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </HeaderIconFrame>
  );
}

/** 4. Loại tour — La bàn du lịch */
export function HeaderJourneyCompassIcon({ size = 28, className = '' }) {
  return (
    <HeaderIconFrame size={size} className={className}>
      {/* Top compass ring */}
      <circle cx="16" cy="5.8" r="1.7" stroke={NAVY} strokeWidth="1.35" />
      {/* Dial */}
      <circle cx="16" cy="17.5" r="9.6" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.45" />
      <circle cx="16" cy="17.5" r="6.8" fill="#FFFFFF" />
      {/* Cardinal ticks */}
      <path
        d="M16 9.5V11M16 24V25.5M8 17.5H9.5M22.5 17.5H24"
        stroke={NAVY}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* South-West needle (Champagne) */}
      <path
        d="M14.6 16.1L11.7 21.8L17.4 18.9L14.6 16.1Z"
        fill={CHAMPAGNE}
        stroke={NAVY}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* North-East needle (Orange) */}
      <path
        d="M14.6 16.1L20.3 13.2L17.4 18.9L14.6 16.1Z"
        fill={ORANGE}
        stroke={ORANGE}
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="17.5" r="1.2" fill="#FFFFFF" stroke={NAVY} strokeWidth="1.1" />
    </HeaderIconFrame>
  );
}

/* ==========================================================================
   LUXURY PRODUCT NAVIGATION DUOTONE SVG ICONS (20–24px)
   ========================================================================== */

/** Nav 1. Tổng quan — Compass Icon */
export function NavCompassIcon({ size = 22, className = '' }) {
  return (
    <HeaderIconFrame size={size} className={className}>
      <circle cx="16" cy="16" r="11" fill={LIGHT_BLUE} stroke="currentColor" strokeWidth="1.6" />
      <circle cx="16" cy="16" r="7.6" fill="#FFFFFF" />
      <path d="M16 7.4V9.2M16 22.8V24.6M7.4 16H9.2M22.8 16H24.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M14.4 14.4L11.2 20.8L17.6 17.6L14.4 14.4Z" fill={CHAMPAGNE} stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
      <path d="M14.4 14.4L20.8 11.2L17.6 17.6L14.4 14.4Z" fill={ORANGE} stroke={ORANGE} strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="1.2" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.1" />
    </HeaderIconFrame>
  );
}

/** Nav 2. Lịch trình — Route Map Icon */
export function NavRouteMapIcon({ size = 22, className = '' }) {
  return (
    <HeaderIconFrame size={size} className={className}>
      <rect x="4.5" y="6" width="23" height="20" rx="4" fill={LIGHT_BLUE} stroke="currentColor" strokeWidth="1.55" />
      <path d="M9.5 21.5C9.5 17 13 17 15.5 16C18.5 14.8 22 15.2 22 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="2.5 2.5" />
      <circle cx="9.5" cy="21.5" r="2.4" fill={CHAMPAGNE} stroke="currentColor" strokeWidth="1.4" />
      <circle cx="22" cy="10.8" r="2.7" fill={ORANGE} stroke="currentColor" strokeWidth="1.35" />
    </HeaderIconFrame>
  );
}

/** Nav 3. Dịch vụ & phụ thu — Travel Briefcase Icon */
export function NavBriefcaseIcon({ size = 22, className = '' }) {
  return (
    <HeaderIconFrame size={size} className={className}>
      <path d="M11.8 10V8.2C11.8 6.9 12.8 6 14 6H18C19.2 6 20.2 6.9 20.2 8.2V10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="5" y="10" width="22" height="15.5" rx="3.5" fill={LIGHT_BLUE} stroke="currentColor" strokeWidth="1.6" />
      <path d="M5 15.8H27" stroke="currentColor" strokeWidth="1.45" />
      <rect x="13.5" y="13.8" width="5" height="4" rx="1.2" fill={ORANGE} stroke="currentColor" strokeWidth="1.25" />
      <path d="M9.2 10V25.5M22.8 10V25.5" stroke={CHAMPAGNE} strokeWidth="1.5" />
    </HeaderIconFrame>
  );
}

/** Nav 4. Chính sách & FAQ — Shield Document Icon */
export function NavShieldDocIcon({ size = 22, className = '' }) {
  return (
    <HeaderIconFrame size={size} className={className}>
      <path
        d="M16 5L25.2 8.6V15.4C25.2 21.2 21.3 25.4 16 27C10.7 25.4 6.8 21.2 6.8 15.4V8.6L16 5Z"
        fill={LIGHT_BLUE}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12.2 13.5H19.8M12.2 17H16.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="20.5" cy="19.5" r="3.2" fill={CHAMPAGNE} stroke={ORANGE} strokeWidth="1.35" />
      <path d="M19.3 19.5L20.2 20.4L21.9 18.7" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
    </HeaderIconFrame>
  );
}

/** Nav 5. Tư vấn — Consultation Icon */
export function NavConsultIcon({ size = 22, className = '' }) {
  return (
    <HeaderIconFrame size={size} className={className}>
      <path
        d="M6.5 8.5C6.5 6.8 7.9 5.5 9.6 5.5H22.4C24.1 5.5 25.5 6.8 25.5 8.5V18.2C25.5 19.9 24.1 21.2 22.4 21.2H14.5L9.5 25.5V21.2H9.6C7.9 21.2 6.5 19.9 6.5 18.2V8.5Z"
        fill={LIGHT_BLUE}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="11.8" cy="13.4" r="1.4" fill={ORANGE} />
      <circle cx="16" cy="13.4" r="1.4" fill={CHAMPAGNE} stroke="currentColor" strokeWidth="0.9" />
      <circle cx="20.2" cy="13.4" r="1.4" fill={ORANGE} />
    </HeaderIconFrame>
  );
}

/** Nav 6. Tiện ích — Luxury Resort Sparkle & Wellness Icon */
export function NavAmenitiesIcon({ size = 22, className = '' }) {
  return (
    <HeaderIconFrame size={size} className={className}>
      <circle cx="15" cy="17" r="9.5" fill={LIGHT_BLUE} />
      <path
        d="M14.5 6.8L16.7 13.3L23.2 15.5L16.7 17.7L14.5 24.2L12.3 17.7L5.8 15.5L12.3 13.3L14.5 6.8Z"
        fill="#FFFFFF"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <path
        d="M23.2 7.2L24.1 9.6L26.5 10.5L24.1 11.4L23.2 13.8L22.3 11.4L19.9 10.5L22.3 9.6L23.2 7.2Z"
        fill={ORANGE}
      />
      <circle cx="22.8" cy="22.5" r="2" fill={CHAMPAGNE} stroke="currentColor" strokeWidth="1.15" />
    </HeaderIconFrame>
  );
}

/** Nav 7. Hạng phòng — Luxury Suite Bed Icon */
export function NavRoomsIcon({ size = 22, className = '' }) {
  return (
    <HeaderIconFrame size={size} className={className}>
      <rect x="7" y="7.5" width="18" height="9" rx="2.6" fill={LIGHT_BLUE} stroke="currentColor" strokeWidth="1.55" />
      <rect x="9.6" y="10.8" width="5.2" height="3.6" rx="1.4" fill={CHAMPAGNE} stroke="currentColor" strokeWidth="1.2" />
      <rect x="17.2" y="10.8" width="5.2" height="3.6" rx="1.4" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.2" />
      <rect x="4.8" y="15.2" width="22.4" height="7.6" rx="2.4" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.55" />
      <path d="M9.5 19H22.5" stroke={ORANGE} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M7.5 22.8V25.4M24.5 22.8V25.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </HeaderIconFrame>
  );
}

/** Nav 8. Vị trí — Coastal Destination Pin Icon */
export function NavLocationIcon({ size = 22, className = '' }) {
  return (
    <HeaderIconFrame size={size} className={className}>
      <ellipse cx="16" cy="24.2" rx="8.5" ry="2.6" fill={LIGHT_BLUE} stroke="currentColor" strokeWidth="1.25" />
      <path
        d="M16 5.5C11.4 5.5 7.8 9.1 7.8 13.7C7.8 18.8 14.2 23.1 15.5 23.9C15.8 24.1 16.2 24.1 16.5 23.9C17.8 23.1 24.2 18.8 24.2 13.7C24.2 9.1 20.6 5.5 16 5.5Z"
        fill={LIGHT_BLUE}
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="13.5" r="3.8" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="16" cy="13.5" r="1.7" fill={ORANGE} />
    </HeaderIconFrame>
  );
}

/** Nav 9. Sản phẩm liên quan — Curated Collection Grid Icon */
export function NavRelatedIcon({ size = 22, className = '' }) {
  return (
    <HeaderIconFrame size={size} className={className}>
      <rect x="5.5" y="5.5" width="9" height="9" rx="2.3" fill={LIGHT_BLUE} stroke="currentColor" strokeWidth="1.55" />
      <rect x="17.5" y="5.5" width="9" height="9" rx="2.3" fill={CHAMPAGNE} stroke={ORANGE} strokeWidth="1.45" />
      <rect x="5.5" y="17.5" width="9" height="9" rx="2.3" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.55" />
      <rect x="17.5" y="17.5" width="9" height="9" rx="2.3" fill={LIGHT_BLUE} stroke="currentColor" strokeWidth="1.55" />
      <circle cx="22" cy="10" r="1.5" fill={ORANGE} />
    </HeaderIconFrame>
  );
}

/* ==========================================================================
   PRODUCT CATEGORY / TRAVEL STYLE DUOTONE SVG ICONS (18–20px)
   ========================================================================== */

export function StyleCategoryIcon({ styleId, size = 18, className = '' }) {
  switch (styleId) {
    case 'family':
      return <HeaderGroupTravelersIcon size={size} className={className} />;
    case 'wellness':
      return (
        <HeaderIconFrame size={size} className={className}>
          <path d="M16 7C13 11 12.2 15.5 16 21C19.8 15.5 19 11 16 7Z" fill={CHAMPAGNE} stroke={NAVY} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M16 21C11 20.5 7.5 17.5 6.5 12.8C10.5 13 13.8 15.8 16 21Z" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.45" strokeLinejoin="round" />
          <path d="M16 21C21 20.5 24.5 17.5 25.5 12.8C21.5 13 18.2 15.8 16 21Z" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.45" strokeLinejoin="round" />
          <path d="M9.5 24.5H22.5" stroke={ORANGE} strokeWidth="1.6" strokeLinecap="round" />
        </HeaderIconFrame>
      );
    case 'culture':
      return (
        <HeaderIconFrame size={size} className={className}>
          <path d="M5.5 13.5L16 6.8L26.5 13.5H5.5Z" fill={CHAMPAGNE} stroke={NAVY} strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="8" y="13.5" width="16" height="10" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.45" />
          <path d="M12.5 13.5V23.5M19.5 13.5V23.5M6 23.5H26" stroke={NAVY} strokeWidth="1.45" strokeLinecap="round" />
          <circle cx="16" cy="10.4" r="1.2" fill={ORANGE} />
        </HeaderIconFrame>
      );
    case 'luxury':
      return (
        <HeaderIconFrame size={size} className={className}>
          <path d="M10 7.5H22L26.5 13.2L16 25.2L5.5 13.2L10 7.5Z" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.55" strokeLinejoin="round" />
          <path d="M5.5 13.2H26.5M16 7.5L12.5 13.2L16 25.2L19.5 13.2L16 7.5Z" stroke={NAVY} strokeWidth="1.35" strokeLinejoin="round" />
          <path d="M12.5 13.2L16 7.5L19.5 13.2H12.5Z" fill={CHAMPAGNE} />
          <circle cx="16" cy="13.2" r="1.3" fill={ORANGE} />
        </HeaderIconFrame>
      );
    case 'couple':
    case 'honeymoon':
      return (
        <HeaderIconFrame size={size} className={className}>
          <path
            d="M16 24.8C16 24.8 6.5 18.8 6.5 12.4C6.5 9.2 9 7 11.8 7C13.8 7 15.3 8.1 16 9.6C16.7 8.1 18.2 7 20.2 7C23 7 25.5 9.2 25.5 12.4C25.5 18.8 16 24.8 16 24.8Z"
            fill={CHAMPAGNE}
            stroke={NAVY}
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <circle cx="12.2" cy="11.5" r="1.3" fill={ORANGE} />
        </HeaderIconFrame>
      );
    case 'food':
      return (
        <HeaderIconFrame size={size} className={className}>
          <path d="M6.5 21C6.5 15.2 10.7 11 16 11C21.3 11 25.5 15.2 25.5 21H6.5Z" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.55" strokeLinejoin="round" />
          <circle cx="16" cy="9" r="1.8" fill={ORANGE} stroke={NAVY} strokeWidth="1.3" />
          <path d="M5 23.5H27" stroke={NAVY} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M11 17.5C12.2 15.5 14 14.5 16 14.5" stroke={CHAMPAGNE} strokeWidth="1.6" strokeLinecap="round" />
        </HeaderIconFrame>
      );
    case 'golf':
      return (
        <HeaderIconFrame size={size} className={className}>
          <ellipse cx="16" cy="23.5" rx="9" ry="2.8" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.45" />
          <path d="M13 22.8V7.2" stroke={NAVY} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M13 7.5L23.5 11.2L13 14.8V7.5Z" fill={ORANGE} stroke={NAVY} strokeWidth="1.35" strokeLinejoin="round" />
        </HeaderIconFrame>
      );
    case 'nature':
    case 'discovery':
    case 'outdoor':
    default:
      return (
        <HeaderIconFrame size={size} className={className}>
          <path d="M4.5 23.5L12.5 11.2L18 18.8L21.5 14.2L27.5 23.5H4.5Z" fill={LIGHT_BLUE} stroke={NAVY} strokeWidth="1.55" strokeLinejoin="round" />
          <circle cx="22.5" cy="9.2" r="2.5" fill={CHAMPAGNE} stroke={ORANGE} strokeWidth="1.35" />
        </HeaderIconFrame>
      );
  }
}
