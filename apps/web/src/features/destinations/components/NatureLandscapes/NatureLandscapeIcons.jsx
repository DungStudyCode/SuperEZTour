import React from 'react';

/**
 * Super EZ Tour — Signature SVG Icons for Screen 04 (The Elements of Da Nang · PA4 V2)
 * Fine-line luxury editorial icons with bespoke per-element CSS micro-animations:
 * - Ocean: rolling wave crests & rising sun pulse
 * - Forest: swaying leaf crown & shimmering golden veins
 * - Mountains: drifting summit cloud ribbon
 * - Stone & Caves: breathing volumetric cavern rays
 * - Rivers: flowing current dashes along serpentine path
 * - Waterfalls: cascading stream drops & pool ripple
 */

export const NatureOceanIcon = ({ size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`snl-icon snl-icon--ocean ${className}`.trim()}
    aria-hidden="true"
  >
    <circle
      className="snl-ico-sun"
      cx="22.5"
      cy="9.5"
      r="3.2"
      fill="currentColor"
      fillOpacity="0.22"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <path
      className="snl-ico-wave-a"
      d="M4 17.5C6.4 15.6 8.8 15.6 11.2 17.5C13.6 19.4 16 19.4 18.4 17.5C20.8 15.6 23.2 15.6 25.6 17.5C26.7 18.4 27.5 18.7 28 18.8"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      className="snl-ico-wave-b"
      d="M4 23C6.4 21.1 8.8 21.1 11.2 23C13.6 24.9 16 24.9 18.4 23C20.8 21.1 23.2 21.1 25.6 23C26.7 23.9 27.5 24.2 28 24.3"
      stroke="#DFC183"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export const NatureForestIcon = ({ size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`snl-icon snl-icon--forest ${className}`.trim()}
    aria-hidden="true"
  >
    <g className="snl-ico-leaf">
      <path
        d="M16 5.5C11.5 9.2 9.2 13.5 9.2 17.6C9.2 21.3 12.2 24.1 16 24.1C19.8 24.1 22.8 21.3 22.8 17.6C22.8 13.5 20.5 9.2 16 5.5Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <path d="M16 10.5V27.5" stroke="#DFC183" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M16 16.5L12.5 13.8" stroke="#DFC183" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M16 19.8L19.6 17" stroke="#DFC183" strokeWidth="1.4" strokeLinecap="round" />
    </g>
  </svg>
);

export const NatureMountainIcon = ({ size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`snl-icon snl-icon--mountains ${className}`.trim()}
    aria-hidden="true"
  >
    <path
      d="M4.5 24.5L12.8 11.2L18.4 19.6L21.8 14.8L27.5 24.5H4.5Z"
      fill="currentColor"
      fillOpacity="0.18"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinejoin="round"
    />
    <path
      d="M9.5 16.5C11.5 15.4 13.8 15.8 15.8 14.7"
      stroke="#DFC183"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    <path
      className="snl-ico-cloud"
      d="M16.5 9.5C18.2 8.2 20.8 8.2 22.4 9.5C23.8 9.2 25.4 9.8 26 11"
      stroke="#DFC183"
      strokeWidth="1.45"
      strokeLinecap="round"
    />
  </svg>
);

export const NatureStoneIcon = ({ size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`snl-icon snl-icon--stone ${className}`.trim()}
    aria-hidden="true"
  >
    <path
      d="M5.5 25.5V16.2C5.5 10.6 10.2 6.5 16 6.5C21.8 6.5 26.5 10.6 26.5 16.2V25.5"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
    />
    <path
      d="M10.5 25.5V18.2C10.5 14.8 12.9 12.2 16 12.2C19.1 12.2 21.5 14.8 21.5 18.2V25.5"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.4"
    />
    <path className="snl-ico-ray" d="M18.6 7.4L13.4 23.8" stroke="#DFC183" strokeWidth="1.55" strokeLinecap="round" />
    <path
      className="snl-ico-ray snl-ico-ray--b"
      d="M21.4 10.2L17.4 22.8"
      stroke="#DFC183"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeOpacity="0.72"
    />
  </svg>
);

export const NatureRiverIcon = ({ size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`snl-icon snl-icon--rivers ${className}`.trim()}
    aria-hidden="true"
  >
    <path
      className="snl-ico-current"
      d="M14.5 6C11 9.5 19.5 12.2 15.5 16.2C11.5 20.2 19.5 22.5 13 26.5"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
    <path
      className="snl-ico-current snl-ico-current--b"
      d="M19.5 6.5C16.2 9.8 24.5 12.6 20.6 16.5C16.7 20.4 24.5 22.8 18.5 26.5"
      stroke="#DFC183"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M6 12.5H9.5M23.5 19.5H26.5"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeOpacity="0.55"
    />
  </svg>
);

export const NatureWaterfallIcon = ({ size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`snl-icon snl-icon--waterfalls ${className}`.trim()}
    aria-hidden="true"
  >
    <path
      d="M7 7.5H19.5C21.2 7.5 22.5 8.8 22.5 10.5V21"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      className="snl-ico-drop"
      d="M12.5 7.5V21"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeDasharray="4 3"
    />
    <path
      className="snl-ico-drop snl-ico-drop--b"
      d="M17.5 7.5V20.5"
      stroke="#DFC183"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeDasharray="4 3"
    />
    <path
      className="snl-ico-mist"
      d="M7.5 24.2C10.5 22.8 13.5 22.8 16.5 24.2C19.5 25.6 22.5 25.6 25.5 24.2"
      stroke="#DFC183"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export const NATURE_ELEMENT_ICONS = Object.freeze({
  ocean: NatureOceanIcon,
  forest: NatureForestIcon,
  mountains: NatureMountainIcon,
  stone: NatureStoneIcon,
  rivers: NatureRiverIcon,
  waterfalls: NatureWaterfallIcon,
});

export const NatureSoundOnIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d="M3.5 8.2H6.5L10.5 4.8V15.2L6.5 11.8H3.5V8.2Z"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinejoin="round"
    />
    <path d="M13.5 7.4C14.6 8.6 14.6 11.4 13.5 12.6" stroke="#DFC183" strokeWidth="1.45" strokeLinecap="round" />
    <path d="M15.8 5.4C17.8 7.8 17.8 12.2 15.8 14.6" stroke="#DFC183" strokeWidth="1.45" strokeLinecap="round" />
  </svg>
);

export const NatureSoundOffIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d="M3.5 8.2H6.5L10.5 4.8V15.2L6.5 11.8H3.5V8.2Z"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinejoin="round"
    />
    <path
      d="M13.6 7.8L17.4 12.2M17.4 7.8L13.6 12.2"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeOpacity="0.7"
    />
  </svg>
);

