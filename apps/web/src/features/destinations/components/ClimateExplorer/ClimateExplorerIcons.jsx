import React from 'react';

/**
 * Super EZ Tour — Signature Climate Explorer SVG Icons (WEB-UX-11 V2)
 * Bespoke luxury duotone architectural icons synchronized across all Screen 03 scenes.
 */

const PALETTES = Object.freeze({
  ivory: {
    ink: '#0B1E3B',
    gold: '#A88446',
    sea: '#2B7A9B',
    tint: 'rgba(168, 132, 70, 0.14)',
    seaTint: 'rgba(43, 122, 155, 0.14)',
    softInk: 'rgba(11, 30, 59, 0.055)',
  },
  light: {
    ink: '#FBF9F4',
    gold: '#E7C888',
    sea: '#93D4EC',
    tint: 'rgba(231, 200, 136, 0.22)',
    seaTint: 'rgba(147, 212, 236, 0.22)',
    softInk: 'rgba(251, 249, 244, 0.14)',
  },
});

/* ==========================================================================
   3 PRIMARY CLIMATE METRIC SIGNATURE ICONS (Scene 02 — 32×32)
   ========================================================================== */
export const ClimateThermometerIcon = ({ size = 32 }) => {
  const c = PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="15.5" fill={c.softInk} />
      <path
        d="M18 7.5C16.2 7.5 14.8 8.9 14.8 10.7V19.6C13.2 20.8 12.4 22.8 12.8 24.8C13.3 27.3 15.5 29.1 18 29.1C20.9 29.1 23.2 26.8 23.2 23.9C23.2 22.1 22.3 20.5 21.2 19.6V10.7C21.2 8.9 19.8 7.5 18 7.5Z"
        fill={c.tint}
        stroke={c.ink}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="23.9" r="2.7" fill={c.gold} />
      <path d="M18 13V21.5" stroke={c.gold} strokeWidth="1.65" strokeLinecap="round" />
      <path d="M24.2 11.8H26.8M24.2 15.2H26.2" stroke={c.gold} strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
};

export const ClimateRainfallIcon = ({ size = 32 }) => {
  const c = PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="15.5" fill={c.softInk} />
      <path
        d="M18 7.8C18 7.8 11 16.2 11 21.3C11 25.2 14.1 28.3 18 28.3C21.9 28.3 25 25.2 25 21.3C25 16.2 18 7.8 18 7.8Z"
        fill={c.seaTint}
        stroke={c.ink}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path d="M14.8 21.6C14.8 23.4 16.2 24.8 18 24.8" stroke={c.sea} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
};

export const ClimateRainDaysIcon = ({ size = 32 }) => {
  const c = PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="15.5" fill={c.softInk} />
      <path
        d="M11.8 20.6H24C26.1 20.6 27.6 19 27.6 17.1C27.6 15.3 26.2 13.8 24.4 13.6C23.8 10.9 21.3 8.8 18.4 8.8C15.3 8.8 12.7 11.1 12.4 14.1C10.2 14.4 8.6 16.2 8.6 18.3C8.6 19.6 10 20.6 11.8 20.6Z"
        fill={c.seaTint}
        stroke={c.ink}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M13.6 24L12.4 27.4M18.2 24L17 27.4M22.8 24L21.6 27.4"
        stroke={c.gold}
        strokeWidth="1.55"
        strokeLinecap="round"
      />
    </svg>
  );
};

/* ==========================================================================
   ACTIVITY & CONDITION INLINE ICONS (Scene 02 — 24×24)
   ========================================================================== */
export const ClimateSightseeingIcon = ({ size = 24 }) => {
  const c = PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="14" cy="14" r="10" fill={c.tint} stroke={c.ink} strokeWidth="1.4" />
      <path d="M18 10L15.4 15.4L10 18L12.6 12.6L18 10Z" stroke={c.gold} strokeWidth="1.45" strokeLinejoin="round" />
      <circle cx="14" cy="14" r="1.2" fill={c.ink} />
    </svg>
  );
};

