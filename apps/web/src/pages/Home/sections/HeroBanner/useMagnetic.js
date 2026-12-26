import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * H04 / EF-12 — Universal Magnetic & Tactile CTA Interaction Hook (WEB-PERF-10)
 * - Mouse / Trackpad / Stylus: precision magnetic pull toward pointer (GSAP quickTo) + spring return.
 * - Touch: crisp tactile press scale/settle on pointerdown/pointerup/pointercancel
 *   WITHOUT shifting the hit target horizontally/vertically or delaying CTA clicks.
 * - Keyboard Focus: subtle focus-visible elevation feedback settling smoothly on blur.
 * - Hybrid devices: seamlessly handles live Mouse <-> Touch <-> Keyboard switching in one session.
 * - Respects `prefers-reduced-motion: reduce`.
 */
export function useMagnetic({ strength = 0.26, maxOffset = 9, disabled = false } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled || typeof window === 'undefined') return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.34, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.34, ease: 'power3.out' });
    let touchPressed = false;

    const settle = () => {
      touchPressed = false;
      gsap.to(el, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.45,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    const handleMove = (event) => {
      if (event.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const relX = event.clientX - (rect.left + rect.width / 2);
      const relY = event.clientY - (rect.top + rect.height / 2);
      const clampedX = Math.max(-maxOffset, Math.min(maxOffset, relX * strength));
      const clampedY = Math.max(-maxOffset, Math.min(maxOffset, relY * strength));
      xTo(clampedX);
      yTo(clampedY);
    };

    const handleDown = (event) => {
      if (event.pointerType !== 'touch') return;
      touchPressed = true;
      // Pure tactile compression keeps hit-target box centered under finger
      gsap.to(el, {
        scale: 0.965,
        y: 1.5,
        duration: 0.14,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const handleUpOrCancel = () => {
      if (touchPressed) {
        settle();
      }
    };

    const handleFocus = () => {
      if (typeof el.matches === 'function' && !el.matches(':focus-visible')) return;
      gsap.to(el, {
        y: -2,
        scale: 1.018,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const handleBlur = () => {
      settle();
    };

    el.addEventListener('pointermove', handleMove, { passive: true });
    el.addEventListener('pointerleave', settle, { passive: true });
    el.addEventListener('pointerdown', handleDown, { passive: true });
    el.addEventListener('pointerup', handleUpOrCancel, { passive: true });
    el.addEventListener('pointercancel', handleUpOrCancel, { passive: true });
    el.addEventListener('focus', handleFocus, { passive: true });
    el.addEventListener('blur', handleBlur, { passive: true });

    return () => {
      el.removeEventListener('pointermove', handleMove);
      el.removeEventListener('pointerleave', settle);
      el.removeEventListener('pointerdown', handleDown);
      el.removeEventListener('pointerup', handleUpOrCancel);
      el.removeEventListener('pointercancel', handleUpOrCancel);
      el.removeEventListener('focus', handleFocus);
      el.removeEventListener('blur', handleBlur);
      gsap.set(el, { clearProps: 'x,y,scale' });
    };
  }, [strength, maxOffset, disabled]);

  return ref;
}
