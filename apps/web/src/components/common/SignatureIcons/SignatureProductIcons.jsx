import React from 'react';

const NAVY = '#173C62';
const ACCENT = '#E77936';
const SKY_TINT = '#DCE9F5';
const STROKE = 1.75;
const STROKE_FINE = 1.35;

function SvgFrame({ size = 68, className = '', children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 72 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`sez-signature-svg ${className}`.trim()}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** 1. Tour riêng — La bàn du lịch (Travel Compass) */
export function CompassTourIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Soft inner dial tint */}
      <circle cx="36" cy="39" r="18.5" fill={SKY_TINT} />
      <circle cx="36" cy="39" r="13.5" fill="#FFFFFF" />

      {/* Top lanyard ring & stem */}
      <circle cx="36" cy="11.5" r="3.2" stroke={NAVY} strokeWidth={STROKE} />
      <path d="M36 14.8V17.2" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />

      {/* Outer & inner compass bezel */}
      <circle cx="36" cy="39" r="21.5" stroke={NAVY} strokeWidth={STROKE} />
      <circle cx="36" cy="39" r="17" stroke={NAVY} strokeWidth={STROKE_FINE} strokeDasharray="1.5 3.5" />

      {/* Cardinal ticks */}
      <path
        d="M36 19.5V22.5M36 55.5V58.5M16.5 39H19.5M52.5 39H55.5"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />

      {/* South-West needle half */}
      <path
        d="M33.2 36.2L26.5 48.5L38.8 41.8L33.2 36.2Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinejoin="round"
      />

      {/* North-East needle half (Brand Orange Accent) */}
      <path
        d="M33.2 36.2L45.5 29.5L38.8 41.8L33.2 36.2Z"
        fill={ACCENT}
        stroke={ACCENT}
        strokeWidth={STROKE_FINE}
        strokeLinejoin="round"
      />

      {/* Center pivot */}
      <circle cx="36" cy="39" r="2.2" fill="#FFFFFF" stroke={NAVY} strokeWidth={STROKE_FINE} />
    </SvgFrame>
  );
}

/** 2. Khách sạn, Resort & Villa — Kiến trúc resort và cây cọ */
export function ResortVillaIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Soft coastal sky backdrop arch */}
      <path
        d="M15 53V31C15 21.6 22.6 14 32 14C41.4 14 49 21.6 49 31V53H15Z"
        fill={SKY_TINT}
      />

      {/* Warm resort sun accent */}
      <circle cx="24" cy="22.5" r="3.4" fill={ACCENT} />

      {/* Tropical villa pavilion */}
      <path
        d="M12.5 34.5L28.5 25L44.5 34.5"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 32.5V53H40.5V32.5"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Arched resort suite doorway */}
      <path
        d="M24.5 53V42.5C24.5 40.3 26.3 38.5 28.5 38.5C30.7 38.5 32.5 40.3 32.5 42.5V53"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinejoin="round"
      />
      <path d="M19.5 37.5H37.5" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />

      {/* Graceful palm tree on right */}
      <path
        d="M49.5 53C50.2 43.5 51.8 34.5 54.5 26.5"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />
      <path
        d="M54.5 26.5C50 23.5 44.5 24.5 41.5 28"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />
      <path
        d="M54.5 26.5C52 21 47.5 18.8 43.5 19.8"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />
      <path
        d="M54.5 26.5C57.5 21.5 61.5 20.8 64 22.8"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />
      <path
        d="M54.5 26.5C58.8 25.2 62.5 27.2 63.8 30.8"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />

      {/* Horizon & pool reflection lines */}
      <path d="M10.5 53H61.5" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M18 57.5H54" stroke={ACCENT} strokeWidth={STROKE_FINE} strokeLinecap="round" />
    </SvgFrame>
  );
}

