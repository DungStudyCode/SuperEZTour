import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * H04 — Magnetic Cursor Interaction Hook (GSAP quickTo)
 * Gently attracts CTA / navigation buttons toward the cursor and springs back smoothly on leave.
 * Automatically disabled on touch devices and prefers-reduced-motion.
 */
export function useMagnetic({ strength = 0.26, maxOffset = 9, disabled = false } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled || typeof window === 'undefined') return undefined;

    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (coarse || reduced) return undefined;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.34, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.34, ease: 'power3.out' });

    const handleMove = (event) => {
      const rect = el.getBoundingClientRect();
      const relX = event.clientX - (rect.left + rect.width / 2);
      const relY = event.clientY - (rect.top + rect.height / 2);
      const clampedX = Math.max(-maxOffset, Math.min(maxOffset, relX * strength));
      const clampedY = Math.max(-maxOffset, Math.min(maxOffset, relY * strength));
      xTo(clampedX);
      yTo(clampedY);
    };

    const handleLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    el.addEventListener('pointermove', handleMove);
    el.addEventListener('pointerleave', handleLeave);

    return () => {
      el.removeEventListener('pointermove', handleMove);
      el.removeEventListener('pointerleave', handleLeave);
      gsap.set(el, { clearProps: 'x,y' });
    };
  }, [strength, maxOffset, disabled]);

  return ref;
}
