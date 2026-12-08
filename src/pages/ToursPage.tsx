import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  MapPin,
  Plane,
  Search,
  X,
} from 'lucide-react';
import { AVIATION_EASE } from '../components/PageTransition';
import { TouristSpotsSection } from '../components/TouristSpotsSection';
import { useApp } from '../context/AppContext';
import { getAirportByCode } from '../data/airports';
import { getMergedIntregaFleetRoutes } from '../data/intregaWingsFlights';
import { TOUR_PACKAGES, type TourCategory, type TourPackage } from '../data/tourPackages';
import type { Flight } from '../types';
import { formatPrice } from '../utils/currency';

const HERO_PILLARS: Array<{
  num: string;
  label: string;
  subtitle: string;
  category: Exclude<TourCategory, 'All Packages'>;
  image: string;
  offsetClass: string;
}> = [
  {
    num: '01',
    label: 'HILLS',
    subtitle: 'Sajek & Chittagong Ridges',
    category: 'Hills & Peaks',
    image: `${import.meta.env.BASE_URL}images/spot-sajek-valley.jpg`,
    offsetClass: 'md:translate-y-8',
  },
  {
    num: '02',
    label: 'SEA',
    subtitle: "Cox's Bazar & Coral Islands",
    category: 'Sea & Islands',
    image: `${import.meta.env.BASE_URL}images/spot-coxs-bazar.jpg`,
    offsetClass: 'md:-translate-y-4',
  },
  {
    num: '03',
    label: 'FOREST',
    subtitle: 'Sundarbans & Sylhet Canopy',
    category: 'Forest & Nature',
    image: `${import.meta.env.BASE_URL}images/spot-sundarbans.jpg`,
    offsetClass: 'md:translate-y-10',
  },
];

const CATEGORIES: TourCategory[] = [
  'All Packages',
  'Hills & Peaks',
  'Sea & Islands',
  'Forest & Nature',
  'International',
];

const pillarGridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const pillarItemVariants = {
  hidden: { opacity: 0, y: 48 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: AVIATION_EASE,
    },
  },
};

