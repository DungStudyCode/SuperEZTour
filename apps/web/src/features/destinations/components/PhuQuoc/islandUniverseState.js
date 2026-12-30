/**
 * WEB-PQ-SC05-V3 — THE ISLAND UNIVERSE · Scene State Machine
 *
 * Pure, predictable reducer covering every required lifecycle state:
 *   OPENING -> MAP_READY -> DESTINATION_PREVIEW -> ENTERING_WORLD
 *   -> WORLD_ACTIVE -> RETURNING_TO_MAP -> MAP_RESTORED -> EXITING_SC05
 *
 * Design guarantees:
 * - Guards against rapid double clicks, stale transition completions, and interrupted animations.
 * - Preserves session-only visited history (no gamification, no backend/login dependency).
 * - Never traps the user: Exit to Commerce Gateway is valid from map or active world.
 * - Supports legacy `#island-taste` alias routing directly into `trung-tam-tay` -> `culinary`.
 */

export const UNIVERSE_PHASES = Object.freeze({
  OPENING: 'OPENING',
  MAP_READY: 'MAP_READY',
  DESTINATION_PREVIEW: 'DESTINATION_PREVIEW',
  ENTERING_WORLD: 'ENTERING_WORLD',
  WORLD_ACTIVE: 'WORLD_ACTIVE',
  RETURNING_TO_MAP: 'RETURNING_TO_MAP',
  MAP_RESTORED: 'MAP_RESTORED',
  EXITING_SC05: 'EXITING_SC05',
});

export const VALID_WORLD_SECTIONS = Object.freeze([
  'overview',
  'attractions',
  'experiences',
  'culinary',
  'commerce',
]);

export function createInitialUniverseState(overrides = {}) {
  return {
    phase: UNIVERSE_PHASES.MAP_READY,
    openingCompleted: false,
    previewWorldId: null,
    activeWorldId: null,
    initialSection: 'overview',
    focusLandmarkId: null,
    visitedIds: [],
    transitionToken: 0,
    lastVisitedWorldId: null,
    ...overrides,
  };
}

function addVisited(list, id) {
  if (!id || list.includes(id)) return list;
  return [...list, id];
}

function normalizeSection(section) {
  return VALID_WORLD_SECTIONS.includes(section) ? section : 'overview';
}

/**
 * Pure reducer handling all Island Universe state transitions safely.
 */