export const NatureExpandIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d="M12.5 3.5H16.5V7.5M16.5 3.5L11.5 8.5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7.5 16.5H3.5V12.5M3.5 16.5L8.5 11.5"
      stroke="#DFC183"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const NatureLoupeIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="9" cy="9" r="5.2" stroke="currentColor" strokeWidth="1.45" />
    <path d="M13 13L16.6 16.6" stroke="#DFC183" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M9 6.8V11.2M6.8 9H11.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

export const NatureSunIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="3.4" stroke="#DFC183" strokeWidth="1.45" />
    <path
      d="M10 2.8V4.6M10 15.4V17.2M2.8 10H4.6M15.4 10H17.2M4.9 4.9L6.2 6.2M13.8 13.8L15.1 15.1M15.1 4.9L13.8 6.2M6.2 13.8L4.9 15.1"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
    />
  </svg>
);

export const NatureArrowIcon = ({ size = 16, direction = 'right' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    style={{ transform: direction === 'left' ? 'rotate(180deg)' : undefined }}
    aria-hidden="true"
  >
    <path
      d="M4.5 10H15.5M11.5 6L15.5 10L11.5 14"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const NatureDragHandleIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M8.5 7.5L4 12L8.5 16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15.5 7.5L20 12L15.5 16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="12" y1="6" x2="12" y2="18" stroke="#DFC183" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

/** 3 Signature SVG Icons for Screen 04 Master Quick Navigation Dock */
export const NatureSceneHorizonIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M2.5 13L7.2 6.8L10.8 11.4L13.2 8.6L17.5 13" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M2.5 15.8C5 14.8 7.5 14.8 10 15.8C12.5 16.8 15 16.8 17.5 15.8" stroke="#DFC183" strokeWidth="1.35" strokeLinecap="round" />
  </svg>
);

export const NatureSceneElementsIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="6.8" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.85" />
    <path d="M10 4.8L11.7 8.8L15.2 10L11.7 11.2L10 15.2L8.3 11.2L4.8 10L8.3 8.8L10 4.8Z" stroke="#DFC183" strokeWidth="1.25" strokeLinejoin="round" />
  </svg>
);

