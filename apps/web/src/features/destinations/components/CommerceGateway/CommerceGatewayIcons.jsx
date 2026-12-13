import React from 'react';

/**
 * Super EZ Tour — Signature SVG Icons for Destination Commerce Gateway
 *
 * Custom editorial stroke icons styled in Champagne Gold & Warm Ivory,
 * each supporting subtle CSS hover micro-animations via `.dcg-card:hover`.
 */
export const CommerceGatewayIcon = ({ type, size = 24, className = '' }) => {
  const commonProps = {
    width: size,
    height: size,
    viewBox: '0 0 28 28',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    'aria-hidden': 'true',
    className: `dcg-sig-icon dcg-sig-icon--${type} ${className}`.trim(),
  };

  switch (type) {
    case 'private-tours':
      // Luxury Private Journey Compass — outer horizon ring + rotating compass needle
      return (
        <svg {...commonProps}>
          <circle cx="14" cy="14" r="10.25" stroke="currentColor" strokeWidth="1.35" opacity="0.82" />
          <path d="M14 2.5V5M14 23V25.5M2.5 14H5M23 14H25.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.58" />
          <g className="dcg-sig-icon__motion">
            <path
              d="M18.6 9.4L15.9 15.9L9.4 18.6L12.1 12.1L18.6 9.4Z"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinejoin="round"
              fill="rgba(212, 180, 120, 0.22)"
            />
            <circle cx="14" cy="14" r="1.25" fill="currentColor" />
          </g>
        </svg>
      );

    case 'accommodation':
      // Coastal Luxury Resort Pavilion — architectural arch + horizon sea ripples
      return (
        <svg {...commonProps}>
          <path
            d="M4.5 19.5V11.2L14 5.2L23.5 11.2V19.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            className="dcg-sig-icon__motion"
            d="M10.5 19.5V14.2C10.5 12.27 12.07 10.7 14 10.7C15.93 10.7 17.5 12.27 17.5 14.2V19.5"
            stroke="currentColor"
            strokeWidth="1.4"
            fill="rgba(212, 180, 120, 0.16)"
          />
          <path d="M3 22.5C5.6 21.1 8.2 21.1 10.8 22.5C13.4 23.9 16 23.9 18.6 22.5C21.2 21.1 23.2 21.1 25 22.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.72" />
        </svg>
      );

    case 'daily-tours':
      // Horizon Sun & Scenic Journey — rising sun rays over coastal arc
      return (
        <svg {...commonProps}>
          <g className="dcg-sig-icon__motion">
            <path
              d="M8.5 16.5C8.5 13.46 10.96 11 14 11C17.04 11 19.5 13.46 19.5 16.5"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinecap="round"
              fill="rgba(212, 180, 120, 0.18)"
            />
            <path
              d="M14 5.2V7.8M7.6 7.8L9.4 9.6M20.4 7.8L18.6 9.6M4.8 14.2H7.2M20.8 14.2H23.2"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </g>
          <path d="M3.5 19.2H24.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M7.5 22.6H20.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" opacity="0.65" />
        </svg>
      );

    case 'tickets-lifestyle':
      // Curated Pass & Star — perforated luxury ticket + glinting spark
      return (
        <svg {...commonProps}>
          <path
            d="M4.2 9.2C4.2 8.1 5.1 7.2 6.2 7.2H21.8C22.9 7.2 23.8 8.1 23.8 9.2V11.6C22.45 11.9 21.5 12.85 21.5 14C21.5 15.15 22.45 16.1 23.8 16.4V18.8C23.8 19.9 22.9 20.8 21.8 20.8H6.2C5.1 20.8 4.2 19.9 4.2 18.8V16.4C5.55 16.1 6.5 15.15 6.5 14C6.5 12.85 5.55 11.9 4.2 11.6V9.2Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M10.2 7.5V20.5" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2.4" opacity="0.6" />
          <path
            className="dcg-sig-icon__motion"
            d="M16.8 10.6L17.6 12.6L19.6 13.4L17.6 14.2L16.8 16.2L16 14.2L14 13.4L16 12.6L16.8 10.6Z"
            fill="rgba(212, 180, 120, 0.35)"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'essentials':
    default:
      // Concierge Route & Seamless Care — smooth curved travel path with pinned endpoints
      return (
        <svg {...commonProps}>
          <circle cx="7.2" cy="8.5" r="2.6" stroke="currentColor" strokeWidth="1.4" fill="rgba(212, 180, 120, 0.2)" />
          <circle cx="20.8" cy="19.5" r="2.6" stroke="currentColor" strokeWidth="1.4" fill="rgba(212, 180, 120, 0.2)" />
          <path
            className="dcg-sig-icon__motion"
            d="M9.8 8.5H16.8C19.2 8.5 20.6 10.1 20.6 12.1C20.6 14.1 19.2 15.5 16.8 15.5H11.2C8.8 15.5 7.4 16.9 7.4 18.8C7.4 19.2 7.5 19.5 7.7 19.5H18.2"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
          />
          <path d="M21 5.5L22.5 7L24 5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
        </svg>
      );
  }
};

export const GatewayArrowIcon = ({ size = 18, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`dcg-arrow-icon ${className}`.trim()}
  >
    <path
      d="M3.5 10H16.5M16.5 10L11.25 4.75M16.5 10L11.25 15.25"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default CommerceGatewayIcon;
