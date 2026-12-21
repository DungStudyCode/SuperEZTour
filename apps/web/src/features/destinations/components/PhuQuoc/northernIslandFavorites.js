/**
 * Soft-conversion discovery store for World 01 (Bắc đảo).
 * Persists saved places and experiences locally without modifying API/DB or forcing commerce.
 */

const STORAGE_KEY = 'superez_saved_discoveries_v1';
const CHANGE_EVENT = 'superez-discoveries-updated';

const EMPTY = Object.freeze({ places: [], experiences: [] });

export function readSavedDiscoveries() {
  if (typeof window === 'undefined' || !window.localStorage) return { places: [], experiences: [] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { places: [], experiences: [] };
    const parsed = JSON.parse(raw);
    return {
      places: Array.isArray(parsed?.places) ? parsed.places : [],
      experiences: Array.isArray(parsed?.experiences) ? parsed.experiences : [],
    };
  } catch {
    return { places: [], experiences: [] };
  }
}

export function toggleSavedDiscovery(kind, entry) {
  if (kind !== 'places' && kind !== 'experiences') return readSavedDiscoveries();
  if (!entry?.id) return readSavedDiscoveries();
  const current = readSavedDiscoveries();
  const list = current[kind] || [];
  const exists = list.some((x) => x.id === entry.id);
  const nextList = exists
    ? list.filter((x) => x.id !== entry.id)
    : [
        ...list,
        {
          id: entry.id,
          destinationId: 'phu-quoc',
          worldId: entry.worldId || 'bac-dao',
          title: entry.title || entry.id,
          savedAt: new Date().toISOString(),
        },
      ];
  const next = { ...current, [kind]: nextList };
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: next }));
    }
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function subscribeSavedDiscoveries(listener) {
  if (typeof window === 'undefined') return () => {};
  const handler = (e) => listener(e?.detail || readSavedDiscoveries());
  window.addEventListener(CHANGE_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(CHANGE_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export function isDiscoverySaved(store = EMPTY, kind, id) {
  const list = store?.[kind];
  return Array.isArray(list) && list.some((x) => x.id === id);
}