/** 3. Phương tiện riêng — Xe du lịch cao cấp */
export function PrivateVehicleIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Soft backdrop ellipse */}
      <ellipse cx="36" cy="39" rx="23" ry="13" fill={SKY_TINT} opacity="0.55" />

      {/* Executive vehicle body */}
      <path
        d="M11.5 45.5V41C11.5 38.6 13.3 36.7 15.7 36.4L22 35.6L28.2 27.5H46.8L53.8 35.6L58.4 36.6C60.5 37.1 62 38.9 62 41.1V45.5H56.5M26.5 45.5H46.5M11.5 45.5H16.5"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Tinted panoramic cabin windows */}
      <path
        d="M24.2 35.5L29.2 29H45.8L51.4 35.5H24.2Z"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinejoin="round"
      />
      <path d="M37.8 29V35.5" stroke={NAVY} strokeWidth={STROKE_FINE} />

      {/* Subtle door handle & trim */}
      <path d="M39.5 39.2H43" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />

      {/* Signature Orange Headlamp & Chauffeur Star Accent */}
      <path d="M58 39.8H61.5" stroke={ACCENT} strokeWidth={2.1} strokeLinecap="round" />
      <path
        d="M36 16.5L37.1 19.2L39.8 20.3L37.1 21.4L36 24.1L34.9 21.4L32.2 20.3L34.9 19.2L36 16.5Z"
        fill={ACCENT}
      />

      {/* Wheels */}
      <circle cx="21.5" cy="46" r="5" fill="#FFFFFF" stroke={NAVY} strokeWidth={STROKE} />
      <circle cx="21.5" cy="46" r="2" fill={SKY_TINT} stroke={NAVY} strokeWidth={STROKE_FINE} />
      <circle cx="51.5" cy="46" r="5" fill="#FFFFFF" stroke={NAVY} strokeWidth={STROKE} />
      <circle cx="51.5" cy="46" r="2" fill={SKY_TINT} stroke={NAVY} strokeWidth={STROKE_FINE} />

      {/* Clean road baseline */}
      <path d="M9.5 51.2H62.5" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />
    </SvgFrame>
  );
}

/** 4. Golf — Cờ golf và sân cỏ */
export function GolfGreenIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Soft rolling putting green */}
      <path
        d="M11 50.5C21.5 43.8 39.5 43.8 61 50.5C52.5 57.2 22.5 57.8 11 50.5Z"
        fill={SKY_TINT}
      />

      {/* Fairway horizon curves */}
      <path
        d="M10.5 50.5C21.5 43.8 39.5 43.8 61.5 50.5"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />
      <path
        d="M17.5 55.8C29.5 52.5 43.5 52.8 55.5 56"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />

      {/* Putting cup */}
      <ellipse cx="33" cy="50.5" rx="4.2" ry="1.5" fill="#FFFFFF" stroke={NAVY} strokeWidth={STROKE_FINE} />

      {/* Flagstick */}
      <path d="M33 50.2V15" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />

      {/* Fluttering golf pennant (Brand Orange Accent) */}
      <path
        d="M33 16L49.5 21.5L33 27V16Z"
        fill={ACCENT}
        stroke={ACCENT}
        strokeWidth={STROKE_FINE}
        strokeLinejoin="round"
      />

      {/* Golf ball resting near the cup */}
      <circle cx="45.5" cy="48.5" r="2.7" fill="#FFFFFF" stroke={NAVY} strokeWidth={STROKE_FINE} />
    </SvgFrame>
  );
}

/** 5. Ẩm thực — Đĩa phục vụ món ăn (Fine Dining Cloche) */
export function CulinaryClocheIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Soft dome tint */}
      <path d="M18.5 45.5C18.5 34.5 26.3 26 36 26C45.7 26 53.5 34.5 53.5 45.5H18.5Z" fill={SKY_TINT} />
      <path d="M23 45.5C23 36.8 28.8 30 36 30C43.2 30 49 36.8 49 45.5H23Z" fill="#FFFFFF" />

      {/* Cloche dome */}
      <path
        d="M17.5 45.5C17.5 34.2 25.8 25.5 36 25.5C46.2 25.5 54.5 34.2 54.5 45.5"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />

      {/* Top finial handle & warm aroma wisps (Brand Orange Accent) */}
      <circle cx="36" cy="22" r="3" fill={ACCENT} />
      <path
        d="M29.5 17.5C28.3 15.5 29.2 13.5 30.5 11.8"
        stroke={ACCENT}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />
      <path
        d="M42.5 17.5C43.7 15.5 42.8 13.5 41.5 11.8"
        stroke={ACCENT}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />

      {/* Serving platter & base */}
      <path d="M11.5 45.5H60.5" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
      <path
        d="M15.5 45.5L18.5 50.5H53.5L56.5 45.5"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      <path d="M26.5 54.5H45.5" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />
    </SvgFrame>
  );
}

