import React from 'react';

/**
 * WEB-UX-26 · Signature Editorial Category SVG Icons (uniform 24×24px, 1.55px stroke)
 * 9 categories: Tất cả, Cẩm nang, Điểm đến, Ẩm thực, Nghỉ dưỡng, Golf, Lịch trình, Văn hóa, Kinh nghiệm.
 */
export function BlogCategoryIcon({ categoryId = 'all', size = 24 }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.55,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
    className: 'stj-cat-icon-svg',
  };

  switch (categoryId) {
    case 'guide':
      return (
        <svg {...props}>
          <path d="M12 6.2c-2.6-1.7-5.9-2-9-1.2v13.6c3.1-.8 6.4-.5 9 1.2 2.6-1.7 5.9-2 9-1.2V5c-3.1-.8-6.4-.5-9 1.2Z" />
          <path d="M12 6.2v13.6" />
        </svg>
      );
    case 'places':
      return (
        <svg {...props}>
          <path d="M12 21s7-6.4 7-11.5a7 7 0 1 0-14 0C5 14.6 12 21 12 21Z" />
          <circle cx="12" cy="9.5" r="2.6" />
        </svg>
      );
    case 'food':
      return (
        <svg {...props}>
          <path d="M4.5 3v6.5a3 3 0 0 0 6 0V3" />
          <path d="M7.5 3v18" />
          <path d="M18.5 3c-3.2 2.2-3.5 9.2 0 10.5V21" />
          <path d="M18.5 3v10.5" />
        </svg>
      );
    case 'stay':
      return (
        <svg {...props}>
          <path d="M3 18.5v2.5M21 18.5v2.5" />
          <path d="M3 18.5h18v-5.2a2.3 2.3 0 0 0-2.3-2.3H5.3A2.3 2.3 0 0 0 3 13.3v5.2Z" />
          <path d="M5 11V7.2A2.2 2.2 0 0 1 7.2 5h9.6A2.2 2.2 0 0 1 19 7.2V11" />
          <path d="M8.5 11V8.8h7V11" />
        </svg>
      );
    case 'golf':
      return (
        <svg {...props}>
          <path d="M9 19.5V3.5l10.5 3.8L9 11" />
          <path d="M4 20.5c3.2-1.8 11.8-1.8 16 0" />
          <circle cx="16.5" cy="17.2" r="1.2" />
        </svg>
      );
    case 'itinerary':
      return (
        <svg {...props}>
          <circle cx="5.5" cy="5.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
          <path d="M8 5.5h6.2a3.5 3.5 0 0 1 0 7H9.8a3.5 3.5 0 0 0 0 7H16" />
        </svg>
      );
    case 'culture':
      return (
        <svg {...props}>
          <path d="M3 9.2 12 3.5l9 5.7H3Z" />
          <path d="M5.5 9.2v9.3M9.8 9.2v9.3M14.2 9.2v9.3M18.5 9.2v9.3" />
          <path d="M3 18.5h18M2.5 21h19" />
        </svg>
      );
    case 'islands':
      return (
        <svg {...props}>
          <path d="M2.5 16.5c2.2 1.4 4.4 1.4 6.5 0s4.3-1.4 6.5 0 4.2 1.4 6 0" />
          <path d="M4.5 20c2 1.2 4 1.2 5.8 0s3.8-1.2 5.7 0 3.5 1.2 5.5 0" />
          <path d="M12 14.5c0-4 2.4-7.2 5.2-8.2" />
          <path d="M17.2 6.3c-1.8-.4-3.7.2-4.8 1.5" />
          <path d="M17.2 6.3c.6 1.7.3 3.4-.9 4.5" />
        </svg>
      );
    case 'entertainment':
      return (
        <svg {...props}>
          <circle cx="12" cy="11" r="7.5" />
          <circle cx="12" cy="11" r="2" />
          <path d="M12 3.5v5.5M12 13v5.5M4.5 11H10M14 11h5.5" />
          <path d="M7.5 21 10 18.2M16.5 21 14 18.2" />
        </svg>
      );
    case 'tips':
      return (
        <svg {...props}>
          <rect x="4.5" y="7" width="15" height="13.5" rx="2.2" />
          <path d="M9.2 7V4.5a1.5 1.5 0 0 1 1.5-1.5h2.6a1.5 1.5 0 0 1 1.5 1.5V7" />
          <path d="M8.5 11.2v5.8M15.5 11.2v5.8" />
        </svg>
      );
    case 'all':
    default:
      return (
        <svg {...props}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.2" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="1.2" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.2" />
          <rect x="13.5" y="13.5" width="7" height="7" rx="1.2" />
        </svg>
      );
  }
}
