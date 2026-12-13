import React from 'react';

/**
 * Super EZ Tour — WEB-UX-17 · Signature SVG Icons for Destination Commerce Hub
 * Clean architectural strokes styled in Champagne Gold / Deep Navy / Warm Ivory
 * with CSS hover micro-interactions via `.dch-cat-card:hover`.
 */
export const CommerceHubIcon = ({ type, size = 22, className = '' }) => {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 28 28',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    'aria-hidden': 'true',
    className: `dch-sig-icon dch-sig-icon--${type} ${className}`.trim(),
  };

  switch (type) {
    case 'overview':
      return (
        <svg {...props}>
          <rect x="4" y="4" width="8.5" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="15.5" y="4" width="8.5" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="4" y="15.5" width="8.5" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="15.5" y="15.5" width="8.5" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.5" fill="rgba(212, 180, 120, 0.2)" />
        </svg>
      );

    case 'private-tours':
      return (
        <svg {...props}>
          <circle cx="14" cy="14" r="10" stroke="currentColor" strokeWidth="1.4" opacity="0.85" />
          <g className="dch-sig-icon__motion">
            <path
              d="M18.4 9.6L15.8 15.8L9.6 18.4L12.2 12.2L18.4 9.6Z"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinejoin="round"
              fill="rgba(212, 180, 120, 0.26)"
            />
            <circle cx="14" cy="14" r="1.2" fill="currentColor" />
          </g>
        </svg>
      );

    case 'accommodation':
      return (
        <svg {...props}>
          <path d="M4.5 19.5V11L14 5L23.5 11V19.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
          <path
            className="dch-sig-icon__motion"
            d="M10.5 19.5V14.2C10.5 12.27 12.07 10.7 14 10.7C15.93 10.7 17.5 12.27 17.5 14.2V19.5"
            stroke="currentColor"
            strokeWidth="1.4"
            fill="rgba(212, 180, 120, 0.22)"
          />
          <path d="M3.5 22.5H24.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.72" />
        </svg>
      );

    case 'experiences':
      return (
        <svg {...props}>
          <g className="dch-sig-icon__motion">
            <path
              d="M8.5 16.5C8.5 13.46 10.96 11 14 11C17.04 11 19.5 13.46 19.5 16.5"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinecap="round"
              fill="rgba(212, 180, 120, 0.22)"
            />
            <path d="M14 5V7.6M7.6 7.8L9.4 9.6M20.4 7.8L18.6 9.6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
          </g>
          <path d="M3.5 19.5H24.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M7.5 22.8H20.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" opacity="0.65" />
        </svg>
      );

    case 'golf':
      return (
        <svg {...props}>
          <path d="M11 22.2V5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path
            className="dch-sig-icon__motion"
            d="M11 5.8L21.2 9.4L11 13.1V5.8Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
            fill="rgba(212, 180, 120, 0.28)"
          />
          <ellipse cx="14" cy="22.4" rx="8.5" ry="2.2" stroke="currentColor" strokeWidth="1.35" opacity="0.78" />
        </svg>
      );

    case 'tickets-vouchers':
      return (
        <svg {...props}>
          <path
            d="M4.2 9.2C4.2 8.1 5.1 7.2 6.2 7.2H21.8C22.9 7.2 23.8 8.1 23.8 9.2V11.6C22.45 11.9 21.5 12.85 21.5 14C21.5 15.15 22.45 16.1 23.8 16.4V18.8C23.8 19.9 22.9 20.8 21.8 20.8H6.2C5.1 20.8 4.2 19.9 4.2 18.8V16.4C5.55 16.1 6.5 15.15 6.5 14C6.5 12.85 5.55 11.9 4.2 11.6V9.2Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M10.4 7.5V20.5" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2.2" opacity="0.58" />
          <path
            className="dch-sig-icon__motion"
            d="M17 10.6L17.8 12.6L19.8 13.4L17.8 14.2L17 16.2L16.2 14.2L14.2 13.4L16.2 12.6L17 10.6Z"
            fill="rgba(212, 180, 120, 0.35)"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'essentials':
    default:
      return (
        <svg {...props}>
          <circle cx="7.2" cy="8.5" r="2.5" stroke="currentColor" strokeWidth="1.4" fill="rgba(212, 180, 120, 0.24)" />
          <circle cx="20.8" cy="19.5" r="2.5" stroke="currentColor" strokeWidth="1.4" fill="rgba(212, 180, 120, 0.24)" />
          <path
            className="dch-sig-icon__motion"
            d="M9.8 8.5H16.8C19.2 8.5 20.6 10.1 20.6 12.1C20.6 14.1 19.2 15.5 16.8 15.5H11.2C8.8 15.5 7.4 16.9 7.4 18.8C7.4 19.2 7.5 19.5 7.7 19.5H18.2"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};

export default CommerceHubIcon;
