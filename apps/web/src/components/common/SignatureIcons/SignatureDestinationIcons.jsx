import React from 'react';

const NAVY = '#173C62';
const ACCENT = '#E77936';
const SKY_TINT = '#DCE9F5';
const STROKE = 1.9;
const STROKE_FINE = 1.45;

function SvgFrame({ size = 48, className = '', children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 72 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`sez-signature-svg sez-dest-svg ${className}`.trim()}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** 1. Hà Nội — Khuê Văn Các (Pavilion of Literature) */
export function HanoiKhueVanCacIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Soft heritage sky halo */}
      <path d="M17 55V31C17 20.5 25.5 12 36 12C46.5 12 55 20.5 55 31V55H17Z" fill={SKY_TINT} opacity="0.65" />

      {/* Upper roof & ridge */}
      <path d="M25 23L36 16.5L47 23" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M16.5 29.5C23 26.5 29.5 25 36 25C42.5 25 49 26.5 55.5 29.5"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />

      {/* Upper wooden pavilion with iconic Khuê Tinh sun window */}
      <rect x="23.5" y="28.5" width="25" height="14.5" fill="#FFFFFF" stroke={NAVY} strokeWidth={STROKE} />
      <circle cx="36" cy="35.8" r="3.8" fill={ACCENT} />
      <path
        d="M36 29.5V31.2M36 40.4V42.1M29.7 35.8H31.4M40.6 35.8H42.3"
        stroke={ACCENT}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />

      {/* Lower sweeping roof */}
      <path
        d="M13.5 44.5C21 41.8 28.5 41 36 41C43.5 41 51 41.8 58.5 44.5"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />

      {/* Four brick pillars & terrace base */}
      <path d="M22.5 43.5V55M31.5 43.5V55M40.5 43.5V55M49.5 43.5V55" stroke={NAVY} strokeWidth={STROKE} />
      <path d="M12.5 55H59.5" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
    </SvgFrame>
  );
}

/** 2. Sa Pa — Núi và ruộng bậc thang (Fansipan & Rice Terraces) */
export function SapaTerraceIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Highland morning sun accent */}
      <circle cx="35" cy="19.5" r="3.8" fill={ACCENT} />

      {/* Twin highland peaks */}
      <path
        d="M12 43L25.5 22L36.5 36.5"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M30.5 42L45.5 18.5L60 43"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Terrace valley fill */}
      <path
        d="M12 45.5C25 42.5 41 48.5 60 44.5V51.5C42 55 26 49 12 51.5V45.5Z"
        fill={SKY_TINT}
      />

      {/* Cascading rice terrace curves */}
      <path d="M11.5 45C25 42 40.5 48 60.5 44" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M13.5 51C27 48.2 41.5 54 58.5 50.2" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M19 56.8C31 54.5 43 58.2 53.5 56" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />
    </SvgFrame>
  );
}

/** 3. Hạ Long — Núi đá vôi trên biển (Limestone Karsts on Bay) */
export function HaLongKarstIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Soft bay sky wash */}
      <ellipse cx="36" cy="39" rx="23" ry="15" fill={SKY_TINT} opacity="0.55" />

      {/* Secondary karst island on right */}
      <path
        d="M45.5 48.5L48.5 31.5C49.3 28.2 53.5 28.2 54.8 31.5L58.5 48.5"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />

      {/* Iconic tall central-left limestone karst */}
      <path
        d="M15.5 48.5L19.5 23.5C20.4 19.2 25.5 18.8 27.2 22.8L31.2 33L35 26.8C36.8 23.8 41 24.8 41.8 28.5L45 48.5"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />

      {/* Traditional junk sail accent */}
      <path
        d="M27.5 45.5L33.5 35.5L35.5 45.5H27.5Z"
        fill={ACCENT}
        stroke={ACCENT}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />

      {/* Emerald bay waves */}
      <path
        d="M11 49.5C18 47.5 25 51.5 32 49.5C39 47.5 46 51.5 53 49.5C56.5 48.5 59 48.8 61 49.5"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />
      <path
        d="M18.5 55.5C26.5 53.8 35.5 57.2 43.5 55.5C48 54.5 51.5 54.8 54.5 55.5"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />
    </SvgFrame>
  );
}

/** 4. Ninh Bình — Tràng An (Karst Grotto Cave & Sampan) */
export function NinhBinhTrangAnIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Tràng An limestone peaks with water cave grotto arch */}
      <path
        d="M13.5 48.5L20.5 23.5C22.2 18.5 27.5 18.5 30.2 22.8L36.2 31.5L43 20.5C45.5 16.8 50.8 17.5 52.8 22.2L58.5 48.5H44.5C44.5 43.2 40.7 39.2 36 39.2C31.3 39.2 27.5 43.2 27.5 48.5H13.5Z"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      {/* Cave arch shadow depth */}
      <path
        d="M27.5 48.5C27.5 43.2 31.3 39.2 36 39.2C40.7 39.2 44.5 43.2 44.5 48.5"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
      />

      {/* Wooden sampan boat gliding toward grotto (Brand Orange Accent) */}
      <path
        d="M27.5 53L30.5 56.5H41.5L44.5 53H27.5Z"
        fill={ACCENT}
        stroke={ACCENT}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />

      {/* Calm river water lines */}
      <path d="M12.5 48.5H27.5M44.5 48.5H59.5" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M16 54H23.5M48.5 54H56" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />
    </SvgFrame>
  );
}

