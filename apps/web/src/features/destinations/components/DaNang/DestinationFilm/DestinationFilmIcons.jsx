import React from 'react';

/**
 * Super EZ Tour — Signature Editorial SVG Icons (WEB-UX-10 V2)
 * Bespoke architectural duotone linework calibrated for Warm Magazine Ivory (#F7F5EF):
 * Primary ink: Deep Coastal Navy (#0B1E3B) · Accent ink: Champagne Gold (#A88446)
 */

const PALETTES = Object.freeze({
  ivory: {
    ink: '#0B1E3B',
    gold: '#A88446',
    tint: 'rgba(168, 132, 70, 0.14)',
  },
  dark: {
    ink: '#F7F5EF',
    gold: '#D4B478',
    tint: 'rgba(212, 180, 120, 0.16)',
  },
});

export const FilmFlightIcon = ({ size = 28, theme = 'ivory' }) => {
  const c = PALETTES[theme] || PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M4.5 19C9.4 15.6 15.4 11.7 23.1 6.9"
        stroke={c.gold}
        strokeWidth="1.35"
        strokeDasharray="2.4 2.4"
        strokeLinecap="round"
      />
      <path
        d="M23.6 6.4L19.4 13.8L16.5 11.7L12.6 15.6L13.3 19.2L11.4 20.6L9.4 16.7L5.5 14.8L6.9 12.9L10.5 13.6L14.4 9.7L12.2 6.9L23.6 6.4Z"
        stroke={c.ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill={c.tint}
      />
      <path d="M5 22.8H23" stroke={c.gold} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
};

export const FilmTimeZoneIcon = ({ size = 28, theme = 'ivory' }) => {
  const c = PALETTES[theme] || PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="14" cy="14" r="9.5" stroke={c.ink} strokeWidth="1.5" fill={c.tint} />
      <circle cx="14" cy="14" r="6.6" stroke={c.gold} strokeWidth="1.05" strokeDasharray="2 2.4" />
      <path
        d="M14 8.8V14L17.9 16.3"
        stroke={c.ink}
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="14" r="1.45" fill={c.gold} />
    </svg>
  );
};

export const FilmAirportTransferIcon = ({ size = 28, theme = 'ivory' }) => {
  const c = PALETTES[theme] || PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M4.5 22H23.5" stroke={c.gold} strokeWidth="1.45" strokeLinecap="round" />
      <path
        d="M6.8 17.2L9.2 11.4C9.7 10.2 10.8 9.4 12.1 9.4H15.9C17.2 9.4 18.3 10.2 18.8 11.4L21.2 17.2"
        stroke={c.ink}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="5" y="16.2" width="18" height="4.8" rx="1.8" stroke={c.ink} strokeWidth="1.5" fill={c.tint} />
      <circle cx="9" cy="18.6" r="1.15" fill={c.gold} />
      <circle cx="19" cy="18.6" r="1.15" fill={c.gold} />
      <path d="M14 5V7.5M11.6 6.2L14 5L16.4 6.2" stroke={c.gold} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const FilmDurationIcon = ({ size = 28, theme = 'ivory' }) => {
  const c = PALETTES[theme] || PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="4.5" y="6.8" width="19" height="16.2" rx="2.6" stroke={c.ink} strokeWidth="1.5" />
      <path d="M4.5 11.6H23.5" stroke={c.ink} strokeWidth="1.4" />
      <path d="M9.6 4.5V8.2M18.4 4.5V8.2" stroke={c.gold} strokeWidth="1.6" strokeLinecap="round" />
      <rect x="8.4" y="14.5" width="4.6" height="4.6" rx="1" fill={c.tint} stroke={c.gold} strokeWidth="1.35" />
      <path d="M15.8 15.8H19.6M15.8 18.6H18.2" stroke={c.ink} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
};

export const FilmCurrencyIcon = ({ size = 28, theme = 'ivory' }) => {
  const c = PALETTES[theme] || PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="3.5" y="7" width="21" height="14" rx="2.6" stroke={c.ink} strokeWidth="1.5" fill={c.tint} />
      <circle cx="14" cy="14" r="3.6" stroke={c.gold} strokeWidth="1.5" />
      <path d="M7.2 11.2V16.8M20.8 11.2V16.8" stroke={c.gold} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M12.4 14H15.6" stroke={c.ink} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
};

export const FilmLanguageIcon = ({ size = 28, theme = 'ivory' }) => {
  const c = PALETTES[theme] || PALETTES.ivory;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M5.5 7.5C5.5 6.4 6.4 5.5 7.5 5.5H20.5C21.6 5.5 22.5 6.4 22.5 7.5V16.6C22.5 17.7 21.6 18.6 20.5 18.6H12.2L8.2 22V18.6H7.5C6.4 18.6 5.5 17.7 5.5 16.6V7.5Z"
        stroke={c.ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill={c.tint}
      />
      <path d="M9.8 10.6H18.2" stroke={c.gold} strokeWidth="1.55" strokeLinecap="round" />
      <path d="M9.8 13.9H15.2" stroke={c.ink} strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
};

export const DESTINATION_FACT_ICONS = Object.freeze({
  flight: FilmFlightIcon,
  timezone: FilmTimeZoneIcon,
  airportTransfer: FilmAirportTransferIcon,
  duration: FilmDurationIcon,
  currency: FilmCurrencyIcon,
  language: FilmLanguageIcon,
});
