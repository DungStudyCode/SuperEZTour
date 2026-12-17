/**
 * Super EZ Travel Assistant — Future AI Backend Integration Contract
 *
 * Current phase: UI & integration points only (AI_BACKEND_ENABLED = false).
 * No fake API calls or synthetic AI replies are generated when backend is offline.
 */

export const OFFICIAL_MASCOT_ASSET = '/assets/brand/mascot-navbar.webp';

/**
 * Planned capabilities for Super EZ AI Assistant when AI Backend is connected.
 */
export const AI_ASSISTANT_CAPABILITIES = Object.freeze({
  CATALOG_SEARCH: 'catalog.search',
  DESTINATION_RECOMMENDATION: 'destination.recommend',
  PRIVATE_TOUR_SUGGESTION: 'private_tour.suggest',
  HOTEL_RESORT_SUGGESTION: 'accommodation.suggest',
  VERTICAL_SERVICES_SEARCH: 'services.search', // Golf, Private Vehicle, Cruise, Spa, Culinary
  BUDGET_ITINERARY_PLANNER: 'itinerary.budget_plan',
  TRIP_BUILDER_ASSIST: 'trip_builder.assist',
  SERVICE_POLICY_FAQ: 'policy.faq',
  CONSULTANT_HANDOFF: 'consultation.handoff',
});

export const SUGGESTED_QUESTION_INDICES = [0, 1, 2, 3, 4, 5];

/**
 * Default adapter stub — indicates AI Backend is not yet connected.
 * Future integration can pass a live adapter implementing `sendMessage(payload)`
 * and `isAvailable: true` without altering the UI layer.
 */
export function createDefaultAiAdapter() {
  return {
    isAvailable: false,
    capabilities: Object.values(AI_ASSISTANT_CAPABILITIES),
    async sendMessage() {
      return {
        status: 'unavailable',
        message: null,
      };
    },
  };
}

/**
 * Safely reads persisted Trip Builder selection count if present in storage.
 * Returns 0 when no persisted trip selections exist.
 */
export function readTripSelectionCount() {
  if (typeof window === 'undefined') return 0;
  try {
    const candidateKeys = ['superez_trip_builder', 'superez_my_trip', 'trip_builder_state'];
    for (const key of candidateKeys) {
      const raw = window.localStorage.getItem(key) || window.sessionStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.length;
      if (parsed && typeof parsed === 'object') {
        if (Array.isArray(parsed.items)) return parsed.items.length;
        let count = 0;
        if (Array.isArray(parsed.selectedAttractions)) count += parsed.selectedAttractions.length;
        if (Array.isArray(parsed.selectedCulinary)) count += parsed.selectedCulinary.length;
        if (Array.isArray(parsed.selectedServices)) count += parsed.selectedServices.length;
        if (count > 0) return count;
      }
    }
  } catch {
    return 0;
  }
  return 0;
}
