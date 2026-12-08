import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const VIDEO_SRC = 'https://videos.pexels.com/video-files/3129752/3129752-hd_1920_1080_30fps.mp4';
const BRAND_CHARS = 'INTREGA WINGS'.split('');

interface IntroPreloaderProps {
  onStartExit?: () => void;
  onComplete: () => void;
}

const wordContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
    },
  },
};

const charVariants = {
  hidden: {
    y: 80,
    opacity: 0,
    rotateX: 45,
    scale: 0.85,
  },
  visible: {
    y: 0,
    opacity: 1,
    rotateX: 0,
    scale: 1,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export function IntroPreloader({ onStartExit, onComplete }: IntroPreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      // Smoothly advance 00% -> 100% between 0.25s and 2.65s
      const p = Math.min(1, Math.max(0, (now - start - 250) / 2400));
      setProgress(Math.round(p * 100));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const exitTimer = window.setTimeout(() => {
      setLeaving(true);
      onStartExit?.();
    }, 2800);

    // Safety fallback in case reduced-motion or tab backgrounding skips animation callback
    const safetyTimer = window.setTimeout(() => {
      onComplete();
    }, 3850);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.clearTimeout(safetyTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [onComplete, onStartExit]);

  const formattedProgress = `${String(progress).padStart(2, '0')}%`;

  return (
    <motion.div
      role="status"
      aria-label="Loading Intrega Wings"
      className="fixed inset-0 z-[100] w-screen h-screen bg-[#0B0D11] flex flex-col items-center justify-center overflow-hidden select-none"
      initial={{ opacity: 1 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => {
        if (leaving) {
          onComplete();
        }
      }}
    >
      {/* Breathing Radial Ambient Light Pulse */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute w-[min(92vw,960px)] h-[min(46vw,440px)] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(56,189,248,0.42) 0%, rgba(234,179,8,0.22) 48%, rgba(11,13,17,0) 75%)',
        }}
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.25, 0.45, 0.25],
        }}
        transition={{
          duration: 3.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Minimalist Airplane & Contrail Fly-By (0.8s -> 2.2s) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center z-10"
        initial={{ x: '-20vw', y: '15vh', opacity: 0 }}
        animate={{
          x: ['-20vw', '120vw'],
          y: ['15vh', '-15vh'],
          opacity: [0, 1, 1, 0],
        }}
        transition={{
          delay: 0.8,
          duration: 1.4,
          ease: [0.22, 1, 0.36, 1],
          times: [0, 0.12, 0.85, 1],
        }}
      >
        <div className="relative flex items-center -rotate-12">
          {/* Fading White Contrail */}
          <div className="w-44 sm:w-72 h-[1.5px] bg-gradient-to-l from-white/85 via-sky-200/40 to-transparent blur-[0.5px]" />
          {/* Sleek Minimalist Aircraft Silhouette */}
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-5 h-5 sm:w-6 sm:h-6 text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.85)] -ml-1 rotate-90"
          >
            <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
          </svg>
        </div>
      </motion.div>

      {/* Center Kinetic Typography + Zoom-Through Portal Exit */}
      <motion.div
        className="relative z-20 flex flex-col items-center justify-center w-full px-4"
        animate={{
          scale: leaving ? 18 : 1,
        }}
        transition={{
          duration: 0.8,
          ease: [0.76, 0, 0.24, 1],
        }}
      >
        {/* Video-Inside-Text Knockout Container */}
        <div
          className="relative inline-flex items-center justify-center overflow-hidden px-3 py-2"
          style={{
            isolation: 'isolate',
            mixBlendMode: 'lighten',
          }}
        >
          {/* Underlying Moving Video + Animated Sky Fallback (scales 1.0 -> 1.18) */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 overflow-hidden"
            initial={{ scale: 1 }}
            animate={{ scale: 1.18 }}
            transition={{
              delay: 0.9,
              duration: 1.9,
              ease: 'easeOut',
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(100deg,#0284c7,#bae6fd,#fde68a,#f8fafc,#38bdf8,#e0f2fe,#0284c7)',
                backgroundSize: '300% 100%',
                animation: 'introSky 4s linear infinite',
              }}
            />
            <video
              className="absolute inset-0 w-full h-full object-cover"
              src={VIDEO_SRC}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
            />
          </motion.div>

          {/* Diagonal Glossy Light-Sweep Shimmer at 1.4s */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-[-20%] w-1/3 z-[5]"
            style={{
              background:
                'linear-gradient(110deg, transparent 20%, rgba(255,255,255,0.75) 50%, transparent 80%)',
              transform: 'skewX(-18deg)',
            }}
            initial={{ x: '-160%', opacity: 0 }}
            animate={{ x: '420%', opacity: [0, 0.9, 0] }}
            transition={{
              delay: 1.4,
              duration: 0.75,
              ease: 'easeInOut',
            }}
          />

          {/* Knockout Layer: Solid Black BG + Pure White Staggered Letters */}
          <div
            className="relative z-10 bg-black px-2 py-1"
            style={{ mixBlendMode: 'multiply' }}
          >
            <motion.h1
              className="font-black uppercase leading-none whitespace-nowrap text-[clamp(2.1rem,8.2vw,7.75rem)] md:text-8xl lg:text-9xl text-white"
              style={{ perspective: 1000 }}
              variants={wordContainerVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.span
                className="inline-flex items-center"
                initial={{ letterSpacing: '0em' }}
                animate={{ letterSpacing: '0.06em' }}
                transition={{ delay: 0.9, duration: 1.7, ease: [0.22, 1, 0.36, 1] }}
              >
                {BRAND_CHARS.map((char, idx) => (
                  <motion.span
                    key={`${char}-${idx}`}
                    variants={charVariants}
                    className="inline-block will-change-transform"
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </motion.span>
                ))}
              </motion.span>
            </motion.h1>
          </div>
        </div>
      </motion.div>

      {/* Subtext & Telemetry Progress Bar (fades during portal exit) */}
      <motion.div
        className="relative z-20 mt-6 flex flex-col items-center w-full max-w-xs px-4"
        animate={{ opacity: leaving ? 0 : 1, y: leaving ? 12 : 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <div className="overflow-hidden">
          <motion.p
            className="text-[10px] sm:text-xs tracking-[0.35em] text-neutral-400 uppercase text-center"
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ delay: 0.55, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            Global Aviation &amp; Travel Portal
          </motion.p>
        </div>

        <motion.div
          className="mt-5 flex items-center gap-3.5 w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          <div className="h-[2px] flex-1 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-400 via-[#EAB308] to-amber-200 shadow-[0_0_12px_rgba(234,179,8,0.65)] transition-[width] duration-75 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs font-medium tabular-nums text-neutral-300 w-10 text-right">
            {formattedProgress}
          </span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