export const NatureSceneExhibitionIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <rect x="2.8" y="4" width="14.4" height="12" rx="1.4" stroke="currentColor" strokeWidth="1.3" />
    <circle cx="7.4" cy="8.2" r="1.4" stroke="#DFC183" strokeWidth="1.25" />
    <path d="M3.2 14L7.4 10.6L10.6 13.2L13.4 10.8L16.8 14" stroke="#DFC183" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const NATURE_SCENE_NAV_ICONS = Object.freeze([
  NatureSceneHorizonIcon,
  NatureSceneElementsIcon,
  NatureSceneExhibitionIcon,
]);

/** Crisp miniature SVG checkmark for Explored State in Vertical Photo Navigation */
export const NatureCheckIcon = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M3.2 8.4L6.5 11.6L12.8 4.8"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * 4 Bespoke Signature SVG Icons for Mountain Elevation Journey V2 (Top -> Bottom):
 *   01. Summit & Cloud Sea (tier-summit)
 *   02. High Ridge Panorama (tier-ridge)
 *   03. Winding Mountain Pass Road (tier-foothill)
 *   04. Coastal Foothills & Da Nang Bay (tier-coast)
 */
export const MountainCloudIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M4.5 16.5L10.8 7.2L15.4 13.8L17.6 11L20.5 16.5"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3.5 18.6C5.6 17.5 7.9 17.5 10 18.6C12.1 19.7 14.4 19.7 16.5 18.6C18.1 17.8 19.6 17.8 20.8 18.4"
      stroke="#DFC183"
      strokeWidth="1.45"
      strokeLinecap="round"
    />
    <path
      d="M14.2 6.8C15.4 5.8 17.3 5.8 18.5 6.8C19.6 6.6 20.7 7.1 21.2 8"
      stroke="#DFC183"
      strokeWidth="1.35"
      strokeLinecap="round"
    />
  </svg>
);

export const MountainRidgeIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M3 17.5L8.6 9.8L13.5 15.2L16.8 11.4L21 17.5"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.5 19.6L11 14.2L15.2 18L19.5 14.5"
      stroke="#DFC183"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const MountainRoadIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M4.5 19L10.2 9.5L15.5 15.2L19.5 19"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeOpacity="0.82"
    />
    <path
      d="M12.5 6.2C9.4 8.2 15.8 10.6 11.8 13.4C7.8 16.2 15.2 17.6 12.6 20.2"
      stroke="#DFC183"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

export const MountainCoastIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M3.5 14.8L8.4 8.6L13.2 14.8"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="17.5" cy="8.5" r="2.1" stroke="#DFC183" strokeWidth="1.35" />
    <path
      d="M3 17.6C5.4 16.3 7.8 16.3 10.2 17.6C12.6 18.9 15 18.9 17.4 17.6C18.8 16.9 20 16.9 21 17.4"
      stroke="#DFC183"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export const MOUNTAIN_TIER_ICONS = Object.freeze({
  'tier-summit': MountainCloudIcon,
  'tier-ridge': MountainRidgeIcon,
  'tier-foothill': MountainRoadIcon,
  'tier-coast': MountainCoastIcon,
});

