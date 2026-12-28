import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
import { getAllIntregaFleetRoutes } from '../data/intregaWingsFlights';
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
    offsetClass: 'md:translate-y-7',
  },
  {
    num: '02',
    label: 'SEA',
    subtitle: "Cox's Bazar & Coral Islands",
    category: 'Sea & Islands',
    image: `${import.meta.env.BASE_URL}images/spot-coxs-bazar.jpg`,
    offsetClass: 'md:-translate-y-3',
  },
  {
    num: '03',
    label: 'FOREST',
    subtitle: 'Sundarbans & Sylhet Canopy',
    category: 'Forest & Nature',
    image: `${import.meta.env.BASE_URL}images/spot-sundarbans.jpg`,
    offsetClass: 'md:translate-y-9',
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
  hidden: { opacity: 0, y: 44 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.78,
      ease: AVIATION_EASE,
    },
  },
};

export const ToursPage: React.FC = () => {
  const { currency, user, showToast, setSelectedFlight } = useApp();
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();

  const initialCatParam = urlParams.get('category') as TourCategory | null;
  const initialQueryParam = urlParams.get('q') || '';

  const [activeCategory, setActiveCategory] = useState<TourCategory>(
    initialCatParam && CATEGORIES.includes(initialCatParam) ? initialCatParam : 'All Packages'
  );
  const [searchQuery, setSearchQuery] = useState(initialQueryParam);
  const [expandedId, setExpandedId] = useState<string | null>(TOUR_PACKAGES[0].id);
  const [cabinSelections, setCabinSelections] = useState<Record<string, 'Economy' | 'Business'>>({});

  useEffect(() => {
    if (initialQueryParam || initialCatParam) {
      const timer = window.setTimeout(() => {
        document.getElementById('tour-packages-catalog')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 280);
      return () => window.clearTimeout(timer);
    }
  }, [initialQueryParam, initialCatParam]);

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
    const routes = getAllIntregaFleetRoutes();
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
    <div className="relative min-h-screen bg-[#F6F5F0] dark:bg-[#161615] text-[#141413] dark:text-[#F4F3EE] transition-colors duration-300">
      {/* Ultra-fine editorial paper/linen texture overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
        }}
      />

      {/* 1. Editorial Daylight Staggered 3-Pillar Hero Showcase */}
      <section className="relative z-10 border-b border-[#E2E0D8] dark:border-[#262624] pt-10 sm:pt-14 pb-12 sm:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Editorial Top Rule */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: AVIATION_EASE }}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-6 mb-8 sm:mb-10 border-b border-[#E2E0D8] dark:border-[#262624]"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#0F2942] dark:text-[#8FA8C2]">
              Intrega Wings Expeditions
            </p>
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#5C5B57] dark:text-[#A5A39B] tabular-nums">
              Vol. IV &middot; Seasonal Flight &amp; Ground Editions
            </p>
          </motion.div>

          {/* 3 Staggered Editorial Expedition Plates */}
          <motion.div
            variants={pillarGridVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7 items-start pb-6 md:pb-10"
          >
            {HERO_PILLARS.map((pillar) => (
              <motion.button
                key={pillar.num}
                type="button"
                variants={pillarItemVariants}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => scrollToCatalog(pillar.category)}
                className={`group w-full rounded-xl overflow-hidden bg-white dark:bg-[#1E1E1C] border border-[#DCD9D0] dark:border-[#262624] hover:border-[#0F2942] dark:hover:border-[#8FA8C2] transition-colors text-left cursor-pointer ${pillar.offsetClass}`}
              >
                <div className="relative h-56 sm:h-64 md:h-72 overflow-hidden border-b border-[#E2E0D8] dark:border-[#262624]">
                  <img
                    src={pillar.image}
                    alt={pillar.subtitle}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-mono tracking-[0.24em] text-[#0F2942] dark:text-[#8FA8C2] uppercase">
                      {pillar.num} &middot; {pillar.label}
                    </p>
                    <p className="font-serif text-xl text-[#141413] dark:text-[#F4F3EE] mt-1">
                      {pillar.subtitle}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#0F2942] dark:text-[#8FA8C2] shrink-0 pb-1">
                    <span>Filter</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </motion.button>
            ))}
          </motion.div>

          {/* Centered Editorial Headline */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.42, ease: AVIATION_EASE }}
            className="mt-10 md:mt-14 pt-8 border-t border-[#E2E0D8] dark:border-[#262624] text-center max-w-3xl mx-auto"
          >
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.25rem] font-medium tracking-tight text-[#141413] dark:text-[#F4F3EE] leading-[1.12]">
              Eight divisions. Six seasons. Forty-eight living worlds.
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#5C5B57] dark:text-[#A5A39B] max-w-xl mx-auto leading-relaxed">
              Scheduled Intrega Wings departures paired with vetted mountain lodges, coastal
              vessels, and international city circuits.
            </p>

            <button
              type="button"
              onClick={() => scrollToCatalog()}
              className="mt-7 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.26em] text-[#0F2942] dark:text-[#F4F3EF] hover:text-[#141517] dark:hover:text-white transition-colors cursor-pointer"
            >
              <span>Explore Full Packages</span>
              <motion.span
                animate={{ y: [0, 3, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </motion.span>
            </button>
          </motion.div>
        </div>
      </section>

      {/* 2. Animated Full Tour Details Catalog */}
      <section
        id="tour-packages-catalog"
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: AVIATION_EASE }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E2E0D8] dark:border-[#262624]"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#0F2942] dark:text-[#8FA8C2]">
              Flight + Stay Dispatch
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#141413] dark:text-[#F4F3EE] mt-2">
              Complete Tour Packages &amp; Itineraries
            </h2>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#5C5B57] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search destination or IATA (DAC, DXB...)"
              className="w-full pl-10 pr-4 py-2.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#262624] bg-white dark:bg-[#1E1E1C] text-sm text-[#141413] dark:text-[#F4F3EE] placeholder:text-[#5C5B57] dark:placeholder:text-[#A5A39B] focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2] transition-colors"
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
                className={`relative px-4 h-9 rounded-[4px] text-sm font-medium tracking-[-0.01em] transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'text-white dark:text-[#161615]'
                    : 'text-[#5C5B57] dark:text-[#A5A39B] hover:text-[#141413] dark:hover:text-[#F4F3EE] bg-white dark:bg-[#1E1E1C] border border-[#DCD9D0] dark:border-[#262624]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tour-category-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-[4px] bg-[#141517] dark:bg-[#F4F3EF]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        {/* Structured Itinerary Sheets */}
        <div className="mt-10 space-y-6">
          {filteredPackages.length === 0 ? (
            <div className="p-12 rounded-xl border border-[#E2E0D8] dark:border-[#262624] bg-white dark:bg-[#1E1E1C] text-center">
              <p className="text-sm text-[#5C5B57] dark:text-[#A5A39B]">
                No tour packages match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All Packages');
                  setSearchQuery('');
                }}
                className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#0F2942] dark:text-[#8FA8C2] hover:underline cursor-pointer"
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
                  className="rounded-xl bg-white dark:bg-[#1E1E1C] border border-[#E2E0D8] dark:border-[#262624] overflow-hidden"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* Destination Photo */}
                    <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full overflow-hidden border-b lg:border-b-0 lg:border-r border-[#E2E0D8] dark:border-[#262624]">
                      <img
                        src={pkg.image}
                        alt={pkg.title}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 rounded-md bg-[#F6F5F0]/95 dark:bg-[#161615]/95 border border-[#DCD9D0] dark:border-[#262624] text-[10px] font-bold uppercase tracking-[0.2em] text-[#0F2942] dark:text-[#8FA8C2]">
                          {pkg.category}
                        </span>
                      </div>
                    </div>

                    {/* Package Summary & Boarding-Pass Metadata */}
                    <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                      <div>
                        {/* Boarding-Pass Metadata Strip */}
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pb-3 border-b border-[#E2E0D8] dark:border-[#262624] text-xs font-medium text-[#5C5B57] dark:text-[#A5A39B] tabular-nums">
                          <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#0F2942] dark:text-[#8FA8C2]">
                            <Plane className="w-3.5 h-3.5" />
                            {pkg.routeLabel} &middot; {pkg.flightNumber}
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

                        <div className="mt-4 flex items-center gap-1.5 text-xs text-[#5C5B57] dark:text-[#A5A39B]">
                          <MapPin className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2] shrink-0" />
                          <span>{pkg.location}</span>
                        </div>

                        <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#141413] dark:text-[#F4F3EE] mt-1.5">
                          {pkg.title}
                        </h3>
                        <p className="text-sm text-[#5C5B57] dark:text-[#A5A39B] mt-2.5 leading-relaxed">
                          {pkg.summary}
                        </p>
                      </div>

                      <div className="pt-5 border-t border-[#E2E0D8] dark:border-[#262624] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#5C5B57] dark:text-[#A5A39B]">
                            Per Person ({selectedCabin})
                          </p>
                          <p className="font-display text-2xl font-bold text-[#141413] dark:text-[#F4F3EE] tabular-nums">
                            {formatPrice(displayPrice, currency)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : pkg.id)}
                            className="px-4 py-2.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#262624] text-xs font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F4F3EE] hover:border-[#0F2942] dark:hover:border-[#8FA8C2] inline-flex items-center gap-2 transition-colors cursor-pointer"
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
                            className="px-5 py-2.5 rounded-[4px] bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] text-sm font-medium tracking-[-0.01em] inline-flex items-center gap-2 transition-colors cursor-pointer"
                          >
                            <span>Book This Tour</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expandable Full Itinerary Sheet */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: AVIATION_EASE }}
                        className="overflow-hidden border-t border-[#E2E0D8] dark:border-[#262624] bg-[#FAF9F6] dark:bg-[#191917]"
                      >
                        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                          {/* Day-by-Day Itinerary */}
                          <div className="lg:col-span-7 space-y-4">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2]">
                              Day-by-Day Itinerary
                            </p>
                            <div className="divide-y divide-[#E2E0D8] dark:divide-[#262624] border-y border-[#E2E0D8] dark:border-[#262624]">
                              {pkg.itinerary.map((step) => (
                                <div key={step.day} className="py-3.5 flex gap-4">
                                  <span className="text-xs font-mono font-bold text-[#0F2942] dark:text-[#8FA8C2] shrink-0 pt-0.5 tabular-nums">
                                    {step.day}
                                  </span>
                                  <div>
                                    <p className="text-sm font-semibold text-[#141413] dark:text-[#F4F3EE]">
                                      {step.title}
                                    </p>
                                    <p className="text-xs sm:text-sm text-[#5C5B57] dark:text-[#A5A39B] mt-1 leading-relaxed">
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
                              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2] mb-3">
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
                                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                                        active
                                          ? 'border-[#0F2942] dark:border-[#8FA8C2] bg-white dark:bg-[#1E1E1C] text-[#141413] dark:text-[#F4F3EE]'
                                          : 'border-[#DCD9D0] dark:border-[#262624] text-[#5C5B57] dark:text-[#A5A39B] hover:border-[#0F2942] dark:hover:border-neutral-500'
                                      }`}
                                    >
                                      <p className="text-sm font-medium tracking-[-0.01em]">
                                        {cabin}
                                      </p>
                                      <p className="text-[11px] mt-0.5 tabular-nums text-[#0F2942] dark:text-[#8FA8C2]">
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
                              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2] mb-2.5">
                                What&apos;s Included
                              </p>
                              <ul className="space-y-1.5">
                                {pkg.included.map((item) => (
                                  <li
                                    key={item}
                                    className="text-xs text-[#141413] dark:text-[#F4F3EE] flex items-start gap-2"
                                  >
                                    <Check className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2] shrink-0 mt-0.5" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5C5B57] dark:text-[#A5A39B] mb-2.5">
                                Excluded
                              </p>
                              <ul className="space-y-1.5">
                                {pkg.excluded.map((item) => (
                                  <li
                                    key={item}
                                    className="text-xs text-[#5C5B57] dark:text-[#A5A39B] flex items-start gap-2"
                                  >
                                    <X className="w-3.5 h-3.5 text-[#5C5B57] shrink-0 mt-0.5" />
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
      <div className="relative z-10 border-t border-[#E2E0D8] dark:border-[#262624]">
        <TouristSpotsSection currency={currency} />
      </div>
    </div>
  );
};
