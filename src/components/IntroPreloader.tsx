import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const VIDEO_SRC = 'https://assets.mixkit.co/videos/preview/mixkit-clouds-and-blue-sky-2408-large.mp4';

interface Props {
  onComplete: () => void;
}

export function IntroPreloader({ onComplete }: Props) {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      // progress runs from 0.4s to 2.5s
      const p = Math.min(1, Math.max(0, (now - start - 400) / 2100));
      setProgress(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const t1 = window.setTimeout(() => setLeaving(true), 2600);
    const t2 = window.setTimeout(onComplete, 3450);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      document.body.style.overflow = prev;
    };
  }, [onComplete]);

  return (
    <motion.div
      role="status"
      aria-label="Loading Intrega Wings"
      className="fixed inset-0 z-[100] w-screen h-screen bg-[#0F1115] flex flex-col items-center justify-center overflow-hidden select-none"
      initial={{ y: 0 }}
      animate={{ y: leaving ? '-100%' : 0 }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
    >
      <motion.div
        className="flex flex-col items-center w-full px-4"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <div className="relative w-full max-w-[1200px] aspect-[1000/130]">
          {/* ambient glow */}
          <div
            aria-hidden
            className="absolute inset-x-[5%] inset-y-[-30%] blur-3xl opacity-40 animate-pulse"
            style={{ background: 'linear-gradient(90deg,#38bdf8,#fef3c7,#EAB308,#38bdf8)' }}
          />
          {/* video + animated sky fallback */}
          <div className="absolute inset-0 overflow-hidden">
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(100deg,#0ea5e9,#e0f2fe,#fde68a,#f8fafc,#38bdf8,#e0f2fe,#0ea5e9)',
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
          </div>
          {/* dark cover with letter-shaped holes */}
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 1000 130"
            preserveAspectRatio="none"
            aria-hidden
          >
            <defs>
              <mask id="intrega-text-mask">
                <rect width="1000" height="130" fill="white" />
                <text
                  x="500"
                  y="108"
                  textAnchor="middle"
                  fill="black"
                  textLength="960"
                  lengthAdjust="spacingAndGlyphs"
                  style={{ fontFamily: "'Inter','Plus Jakarta Sans',sans-serif", fontWeight: 900, fontSize: 124 }}
                >
                  INTREGA WINGS
                </text>
              </mask>
            </defs>
            <rect width="1000" height="130" fill="#0F1115" mask="url(#intrega-text-mask)" />
          </svg>
        </div>

        <p className="mt-8 text-xs tracking-[0.35em] text-neutral-400 uppercase text-center">
          {progress < 100 ? 'Preparing for takeoff...' : 'Global Aviation & Travel Portal'}
        </p>
        <div className="mt-5 flex items-center gap-4 w-full max-w-xs">
          <div className="h-px flex-1 bg-white/10 overflow-hidden">
            <div className="h-full bg-[#EAB308]" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-xs tabular-nums text-neutral-400 w-9 text-right">{progress}%</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
