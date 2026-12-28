import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { pauseLenis, resumeLenis } from './ScrollManager';

interface IntroPreloaderProps {
  onComplete: () => void;
}

const REVEAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EXIT_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

export const IntroPreloader: React.FC<IntroPreloaderProps> = ({ onComplete }) => {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      try {
        sessionStorage.setItem('iw_intro_seen', '1');
      } catch {
        // ignore storage errors
      }
      onComplete();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    pauseLenis();

    // ~0.72s reveal + brief hold before 0.52s curtain lift (1.24s total runtime)
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 720);

    return () => {
      window.clearTimeout(exitTimer);
      document.body.style.overflow = prevOverflow;
      resumeLenis();
    };
  }, [onComplete]);

  return (
    <motion.div
      aria-label="Intrega Wings"
      initial={{ y: '0%' }}
      animate={{ y: exiting ? '-100%' : '0%' }}
      transition={{ duration: 0.52, ease: EXIT_EASE }}
      onAnimationComplete={() => {
        if (exiting) {
          try {
            sessionStorage.setItem('iw_intro_seen', '1');
          } catch {
            // ignore storage errors
          }
          onComplete();
        }
      }}
      className="fixed inset-0 z-[100] bg-[#F6F5F0] text-[#141517] dark:bg-[#141517] dark:text-[#F4F3EF] flex items-center justify-center px-6 select-none"
    >
      <div className="w-full max-w-[260px] flex flex-col items-center text-center">
        {/* Masked Wordmark */}
        <div className="overflow-hidden pb-3">
          <motion.span
            initial={{ y: '100%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 0.55, ease: REVEAL_EASE }}
            className="block text-sm sm:text-base font-medium uppercase tracking-[0.26em] whitespace-nowrap"
          >
            INTREGA WINGS
          </motion.span>
        </div>

        {/* Center-Outward 1px Hairline Rule */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.45, ease: REVEAL_EASE }}
          className="w-full h-px bg-[#141517] dark:bg-[#F4F3EF] origin-center"
        />

        {/* Subtle Micro-Metadata */}
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.55 }}
          transition={{ duration: 0.4, delay: 0.18, ease: REVEAL_EASE }}
          className="mt-3 text-[10px] uppercase tracking-[0.22em] whitespace-nowrap"
        >
          DAC &middot; International Air Agency
        </motion.span>
      </div>
    </motion.div>
  );
};
