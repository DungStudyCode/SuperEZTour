// Shared UI can inspect the active scroller without loading Lenis or GSAP.
export let lenisInstance = null;

export function setActiveScroll(instance) {
  lenisInstance = instance;
}

export function getLenis() {
  return lenisInstance;
}
