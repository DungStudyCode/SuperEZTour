/**
 * WEB-PQ-MOBILE-03A — Pure, zero-PII Session Persistence for Phu Quoc Discovery.
 *
 * Keeps exploration progress strictly within the active browser tab session (`sessionStorage`):
 * - `visitedIds`: preserves 0/6..6/6 across Services -> Product Detail -> Back -> Refresh -> KO/VI toggle
 * - `lastVisitedWorldId`, `previewWorldId`, `mapScrollProgress`
 * - `activePostcardIndex` (SC02)
 * - `climateMonth`, `climateTab` (SC03)
 * - `worldProgress`: `{ [worldId]: { chapterId, progress } }`
 *
 * Privacy & safety rules:
 * - Zero PII, zero tracking, zero backend writes, zero My Trip/booking mutations.
 * - Never throws in restricted/private browsing contexts.
 */

export const PQ_SESSION_STORAGE_KEY = 'superez_pq_discovery_v1';

const VALID_WORLD_IDS = new Set([
  'bac-dao',
  'trung-tam-tay',
  'dong-dao',
  'nam-dao',
  'hon-thom',
  'cum-ba-dao',
]);

const VALID_CLIMATE_TABS = new Set(['weather', 'seasons', 'guide']);

export function createEmptySessionState() {
  return {
    visitedIds: [],
    lastVisitedWorldId: null,
    previewWorldId: null,
    mapScrollProgress: null,
    lastScrollY: null,
    lastSceneId: null,
    scrollAnchor: null,
    itineraryScrollY: null,
    activePostcardIndex: 0,
    climateMonth: null,
    climateTab: 'weather',
    worldProgress: {},
    returningFromWorld: false,
  };
}

function sanitizeSessionState(raw) {
  const base = createEmptySessionState();
  if (!raw || typeof raw !== 'object') return base;

  const visited = Array.isArray(raw.visitedIds)
    ? [...new Set(raw.visitedIds.filter((id) => typeof id === 'string' && VALID_WORLD_IDS.has(id)))]
    : [];

  const lastVisited =
    typeof raw.lastVisitedWorldId === 'string' && VALID_WORLD_IDS.has(raw.lastVisitedWorldId)
      ? raw.lastVisitedWorldId
      : null;

  const previewId =
    typeof raw.previewWorldId === 'string' && VALID_WORLD_IDS.has(raw.previewWorldId)
      ? raw.previewWorldId
      : null;

  const mapProgress =
    typeof raw.mapScrollProgress === 'number' &&
    Number.isFinite(raw.mapScrollProgress) &&
    raw.mapScrollProgress >= 0 &&
    raw.mapScrollProgress <= 1
      ? raw.mapScrollProgress
      : null;

  const postcardIdx =
    typeof raw.activePostcardIndex === 'number' &&
    Number.isInteger(raw.activePostcardIndex) &&
    raw.activePostcardIndex >= 0 &&
    raw.activePostcardIndex <= 3
      ? raw.activePostcardIndex
      : 0;

  const climateMonth =
    typeof raw.climateMonth === 'number' &&
    Number.isInteger(raw.climateMonth) &&
    raw.climateMonth >= 1 &&
    raw.climateMonth <= 12
      ? raw.climateMonth
      : null;

  const climateTab =
    typeof raw.climateTab === 'string' && VALID_CLIMATE_TABS.has(raw.climateTab)
      ? raw.climateTab
      : 'weather';

  const worldProgress = {};
  if (raw.worldProgress && typeof raw.worldProgress === 'object') {
    for (const [k, v] of Object.entries(raw.worldProgress)) {
      if (!VALID_WORLD_IDS.has(k) || !v || typeof v !== 'object') continue;
      worldProgress[k] = {
        chapterId: typeof v.chapterId === 'string' ? v.chapterId : null,
        progress:
          typeof v.progress === 'number' && Number.isFinite(v.progress)
            ? Math.max(0, Math.min(1, v.progress))
            : 0,
      };
    }
  }

  return {
    visitedIds: visited,
    lastVisitedWorldId: lastVisited,
    previewWorldId: previewId,
    mapScrollProgress: mapProgress,
    lastScrollY:
      typeof raw.lastScrollY === 'number' && Number.isFinite(raw.lastScrollY) && raw.lastScrollY >= 0
        ? raw.lastScrollY
        : null,
    lastSceneId: typeof raw.lastSceneId === 'string' ? raw.lastSceneId : null,
    scrollAnchor:
      raw.scrollAnchor &&
      typeof raw.scrollAnchor === 'object' &&
      typeof raw.scrollAnchor.sceneId === 'string'
        ? {
            sceneId: raw.scrollAnchor.sceneId,
            offsetRatio:
              typeof raw.scrollAnchor.offsetRatio === 'number' &&
              Number.isFinite(raw.scrollAnchor.offsetRatio)
                ? Math.max(0, Math.min(1, raw.scrollAnchor.offsetRatio))
                : 0,
            ...(typeof raw.scrollAnchor.offsetPx === 'number' &&
            Number.isFinite(raw.scrollAnchor.offsetPx) &&
            raw.scrollAnchor.offsetPx >= 0
              ? { offsetPx: Math.round(raw.scrollAnchor.offsetPx) }
              : {}),
            ...(typeof raw.scrollAnchor.ctaTop === 'number' &&
            Number.isFinite(raw.scrollAnchor.ctaTop)
              ? { ctaTop: Math.round(raw.scrollAnchor.ctaTop) }
              : {}),
            scrollY:
              typeof raw.scrollAnchor.scrollY === 'number' &&
              Number.isFinite(raw.scrollAnchor.scrollY) &&
              raw.scrollAnchor.scrollY >= 0
                ? raw.scrollAnchor.scrollY
                : 0,
          }
        : null,
    itineraryScrollY:
      typeof raw.itineraryScrollY === 'number' &&
      Number.isFinite(raw.itineraryScrollY) &&
      raw.itineraryScrollY >= 0
        ? raw.itineraryScrollY
        : null,
    activePostcardIndex: postcardIdx,
    climateMonth,
    climateTab,
    worldProgress,
    returningFromWorld: Boolean(raw.returningFromWorld),
  };
}

