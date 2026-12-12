import React from 'react';

/**
 * Super EZ Tour — Signature Editorial SVG Icons (WEB-UX-10 V2.1)
 * Bespoke luxury architectural duotone icons (48×48) calibrated for Warm Magazine Ivory (#F7F5EF):
 * Primary ink: Deep Coastal Navy (#0B1E3B) · Accent ink: Champagne Gold (#A88446)
 */

const PALETTES = Object.freeze({
  ivory: {
    ink: '#0B1E3B',
    gold: '#A88446',
    softGold: 'rgba(168, 132, 70, 0.14)',
    softInk: 'rgba(11, 30, 59, 0.06)',
  },
  dark: {
    ink: '#F7F5EF',
    gold: '#D4B478',
    softGold: 'rgba(212, 180, 120, 0.16)',
    softInk: 'rgba(247, 245, 239, 0.08)',
  },
});

export const FilmFlightIcon = ({ size = 48, theme = 'ivory' }) => {
  const c = PALETTES[theme] || PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill={c.softInk} />
      <path
        d="M9 32.5C15.8 25.2 24.4 18.8 36.8 12.6"
        stroke={c.gold}
        strokeWidth="1.45"
        strokeDasharray="2.5 3"
        strokeLinecap="round"
      />
      <circle cx="9.2" cy="32.4" r="2.2" fill={c.gold} />
      <path
        d="M38.6 11.6L32.4 22.8L27.8 19.6L21.9 25.5L23.2 31.1L20.2 33.4L17.1 27.2L11 24.2L13.3 21.2L18.9 22.4L24.8 16.5L21.5 12L38.6 11.6Z"
        fill={c.softGold}
        stroke={c.ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M10 38.5H38" stroke={c.gold} strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
};

export const FilmTimeZoneIcon = ({ size = 48, theme = 'ivory' }) => {
  const c = PALETTES[theme] || PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill={c.softInk} />
      <circle cx="24" cy="24" r="14.5" fill={c.softGold} stroke={c.ink} strokeWidth="1.5" />
      <circle cx="24" cy="24" r="10.2" stroke={c.gold} strokeWidth="1.15" strokeDasharray="2.2 3" />
      <path d="M24 12.5V14.5M24 33.5V35.5M12.5 24H14.5M33.5 24H35.5" stroke={c.gold} strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M24 16.5V24L29.8 27.6"
        stroke={c.ink}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="24" r="2.2" fill={c.gold} />
    </svg>
  );
};

