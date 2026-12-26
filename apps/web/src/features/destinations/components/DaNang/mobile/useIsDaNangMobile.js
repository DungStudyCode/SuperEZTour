import { useEffect, useState } from 'react';

/**
 * WEB-DN-MOBILE-V2 — Single canonical breakpoint check for Da Nang Mobile Experience.
 * - Matches phones in portrait (<= 767px) and compact phones in landscape (max-height 480px on coarse pointer).
 * - Leaves ALL Tablets (768×1024, 820×1180, 1024×1366) and Desktop/Laptop (1280px–2560px+) 100% untouched.
 */
export const DA_NANG_MOBILE_MEDIA_QUERY =
  '(max-width: 767px), (max-height: 480px) and (pointer: coarse)';

export function getIsDaNangMobile() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(DA_NANG_MOBILE_MEDIA_QUERY).matches;
}

export function useIsDaNangMobile() {
  const [isMobile, setIsMobile] = useState(getIsDaNangMobile);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia(DA_NANG_MOBILE_MEDIA_QUERY);
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  return isMobile;
}
