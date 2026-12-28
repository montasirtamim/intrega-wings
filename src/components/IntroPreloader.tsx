import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plane } from 'lucide-react';
import { pauseLenis, resumeLenis } from './ScrollManager';

interface IntroPreloaderProps {
  onComplete: () => void;
}

const WORDMARK = 'INTREGA WINGS';
const REVEAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EXIT_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

const letterContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.035,
      delayChildren: 0.08,
    },
  },
};

const letterVariants = {
  hidden: {
    opacity: 0,
    y: 18,
    filter: 'blur(4px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.75,
      ease: REVEAL_EASE,
    },
  },
};

export const IntroPreloader: React.FC<IntroPreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    pauseLenis();

    const durationMs = 1750;
    const startTime = performance.now();
    let rafId = 0;
    let exitTimer = 0;

    // Smooth ease-out-expo interpolation for 00% -> 100% progress
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        exitTimer = window.setTimeout(() => {
          setExiting(true);
        }, 160);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      document.body.style.overflow = prevOverflow;
      resumeLenis();
    };
  }, [onComplete]);

  const paddedProgress = String(progress).padStart(2, '0');

  return (
    <motion.div
      aria-label="Loading Intrega Wings"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
      animate={
        exiting
          ? { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.98 }
          : { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
      }
      transition={{ duration: 0.65, ease: EXIT_EASE }}
      onAnimationComplete={() => {
        if (exiting) {
          onComplete();
        }
      }}
      className="fixed inset-0 z-[100] bg-[#141517] text-[#F4F3EF] flex flex-col items-center justify-center px-6 select-none will-change-transform"
    >
      {/* Subtle Architectural Corner Metadata */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: exiting ? 0 : 0.7, y: 0 }}
        transition={{ duration: 0.6, ease: REVEAL_EASE }}
        className="absolute top-7 inset-x-6 sm:inset-x-10 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.24em] text-neutral-400"
      >
        <span>International Air Agency</span>
        <span className="tabular-nums">EST. DAC &middot; GLOBAL</span>
      </motion.div>

      {/* Center Kinetic Wordmark */}
      <div className="w-full max-w-2xl text-center">
        <motion.div
          initial={{ letterSpacing: '0.38em', opacity: 0.9 }}
          animate={{ letterSpacing: '0.18em', opacity: 1 }}
          transition={{ duration: 1.35, ease: REVEAL_EASE }}
          className="inline-block"
        >
          <motion.h1
            variants={letterContainerVariants}
            initial="hidden"
            animate="visible"
            className="font-serif text-2xl sm:text-4xl md:text-5xl font-medium text-[#F4F3EF] whitespace-nowrap"
          >
            {WORDMARK.split('').map((char, idx) => (
              <motion.span
                key={`${char}-${idx}`}
                variants={letterVariants}
                className="inline-block will-change-transform"
              >
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            ))}
          </motion.h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.45, ease: REVEAL_EASE }}
          className="mt-4 text-[11px] uppercase tracking-[0.28em] text-neutral-400"
        >
          Direct Corridors &middot; Curated Expeditions
        </motion.p>

        {/* Hairline Airplane Contrail & Smooth Progress Bar */}
        <div className="mt-10 mx-auto w-full max-w-sm">
          <div className="relative h-px w-full bg-neutral-800">
            <div
              className="absolute inset-y-0 left-0 bg-[#F4F3EF] will-change-transform"
              style={{ width: `${progress}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 text-[#F4F3EF] will-change-transform"
              style={{ left: `${progress}%` }}
            >
              <Plane className="w-3.5 h-3.5 rotate-45 fill-current" strokeWidth={1.5} />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-[11px] font-mono tracking-[0.2em] text-neutral-400 tabular-nums">
            <span>{progress < 100 ? 'CLEARED FOR DEPARTURE' : 'BOARDING'}</span>
            <span className="text-[#F4F3EF] font-semibold">{paddedProgress}%</span>
          </div>
        </div>
      </div>

      {/* Subtle Bottom Hairline */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: exiting ? 0 : 0.45 }}
        transition={{ duration: 0.5 }}
        className="absolute bottom-7 text-[10px] font-mono uppercase tracking-[0.24em] text-neutral-500"
      >
        DAC &middot; DXB &middot; SIN &middot; LHR &middot; HND
      </motion.div>
    </motion.div>
  );
};
