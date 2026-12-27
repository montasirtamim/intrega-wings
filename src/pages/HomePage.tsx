import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Compass, Globe2, Plane, ShieldCheck } from 'lucide-react';
import { ContactAndSocialSection } from '../components/ContactAndSocialSection';
import { HeroSearch } from '../components/HeroSearch';
import { PromotionsSection } from '../components/PromotionsSection';
import { useApp } from '../context/AppContext';
import type { FlightSearchParams } from '../types';
import { formatPrice } from '../utils/currency';

const FEATURED_CORRIDORS = [
  {
    from: 'LHR',
    to: 'DAC',
    fromCity: 'London',
    toCity: 'Dhaka',
    flightNo: 'IW-525',
    aircraft: 'Airbus A350-1000',
    fromUsd: 765,
    duration: '9h 30m',
  },
  {
    from: 'DAC',
    to: 'DXB',
    fromCity: 'Dhaka',
    toCity: 'Dubai',
    flightNo: 'IW-518',
    aircraft: 'Boeing 787-9 Dreamliner',
    fromUsd: 420,
    duration: '5h 30m',
  },
  {
    from: 'DAC',
    to: 'CXB',
    fromCity: 'Dhaka',
    toCity: "Cox's Bazar",
    flightNo: 'IW-011',
    aircraft: 'Airbus A220-300',
    fromUsd: 72,
    duration: '1h 00m',
  },
  {
    from: 'DAC',
    to: 'SIN',
    fromCity: 'Dhaka',
    toCity: 'Singapore',
    flightNo: 'IW-546',
    aircraft: 'Airbus A350-900',
    fromUsd: 365,
    duration: '4h 15m',
  },
  {
    from: 'DXB',
    to: 'DAC',
    fromCity: 'Dubai',
    toCity: 'Dhaka',
    flightNo: 'IW-519',
    aircraft: 'Boeing 787-9 Dreamliner',
    fromUsd: 410,
    duration: '4h 45m',
  },
  {
    from: 'LHR',
    to: 'DXB',
    fromCity: 'London',
    toCity: 'Dubai',
    flightNo: 'IW-101',
    aircraft: 'Airbus A350-1000',
    fromUsd: 590,
    duration: '6h 45m',
  },
  {
    from: 'DXB',
    to: 'HND',
    fromCity: 'Dubai',
    toCity: 'Tokyo',
    flightNo: 'IW-204',
    aircraft: 'Airbus A350-1000',
    fromUsd: 780,
    duration: '9h 35m',
  },
  {
    from: 'JFK',
    to: 'CDG',
    fromCity: 'New York',
    toCity: 'Paris',
    flightNo: 'IW-308',
    aircraft: 'Boeing 787-9 Dreamliner',
    fromUsd: 615,
    duration: '7h 25m',
  },
];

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
  const { searchParams, currency, isSearching } = useApp();
  const navigate = useNavigate();

  const handleQuickSearch = (params: FlightSearchParams) => {
    const query = new URLSearchParams({
      trip: params.tripType,
      from: params.origin,
      to: params.destination,
      dep: params.departureDate,
      cabin: params.cabinClass,
      adults: String(params.passengers.adults),
      children: String(params.passengers.children),
      infants: String(params.passengers.infants),
    });
    if (params.returnDate) {
      query.set('ret', params.returnDate);
    }
    navigate(`/flights?${query.toString()}`);
  };

  const handleFeaturedRouteClick = (from: string, to: string) => {
    const query = new URLSearchParams({
      trip: 'round-trip',
      from,
      to,
      dep: searchParams.departureDate,
      ret: searchParams.returnDate || '2026-12-22',
      cabin: searchParams.cabinClass,
      adults: '1',
      children: '0',
      infants: '0',
    });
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

      {/* Featured Official Intrega Wings Routes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2]">
              Flagship International Corridors
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#141413] dark:text-white mt-2">
              Featured Intrega Wings Routes
            </h2>
          </div>
          <Link
            to="/flights"
            className="group relative inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#575652] hover:text-[#141517] dark:text-neutral-400 dark:hover:text-white transition-colors duration-150 after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:bg-current after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200 after:ease-out"
          >
            <span>Explore All Flights</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURED_CORRIDORS.map((route, idx) => (
            <motion.button
              key={route.flightNo}
              type="button"
              onClick={() => handleFeaturedRouteClick(route.from, route.to)}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="group text-left p-6 rounded-2xl bg-white hover:bg-[#FBFAF7] dark:bg-[#161615] dark:hover:bg-[#1C1C1A] border border-[#E2DFD7] hover:border-[#A8A59C] dark:border-neutral-800 dark:hover:border-neutral-500 hover:-translate-y-0.5 transition-[translate,background-color,border-color] duration-200 ease-out cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2942] dark:focus-visible:ring-[#8FA8C2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F0] dark:focus-visible:ring-offset-[#141413]"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#0F2942] dark:text-[#8FA8C2] tabular-nums">
                  <span>{route.flightNo} &bull; Non-Stop</span>
                  <span>{route.duration}</span>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <span className="font-display text-2xl font-bold text-[#141413] dark:text-white">
                    {route.from}
                  </span>
                  <Plane className="w-4 h-4 text-[#0F2942]/70 group-hover:text-[#0F2942] dark:text-neutral-500 dark:group-hover:text-neutral-200 group-hover:translate-x-1 transition-[translate,color] duration-200 ease-out" />
                  <span className="font-display text-2xl font-bold text-[#141413] dark:text-white">
                    {route.to}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {route.fromCity} to {route.toCity}
                </p>
                <p className="text-xs text-slate-400 mt-1">{route.aircraft}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E2DFD7] dark:border-[#2B2A27] flex items-end justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">From</p>
                  <p className="font-display text-xl font-bold text-[#0F172A] dark:text-white tabular-nums">
                    {formatPrice(route.fromUsd, currency)}
                  </p>
                </div>
                <span className="group/btn inline-flex items-center gap-1 px-3 py-1.5 rounded-[4px] border border-transparent group-hover:border-[#D4D2CA] dark:group-hover:border-neutral-600 text-sm font-medium text-[#141517] dark:text-[#F4F3EF] hover:!border-[#141517] hover:bg-[#141517] hover:text-white dark:hover:!border-[#F4F3EF] dark:hover:bg-[#F4F3EF] dark:hover:text-[#141517] active:scale-[0.98] transition-[color,background-color,border-color,scale] duration-150 ease-out">
                  Book <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform duration-150" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Hot Deals, Partner Promo Banner, Special Offers & Feature Banners */}
      <PromotionsSection />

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
