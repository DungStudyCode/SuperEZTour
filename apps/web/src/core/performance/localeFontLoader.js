const KOREAN_FONT_LINK_ID = 'superez-noto-serif-kr-font';
const KOREAN_FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600;700&display=swap';

let koFontInjected = false;

/**
 * Non-blocking locale-aware font loader.
 *
 * - Default system font (`Times New Roman`) paints immediately with zero network wait.
 * - `Noto Serif KR` is injected asynchronously ONLY when the active locale is `'ko'`,
 *   preventing 600 KB–1.3 MB of unused Korean font slices from downloading on Vietnamese pages.
 * - Uses media="print" -> onload="this.media='all'" so it never blocks First Contentful Paint.
 */
export function ensureLocaleFonts(locale) {
  if (typeof document === 'undefined' || locale !== 'ko') return false;
  if (koFontInjected || document.getElementById(KOREAN_FONT_LINK_ID)) {
    koFontInjected = true;
    return true;
  }

  koFontInjected = true;

  const link = document.createElement('link');
  link.id = KOREAN_FONT_LINK_ID;
  link.rel = 'stylesheet';
  link.href = KOREAN_FONT_HREF;
  link.media = 'print';
  link.onload = () => {
    link.media = 'all';
  };
  link.onerror = () => {
    koFontInjected = false;
  };
  document.head.appendChild(link);
  return true;
}

export function resetLocaleFontStateForTest() {
  koFontInjected = false;
}
