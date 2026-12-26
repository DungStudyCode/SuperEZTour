import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getResponsiveImageProps } from './responsiveMedia.js';
import {
  moneyText,
  getCurrencyStatus,
  subscribeCurrencyLoaded,
} from '../../features/commerce/displayCurrency.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, '../../..');
const SRC_ROOT = path.join(WEB_ROOT, 'src');
const PUBLIC_ROOT = path.join(WEB_ROOT, 'public');

function readRel(relPath) {
  return fs.readFileSync(path.join(WEB_ROOT, relPath), 'utf8');
}

function walkSourceFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSourceFiles(full, out);
    } else if (/\.(js|jsx)$/.test(entry.name) && !entry.name.endsWith('.test.js')) {
      out.push(full);
    }
  }
  return out;
}

test('GOV-01: Zero static Three.js imports in app shell or route entry modules', () => {
  const protectedFiles = [
    'src/main.jsx',
    'src/App.jsx',
    'src/pages/Home/HomeRoute.jsx',
    'src/pages/Home/Home.jsx',
    'src/pages/Home/sections/HeroBanner/HeroBanner.jsx',
    'src/pages/Home/sections/HeroBanner/HeroCanvas2DStage.jsx',
    'src/pages/Home/sections/SignatureJourneys/SignatureJourneys.jsx',
    'src/pages/Home/sections/SignatureJourneys/SignaturePhotoCanvas2D.jsx',
    'src/features/destinations/DestinationPage.jsx',
    'src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx',
    'src/features/destinations/components/Hanoi/HanoiExperiencePage.jsx',
    'src/features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage.jsx',
    'src/features/destinations/components/PhuQuoc/PhuQuocLivingIslandScene.jsx',
    'src/features/destinations/components/PhuQuoc/SignatureIslandPostcards.jsx',
    'src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.jsx',
    'src/features/destinations/components/PhuQuoc/PhuQuocIslandUniverseScene.jsx',
    'src/features/destinations/components/PhuQuoc/LivingIslandMap.jsx',
    'src/features/destinations/components/PhuQuoc/WorldExperienceStage.jsx',
    'src/features/destinations/components/PhuQuoc/NorthernIslandWorld.jsx',
    'src/features/destinations/components/PhuQuoc/PhuQuocCommerceGateway.jsx',
  ];

  for (const rel of protectedFiles) {
    const code = readRel(rel);
    assert.doesNotMatch(
      code,
      /import\s+[\s\S]*?from\s+['"]three['"]/,
      `Static import of "three" is forbidden in ${rel}`
    );
  }
});

test('GOV-02: Da Nang & Hanoi Discovery mount downstream scenes via ViewportSceneController (zero eager mount)', () => {
  const daNang = readRel('src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx');
  const hanoi = readRel('src/features/destinations/components/Hanoi/HanoiExperiencePage.jsx');

  const daNangControllers = (daNang.match(/<ViewportSceneController/g) || []).length;
  const hanoiControllers = (hanoi.match(/<ViewportSceneController/g) || []).length;

  assert.ok(daNangControllers >= 8, `Expected >= 8 ViewportSceneController wrappers in DaNangDiscoveryPage, got ${daNangControllers}`);
  assert.ok(hanoiControllers >= 10, `Expected >= 10 ViewportSceneController wrappers in HanoiExperiencePage, got ${hanoiControllers}`);
  assert.match(daNang, /lazyWithRetry/);
  assert.match(hanoi, /lazyWithRetry/);
});

test('GOV-03: Single Lenis instance enforced (new Lenis allowed ONLY in lenisManager.js)', () => {
  const files = walkSourceFiles(SRC_ROOT);
  const offenders = [];
  for (const file of files) {
    const rel = path.relative(WEB_ROOT, file).replace(/\\/g, '/');
    if (rel === 'src/utils/lenisManager.js') continue;
    const code = fs.readFileSync(file, 'utf8');
    if (/new\s+Lenis\s*\(/.test(code)) {
      offenders.push(rel);
    }
  }
  assert.deepEqual(offenders, [], `Duplicate Lenis instantiation detected in: ${offenders.join(', ')}`);
});

test('GOV-04: Atmospheric canvases use createManagedRafLoop (0/sec offscreen rAF guarantee)', () => {
  const canvases = [
    'src/pages/Home/sections/HeroBanner/HeroCanvas2DStage.jsx',
    'src/pages/Home/sections/SignatureJourneys/SignaturePhotoCanvas2D.jsx',
    'src/features/destinations/components/ClimateExplorer/ClimateAtmosphereCanvas.jsx',
    'src/features/destinations/components/NatureLandscapes/NatureOceanShaderCanvas.jsx',
    'src/features/destinations/components/BrandEnding/SharedSignatureBrandEnding.jsx',
    'src/features/destinations/components/PhuQuoc/PhuQuocLivingIslandScene.jsx',
    'src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.jsx',
    'src/features/destinations/components/PhuQuoc/LivingIslandMap.jsx',
    'src/features/destinations/components/PhuQuoc/WorldExperienceStage.jsx',
    'src/features/destinations/components/PhuQuoc/NorthernIslandWorld.jsx',
  ];
  for (const rel of canvases) {
    const code = readRel(rel);
    assert.match(code, /createManagedRafLoop/, `${rel} must use createManagedRafLoop`);
  }
});

test('GOV-05: Brand assets & index.html obey critical-path weight and non-blocking font rules', () => {
  const faviconBytes = fs.statSync(path.join(PUBLIC_ROOT, 'favicon.png')).size;
  const mascotBytes = fs.statSync(path.join(PUBLIC_ROOT, 'assets/brand/mascot-navbar.webp')).size;
  assert.ok(faviconBytes < 10 * 1024, `favicon.png must be < 10 KB, got ${faviconBytes} bytes`);
  assert.ok(mascotBytes < 15 * 1024, `mascot-navbar.webp must be < 15 KB, got ${mascotBytes} bytes`);

  const html = readRel('index.html');
  assert.doesNotMatch(html, /href=["']\/logo\.png/, 'index.html must not use 741 KB /logo.png as favicon');
  assert.doesNotMatch(
    html,
    /<link[^>]+fonts\.googleapis\.com\/css2[^>]+rel=["']stylesheet["']/,
    'index.html must not include render-blocking Google Fonts stylesheet'
  );
});

test('GOV-06: Da Nang AirplanePortalScene uses local DA_NANG_MEDIA_REGISTRY assets (zero Unsplash URLs)', () => {
  const portal = readRel('src/features/destinations/components/AirplanePortal/AirplanePortalScene.jsx');
  assert.doesNotMatch(portal, /images\.unsplash\.com/, 'AirplanePortalScene must not hardcode external Unsplash URLs');
});

test('GOV-07: Responsive media props avoid Blink-leaking HTML sizes media queries while keeping density srcSet & dimensions', () => {
  const heroProps = getResponsiveImageProps('/assets/brand/brand-banner.webp', {
    preset: 'hero',
    priority: true,
  });
  assert.equal(heroProps.sizes, undefined, 'Must not emit HTML sizes attribute that triggers Blink ViewportChangeListener leak');
  assert.equal(heroProps.fetchpriority, 'high');
  assert.ok(heroProps.width > 0 && heroProps.height > 0);

  const cardProps = getResponsiveImageProps('/assets/home/product-collection/home-service-private-tour.webp', {
    preset: 'thumbnail',
    priority: false,
  });
  assert.equal(cardProps.sizes, undefined);
  assert.match(cardProps.srcSet || '', /1x.*2x/);
  assert.equal(cardProps.loading, 'lazy');
});

test('GOV-08: Non-blocking displayCurrency never fabricates exchange rates before policy loads', () => {
  assert.ok(['idle', 'loading', 'ready', 'unavailable'].includes(getCurrencyStatus()));
  // Before policy loads (policy === null), KRW price requested in VI retains canonical KRW denomination (zero fabricated rate)
  const formatted = moneyText(390000, 'KRW', 'vi', 1);
  assert.match(formatted, /390/);
  const unsub = subscribeCurrencyLoaded(() => {});
  assert.equal(typeof unsub, 'function');
  unsub();
});

test('GOV-09: All WebGL stages integrate UniversalRendererContract failover without mobile/non-WebGL kill-switches', () => {
  const heroBanner = readRel('src/pages/Home/sections/HeroBanner/HeroBanner.jsx');
  const sigJourneys = readRel('src/pages/Home/sections/SignatureJourneys/SignatureJourneys.jsx');
  const natureOcean = readRel('src/features/destinations/components/NatureLandscapes/NatureOceanShaderCanvas.jsx');

  for (const [name, code] of [
    ['HeroBanner', heroBanner],
    ['SignatureJourneys', sigJourneys],
    ['NatureOceanShaderCanvas', natureOcean],
  ]) {
    assert.match(code, /useUniversalRenderer/, `${name} must use useUniversalRenderer`);
  }

  const heroWebgl = readRel('src/pages/Home/sections/HeroBanner/HeroWebGLStage.jsx');
  const sigWebgl = readRel('src/pages/Home/sections/SignatureJourneys/SignaturePhotoWebGL.jsx');
  assert.match(heroWebgl, /webglcontextlost/);
  assert.match(heroWebgl, /onFailover/);
  assert.match(sigWebgl, /webglcontextlost/);
  assert.match(sigWebgl, /onFailover/);
  assert.match(natureOcean, /webglcontextlost/);
  assert.match(natureOcean, /reportFailover/);
});

test('GOV-10: Universal Touch & Input Parity forbids coarse-pointer/width input kill-switches and enforces pointercancel cleanup', () => {
  const useMag = readRel('src/pages/Home/sections/HeroBanner/useMagnetic.js');
  const prodColl = readRel('src/pages/Home/sections/ProductCollection/ProductCollection.jsx');
  const cabin = readRel('src/features/destinations/components/AirplanePortal/AirplanePortalScene.jsx');
  const living = readRel('src/features/destinations/components/PhuQuoc/PhuQuocLivingIslandScene.jsx');
  const dock = readRel('src/features/destinations/components/NatureLandscapes/CinematicNavigationDock.jsx');
  const ppc = readRel('src/features/commerce/components/PremiumProductCard.jsx');
  const scc = readRel('src/features/commerce/product-detail/private-tour/SignatureConciergeCta.jsx');

  assert.doesNotMatch(useMag, /if\s*\(\s*coarse/, 'useMagnetic must not disable touch feedback via coarse pointer early return');
  assert.match(useMag, /pointercancel/);
  assert.match(useMag, /focus/);

  assert.doesNotMatch(prodColl, /min-width:\s*768px/, 'ProductCollection must not gate tilt/sheen on viewport width');
  assert.match(prodColl, /onPointerCancel/);

  assert.doesNotMatch(cabin, /if\s*\(\s*window\.innerWidth\s*<=\s*768\s*\)\s*return/, 'AirplanePortalScene must not gate cabin parallax on viewport width');
  assert.doesNotMatch(living, /window\.innerWidth\s*<\s*1024/, 'PhuQuocLivingIslandScene must not gate foliage parallax on viewport width');

  assert.doesNotMatch(dock, /canHoverPreview\s*=\s*viewportMode\s*===\s*['"]desktop['"]/, 'CinematicNavigationDock preview must not be desktop-only');
  assert.match(dock, /onPointerCancel/);

  assert.match(ppc, /onPointerCancel/);
  assert.match(ppc, /data-input-active|dataset\.inputActive/);

  assert.match(scc, /onPointerCancel/);
  assert.match(scc, /--scc-spot-x/);

  const pqGw = readRel('src/features/destinations/components/PhuQuoc/PhuQuocCommerceGateway.jsx');
  assert.match(pqGw, /onPointerCancel/);
  assert.match(pqGw, /data-input-active/);
});

test('GOV-11: Permanent ban on viewport & hardware-tier animation kill-switches across Discovery & Engine', () => {
  const engine = readRel('src/core/performance/AdaptiveRenderingEngine.js');
  assert.match(engine, /requestSafeRecovery/, 'AdaptiveRenderingEngine must support bidirectional FPS recovery');
  assert.match(engine, /reassessWebGLCapability/, 'AdaptiveRenderingEngine must reassess WebGL instead of permanent negative cache');
  assert.match(engine, /canUseAtmosphericCanvas\s*=\s*!reducedMotion/, 'Atmospheric 2D canvas must only be disabled by prefers-reduced-motion');
  assert.match(engine, /useSmoothScroll\s*=\s*!reducedMotion/, 'Smooth scroll must only be disabled by prefers-reduced-motion');

  const protectedScenes = [
    'src/features/destinations/components/DaNang/DestinationFilm/DaNangDestinationFilm.jsx',
    'src/features/destinations/components/ClimateExplorer/SignatureClimateExplorer.jsx',
    'src/features/destinations/components/NatureLandscapes/SignatureNatureLandscapes.jsx',
    'src/features/destinations/components/IconicAttractions/SignatureIconicAttractions.jsx',
    'src/features/destinations/components/CulinaryJourney/SignatureCulinaryJourney.jsx',
    'src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.jsx',
    'src/features/destinations/components/PhuQuoc/PhuQuocIslandUniverseScene.jsx',
    'src/features/destinations/components/PhuQuoc/LivingIslandMap.jsx',
    'src/features/destinations/components/PhuQuoc/WorldExperienceStage.jsx',
    'src/features/destinations/components/PhuQuoc/NorthernIslandWorld.jsx',
    'src/features/destinations/components/PhuQuoc/PhuQuocCommerceGateway.jsx',
    'src/features/destinations/components/PhuQuoc/SignatureIslandPostcards.jsx',
  ];

  for (const rel of protectedScenes) {
    const code = readRel(rel);
    assert.doesNotMatch(
      code,
      /max-width:\s*1024px.*FLOW|FLOW_MEDIA_QUERY\s*=\s*['"][^'"]*max-width:\s*(1024|767)px/,
      `Viewport flow kill-switch forbidden in ${rel}`
    );
    assert.doesNotMatch(
      code,
      /const\s+useStaticMode\s*=\s*[^;\n]*isLite/,
      `Hardware-tier LITE static kill-switch forbidden in ${rel}`
    );
  }

  // WEB-PERF-11-FINAL: Permanent regression guards for EF-04 mobile mascot bubble & EF-17 vertical step connector
  const floatingCss = readRel('src/components/layout/FloatingActions/FloatingActions.css');
  assert.doesNotMatch(
    floatingCss,
    /\.seza-speech-bubble\s*\{[^}]*display:\s*none/,
    'EF-04: FloatingActions mobile speech bubble must not be hidden with display: none'
  );
  const servicesCss = readRel('src/pages/Home/sections/PremiumServices/PremiumServices.css');
  assert.doesNotMatch(
    servicesCss,
    /\.how-it-works-steps::before\s*\{[^}]*display:\s*none/,
    'EF-17: PremiumServices mobile vertical connecting line must not be hidden with display: none'
  );
});

test('GOV-12: Lifecycle cleanup & timeline preservation enforced across routes, resizes, and renderer failovers', () => {
  const app = readRel('src/App.jsx');
  assert.match(app, /cleanupDetachedRouteAnimations/, 'App.jsx must sweep detached route animations on navigation');
  assert.match(app, /startFpsHealthMonitor/, 'App.jsx must start the bidirectional FPS health monitor');

  const responsiveContract = readRel('src/core/performance/ResponsiveCinematicContract.js');
  assert.match(responsiveContract, /useStaticFallback:\s*(isReduced|Boolean\(reducedMotion\)|reducedMotion)/);
  assert.match(responsiveContract, /prev\.profile\s*===\s*next\.profile/, 'Resize listener must avoid resetting timelines within same profile bucket');

  const rendererContract = readRel('src/core/performance/UniversalRendererContract.js');
  assert.match(rendererContract, /savedProgressRef/, 'UniversalRendererContract must preserve progress snapshots across failover');
  assert.match(rendererContract, /cooldownMs/, 'UniversalRendererContract must enforce hysteresis cooldown');
});
