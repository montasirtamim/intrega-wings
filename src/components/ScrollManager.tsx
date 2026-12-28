import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';

let activeLenis: Lenis | null = null;
let pauseLockCount = 0;

/**
 * Pause global Lenis smooth scrolling (ref-counted for nested drawers/modals).
 */
export function pauseLenis(): void {
  pauseLockCount += 1;
  activeLenis?.stop();
}

/**
 * Resume global Lenis smooth scrolling when all locks are released.
 */
export function resumeLenis(): void {
  pauseLockCount = Math.max(0, pauseLockCount - 1);
  if (pauseLockCount === 0) {
    activeLenis?.start();
  }
}

/**
 * Integrates Lenis inertia-based smooth scrolling across all routes,
 * scrolls to top on route transitions, and smoothly scrolls to `#hash` anchors.
 */
export const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      lerp: 0.08,
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
    });

    lenisRef.current = lenis;
    activeLenis = lenis;
    if (pauseLockCount > 0) {
      lenis.stop();
    }

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      if (activeLenis === lenis) {
        activeLenis = null;
      }
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;

    if (hash) {
      const targetId = hash.replace('#', '');
      const attemptScroll = () => {
        const el = document.getElementById(targetId);
        if (el) {
          if (lenis) {
            lenis.scrollTo(el, { offset: -84, duration: 1.1 });
          } else {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return true;
        }
        return false;
      };

      if (!attemptScroll()) {
        const timer = window.setTimeout(attemptScroll, 120);
        return () => window.clearTimeout(timer);
      }
      return;
    }

    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [pathname, hash]);

  return null;
};
