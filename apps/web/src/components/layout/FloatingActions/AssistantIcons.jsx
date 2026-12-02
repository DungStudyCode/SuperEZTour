import React from 'react';

const NAVY = '#173C62';
const ACCENT = '#E77936';
const SKY_TINT = '#EAF3FA';

/**
 * Signature SVG Icons for Super EZ Travel Assistant Support Menu
 * Synchronized with SignatureProductIcons (#173C62 Navy · #E77936 Orange · #EAF3FA Sky)
 */

export function AiAssistantIcon({ size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="4" y="6" width="24" height="19" rx="6" fill={SKY_TINT} stroke={NAVY} strokeWidth="1.75" />
      <path d="M10 25L7.5 30.5L14.5 25" fill={SKY_TINT} stroke={NAVY} strokeWidth="1.75" strokeLinejoin="round" />
      <path
        d="M16 11.2L17.2 14.3L20.3 15.5L17.2 16.7L16 19.8L14.8 16.7L11.7 15.5L14.8 14.3L16 11.2Z"
        fill={ACCENT}
      />
      <circle cx="28.5" cy="9.5" r="3" fill="#FFFFFF" stroke={ACCENT} strokeWidth="1.6" />
    </svg>
  );
}

export function ConsultantHeadsetIcon({ size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M8.5 18.5V17C8.5 11.75 12.75 7.5 18 7.5C23.25 7.5 27.5 11.75 27.5 17V18.5"
        stroke={NAVY}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect x="6" y="16.5" width="5" height="9" rx="2.5" fill={SKY_TINT} stroke={NAVY} strokeWidth="1.75" />
      <rect x="25" y="16.5" width="5" height="9" rx="2.5" fill={SKY_TINT} stroke={NAVY} strokeWidth="1.75" />
      <path
        d="M27.5 25.5V26.5C27.5 28.43 25.93 30 24 30H20.5"
        stroke={NAVY}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <rect x="16.5" y="28.3" width="4.5" height="3.2" rx="1.6" fill={ACCENT} />
    </svg>
  );
}

export function TravelLuggageIcon({ size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M14 11V8.2C14 7.26 14.76 6.5 15.7 6.5H20.3C21.24 6.5 22 7.26 22 8.2V11"
        stroke={NAVY}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <rect x="9" y="11" width="18" height="19" rx="4" fill={SKY_TINT} stroke={NAVY} strokeWidth="1.75" />
      <path d="M14 15.5V25.5M22 15.5V25.5" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
      <path d="M12.5 30V31.5M23.5 30V31.5" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="20.5" r="2.6" fill={ACCENT} />
    </svg>
  );
}