export const ToursPage: React.FC = () => {
  const { currency, user, showToast, setSelectedFlight } = useApp();
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState<TourCategory>('All Packages');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(TOUR_PACKAGES[0].id);
  const [cabinSelections, setCabinSelections] = useState<Record<string, 'Economy' | 'Business'>>({});

  const scrollToCatalog = (category?: TourCategory) => {
    if (category) {
      setActiveCategory(category);
    }
    const target = document.getElementById('tour-packages-catalog');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredPackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOUR_PACKAGES.filter((pkg) => {
      const matchesCat = activeCategory === 'All Packages' || pkg.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        pkg.title.toLowerCase().includes(q) ||
        pkg.location.toLowerCase().includes(q) ||
        pkg.routeLabel.toLowerCase().includes(q) ||
        pkg.originCode.toLowerCase().includes(q) ||
        pkg.destinationCode.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery]);

  const handleBookTour = (pkg: TourPackage) => {
    if (!user) {
      showToast('Please create an account or log in to book a tour package.');
      navigate('/login', {
        state: {
          from: '/tours',
          authMessage: 'Please create an account or log in to book a tour package.',
        },
      });
      return;
    }

    const cabin = cabinSelections[pkg.id] ?? 'Economy';
    const routes = getMergedIntregaFleetRoutes();
    const matchedRoute =
      routes.find((r) => r.flightNumber === pkg.flightNumber) ??
      routes.find(
        (r) => r.originCode === pkg.originCode && r.destinationCode === pkg.destinationCode
      );

    const originAirport = getAirportByCode(pkg.originCode);
    const destAirport = getAirportByCode(pkg.destinationCode);
    const finalPrice = pkg.priceUsd + (cabin === 'Business' ? pkg.businessUpgradeUsd : 0);

    const tourFlight: Flight = {
      id: `tour-${pkg.id}-${cabin.toLowerCase()}`,
      source: 'INTREGA_FLEET',
      isOfficialIntrega: true,
      airline: 'Intrega Wings',
      airlineCode: 'IW',
      flightNumber: matchedRoute?.flightNumber || pkg.flightNumber,
      aircraft: matchedRoute?.aircraft || 'Airbus A220-300',
      origin: originAirport,
      destination: destAirport,
      departureDate: pkg.nextDeparture,
      departureTime: matchedRoute?.departureTime || '09:00',
      arrivalTime: matchedRoute?.arrivalTime || '10:00',
      nextDayArrival: matchedRoute?.nextDayArrival,
      durationMinutes: matchedRoute?.durationMinutes || 60,
      stops: matchedRoute?.stops ?? 0,
      cabinClass: cabin,
      priceUsd: finalPrice,
      seatsAvailable: 9,
      baggageAllowance: cabin === 'Business' ? '40 kg Checked + Priority' : '25 kg Checked + Cabin',
      amenities:
        cabin === 'Business'
          ? ['Horizon Lounge Access', 'Priority Boarding', 'Guided Tour & Stay Included']
          : ['In-Flight Refreshments', 'Guided Tour & Stay Included'],
      refundable: true,
      terminalDep: matchedRoute?.terminalDep || 'Main Terminal',
      terminalArr: matchedRoute?.terminalArr || 'Main Terminal',
    };

    setSelectedFlight(tourFlight);
    navigate(`/booking/${tourFlight.id}`, {
      state: { tourPackageTitle: pkg.title },
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#070D19]">
      {/* 1. Full-Bleed Dark Staggered 3-Pillar Hero Showcase */}
      <section className="relative min-h-[88vh] bg-[#070B12] text-white overflow-hidden flex flex-col justify-between pt-12 pb-10 border-b border-[#C5A059]/25">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 55% at 50% 45%, rgba(197,160,89,0.09) 0%, rgba(7,11,18,0.92) 70%, #070B12 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex-1 flex flex-col justify-center">
          {/* 3 Staggered Vertical Pillars */}
          <motion.div
            variants={pillarGridVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-7 items-center"
          >
            {HERO_PILLARS.map((pillar) => (
              <motion.button
                key={pillar.num}
                type="button"
                variants={pillarItemVariants}
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => scrollToCatalog(pillar.category)}
                className={`group relative h-64 sm:h-80 md:h-[420px] w-full rounded-2xl overflow-hidden border border-white/15 hover:border-[#C5A059]/70 transition-colors text-left cursor-pointer ${pillar.offsetClass}`}
              >
                <img
                  src={pillar.image}
                  alt={pillar.subtitle}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-75 group-hover:opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070B12] via-[#070B12]/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <p className="text-[11px] font-mono tracking-[0.26em] text-[#D8B774] uppercase">
                    {pillar.num} &middot; {pillar.label}
                  </p>
                  <p className="font-serif text-xl sm:text-2xl text-white mt-1">
                    {pillar.subtitle}
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300 group-hover:text-[#D8B774] transition-colors">
                    <span>Filter Packages</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </motion.button>
            ))}
          </motion.div>

          {/* Centered Editorial Headline Overlay */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45, ease: AVIATION_EASE }}
            className="mt-10 md:mt-14 text-center max-w-3xl mx-auto"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#D8B774]">
              Intrega Wings Expeditions
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.25rem] font-medium tracking-tight text-white mt-3 leading-[1.12]">
              Eight divisions. Six seasons. Forty-eight living worlds.
            </h1>
          </motion.div>
        </div>

        {/* Animated Scroll-Down Cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.75 }}
          className="relative z-10 mt-8 flex justify-center"
        >
          <button
            type="button"
            onClick={() => scrollToCatalog()}
            className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-300 hover:text-[#D8B774] transition-colors cursor-pointer"
          >
            <span>Explore Full Packages</span>
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowDown className="w-3.5 h-3.5 text-[#D8B774]" />
            </motion.span>
          </button>
        </motion.div>
      </section>

      {/* 2. Animated Full Tour Details Catalog */}
      <section
        id="tour-packages-catalog"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: AVIATION_EASE }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#0B1F3A]/10 dark:border-white/10"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9E7E3E] dark:text-[#D8B774]">
              Flight + Stay Packages
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#0B1F3A] dark:text-white mt-2">
              Complete Tour Packages &amp; Itineraries
            </h2>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search destination or airport (DAC, DXB...)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#0B1F3A]/15 dark:border-white/15 bg-white dark:bg-[#111C2E] text-sm text-[#0B1F3A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C5A059] transition-colors"
            />
          </div>
        </motion.div>

        {/* Category Filter Pill Tabs with layoutId indicator */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`relative px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
                  active
                    ? 'text-[#070F1D]'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white border border-[#0B1F3A]/12 dark:border-white/12'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tour-category-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#C5A059]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        {/* Asymmetric Editorial Tour Package List */}
        <div className="mt-10 space-y-6">
          {filteredPackages.length === 0 ? (
            <div className="p-12 rounded-2xl border border-[#0B1F3A]/10 dark:border-white/10 bg-white dark:bg-[#111C2E] text-center">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                No tour packages match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All Packages');
                  setSearchQuery('');
                }}
                className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#9E7E3E] dark:text-[#D8B774] hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredPackages.map((pkg, idx) => {
              const isExpanded = expandedId === pkg.id;
              const selectedCabin = cabinSelections[pkg.id] ?? 'Economy';
              const displayPrice =
                pkg.priceUsd + (selectedCabin === 'Business' ? pkg.businessUpgradeUsd : 0);

              return (
                <motion.article
                  key={pkg.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: AVIATION_EASE }}
                  className="rounded-2xl bg-white dark:bg-[#111C2E] border border-[#0B1F3A]/12 dark:border-white/10 overflow-hidden"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* Destination Photo */}
                    <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full overflow-hidden">
                      <img
                        src={pkg.image}
                        alt={pkg.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#070F1D]/80 via-transparent to-transparent" />
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 rounded-full bg-[#070F1D]/85 backdrop-blur-sm border border-[#C5A059]/40 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D8B774]">
                          {pkg.category}
                        </span>
                      </div>
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-[#D8B774]" />
                          {pkg.location}
                        </span>
                      </div>
                    </div>

                    {/* Package Summary & Controls */}
                    <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#9E7E3E] dark:text-[#D8B774] tabular-nums">
                          <span className="inline-flex items-center gap-1.5 font-mono">
                            <Plane className="w-3.5 h-3.5" />
                            {pkg.routeLabel} ({pkg.flightNumber})
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            {pkg.duration}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            Next: {pkg.nextDeparture}
                          </span>
                        </div>

                        <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#0B1F3A] dark:text-white mt-3">
                          {pkg.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed">
                          {pkg.summary}
                        </p>
                      </div>

                      <div className="pt-5 border-t border-[#0B1F3A]/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Per Person ({selectedCabin})
                          </p>
                          <p className="font-display text-2xl font-bold text-[#0B1F3A] dark:text-[#D8B774] tabular-nums">
                            {formatPrice(displayPrice, currency)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : pkg.id)}
                            className="px-4 py-2.5 rounded-xl border border-[#0B1F3A]/18 dark:border-white/18 text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] dark:text-white hover:border-[#C5A059] inline-flex items-center gap-2 transition-colors cursor-pointer"
                          >
                            <span>{isExpanded ? 'Hide Details' : 'View Full Details'}</span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-300 ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleBookTour(pkg)}
                            className="px-5 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#132E54] dark:bg-[#C5A059] dark:hover:bg-[#D8B774] text-white dark:text-[#070F1D] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
                          >
                            <span>Book This Tour</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expandable Full Itinerary, Inclusions & Cabin Option */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: AVIATION_EASE }}
                        className="overflow-hidden border-t border-[#0B1F3A]/10 dark:border-white/10 bg-[#F8FAFC] dark:bg-[#0A1424]"
                      >
                        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                          {/* Day-by-Day Itinerary */}
                          <div className="lg:col-span-7 space-y-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7E3E] dark:text-[#D8B774]">
                              Day-by-Day Itinerary
                            </p>
                            <div className="divide-y divide-[#0B1F3A]/10 dark:divide-white/10 border-y border-[#0B1F3A]/10 dark:border-white/10">
                              {pkg.itinerary.map((step) => (
                                <div key={step.day} className="py-3.5 flex gap-4">
                                  <span className="text-xs font-mono font-bold text-[#9E7E3E] dark:text-[#D8B774] shrink-0 pt-0.5 tabular-nums">
                                    {step.day}
                                  </span>
                                  <div>
                                    <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
                                      {step.title}
                                    </p>
                                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                                      {step.detail}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Inclusions, Exclusions & Flight Cabin Option */}
                          <div className="lg:col-span-5 space-y-6">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7E3E] dark:text-[#D8B774] mb-3">
                                Flight &amp; Cabin Option
                              </p>
                              <div className="grid grid-cols-2 gap-2.5">
                                {(['Economy', 'Business'] as const).map((cabin) => {
                                  const active = selectedCabin === cabin;
                                  return (
                                    <button
                                      key={cabin}
                                      type="button"
                                      onClick={() =>
                                        setCabinSelections((prev) => ({
                                          ...prev,
                                          [pkg.id]: cabin,
                                        }))
                                      }
                                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                                        active
                                          ? 'border-[#C5A059] bg-[#C5A059]/12 text-[#0B1F3A] dark:text-white'
                                          : 'border-[#0B1F3A]/12 dark:border-white/12 text-slate-600 dark:text-slate-400 hover:border-[#C5A059]/50'
                                      }`}
                                    >
                                      <p className="text-xs font-bold uppercase tracking-wider">
                                        {cabin}
                                      </p>
                                      <p className="text-[11px] mt-0.5 tabular-nums text-[#9E7E3E] dark:text-[#D8B774]">
                                        {cabin === 'Economy'
                                          ? 'Included Base Fare'
                                          : `+${formatPrice(pkg.businessUpgradeUsd, currency)}`}
                                      </p>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div>
                              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400 mb-2.5">
                                What&apos;s Included
                              </p>
                              <ul className="space-y-1.5">
                                {pkg.included.map((item) => (
                                  <li
                                    key={item}
                                    className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2"
                                  >
                                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 mb-2.5">
                                Excluded
                              </p>
                              <ul className="space-y-1.5">
                                {pkg.excluded.map((item) => (
                                  <li
                                    key={item}
                                    className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-2"
                                  >
                                    <X className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.article>
              );
            })
          )}
        </div>
      </section>

      {/* Direct Partner Attraction Passes */}
      <TouristSpotsSection currency={currency} />
    </div>
  );
};