/** 5. Đà Nẵng — Cầu Rồng (Dragon Bridge over Han River) */
export function DaNangDragonBridgeIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Soft river sky backdrop */}
      <path d="M13 45C18 28 54 28 59 45H13Z" fill={SKY_TINT} opacity="0.65" />

      {/* Undulating Dragon Bridge golden-orange arch */}
      <path
        d="M14 45C17.5 34.5 23.5 34.5 27.5 45C31 50.5 36.5 29.5 43.5 29.5C48.5 29.5 50.5 39.5 54.8 33.5"
        stroke={ACCENT}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Sculpted dragon crest & pearl */}
      <path
        d="M53.2 31.5L57.5 29.5L56.2 34.5"
        stroke={ACCENT}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="60.5" cy="29.5" r="1.8" fill={ACCENT} />

      {/* Bridge deck & river piers */}
      <path d="M10.5 45H61.5" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M22 45V52M36 45V52M50 45V52" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />

      {/* Han River waves */}
      <path
        d="M14.5 55.5C23 53.5 31 57.5 39.5 55.5C47 53.8 53 55.8 58 55"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />
    </SvgFrame>
  );
}

/** 6. Huế — Kiến trúc cung đình (Ngọ Môn Imperial Citadel) */
export function HueImperialIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Upper imperial palace roof tiers */}
      <path
        d="M23 23.5C30 20.5 42 20.5 49 23.5"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />
      <path d="M36 17.5V21" stroke={ACCENT} strokeWidth={STROKE} strokeLinecap="round" />
      <path
        d="M17.5 30.5C27 27 45 27 54.5 30.5"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />

      {/* Five-Phoenix Pavilion colonnade */}
      <rect x="22.5" y="29.5" width="27" height="8.5" fill={SKY_TINT} stroke={NAVY} strokeWidth={STROKE_FINE} />
      <path d="M29.5 29.5V38M36 29.5V38M42.5 29.5V38" stroke={NAVY} strokeWidth={STROKE_FINE} />

      {/* Citadel stone bastion */}
      <path
        d="M13 53.5L15.8 38H56.2L59 53.5H13Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />

      {/* Central Emperor's Gate (Brand Orange Accent) & flanking gates */}
      <path
        d="M32.5 53.5V44.8C32.5 42.8 34.1 41.2 36 41.2C37.9 41.2 39.5 42.8 39.5 44.8V53.5H32.5Z"
        fill={ACCENT}
      />
      <path
        d="M21.5 53.5V46.8C21.5 45.4 22.6 44.3 24 44.3C25.4 44.3 26.5 45.4 26.5 46.8V53.5"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
      />
      <path
        d="M45.5 53.5V46.8C45.5 45.4 46.6 44.3 48 44.3C49.4 44.3 50.5 45.4 50.5 46.8V53.5"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
      />
      <path d="M10.5 53.5H61.5" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
    </SvgFrame>
  );
}

/** 7. Nha Trang — Bãi biển nhiệt đới (Tropical Riviera Beach) */
export function NhaTrangBeachIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Turquoise bay crescent */}
      <path
        d="M12 45.5C26 41.5 46 41.5 60 45.5L56.5 53.5C43 50 28 50 15.5 53.5L12 45.5Z"
        fill={SKY_TINT}
      />

      {/* Radiant coastal sun (Brand Orange Accent) */}
      <circle cx="49.5" cy="21.5" r="4.5" fill={ACCENT} />
      <path
        d="M49.5 13.5V14.8M49.5 28.2V29.5M41.5 21.5H42.8M56.2 21.5H57.5"
        stroke={ACCENT}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />

      {/* Tilted resort beach parasol */}
      <path d="M27.5 51.5L31.5 31" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
      <path
        d="M17.5 31.8C21.5 23.5 35.5 22.2 42.5 30.2L17.5 31.8Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      <path d="M30.5 24.5L29.5 31" stroke={NAVY} strokeWidth={STROKE_FINE} />

      {/* Sandy shoreline & gentle surf */}
      <path d="M12.5 54.5C28 48.5 45 49.5 59.5 54.5" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
      <path d="M35.5 44.8C43.5 43.2 51.5 43.5 59 45.2" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />
    </SvgFrame>
  );
}