export const ClimateSwimIcon = ({ size = 24 }) => {
  const c = PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="19.2" cy="8.5" r="2.6" fill={c.tint} stroke={c.gold} strokeWidth="1.4" />
      <path d="M4.5 16.5C7 14.5 9.5 14.5 12 16.5C14.5 18.5 17 18.5 19.5 16.5C21 15.3 22.3 15 23.5 15.5" stroke={c.ink} strokeWidth="1.45" strokeLinecap="round" />
      <path d="M4.5 21C7 19 9.5 19 12 21C14.5 23 17 23 19.5 21C21 19.8 22.3 19.5 23.5 20" stroke={c.sea} strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
};

export const ClimateActivityIcon = ({ size = 24 }) => {
  const c = PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M14 4.5L16.5 11.5L23.5 14L16.5 16.5L14 23.5L11.5 16.5L4.5 14L11.5 11.5L14 4.5Z"
        fill={c.tint}
        stroke={c.ink}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="14" r="2" fill={c.gold} />
    </svg>
  );
};

/* ==========================================================================
   5 SIGNATURE WEATHER SVG ICONS FOR 12-MONTH TIMELINE (18×18)
   Mapped strictly from WMO monthly rainfall & rainy-days profile
   ========================================================================== */
export function resolveWeatherPreset(monthData) {
  if (!monthData) return 'sun';
  const { rainfallMm, rainyDays } = monthData;
  if (rainfallMm >= 300) return 'monsoon';
  if (rainfallMm >= 140) return 'shower';
  if (rainyDays >= 12) return 'cloudSun';
  if (rainfallMm >= 60) return 'partlySun';
  return 'sun';
}