/**
 * 4 Bespoke Signature SVG Icons (26–30px) for Premium Cinematic Navigation Dock V2
 * Unified 32×32 artboard, 1.55 stroke weight, rounded caps/joins, currentColor-first
 * so active Champagne Gold pills flip cleanly to Deep Navy without color clash.
 */
export const DockMountainSeaIcon = ({ size = 28, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`cnd-ico cnd-ico--horizon ${className}`.trim()}
    aria-hidden="true"
  >
    {/* Rising sun + subtle crown rays */}
    <g className="cnd-ico-sun">
      <circle cx="22.8" cy="8.4" r="2.6" stroke="currentColor" strokeWidth="1.55" />
      <path
        d="M22.8 3.6V4.6M27.6 8.4H26.6M26.2 5L25.5 5.7M19.4 5L20.1 5.7"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
    </g>
    {/* Layered coastal mountain range */}
    <path
      className="cnd-ico-peaks"
      d="M4.2 19.6L11.2 9.4L16.4 16.5L19.8 12.2L26.2 19.6"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Dual animated ocean waves */}
    <path
      className="cnd-ico-wave-a"
      d="M3.6 23.2C6.4 21.6 9.2 21.6 12 23.2C14.8 24.8 17.6 24.8 20.4 23.2C23.2 21.6 26 21.6 28.4 23.1"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
    />
    <path
      className="cnd-ico-wave-b"
      d="M5.6 26.8C8.2 25.4 10.8 25.4 13.4 26.8C16 28.2 18.6 28.2 21.2 26.8C23.4 25.6 25.2 25.6 26.8 26.4"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeOpacity="0.72"
    />
  </svg>
);

export const DockSixElementsIcon = ({ size = 28, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`cnd-ico cnd-ico--elements ${className}`.trim()}
    aria-hidden="true"
  >
    {/* 6-petal nature rosette representing Ocean, Forest, Mountains, Caves, Rivers, Waterfalls */}
    <g className="cnd-ico-rosette">
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 16 16)`}>
          <path
            className="cnd-ico-petal"
            d="M16 5.2C18.2 8.2 18.2 11.4 16 13.8C13.8 11.4 13.8 8.2 16 5.2Z"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
        </g>
      ))}
    </g>
    <circle cx="16" cy="16" r="2.2" fill="currentColor" className="cnd-ico-core" />
  </svg>
);

export const DockExhibitionFramesIcon = ({ size = 28, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`cnd-ico cnd-ico--exhibition ${className}`.trim()}
    aria-hidden="true"
  >
    {/* Back offset exhibition frame */}
    <g className="cnd-ico-frame-back">
      <rect
        x="8.2"
        y="5.2"
        width="18.6"
        height="14.6"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeOpacity="0.58"
      />
    </g>
    {/* Front fine-art landscape frame */}
    <g className="cnd-ico-frame-front">
      <rect
        x="5"
        y="10.2"
        width="18.8"
        height="15.2"
        rx="2.4"
        fill="var(--cnd-frame-fill, rgba(9, 22, 41, 0.9))"
        stroke="currentColor"
        strokeWidth="1.55"
      />
      <circle cx="10.4" cy="15.2" r="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M6.6 22.8L11.4 18.2L15.1 21.4L18.4 18.4L22.2 22.8"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);

export const DockSkipDoubleChevronIcon = ({ size = 26, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`cnd-ico cnd-ico--skip ${className}`.trim()}
    aria-hidden="true"
  >
    <path
      className="cnd-ico-chev-top"
      d="M9.5 10.2L16 16.4L22.5 10.2"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      className="cnd-ico-chev-bot"
      d="M9.5 16.8L16 23L22.5 16.8"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeOpacity="0.82"
    />
  </svg>
);

export const DOCK_V2_SCENE_ICONS = Object.freeze([
  DockMountainSeaIcon,
  DockSixElementsIcon,
  DockExhibitionFramesIcon,
]);