export function islandUniverseReducer(state, action) {
  if (!action || !action.type) return state;

  switch (action.type) {
    case 'COMPLETE_OPENING': {
      if (state.openingCompleted && state.phase !== UNIVERSE_PHASES.OPENING) return state;
      return {
        ...state,
        openingCompleted: true,
        phase:
          state.phase === UNIVERSE_PHASES.OPENING
            ? UNIVERSE_PHASES.MAP_READY
            : state.phase,
      };
    }

    case 'SET_OPENING': {
      if (
        state.phase === UNIVERSE_PHASES.ENTERING_WORLD ||
        state.phase === UNIVERSE_PHASES.WORLD_ACTIVE ||
        state.phase === UNIVERSE_PHASES.RETURNING_TO_MAP
      ) {
        return state;
      }
      return {
        ...state,
        phase: UNIVERSE_PHASES.OPENING,
      };
    }

    case 'PREVIEW_WORLD': {
      const worldId = action.worldId || null;
      if (
        state.phase === UNIVERSE_PHASES.ENTERING_WORLD ||
        state.phase === UNIVERSE_PHASES.WORLD_ACTIVE ||
        state.phase === UNIVERSE_PHASES.RETURNING_TO_MAP
      ) {
        return state;
      }
      return {
        ...state,
        previewWorldId: worldId,
        phase: worldId ? UNIVERSE_PHASES.DESTINATION_PREVIEW : UNIVERSE_PHASES.MAP_READY,
      };
    }

    case 'CLEAR_PREVIEW': {
      if (isWorldLockedOpen(state.phase)) return state;
      if (!state.previewWorldId && state.phase !== UNIVERSE_PHASES.DESTINATION_PREVIEW) return state;
      return {
        ...state,
        previewWorldId: null,
        phase: UNIVERSE_PHASES.MAP_READY,
      };
    }

    case 'ENTER_WORLD': {
      const worldId = action.worldId;
      if (!worldId) return state;
      // Ignore duplicate enter calls while already entering the same world
      if (
        state.phase === UNIVERSE_PHASES.ENTERING_WORLD &&
        state.activeWorldId === worldId
      ) {
        return state;
      }
      // Allow switching cleanly if user clicks another world during return or preview or inside world
      const nextToken = typeof action.token === 'number' ? action.token : state.transitionToken + 1;
      const instant = Boolean(action.instant);
      return {
        ...state,
        openingCompleted: true,
        previewWorldId: worldId,
        activeWorldId: worldId,
        initialSection: normalizeSection(action.section),
        focusLandmarkId: action.landmarkId || null,
        visitedIds: instant ? addVisited(state.visitedIds, worldId) : state.visitedIds,
        lastVisitedWorldId: worldId,
        transitionToken: nextToken,
        phase: instant ? UNIVERSE_PHASES.WORLD_ACTIVE : UNIVERSE_PHASES.ENTERING_WORLD,
      };
    }

    case 'FINISH_ENTER_WORLD': {
      if (state.phase !== UNIVERSE_PHASES.ENTERING_WORLD) return state;
      if (typeof action.token === 'number' && action.token !== state.transitionToken) {
        return state;
      }
      return {
        ...state,
        phase: UNIVERSE_PHASES.WORLD_ACTIVE,
        visitedIds: addVisited(state.visitedIds, state.activeWorldId),
      };
    }

    case 'RETURN_TO_MAP': {
      // Safe interruption if user clicks Return or presses Esc during ENTERING_WORLD
      if (
        state.phase !== UNIVERSE_PHASES.WORLD_ACTIVE &&
        state.phase !== UNIVERSE_PHASES.ENTERING_WORLD
      ) {
        return state;
      }
      const nextToken = typeof action.token === 'number' ? action.token : state.transitionToken + 1;
      const instant = Boolean(action.instant);
      const visitedIds = addVisited(state.visitedIds, state.activeWorldId);
      if (instant) {
        return {
          ...state,
          phase: UNIVERSE_PHASES.MAP_RESTORED,
          lastVisitedWorldId: state.activeWorldId,
          previewWorldId: null,
          activeWorldId: null,
          focusLandmarkId: null,
          initialSection: 'overview',
          visitedIds,
          transitionToken: nextToken,
        };
      }
      return {
        ...state,
        phase: UNIVERSE_PHASES.RETURNING_TO_MAP,
        lastVisitedWorldId: state.activeWorldId,
        // PQ10-07: Clear previewWorldId immediately on exit so `.has-preview` never locks
        // pins/dock with `pointer-events: none` during or after returning to the map.
        previewWorldId: null,
        visitedIds,
        transitionToken: nextToken,
      };
    }

    case 'FINISH_RETURN_TO_MAP': {
      if (state.phase !== UNIVERSE_PHASES.RETURNING_TO_MAP) return state;
      if (typeof action.token === 'number' && action.token !== state.transitionToken) {
        return state;
      }
      return {
        ...state,
        phase: UNIVERSE_PHASES.MAP_RESTORED,
        previewWorldId: null,
        activeWorldId: null,
        focusLandmarkId: null,
        initialSection: 'overview',
      };
    }

    case 'EXIT_TO_GATEWAY': {
      return {
        ...state,
        phase: UNIVERSE_PHASES.EXITING_SC05,
        previewWorldId: null,
        activeWorldId: null,
        focusLandmarkId: null,
        initialSection: 'overview',
        transitionToken: state.transitionToken + 1,
      };
    }

    case 'RESET_MAP_READY': {
      if (
        state.phase === UNIVERSE_PHASES.MAP_RESTORED ||
        state.phase === UNIVERSE_PHASES.EXITING_SC05
      ) {
        return {
          ...state,
          phase: UNIVERSE_PHASES.MAP_READY,
        };
      }
      return state;
    }

    default:
      return state;
  }
}

export function isWorldLockedOpen(phase) {
  return (
    phase === UNIVERSE_PHASES.ENTERING_WORLD ||
    phase === UNIVERSE_PHASES.WORLD_ACTIVE ||
    phase === UNIVERSE_PHASES.RETURNING_TO_MAP
  );
}