export const TimelineWeatherIcon = ({ preset = 'sun', selected = false, size = 18 }) => {
  const c = selected ? PALETTES.light : PALETTES.ivory;
  if (preset === 'sun') {
    return (
      <svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <circle cx="11" cy="11" r="4" fill={c.tint} stroke={c.gold} strokeWidth="1.4" />
        <path
          d="M11 3.5V5.2M11 16.8V18.5M3.5 11H5.2M16.8 11H18.5M5.7 5.7L6.9 6.9M15.1 15.1L16.3 16.3M16.3 5.7L15.1 6.9M6.9 15.1L5.7 16.3"
          stroke={c.gold}
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (preset === 'partlySun') {
    return (
      <svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <circle cx="14.5" cy="7.5" r="3" fill={c.tint} stroke={c.gold} strokeWidth="1.3" />
        <path
          d="M6.8 16.2H14.8C16.3 16.2 17.4 15.1 17.4 13.7C17.4 12.4 16.4 11.4 15.1 11.2C14.7 9.4 13.1 8.1 11.2 8.1C9.1 8.1 7.4 9.6 7.2 11.7C5.7 11.9 4.6 13.1 4.6 14.5C4.6 15.5 5.6 16.2 6.8 16.2Z"
          fill={selected ? 'rgba(251,249,244,0.18)' : 'rgba(11,30,59,0.08)'}
          stroke={c.ink}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (preset === 'cloudSun') {
    return (
      <svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <path
          d="M6.5 15.6H15.2C16.8 15.6 18 14.4 18 12.9C18 11.5 16.9 10.4 15.5 10.2C15 8.1 13.2 6.6 11 6.6C8.7 6.6 6.8 8.3 6.5 10.6C5 10.9 4 12.1 4 13.6C4 14.7 5.1 15.6 6.5 15.6Z"
          fill={c.seaTint}
          stroke={c.ink}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path d="M11 17.8L10.3 19.4" stroke={c.sea} strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (preset === 'shower') {
    return (
      <svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden="true">
        <path
          d="M6.5 14.4H15.2C16.8 14.4 18 13.2 18 11.8C18 10.4 16.9 9.3 15.5 9.1C15 7.1 13.2 5.6 11 5.6C8.7 5.6 6.8 7.3 6.5 9.5C5 9.8 4 11 4 12.4C4 13.6 5.1 14.4 6.5 14.4Z"
          fill={c.seaTint}
          stroke={c.ink}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path d="M8.8 16.8L8 19M13.2 16.8L12.4 19" stroke={c.sea} strokeWidth="1.35" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path
        d="M6.2 13.8H15.5C17 13.8 18.2 12.7 18.2 11.3C18.2 10 17.1 8.9 15.8 8.7C15.2 6.8 13.4 5.4 11.2 5.4C8.9 5.4 7 7 6.7 9.1C5.2 9.4 4 10.6 4 12C4 13.1 5 13.8 6.2 13.8Z"
        fill={c.seaTint}
        stroke={c.ink}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M7.6 16.2L6.6 19.2M11.3 16.2L10.3 19.2M15 16.2L14 19.2"
        stroke={c.sea}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
};

/* ==========================================================================
   6 SEASON EXPERIENCE PHOTO CARD SIGNATURE ICONS (Scene 03 — Light Luxury)
   ========================================================================== */
export const SeasonBeachIcon = ({ size = 34 }) => {
  const c = PALETTES.light;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill={c.softInk} />
      <circle cx="24" cy="12" r="3.2" fill={c.tint} stroke={c.gold} strokeWidth="1.4" />
      <path d="M8.5 20.5C11.6 18 14.8 18 18 20.5C21.2 23 24.4 23 27.5 20.5" stroke={c.ink} strokeWidth="1.45" strokeLinecap="round" />
      <path d="M10 25C12.8 23 15.6 23 18.4 25C21.2 27 24 27 26.8 25" stroke={c.gold} strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
};

export const SeasonFamilyIcon = ({ size = 34 }) => {
  const c = PALETTES.light;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill={c.softInk} />
      <circle cx="12.8" cy="13.2" r="2.4" stroke={c.ink} strokeWidth="1.35" />
      <circle cx="23.2" cy="13.2" r="2.4" stroke={c.ink} strokeWidth="1.35" />
      <circle cx="18" cy="16" r="1.9" stroke={c.gold} strokeWidth="1.35" />
      <path d="M8.8 24.8C9.4 21 11.2 19 13.2 19C14.7 19 15.8 19.7 16.4 20.8" stroke={c.ink} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M27.2 24.8C26.6 21 24.8 19 22.8 19C21.3 19 20.2 19.7 19.6 20.8" stroke={c.ink} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M14.6 25.2C15.1 22.4 16.4 21.1 18 21.1C19.6 21.1 20.9 22.4 21.4 25.2" stroke={c.gold} strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
};

export const SeasonGolfIcon = ({ size = 34 }) => {
  const c = PALETTES.light;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill={c.softInk} />
      <path d="M16.5 9.5V24.8" stroke={c.ink} strokeWidth="1.45" strokeLinecap="round" />
      <path d="M16.5 9.8L25.5 13L16.5 16.4V9.8Z" fill={c.tint} stroke={c.gold} strokeWidth="1.4" strokeLinejoin="round" />
      <ellipse cx="18" cy="25.2" rx="8" ry="2.2" stroke={c.ink} strokeWidth="1.35" />
      <circle cx="12.5" cy="23.8" r="1.4" fill={c.gold} />
    </svg>
  );
};

export const SeasonCoupleIcon = ({ size = 34 }) => {
  const c = PALETTES.light;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill={c.softInk} />
      <path d="M9.5 23.2H26.5" stroke={c.gold} strokeWidth="1.35" strokeLinecap="round" />
      <path d="M11.8 23.2C11.8 19.4 14.6 16.6 18 16.6C21.4 16.6 24.2 19.4 24.2 23.2" fill={c.tint} stroke={c.ink} strokeWidth="1.4" />
      <path d="M18 10.4V13M12.2 13L13.9 14.7M23.8 13L22.1 14.7" stroke={c.gold} strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
};

export const SeasonDiscoveryIcon = ({ size = 34 }) => {
  const c = PALETTES.light;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill={c.softInk} />
      <path d="M8.8 24.8L15.6 13.2L20.4 20.6L23.3 16.4L27.4 24.8H8.8Z" fill={c.tint} stroke={c.ink} strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="24" cy="11.5" r="2" stroke={c.gold} strokeWidth="1.35" />
    </svg>
  );
};

export const SeasonCultureIcon = ({ size = 34 }) => {
  const c = PALETTES.light;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill={c.softInk} />
      <path d="M9.2 16.6C13.2 14.8 16 12.6 18 10C20 12.6 22.8 14.8 26.8 16.6H9.2Z" fill={c.tint} stroke={c.ink} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M12.2 16.8V24M18 16.8V24M23.8 16.8V24" stroke={c.ink} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M10 24.4H26" stroke={c.gold} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};

export const SeasonSnorkelingIcon = ({ size = 34 }) => {
  const c = PALETTES.light;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill={c.softInk} />
      <rect x="9.5" y="13.5" width="13.5" height="7.5" rx="3.4" fill={c.tint} stroke={c.ink} strokeWidth="1.4" />
      <path d="M16.25 13.5V17.4C16.25 18.4 15.2 19.3 14.2 19.3" stroke={c.ink} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M23 17.2H25.2C26.2 17.2 26.8 16.5 26.8 15.4V10.4" stroke={c.gold} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="11.5" cy="24.5" r="1.15" fill={c.gold} />
      <circle cx="15.2" cy="25.6" r="0.9" fill={c.ink} />
      <circle cx="19.5" cy="24.4" r="1.25" fill={c.gold} />
    </svg>
  );
};

export const SeasonResortIcon = ({ size = 34 }) => {
  const c = PALETTES.light;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill={c.softInk} />
      <path d="M9.5 18.2L18 11.2L26.5 18.2H9.5Z" fill={c.tint} stroke={c.ink} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M13 18.2V24.6M23 18.2V24.6" stroke={c.ink} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M9.5 24.8C12 23.6 14.5 23.6 18 24.8C21.5 26 24 26 26.5 24.8" stroke={c.gold} strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
};

export const SeasonNatureIcon = ({ size = 34 }) => {
  const c = PALETTES.light;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill={c.softInk} />
      <path d="M18 26.2C18 20.5 19.6 15.2 24.2 11.4" stroke={c.gold} strokeWidth="1.45" strokeLinecap="round" />
      <path d="M18.6 19.2C14.2 18.8 10.8 15.8 10 11.6C14.4 11.4 17.8 14.4 18.6 19.2Z" fill={c.tint} stroke={c.ink} strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M19.8 17.2C23.4 16.8 26.2 14.5 26.8 11.2C23.1 11.1 20.4 13.6 19.8 17.2Z" fill={c.tint} stroke={c.ink} strokeWidth="1.35" strokeLinejoin="round" />
    </svg>
  );
};

export const SEASON_THEME_ICONS = Object.freeze({
  beach: SeasonBeachIcon,
  family: SeasonFamilyIcon,
  golf: SeasonGolfIcon,
  couple: SeasonCoupleIcon,
  discovery: SeasonDiscoveryIcon,
  culture: SeasonCultureIcon,
  islandSea: SeasonBeachIcon,
  snorkeling: SeasonSnorkelingIcon,
  honeymoon: SeasonCoupleIcon,
  resort: SeasonResortIcon,
  nature: SeasonNatureIcon,
});

/* ==========================================================================
   6 TRAVEL TIPS PREMIUM ACCORDION ICONS (Scene 04 — 38×38)
   ========================================================================== */
export const TipWardrobeIcon = ({ size = 38 }) => {
  const c = PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 38 38" fill="none" aria-hidden="true">
      <circle cx="19" cy="19" r="16.5" fill={c.softInk} />
      <path
        d="M14.5 11.5L10.5 14.3L12.8 18.2L14.5 17.2V27.2H23.5V17.2L25.2 18.2L27.5 14.3L23.5 11.5C22.4 13.2 20.8 13.9 19 13.9C17.2 13.9 15.6 13.2 14.5 11.5Z"
        fill={c.tint}
        stroke={c.ink}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path d="M16.2 13.4C17.1 14.4 20.9 14.4 21.8 13.4" stroke={c.gold} strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
};

export const TipSunCareIcon = ({ size = 38 }) => {
  const c = PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 38 38" fill="none" aria-hidden="true">
      <circle cx="19" cy="19" r="16.5" fill={c.softInk} />
      <circle cx="19" cy="19" r="5" fill={c.tint} stroke={c.ink} strokeWidth="1.45" />
      <path
        d="M19 9.5V11.8M19 26.2V28.5M9.5 19H11.8M26.2 19H28.5M12.3 12.3L13.9 13.9M24.1 24.1L25.7 25.7M25.7 12.3L24.1 13.9M13.9 24.1L12.3 25.7"
        stroke={c.gold}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const TipRainPrepIcon = ({ size = 38 }) => {
  const c = PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 38 38" fill="none" aria-hidden="true">
      <circle cx="19" cy="19" r="16.5" fill={c.softInk} />
      <path
        d="M10.5 19.6C10.5 15 14.3 11.4 19 11.4C23.7 11.4 27.5 15 27.5 19.6H10.5Z"
        fill={c.seaTint}
        stroke={c.ink}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path d="M19 9.8V26C19 27.4 17.9 28.3 16.6 28.3C15.7 28.3 15 27.6 14.8 26.7" stroke={c.gold} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};

export const TipIndoorAltIcon = ({ size = 38 }) => {
  const c = PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 38 38" fill="none" aria-hidden="true">
      <circle cx="19" cy="19" r="16.5" fill={c.softInk} />
      <rect x="11.8" y="15.2" width="14.4" height="11.2" rx="2.2" fill={c.tint} stroke={c.ink} strokeWidth="1.45" />
      <path d="M10.5 15.8L19 10.6L27.5 15.8" stroke={c.gold} strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16.8 26.4V20.8H21.2V26.4" stroke={c.ink} strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
};

export const TipKidsCareIcon = ({ size = 38 }) => {
  const c = PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 38 38" fill="none" aria-hidden="true">
      <circle cx="19" cy="19" r="16.5" fill={c.softInk} />
      <circle cx="19" cy="14.8" r="3.4" fill={c.tint} stroke={c.ink} strokeWidth="1.45" />
      <path d="M12.8 26.6C13.8 22.5 16.2 20.6 19 20.6C21.8 20.6 24.2 22.5 25.2 26.6" stroke={c.ink} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M16.2 12.2C17.3 10.6 20.7 10.6 21.8 12.2" stroke={c.gold} strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
};

export const TipSeniorCareIcon = ({ size = 38 }) => {
  const c = PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 38 38" fill="none" aria-hidden="true">
      <circle cx="19" cy="19" r="16.5" fill={c.softInk} />
      <path
        d="M19 27C19 27 11.8 22.6 11.8 17C11.8 14.4 13.7 12.5 16 12.5C17.3 12.5 18.4 13.2 19 14.2C19.6 13.2 20.7 12.5 22 12.5C24.3 12.5 26.2 14.4 26.2 17C26.2 22.6 19 27 19 27Z"
        fill={c.tint}
        stroke={c.ink}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path d="M19 17V21.4M16.8 19.2H21.2" stroke={c.gold} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};

export const TipSeaSafetyIcon = ({ size = 38 }) => {
  const c = PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 38 38" fill="none" aria-hidden="true">
      <circle cx="19" cy="19" r="16.5" fill={c.softInk} />
      <circle cx="19" cy="19" r="8.2" fill={c.seaTint} stroke={c.ink} strokeWidth="1.45" />
      <circle cx="19" cy="19" r="3.8" fill="#ffffff" stroke={c.ink} strokeWidth="1.4" />
      <path
        d="M19 10.8V15.2M19 22.8V27.2M10.8 19H15.2M22.8 19H27.2"
        stroke={c.gold}
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const TRAVEL_TIP_ICONS = Object.freeze({
  wardrobe: TipWardrobeIcon,
  sunCare: TipSunCareIcon,
  rainPrep: TipRainPrepIcon,
  indoorAlt: TipIndoorAltIcon,
  seaSafety: TipSeaSafetyIcon,
  kidsCare: TipKidsCareIcon,
  seniorCare: TipSeniorCareIcon,
});
