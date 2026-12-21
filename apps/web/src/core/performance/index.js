export {
  RENDERING_TIERS,
  probeWebGLCapability,
  reassessWebGLCapability,
  computeOptimalCanvasSize,
  detectDeviceSignals,
  classifyRenderingTier,
  buildTierCapabilities,
  getRenderingState,
  subscribeRenderingTier,
  requestSafeDowngrade,
  requestSafeRecovery,
  startFpsHealthMonitor,
  useRenderingTier,
} from './AdaptiveRenderingEngine.js';

export {
  CINEMATIC_PROFILES,
  getResponsiveCinematicProfile,
  useResponsiveCinematicProfile,
} from './ResponsiveCinematicContract.js';

export {
  RENDERER_KINDS,
  DEFAULT_RENDERER_ORDER,
  resolveUniversalRenderer,
  createRendererFailoverController,
  useUniversalRenderer,
} from './UniversalRendererContract.js';
export {
  INPUT_MODES,
  detectInputCapabilities,
  getUniversalInputState,
  reportInputMode,
  subscribeUniversalInput,
  useUniversalInput,
  resetUniversalInputForTest,
  getNormalizedPointerCoords,
  bindScrollDrivenParallax,
} from './UniversalInputContract.js';

export {
  READINESS_STATES,
  ROUTE_READINESS_MANIFESTS,
  resolveRouteFamily,
  getRouteManifest,
  createReadinessTracker,
  useCriticalReadiness,
} from './CriticalResourceReadiness.js';

export {
  getMaxConcurrentWebGLContexts,
  acquireWebGLSlot,
  releaseWebGLSlot,
  getActiveWebGLCount,
  createManagedRafLoop,
  cleanupDetachedRouteAnimations,
} from './AnimationLifecycleManager.js';

export {
  PRELOAD_STATUS,
  preloadScene,
  getPreloadStatus,
} from './ProgressiveScenePreloader.js';

export {
  importWithRetry,
  lazyWithRetry,
  isChunkOrPreloadError,
  tryGuardedStaleChunkReload,
  registerStaleChunkRecovery,
} from './lazyWithRetry.js';
export { ensureLocaleFonts } from './localeFontLoader.js';
export { default as SmartLoadingShell } from './SmartLoadingShell.jsx';
export { default as SectionErrorBoundary } from './SectionErrorBoundary.jsx';
export { default as ViewportSceneController, SCENE_LIFECYCLE } from './ViewportSceneController.jsx';
export {
  MEDIA_PRESETS,
  RESPONSIVE_MEDIA_VARIANTS,
  getResponsiveMediaDescriptor,
  buildResponsiveSrcSet,
  selectVariantForViewport,
  getResponsiveImageProps,
  releaseResponsiveImageListeners,
} from './responsiveMedia.js';
export { default as ResponsiveImage } from './ResponsiveImage.jsx';
