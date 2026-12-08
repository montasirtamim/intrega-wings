import React from 'react';
import { motion } from 'framer-motion';
import { Award, Compass, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AviationGlobe3D } from './AviationGlobe3D';

export const HeroHeader: React.FC = () => {
  const { theme } = useApp();

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#F6F5F0] dark:bg-[#141413] text-[#141413] dark:text-[#F2F0E9] pt-10 pb-28 sm:pt-14 sm:pb-36 border-b border-[#E2DFD7] dark:border-[#2B2A27] transition-colors duration-300"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Editorial Headline & Trust Copy */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] text-[#1D4ED8] dark:text-[#3B82F6] text-[11px] font-semibold tracking-[0.2em] uppercase mb-6"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8] dark:bg-[#3B82F6]" />
              <span>Flagship Carrier &bull; Accredited Air Agency</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-tight leading-[1.08] text-[#141413] dark:text-[#F2F0E9]"
            >
              International &amp; Domestic{' '}
              <span className="text-[#1D4ED8] dark:text-[#3B82F6] italic font-normal">
                Air Ticketing
              </span>
              , Crafted for Clarity.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 text-base sm:text-lg text-[#575652] dark:text-[#A5A39B] leading-relaxed max-w-2xl"
            >
              Direct international and domestic ticketing aboard the Intrega Wings fleet alongside
              160+ global partner routes, seasonal expeditions, and instant PNR issuance.
            </motion.p>

            {/* Editorial Aviation Trust Strip */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs sm:text-sm text-[#575652] dark:text-[#A5A39B] border-t border-[#E2DFD7] dark:border-[#2B2A27] pt-6"
            >
              <div className="flex items-center gap-2.5">
                <Compass className="w-4 h-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                <span>Official Intrega Fleet &amp; Global Partner GDS</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                <span>Verified Crypto &amp; Binance Pay Gate</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Award className="w-4 h-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                <span>Instant Official PDF E-Ticket Issuance</span>
              </div>
            </motion.div>
          </div>

          {/* Right Interactive 3D Three.js Aviation Globe */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative flex items-center justify-center"
          >
            <div className="w-full max-w-[440px] rounded-2xl bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] p-3">
              <AviationGlobe3D theme={theme} />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