/** 6. Vé & Trải nghiệm — Vé tham quan (Curated Admission Pass) */
export function ExperienceTicketIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Secondary angled pass in soft sky tint */}
      <rect
        x="16"
        y="20"
        width="40"
        height="22"
        rx="3.5"
        transform="rotate(-8 16 20)"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
      />

      {/* Foreground notched admission ticket */}
      <path
        d="M13 30.5C13 28.8 14.3 27.5 16 27.5H56C57.7 27.5 59 28.8 59 30.5V35.6C56.6 35.6 54.8 37.4 54.8 39.8C54.8 42.2 56.6 44 59 44V49.1C59 50.8 57.7 52.1 56 52.1H16C14.3 52.1 13 50.8 13 49.1V44C15.4 44 17.2 42.2 17.2 39.8C17.2 37.4 15.4 35.6 13 35.6V30.5Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />

      {/* Perforated stub divider */}
      <path
        d="M44 30.5V49"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
        strokeDasharray="2.2 3.2"
      />

      {/* Clean ticket detail lines */}
      <path d="M21.5 36.8H37.5" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M21.5 42.6H32.5" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />

      {/* Star emblem on stub (Brand Orange Accent) */}
      <path
        d="M50.2 35.2L51.3 38.3L54.4 39.4L51.3 40.5L50.2 43.6L49.1 40.5L46 39.4L49.1 38.3L50.2 35.2Z"
        fill={ACCENT}
      />
    </SvgFrame>
  );
}

/** 7. Du thuyền — Thuyền buồm và sóng biển */
export function CruiseYachtIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Mainsail soft tint */}
      <path d="M35.5 17.5C44.8 23.2 49.8 31.8 50.8 42H35.5V17.5Z" fill={SKY_TINT} />

      {/* Foresail jib */}
      <path
        d="M32 22C25.5 27.5 21.8 34.2 20.8 42H32V22Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinejoin="round"
      />

      {/* Mainsail outline & mast */}
      <path
        d="M35.5 17.5C44.8 23.2 49.8 31.8 50.8 42H35.5"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M35.5 13.5V45.5" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />

      {/* Streaming masthead pennant (Brand Orange Accent) */}
      <path
        d="M35.5 13.5L44 16L35.5 18.5V13.5Z"
        fill={ACCENT}
        stroke={ACCENT}
        strokeWidth={1.1}
        strokeLinejoin="round"
      />

      {/* Sleek yacht hull */}
      <path
        d="M16.5 45.5H55.5L51 51.5H21.5L16.5 45.5Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />

      {/* Gentle coastal waves */}
      <path
        d="M12 55.2C17.5 52.8 23.5 52.8 29 55.2C34.5 57.6 40.5 57.6 46 55.2C51 53 56 53 60 54.8"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />
      <path
        d="M20.5 59.5C26 57.5 31.5 57.5 37 59.5C42.5 61.5 48 61.5 53.5 59.5"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />
    </SvgFrame>
  );
}

/** 8. Spa & Wellness — Hoa sen cách điệu */
export function SpaLotusIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Outer petals */}
      <path
        d="M36 46C23.2 46.8 15 41.2 13.8 33.8C20.8 33.8 27.5 37.8 36 46Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      <path
        d="M36 46C48.8 46.8 57 41.2 58.2 33.8C51.2 33.8 44.5 37.8 36 46Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />

      {/* Inner side petals in soft sky tint */}
      <path
        d="M36 45.5C25.8 42.2 20.2 33.8 22.5 24.8C28.8 26.8 32.8 32.5 36 45.5Z"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      <path
        d="M36 45.5C46.2 42.2 51.8 33.8 49.5 24.8C43.2 26.8 39.2 32.5 36 45.5Z"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />

      {/* Center sovereign petal */}
      <path
        d="M36 18.5C41.5 25.5 43 34.5 36 45.8C29 34.5 30.5 25.5 36 18.5Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />

      {/* Lotus crown dewdrop & heart stamen (Brand Orange Accent) */}
      <path
        d="M36 11.2C37.8 13.6 37.8 15.3 36 16.4C34.2 15.3 34.2 13.6 36 11.2Z"
        fill={ACCENT}
      />
      <circle cx="36" cy="34" r="2.2" fill={ACCENT} />

      {/* Calm water reflection lines */}
      <path
        d="M19.5 51.5C25 53.8 47 53.8 52.5 51.5"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />
      <path d="M27.5 56H44.5" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />
    </SvgFrame>
  );
}

/** 9. Hướng dẫn viên — Bản đồ và điểm định vị */
export function LocalGuideMapIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Left map panel */}
      <path
        d="M14 26.5L28.5 22.5V51.5L14 55.5V26.5Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      {/* Middle shaded fold panel */}
      <path
        d="M28.5 22.5L43.5 26.5V55.5L28.5 51.5V22.5Z"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      {/* Right map panel */}
      <path
        d="M43.5 26.5L58 22.5V51.5L43.5 55.5V26.5Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />

      {/* Curated route trail */}
      <circle cx="20.5" cy="45.5" r="2" fill={NAVY} />
      <path
        d="M22.5 44.8C27 41.5 31.5 45.5 36.5 42.5C40 40.5 43.5 39 46.5 37.5"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
        strokeDasharray="2.2 3"
      />

      {/* Sculpted Location Pin (Brand Orange Accent) */}
      <path
        d="M46.5 13.5C41.5 13.5 37.5 17.5 37.5 22.5C37.5 29 46.5 36.2 46.5 36.2C46.5 36.2 55.5 29 55.5 22.5C55.5 17.5 51.5 13.5 46.5 13.5Z"
        fill={ACCENT}
        stroke={ACCENT}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <circle cx="46.5" cy="22.3" r="3.2" fill="#FFFFFF" />
    </SvgFrame>
  );
}

