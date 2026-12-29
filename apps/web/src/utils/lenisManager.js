import Lenis from 'lenis';
import { lenisInstance, setActiveScroll } from './activeScroll';
export { getLenis } from './activeScroll';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getRenderingState, RENDERING_TIERS } from '../core/performance/AdaptiveRenderingEngine.js';

gsap.registerPlugin(ScrollTrigger);

let tickerCallback = null;
let scrollHandler = null;

/**
 * Initialize Lenis Smooth Scroll singleton and synchronize with GSAP ScrollTrigger.
 * Respects AdaptiveRenderingEngine: disabled on LITE tier or prefers-reduced-motion;
 * applies bounded lagSmoothing on BALANCED tier while preserving HIGH tier timelines.
 * @returns {Lenis|null}
 */
export function initSmoothScroll() {
  if (typeof window === 'undefined') return null;

  const rendering = getRenderingState();
  if (rendering.reducedMotion || !rendering.useSmoothScroll) {
    return null;
  }

  if (lenisInstance) {
    return lenisInstance;
  }

  setActiveScroll(new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.5,
    infinite: false,
  }));

  scrollHandler = () => {
    ScrollTrigger.update();
  };
  lenisInstance.on('scroll', scrollHandler);

  tickerCallback = (time) => {
    if (lenisInstance) {
      lenisInstance.raf(time * 1000);
    }
  };
  gsap.ticker.add(tickerCallback);
  if (rendering.tier === RENDERING_TIERS.BALANCED) {
    gsap.ticker.lagSmoothing(500, 33);
  } else {
    gsap.ticker.lagSmoothing(0);
  }

  return lenisInstance;
}

export function destroySmoothScroll() {
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }

  if (lenisInstance) {
    if (scrollHandler) {
      lenisInstance.off('scroll', scrollHandler);
      scrollHandler = null;
    }
    lenisInstance.destroy();
    setActiveScroll(null);
  }
}