/** 8. Đà Lạt — Rừng thông (Highland Pine Forest) */
export function DaLatPineForestIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Morning highland sun accent */}
      <circle cx="48.5" cy="19" r="3.4" fill={ACCENT} />

      {/* Left pine */}
      <path
        d="M22.5 25.5L15.5 35.5H20L14.5 44.5H30.5L25 35.5H29.5L22.5 25.5Z"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinejoin="round"
      />
      <path d="M22.5 44.5V52.5" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />

      {/* Right pine */}
      <path
        d="M50 28.5L43.5 37.5H47.5L42.5 45.5H57.5L52.5 37.5H56.5L50 28.5Z"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinejoin="round"
      />
      <path d="M50 45.5V52.5" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />

      {/* Tall foreground central pine */}
      <path
        d="M36 16.5L27.5 28.5H32.5L25.5 38.5H31L24.5 47.5H47.5L41 38.5H46.5L39.5 28.5H44.5L36 16.5Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      <path d="M36 47.5V54" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />

      {/* Rolling highland slope */}
      <path d="M12 54C26 50.5 46 50.5 60 54" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
    </SvgFrame>
  );
}

/** 9. Hồ Chí Minh — Kiến trúc đô thị (Saigon Skyline) */
export function HoChiMinhSkylineIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Left contemporary building */}
      <rect x="15" y="32" width="11" height="22" fill="#FFFFFF" stroke={NAVY} strokeWidth={STROKE} />
      <path d="M18.5 37H22.5M18.5 42H22.5M18.5 47H22.5" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />

      {/* Central spire skyscraper */}
      <path
        d="M29.5 54V22.5L35.5 18L41.5 22.5V54"
        fill={SKY_TINT}
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      <path d="M35.5 12.5V18" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
      <circle cx="35.5" cy="12" r="2" fill={ACCENT} />

      {/* Right tapered lotus tower with skydeck */}
      <path
        d="M45 54V26.5L53.5 22.5L55.5 54"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      {/* Iconic cantilevered helipad accent */}
      <path d="M52.5 33.5H59.5" stroke={ACCENT} strokeWidth={2.4} strokeLinecap="round" />

      {/* Metropolitan riverfront baseline */}
      <path d="M11 54H61" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
    </SvgFrame>
  );
}

/** 10. Phú Quốc — Đảo nghỉ dưỡng (Pearl Island & Sunset) */
export function PhuQuocIslandIcon(props) {
  return (
    <SvgFrame {...props}>
      {/* Soft lagoon glow */}
      <ellipse cx="36" cy="48" rx="23" ry="8" fill={SKY_TINT} opacity="0.65" />

      {/* Glowing Pearl Island sunset on horizon (Brand Orange Accent) */}
      <path d="M25.5 46.5C25.5 40.7 30.2 36 36 36C41.8 36 46.5 40.7 46.5 46.5H25.5Z" fill={ACCENT} />

      {/* Sandy island cove */}
      <path
        d="M18.5 49.5C25.5 44.5 46.5 44.5 53.5 49.5H18.5Z"
        fill="#FFFFFF"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />

      {/* Graceful arching island palm */}
      <path
        d="M32.5 46C31.5 36.5 29 28.5 24.5 22"
        stroke={NAVY}
        strokeWidth={STROKE}
        strokeLinecap="round"
      />
      <path d="M24.5 22C19.5 20.5 15.5 22.5 13.8 26" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />
      <path d="M24.5 22C21.5 17 17.5 16 14.5 17.5" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />
      <path d="M24.5 22C28 17.5 32.5 17 35.5 19.2" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />
      <path d="M24.5 22C29.5 21.5 33.2 23.8 34.5 27.2" stroke={NAVY} strokeWidth={STROKE_FINE} strokeLinecap="round" />

      {/* Calm ocean horizon & wave */}
      <path d="M11 49.5H61" stroke={NAVY} strokeWidth={STROKE} strokeLinecap="round" />
      <path
        d="M19.5 55C27.5 53.2 44.5 56.8 52.5 55"
        stroke={NAVY}
        strokeWidth={STROKE_FINE}
        strokeLinecap="round"
      />
    </SvgFrame>
  );
}

export const SIGNATURE_DESTINATION_ICONS = {
  'ha-noi': HanoiKhueVanCacIcon,
  'sa-pa': SapaTerraceIcon,
  'ha-long': HaLongKarstIcon,
  'ninh-binh': NinhBinhTrangAnIcon,
  'da-nang': DaNangDragonBridgeIcon,
  hue: HueImperialIcon,
  'nha-trang': NhaTrangBeachIcon,
  'da-lat': DaLatPineForestIcon,
  'ho-chi-minh': HoChiMinhSkylineIcon,
  'phu-quoc': PhuQuocIslandIcon,
};

export function SignatureDestinationIcon({ id, size = 48, className = '' }) {
  const IconComponent = SIGNATURE_DESTINATION_ICONS[id] || HanoiKhueVanCacIcon;
  return <IconComponent size={size} className={className} />;
}

export default SignatureDestinationIcon;
