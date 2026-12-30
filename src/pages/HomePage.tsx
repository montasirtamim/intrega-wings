import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Compass, Globe2, ShieldCheck } from 'lucide-react';
import { ContactAndSocialSection } from '../components/ContactAndSocialSection';
import { HeroSearch } from '../components/HeroSearch';
import { PromotionsSection } from '../components/PromotionsSection';
import { useApp } from '../context/AppContext';
import type { FlightSearchParams } from '../types';

const AIRLINE_PILLARS = [
  {
    icon: Award,
    title: 'Official Intrega Wings Fleet',
    description:
      'Fly non-stop aboard our Airbus A350-1000 and Boeing 787-9 flagship aircraft with Starlink Wi-Fi, lie-flat Horizon Suites, and flexible fare protection.',
  },
  {
    icon: Globe2,
    title: 'Unified Global GDS Access',
    description:
      'Compare our official fleet side-by-side with Emirates, Qatar Airways, Singapore Airlines, SWISS, Lufthansa, and Turkish Airlines in one interface.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Crypto & Binance Pay Gate',
    description:
      'Settle international fares via Binance Pay (UID 570428214) or USDT/BTC/ETH with strict deposit verification and instant downloadable PDF E-Tickets.',
  },
];

export const HomePage: React.FC = () => {
  const { searchParams, isSearching } = useApp();
  const navigate = useNavigate();

  const handleQuickSearch = (params: FlightSearchParams) => {
    const rawFrom =
      params.tripType === 'multi-city' && params.multiCityLegs && params.multiCityLegs.length > 0
        ? params.multiCityLegs[0].origin
        : params.origin;
    const rawTo =
      params.tripType === 'multi-city' && params.multiCityLegs && params.multiCityLegs.length > 0
        ? params.multiCityLegs[0].destination
        : params.destination;
    const rawDeparture =
      params.tripType === 'multi-city' && params.multiCityLegs && params.multiCityLegs.length > 0
        ? params.multiCityLegs[0].departureDate
        : params.departureDate;

    const totalPassengers = Math.max(
      1,
      params.passengers.adults + params.passengers.children + params.passengers.infants
    );

    const query = new URLSearchParams({
      from: rawFrom.trim().toUpperCase(),
      to: rawTo.trim().toUpperCase(),
      departure: rawDeparture,
      tripType: params.tripType,
      passengers: String(totalPassengers),
      cabin: params.cabinClass,
    });
    if (params.tripType === 'round-trip' && params.returnDate) {
      query.set('return', params.returnDate);
    }
    navigate(`/flights?${query.toString()}`);
  };

  return (
    <div>
      {/* Stacked Multi-Service Hero & Booking Widget */}
      <HeroSearch
        initialParams={searchParams}
        onFlightSearch={handleQuickSearch}
        isSearching={isSearching}
      />

      {/* Hot Deals, Partner Promo Banner, Special Offers & Feature Banners */}
      <div className="pt-10">
        <PromotionsSection />
      </div>

      {/* Airline Standards — Asymmetric Editorial Layout */}
      <section className="py-16 bg-[#EFECE4] dark:bg-[#181816] border-y border-[#E2DFD7] dark:border-[#2B2A27]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2]">
                Operational Standards
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#141413] dark:text-white mt-2 leading-tight">
                Direct routes, transparent fares, instant PNR issuance.
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-4 leading-relaxed">
                Built for international travelers flying out of Dhaka and major global hubs—combining
                our flagship Airbus &amp; Boeing fleet with 30+ partner carriers under one booking ledger.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E2DFD7] dark:divide-[#2B2A27] border-y border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] rounded-2xl px-6 sm:px-8">
              {AIRLINE_PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <motion.div
                    key={pillar.title}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className="py-7 flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6"
                  >
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-mono font-semibold text-slate-400 tabular-nums">
                        0{idx + 1}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-[#1B365D] dark:bg-[#0F2942]/15 text-[#0F2942] dark:text-[#8FA8C2] flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-medium text-[#141413] dark:text-white">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Tours & Attractions CTA */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 p-7 sm:p-8 rounded-2xl bg-[#1B365D] text-white border border-[#0F2942] dark:border-[#8FA8C2]/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          >
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2] inline-flex items-center gap-2">
                <Compass className="w-4 h-4" />
                Direct-to-Official Partner Access
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-medium mt-2">
                Pair Your Flight With Iconic Global &amp; Bangladesh Attractions
              </h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Reserve official dated entry for Cox&apos;s Bazar, Sundarbans, Sylhet Tea Estates,
                Disneyland Paris, Burj Khalifa SKY, Eiffel Tower Summit, and Mount Fuji.
              </p>
            </div>
            <Link
              to="/tours"
              className="px-6 py-3.5 rounded-[4px] bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] text-sm font-medium tracking-[-0.01em] inline-flex items-center gap-2 shrink-0 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Explore Tours &amp; Spots</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Contact & Social Media Section (#contact) */}
      <ContactAndSocialSection />
    </div>
  );
};