/** 10. Trải nghiệm bản địa — Nón lá & Đèn lồng Hội An (Local Cultural Experience) */
export function LocalActivityExperienceIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Soft cultural sky backdrop */}
      <circle cx="35" cy="39" r="19" fill={SKY_TINT} opacity="0.6" />

      {/* Warm Hoi An lantern accent on top-right */}
      <path d="M51 14V18.5" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />
      <ellipse cx="51" cy="23.5" rx="4.6" ry="5.2" fill={ACCENT} />
      <path d="M51 28.8V32.5" stroke={ACCENT} strokeWidth={STROKE_FINE} strokeLinecap="round" />

      {/* Iconic Vietnamese Conical Hat (Nón lá) */}
      <path
        d="M12.5 46.5L35 23.5L57.5 46.5C43.5 50.2 26.5 50.2 12.5 46.5Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      <path
        d="M19.5 39.5C29.5 41.8 40.5 41.8 50.5 39.5"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />
      <path
        d="M26.5 32.5C32 33.8 38 33.8 43.5 32.5"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />
      {/* Silk chin ribbon */}
      <path
        d="M25.5 48.2C29.5 55.5 40.5 55.5 44.5 48.2"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />
    </SvgFrame>
  );
}

/** 11. Tất cả danh mục — Biểu tượng bộ sưu tập tổng hợp (All Categories Curated Grid) */
export function AllCategoriesGridIcon(props) {
  return (
    <SvgFrame {...props}>
      <rect x="15" y="15" width="18" height="18" rx="4.5" fill="#FFFFFF" stroke={NAVY} strokeWidth={STROKE} />
      <rect x="39" y="15" width="18" height="18" rx="4.5" fill={SKY_TINT} stroke={NAVY} strokeWidth={STROKE} />
      <rect x="15" y="39" width="18" height="18" rx="4.5" fill={SKY_TINT} stroke={NAVY} strokeWidth={STROKE} />
      {/* Signature Orange compass diamond in bottom-right slot */}
      <path
        d="M48 37.5L58.5 48L48 58.5L37.5 48L48 37.5Z"
        fill={ACCENT}
        stroke={ACCENT}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <circle cx="48" cy="48" r="2.2" fill="#FFFFFF" />
    </SvgFrame>
  );
}

export const SIGNATURE_PRODUCT_ICONS = {
  all: AllCategoriesGridIcon,
  // Mega Menu IDs (9 items)
  tours: CompassTourIcon,
  stays: ResortVillaIcon,
  transport: PrivateVehicleIcon,
  golf: GolfGreenIcon,
  'daily-tours': LocalActivityExperienceIcon,
  honeymoon: ({size,className}) => <svg className={className} viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
    <circle cx="24" cy="37" r="15" fill="none" stroke="#ec9129" strokeWidth="5"/>
    <circle cx="41" cy="37" r="15" fill="none" stroke="#235677" strokeWidth="5"/>
    <path d="M32 21L23 13C17 6 28 2 32 9C36 2 47 6 41 13Z" fill="#ff7837"/>
  </svg>,
  dining: CulinaryClocheIcon,
  experiences: ExperienceTicketIcon,
  cruise: CruiseYachtIcon,
  wellness: SpaLotusIcon,
  guide: LocalGuideMapIcon,
  // Marketplace & Travel Shop 10 Category IDs
  'private-tours': CompassTourIcon,
  accommodation: ResortVillaIcon,
  'private-transport': PrivateVehicleIcon,
  'attraction-tickets': ExperienceTicketIcon,
  'local-experiences': LocalActivityExperienceIcon,
  cruises: CruiseYachtIcon,
  'spa-wellness': SpaLotusIcon,
  'local-guides': LocalGuideMapIcon,
};

export function SignatureProductIcon({ id, size = 68, className = '' }) {
  const IconComponent = SIGNATURE_PRODUCT_ICONS[id] || CompassTourIcon;
  return <IconComponent size={size} className={className} />;
}

export default SignatureProductIcon;
