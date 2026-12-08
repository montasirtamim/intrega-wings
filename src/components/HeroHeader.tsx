import React from 'react';
import { motion } from 'framer-motion';

export const HeroHeader: React.FC = () => {
  const handleBookNowClick = () => {
    const searchSection = document.getElementById('flights');
    if (searchSection) {
      searchSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    const originInput = document.getElementById('flight-origin-input');
    if (originInput) {
      window.setTimeout(() => originInput.focus({ preventScroll: true }), 420);
    }
  };

  return (
    <section
      id="top"
      className="relative min-h-[520px] md:min-h-[580px] w-full overflow-hidden flex items-center pt-14 pb-24 md:pb-32"
    >
      {/* Full-Bleed Twilight Skyline Background */}
      <img
        src={`${import.meta.env.BASE_URL}images/hero-skyline.jpg`}
        alt="Twilight international metropolis skyline"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Directional Dark Gradient Scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/30 to-transparent"
      />

      {/* Unified Site Container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xl"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/80 mb-3">
            Intrega Wings &middot; International Air Agency
          </p>

          <h1 className="font-sans text-3xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight leading-[1.08]">
            Your next international departure, simplified.
          </h1>

          <p className="mt-4 text-sm sm:text-base text-white/90 tabular-nums">
            Fares starting from BDT 34,500* &middot; Dhaka, Chattogram &amp; global hubs
          </p>

          <div className="mt-7">
            <motion.button
              type="button"
              whileTap={{ scale: 0.99 }}
              onClick={handleBookNowClick}
              className="bg-white text-slate-900 hover:bg-slate-100 rounded-full px-7 py-3 text-sm font-semibold transition-colors cursor-pointer shadow-sm"
            >
              Book now
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