export function readPhuQuocSession() {
  if (typeof window === 'undefined' || !window.sessionStorage) {
    return createEmptySessionState();
  }
  try {
    const raw = window.sessionStorage.getItem(PQ_SESSION_STORAGE_KEY);
    if (!raw) return createEmptySessionState();
    return sanitizeSessionState(JSON.parse(raw));
  } catch {
    return createEmptySessionState();
  }
}

export function writePhuQuocSession(patch) {
  if (typeof window === 'undefined' || !window.sessionStorage) return createEmptySessionState();
  try {
    const current = readPhuQuocSession();
    const next = sanitizeSessionState({
      ...current,
      ...patch,
      worldProgress: patch?.worldProgress
        ? { ...current.worldProgress, ...patch.worldProgress }
        : current.worldProgress,
    });
    window.sessionStorage.setItem(PQ_SESSION_STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return createEmptySessionState();
  }
}

export function recordVisitedWorld(worldId) {
  if (!VALID_WORLD_IDS.has(worldId)) return readPhuQuocSession();
  const current = readPhuQuocSession();
  const visitedIds = current.visitedIds.includes(worldId)
    ? current.visitedIds
    : [...current.visitedIds, worldId];
  return writePhuQuocSession({ visitedIds, lastVisitedWorldId: worldId });
}

export function recordWorldChapterProgress(worldId, chapterId, progress = 0) {
  if (!VALID_WORLD_IDS.has(worldId)) return readPhuQuocSession();
  return writePhuQuocSession({
    lastVisitedWorldId: worldId,
    worldProgress: {
      [worldId]: {
        chapterId: typeof chapterId === 'string' ? chapterId : null,
        progress: typeof progress === 'number' && Number.isFinite(progress) ? progress : 0,
      },
    },
  });
}

export const PERSONALIZED_JOURNEY_MAP = Object.freeze({
  'bac-dao': {
    categories: ['attraction-tickets', 'daily-tours', 'private-tours'],
    ko: '북부 · 사파리/테마파크 가족 여정 추천',
    vi: 'Gợi ý tour gia đình Bắc đảo & Safari',
  },
  'trung-tam-tay': {
    categories: ['accommodation', 'honeymoon', 'private-tours'],
    ko: '서부 해안 · 리조트 & 선셋 휴양 추천',
    vi: 'Gợi ý nghỉ dưỡng & tuần trăng mật bờ Tây',
  },
  'dong-dao': {
    categories: ['private-tours', 'daily-tours'],
    ko: '동부 · 자연·문화 프라이빗 탐방 추천',
    vi: 'Gợi ý hành trình thiên nhiên & văn hóa Đông đảo',
  },
  'nam-dao': {
    categories: ['daily-tours', 'private-tours', 'attraction-tickets'],
    ko: '남부 · 선셋타운 & 케이블카 투어 추천',
    vi: 'Gợi ý Daily Tour & Tour riêng Nam đảo',
  },
  'hon-thom': {
    categories: ['attraction-tickets', 'daily-tours'],
    ko: '혼똔 · 케이블카 & 워터파크 패스 추천',
    vi: 'Gợi ý vé cáp treo & vui chơi Hòn Thơm',
  },
  'cum-ba-dao': {
    categories: ['daily-tours', 'cruises'],
    ko: '안토이 3섬 · 아일랜드 호핑 & 스노클링 추천',
    vi: 'Gợi ý tour 3 đảo & trải nghiệm biển',
  },
});