export const FilmAirportTransferIcon = ({ size = 48, theme = 'ivory' }) => {
  const c = PALETTES[theme] || PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill={c.softInk} />
      <path d="M11 36.5H37" stroke={c.gold} strokeWidth="1.45" strokeLinecap="round" />
      <path
        d="M12.5 28.5L16.2 19.6C17.1 17.5 19.1 16.2 21.4 16.2H26.6C28.9 16.2 30.9 17.5 31.8 19.6L35.5 28.5"
        stroke={c.ink}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="9.5" y="26.5" width="29" height="7.5" rx="3" fill={c.softGold} stroke={c.ink} strokeWidth="1.5" />
      <circle cx="15.5" cy="30.2" r="1.8" fill={c.gold} />
      <circle cx="32.5" cy="30.2" r="1.8" fill={c.gold} />
      <path d="M21 30.2H27" stroke={c.ink} strokeWidth="1.35" strokeLinecap="round" />
      <path d="M24 9.5V13.2M20.5 11.4L24 9.2L27.5 11.4" stroke={c.gold} strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const FilmDurationIcon = ({ size = 48, theme = 'ivory' }) => {
  const c = PALETTES[theme] || PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill={c.softInk} />
      <rect x="10" y="13" width="28" height="24.5" rx="4" stroke={c.ink} strokeWidth="1.5" />
      <path d="M10 20.2H38" stroke={c.ink} strokeWidth="1.4" />
      <path d="M17.5 9.5V15.5M30.5 9.5V15.5" stroke={c.gold} strokeWidth="1.7" strokeLinecap="round" />
      <rect x="15.2" y="24.4" width="7.2" height="7.2" rx="1.6" fill={c.softGold} stroke={c.gold} strokeWidth="1.4" />
      <path d="M26.2 26.4H32.8M26.2 30.2H30.6" stroke={c.ink} strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
};

export const FilmCurrencyIcon = ({ size = 48, theme = 'ivory' }) => {
  const c = PALETTES[theme] || PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill={c.softInk} />
      <rect x="8.5" y="13.5" width="31" height="21" rx="3.8" fill={c.softGold} stroke={c.ink} strokeWidth="1.5" />
      <circle cx="24" cy="24" r="5.6" stroke={c.gold} strokeWidth="1.55" />
      <path d="M14.2 19.2V28.8M33.8 19.2V28.8" stroke={c.gold} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M21.4 24H26.6" stroke={c.ink} strokeWidth="1.55" strokeLinecap="round" />
      <path d="M24 21.5V26.5" stroke={c.ink} strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
};

export const FilmLanguageIcon = ({ size = 48, theme = 'ivory' }) => {
  const c = PALETTES[theme] || PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="20" fill={c.softInk} />
      <path
        d="M11 14.5C11 12.6 12.6 11 14.5 11H33.5C35.4 11 37 12.6 37 14.5V28.2C37 30.1 35.4 31.7 33.5 31.7H21.2L15 37V31.7H14.5C12.6 31.7 11 30.1 11 28.2V14.5Z"
        fill={c.softGold}
        stroke={c.ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M17.2 18.8H30.8" stroke={c.gold} strokeWidth="1.65" strokeLinecap="round" />
      <path d="M17.2 24.2H26.4" stroke={c.ink} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};

/**
 * Subtle editorial Vietnam coastal silhouette + Korea-to-Da Nang curved flight route motif
 * rendered softly behind Scene 05's Warm Magazine Ivory spread.
 */
export const VietnamFlightMotif = () => (
  <svg
    className="sdf-s5-watermark"
    viewBox="0 0 640 520"
    fill="none"
    aria-hidden="true"
  >
    {/* Subtle S-shaped Vietnam coastline contour */}
    <path
      d="M278 46C305 56 322 72 329 94C334 110 318 128 310 144C302 162 315 182 332 204C352 229 374 252 384 282C394 312 394 345 380 375C368 402 346 424 318 442C298 455 278 468 266 486"
      stroke="#0B1E3B"
      strokeOpacity="0.085"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M266 56C250 74 244 96 254 118C264 140 270 165 282 192C294 220 314 248 326 278C337 306 334 340 318 368C302 396 276 418 256 446"
      stroke="#0B1E3B"
      strokeOpacity="0.055"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    {/* Curved Seoul (ICN) -> Da Nang (DAD) flight trajectory */}
    <path
      d="M578 52C506 86 436 146 355 234"
      stroke="#A88446"
      strokeOpacity="0.34"
      strokeWidth="1.5"
      strokeDasharray="4 6"
      strokeLinecap="round"
    />
    {/* Subtle coordinate rings around Da Nang coastal hub */}
    <circle cx="355" cy="234" r="18" stroke="#A88446" strokeOpacity="0.22" strokeWidth="1" />
    <circle cx="355" cy="234" r="7" fill="#A88446" fillOpacity="0.18" />
    <circle cx="355" cy="234" r="3" fill="#A88446" fillOpacity="0.65" />
    {/* Subtle departure point */}
    <circle cx="578" cy="52" r="3.5" fill="#0B1E3B" fillOpacity="0.2" />
  </svg>
);

export const DESTINATION_FACT_ICONS = Object.freeze({
  flight: FilmFlightIcon,
  timezone: FilmTimeZoneIcon,
  airportTransfer: FilmAirportTransferIcon,
  duration: FilmDurationIcon,
  currency: FilmCurrencyIcon,
  language: FilmLanguageIcon,
});
