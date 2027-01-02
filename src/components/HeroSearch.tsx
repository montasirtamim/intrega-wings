import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  FileCheck,
  MapPin,
  Minus,
  Palmtree,
  Plane,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getAirportByCode, searchAirports } from '../data/airports';
import { HOTEL_FALLBACK_IMAGE, searchHotels } from '../data/hotels';
import type { CabinClass, FlightSearchParams, MultiCityLeg, TripType } from '../types';
import { formatPrice } from '../utils/currency';
import {
  addDaysToISODate,
  clampToTodayOrLater,
  ensureValidEndDate,
  formatEditorialDate,
  getLocalISODate,
} from '../utils/dateUtils';

type ServiceTab = 'flight' | 'hotel' | 'tour' | 'visa';

interface HeroSearchProps {
  initialParams: FlightSearchParams;
  onFlightSearch: (params: FlightSearchParams) => void;
  isSearching?: boolean;
}

const SERVICE_TABS: Array<{
  id: ServiceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'flight', label: 'Flight', icon: Plane },
  { id: 'hotel', label: 'Hotel', icon: Building2 },
  { id: 'tour', label: 'Tour', icon: Palmtree },
  { id: 'visa', label: 'Visa', icon: FileCheck },
];

const HOTEL_DESTINATIONS = [
  { city: "Cox's Bazar", country: 'Bangladesh', subtitle: 'Marine Drive & Inani Beachfront' },
  { city: 'Dubai', country: 'United Arab Emirates', subtitle: 'Downtown, Palm Jumeirah & DIFC' },
  { city: 'Singapore', country: 'Singapore', subtitle: 'Marina Bay & Orchard Road' },
  { city: 'Dhaka', country: 'Bangladesh', subtitle: 'Gulshan, Banani & Airport District' },
  { city: 'Bangkok', country: 'Thailand', subtitle: 'Sukhumvit & Chao Phraya Riverside' },
  { city: 'London', country: 'United Kingdom', subtitle: 'Mayfair, Kensington & Canary Wharf' },
  { city: 'Tokyo', country: 'Japan', subtitle: 'Marunouchi, Ginza & Shinjuku' },
];

const TOUR_DESTINATIONS = [
  { name: 'Sajek', division: 'Rangamati · Hills & Peaks', category: 'Hills & Peaks' },
  { name: 'Sundarbans', division: 'Khulna · Forest & Nature', category: 'Forest & Nature' },
  { name: "Saint Martin's", division: "Cox's Bazar · Sea & Islands", category: 'Sea & Islands' },
  { name: "Cox's Bazar", division: 'Chattogram · Coastal Bay', category: 'Sea & Islands' },
  { name: 'Sylhet', division: 'Sylhet · Tea Estates & Haors', category: 'Forest & Nature' },
  { name: 'Dubai', division: 'International · Desert & Skyline', category: 'International' },
];

const VISA_COUNTRIES: Array<{
  country: string;
  region: string;
  processing: string;
  validity: string;
  feeUsd: number;
  docs: string[];
  portalUrl: string;
  portalLabel: string;
}> = [
  {
    country: 'United Arab Emirates',
    region: 'Middle East · E-Visa',
    processing: '3–5 working days',
    validity: '30 / 60 days single entry',
    feeUsd: 115,
    docs: ['Passport valid 6+ months', 'Recent white-background photo', 'Confirmed return itinerary'],
    portalUrl: 'https://www.gdrfad.gov.ae/',
    portalLabel: 'GDRFA Dubai Official Portal',
  },
  {
    country: 'Japan',
    region: 'East Asia · Embassy Sticker',
    processing: '7–10 working days',
    validity: '90 days · 15-day stay',
    feeUsd: 95,
    docs: ['Valid passport & NID copy', '6-month bank statement & solvency', 'Employer NOC / trade license'],
    portalUrl: 'https://www.bd.emb-japan.go.jp/itprtop_en/index.html',
    portalLabel: 'Embassy of Japan in Bangladesh',
  },
  {
    country: 'South Korea',
    region: 'East Asia · Embassy Visa',
    processing: '8–12 working days',
    validity: '90 days single entry',
    feeUsd: 105,
    docs: ['Passport valid 6+ months', 'Bank statement (6 months)', 'Confirmed hotel & flight reservation'],
    portalUrl: 'https://overseas.mofa.go.kr/bd-en/index.do',
    portalLabel: 'Embassy of Republic of Korea (BD)',
  },
  {
    country: 'Thailand',
    region: 'Southeast Asia · E-Visa',
    processing: '5–7 working days',
    validity: '90 days · 60-day stay',
    feeUsd: 82,
    docs: ['Passport bio page scan', 'Bank solvency certificate', 'Return ticket & hotel voucher'],
    portalUrl: 'https://www.thaievisa.go.th/',
    portalLabel: 'Official Thai E-Visa Portal',
  },
  {
    country: 'Singapore',
    region: 'Southeast Asia · Authorized Agent',
    processing: '4–6 working days',
    validity: '35 days to 2 years',
    feeUsd: 78,
    docs: ['Passport valid 6+ months', 'LOI / Form 14A (prepared by Intrega)', 'Bank statement & NOC'],
    portalUrl: 'https://www.ica.gov.sg/enter-transit-depart/entering-singapore/visa_requirements',
    portalLabel: 'Singapore ICA Official Portal',
  },
  {
    country: 'United Kingdom',
    region: 'Europe · Standard Visitor',
    processing: '15–20 working days',
    validity: '6 months multiple entry',
    feeUsd: 185,
    docs: ['Valid passport & travel history', 'Financial & income documentation', 'Biometric appointment via VFS'],
    portalUrl: 'https://www.gov.uk/standard-visitor',
    portalLabel: 'UK GOV.UK Official Visa Portal',
  },
];

const VISA_TYPES = ['Tourist', 'Business', 'Student'] as const;

function nightsBetween(checkIn: string, checkOut: string): number {
  const a = new Date(`${checkIn}T00:00:00`).getTime();
  const b = new Date(`${checkOut}T00:00:00`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b) || b <= a) return 1;
  return Math.max(1, Math.round((b - a) / (1000 * 60 * 60 * 24)));
}

interface BoxAirportPickerProps {
  id: string;
  label: string;
  value: string;
  onChange: (code: string) => void;
  className?: string;
}

const BoxAirportPicker: React.FC<BoxAirportPickerProps> = ({
  id,
  label,
  value,
  onChange,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const selected = getAirportByCode(value);
  const matches = searchAirports(query).slice(0, 24);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setQuery('');
        }}
        className="w-full h-full text-left px-4 py-3 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#161615] hover:border-[#141517] dark:hover:border-neutral-500 transition-colors cursor-pointer"
      >
        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
          {label}
        </span>
        <span className="block font-display text-base sm:text-lg font-bold text-[#141517] dark:text-[#F4F3EF] truncate mt-0.5 leading-snug">
          {selected.city}
        </span>
        <span className="block text-xs text-[#575652] dark:text-neutral-400 truncate mt-0.5">
          {selected.code}, {selected.name}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 right-0 sm:min-w-[300px] mt-1.5 z-50 rounded-[6px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] shadow-lg overflow-hidden"
          >
            <div className="p-2.5 border-b border-[#E2DFD7] dark:border-[#2B2A27]">
              <div className="relative">
                <Search className="w-4 h-4 text-[#575652] dark:text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search city, country, or IATA..."
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-[4px] bg-[#F6F5F0] dark:bg-[#141413] border border-[#E2DFD7] dark:border-[#2B2A27] text-[#141517] dark:text-[#F4F3EF] focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2]"
                />
              </div>
            </div>
            <ul data-lenis-prevent className="max-h-60 overflow-y-auto divide-y divide-[#EFECE4] dark:divide-[#262624]">
              {matches.length === 0 ? (
                <li className="px-4 py-4 text-xs text-[#575652] dark:text-neutral-400 text-center">
                  No matching airports found.
                </li>
              ) : (
                matches.map((airport) => (
                  <li key={airport.code}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(airport.code);
                        setOpen(false);
                      }}
                      className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-[#F6F5F0] dark:hover:bg-[#242422] transition-colors cursor-pointer ${
                        airport.code === value ? 'bg-[#F6F5F0] dark:bg-[#242422]' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#141517] dark:text-[#F4F3EF] truncate">
                          {airport.city}, {airport.country}
                        </p>
                        <p className="text-xs text-[#575652] dark:text-neutral-400 truncate">
                          {airport.name}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 text-[11px] font-bold tracking-wider rounded-[4px] bg-[#EAE8E1] dark:bg-[#2B2A27] text-[#141517] dark:text-[#F4F3EF] shrink-0 tabular-nums">
                        {airport.code}
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const HeroSearch: React.FC<HeroSearchProps> = ({
  initialParams,
  onFlightSearch,
  isSearching = false,
}) => {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();
  const { currency } = useApp();

  const [activeTab, setActiveTab] = useState<ServiceTab>('flight');

  useEffect(() => {
    const svc = urlParams.get('service');
    if (svc === 'flight' || svc === 'hotel' || svc === 'tour' || svc === 'visa') {
      setActiveTab(svc);
    }
  }, [urlParams]);

  // Flight state (default Dhaka -> Cox's Bazar or initialParams)
  const today = getLocalISODate(0);
  const [tripType, setTripType] = useState<TripType>(initialParams.tripType || 'one-way');
  const [origin, setOrigin] = useState(initialParams.origin || 'DAC');
  const [destination, setDestination] = useState(initialParams.destination || 'CXB');
  const [departureDate, setDepartureDate] = useState(() =>
    clampToTodayOrLater(initialParams.departureDate, 0)
  );
  const [returnDate, setReturnDate] = useState(() => {
    const dep = clampToTodayOrLater(initialParams.departureDate, 0);
    return ensureValidEndDate(dep, initialParams.returnDate, 7, true);
  });
  const [multiCityLegs, setMultiCityLegs] = useState<MultiCityLeg[]>(() => {
    if (initialParams.multiCityLegs && initialParams.multiCityLegs.length > 0) {
      return initialParams.multiCityLegs.map((leg, idx) => ({
        ...leg,
        departureDate: clampToTodayOrLater(leg.departureDate, idx === 0 ? 0 : 7),
      }));
    }
    return [
      { id: 'leg-1', origin: 'DAC', destination: 'DXB', departureDate: getLocalISODate(0) },
      { id: 'leg-2', origin: 'DXB', destination: 'LHR', departureDate: getLocalISODate(7) },
    ];
  });
  const [passengers, setPassengers] = useState(initialParams.passengers);
  const [cabinClass, setCabinClass] = useState<CabinClass>(initialParams.cabinClass || 'Economy');
  const [travelerOpen, setTravelerOpen] = useState(false);
  const travelerRef = useRef<HTMLDivElement>(null);

  // Hotel state
  const [hotelCity, setHotelCity] = useState(HOTEL_DESTINATIONS[0].city);
  const [hotelCheckIn, setHotelCheckIn] = useState(() => getLocalISODate(0));
  const [hotelCheckOut, setHotelCheckOut] = useState(() => getLocalISODate(3));
  const [hotelRooms, setHotelRooms] = useState(1);
  const [hotelGuests, setHotelGuests] = useState(2);
  const [hotelGuestOpen, setHotelGuestOpen] = useState(false);
  const [hotelResultsOpen, setHotelResultsOpen] = useState(false);
  const [expandedHotelId, setExpandedHotelId] = useState<string | null>(null);
  const hotelGuestRef = useRef<HTMLDivElement>(null);

  // Tour state
  const [tourDest, setTourDest] = useState(TOUR_DESTINATIONS[0].name);
  const [tourDate, setTourDate] = useState(() => getLocalISODate(7));
  const [tourTravelers, setTourTravelers] = useState(2);

  // Visa state
  const [visaCountry, setVisaCountry] = useState(VISA_COUNTRIES[0].country);
  const [visaType, setVisaType] = useState<(typeof VISA_TYPES)[number]>('Tourist');
  const [visaEntryDate, setVisaEntryDate] = useState(() => getLocalISODate(14));
  const [visaResultOpen, setVisaResultOpen] = useState(false);

  const depInputRef = useRef<HTMLInputElement>(null);
  const retInputRef = useRef<HTMLInputElement>(null);
  const hotelInRef = useRef<HTMLInputElement>(null);
  const hotelOutRef = useRef<HTMLInputElement>(null);
  const tourDateRef = useRef<HTMLInputElement>(null);
  const visaDateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (travelerRef.current && !travelerRef.current.contains(e.target as Node)) {
        setTravelerOpen(false);
      }
      if (hotelGuestRef.current && !hotelGuestRef.current.contains(e.target as Node)) {
        setHotelGuestOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const totalPassengers = passengers.adults + passengers.children + passengers.infants;
  const depDisplay = formatEditorialDate(departureDate);
  const retDisplay = formatEditorialDate(returnDate);
  const checkInDisplay = formatEditorialDate(hotelCheckIn);
  const checkOutDisplay = formatEditorialDate(hotelCheckOut);
  const tourDateDisplay = formatEditorialDate(tourDate);
  const visaDateDisplay = formatEditorialDate(visaEntryDate);

  const handleSwap = () => {
    const prev = origin;
    setOrigin(destination);
    setDestination(prev);
  };

  const updatePassenger = (key: 'adults' | 'children' | 'infants', delta: number) => {
    setPassengers((prev) => {
      const min = key === 'adults' ? 1 : 0;
      const next = Math.max(min, Math.min(9, prev[key] + delta));
      const updated = { ...prev, [key]: next };
      if (updated.infants > updated.adults) {
        updated.infants = updated.adults;
      }
      return updated;
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTravelerOpen(false);

    if (activeTab === 'flight') {
      const safeOrigin = (origin || 'DAC').trim().toUpperCase();
      const safeDestination = (destination || 'DXB').trim().toUpperCase();
      const safeDeparture = clampToTodayOrLater(departureDate, 0);
      const safeReturn =
        tripType === 'round-trip'
          ? ensureValidEndDate(safeDeparture, returnDate, 7, true)
          : undefined;
      const safeCabin: CabinClass =
        cabinClass === 'Economy' ||
        cabinClass === 'Business' ||
        cabinClass === 'First Class'
          ? cabinClass
          : 'Economy';
      const safePassengers = {
        adults: Math.max(1, Number(passengers?.adults) || 1),
        children: Math.max(0, Number(passengers?.children) || 0),
        infants: Math.max(0, Number(passengers?.infants) || 0),
      };

      onFlightSearch({
        tripType: tripType || 'round-trip',
        origin: safeOrigin,
        destination: safeDestination,
        departureDate: safeDeparture,
        returnDate: safeReturn,
        multiCityLegs: tripType === 'multi-city' ? multiCityLegs : undefined,
        passengers: safePassengers,
        cabinClass: safeCabin,
      });
      return;
    }

    if (activeTab === 'tour') {
      const selectedTour = TOUR_DESTINATIONS.find((t) => t.name === tourDest);
      const query = new URLSearchParams({
        q: tourDest,
        date: tourDate,
        travelers: String(tourTravelers),
      });
      if (selectedTour) {
        query.set('category', selectedTour.category);
      }
      navigate(`/tours?${query.toString()}`);
      return;
    }

    if (activeTab === 'hotel') {
      setVisaResultOpen(false);
      setHotelResultsOpen(true);
      window.setTimeout(() => {
        document.getElementById('hero-service-results')?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }, 60);
      return;
    }

    if (activeTab === 'visa') {
      setHotelResultsOpen(false);
      setVisaResultOpen(true);
      window.setTimeout(() => {
        document.getElementById('hero-service-results')?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }, 60);
    }
  };

  const openNativePicker = (ref: React.RefObject<HTMLInputElement | null>) => {
    if (!ref.current) return;
    if (typeof ref.current.showPicker === 'function') {
      try {
        ref.current.showPicker();
      } catch {
        ref.current.focus();
      }
    } else {
      ref.current.focus();
    }
  };

  const selectedVisaInfo =
    VISA_COUNTRIES.find((v) => v.country === visaCountry) || VISA_COUNTRIES[0];
  const hotelNights = nightsBetween(hotelCheckIn, hotelCheckOut);
  const activeHotels = searchHotels(hotelCity);

  const heroSectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(heroScrollProgress, [0, 1], ['0%', '12%']);

  return (
    <div id="top">
      {/* Scenic Full-Bleed Daylight Coastal Hero Banner */}
      <section
        ref={heroSectionRef}
        className="relative min-h-[460px] md:min-h-[520px] w-full flex flex-col justify-end pt-20 pb-14 md:pb-16"
      >
        <div className="absolute inset-0 overflow-hidden">
          <motion.img
            src={`${import.meta.env.BASE_URL}images/hero-coastal.jpg`}
            alt="Sunlit coastal bay destination"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            initial={{ scale: 1.03 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            style={{ y: heroBgY }}
            className="w-full h-[112%] -mt-[2%] object-cover object-center will-change-transform"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-black/45"
          />
        </div>

        {/* Unified Container: Editorial Title + Stacked Multi-Service Booking Widget */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-8 md:mb-10"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/90">
              Intrega Wings &middot; International Air Agency
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl md:text-5xl font-medium text-white tracking-tight">
              Direct ticketing, stays, expeditions &amp; visas.
            </h1>
          </motion.div>

          {/* Stacked Multi-Service Booking Widget */}
          <form onSubmit={handleSearchSubmit} id="flights" className="relative pb-6">
            {/* Floating Top Service Switcher Tabs (Centered Above Main Card) */}
            <div className="flex justify-center">
              <div
                role="tablist"
                aria-label="Booking services"
                className="-mb-5 relative z-20 inline-flex items-center gap-1 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] px-2 shadow-sm"
              >
                {SERVICE_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setHotelResultsOpen(false);
                        setVisaResultOpen(false);
                      }}
                      className={`relative px-4 sm:px-6 py-3.5 text-sm font-medium tracking-[-0.01em] inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? 'text-[#141517] dark:text-[#F4F3EF]'
                          : 'text-[#575652] dark:text-neutral-400 hover:text-[#141517] dark:hover:text-[#F4F3EF]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{tab.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId="hero-service-tab-underline"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute left-3 right-3 bottom-0 h-[2px] bg-[#141517] dark:bg-[#F4F3EF]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Search Card */}
            <div className="w-full bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] rounded-[8px] pt-10 pb-10 px-5 sm:px-6 md:px-8 relative z-10 shadow-sm">
              <AnimatePresence mode="wait">
                {activeTab === 'flight' && (
                  <motion.div
                    key="tab-flight"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {/* Radio Selector Row */}
                    <div className="flex flex-wrap items-center gap-6 mb-5">
                      {(
                        [
                          { id: 'one-way', label: 'One Way' },
                          { id: 'round-trip', label: 'Round Way' },
                          { id: 'multi-city', label: 'Multi City' },
                        ] as const
                      ).map((opt) => {
                        const checked = tripType === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setTripType(opt.id)}
                            className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer group"
                          >
                            <span
                              className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                                checked
                                  ? 'border-[#141517] dark:border-[#F4F3EF]'
                                  : 'border-[#C8C5BC] dark:border-neutral-600 group-hover:border-[#141517] dark:group-hover:border-neutral-400'
                              }`}
                            >
                              {checked && (
                                <motion.span
                                  layoutId="hero-trip-type-dot"
                                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                                  className="w-2 h-2 rounded-full bg-[#141517] dark:bg-[#F4F3EF]"
                                />
                              )}
                            </span>
                            <span
                              className={
                                checked
                                  ? 'text-[#141517] dark:text-[#F4F3EF]'
                                  : 'text-[#575652] dark:text-neutral-400 group-hover:text-[#141517] dark:group-hover:text-[#F4F3EF]'
                              }
                            >
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {tripType !== 'multi-city' ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 items-stretch">
                        {/* FROM + Swap + TO */}
                        <div className="md:col-span-2 lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 relative">
                          <BoxAirportPicker
                            id="flight-origin-input"
                            label="From"
                            value={origin}
                            onChange={setOrigin}
                          />

                          {/* Circular Swap Button Straddling FROM / TO */}
                          <button
                            type="button"
                            onClick={handleSwap}
                            aria-label="Swap departure and arrival airports"
                            className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] transition-colors cursor-pointer absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 shadow-xs"
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                          </button>

                          <BoxAirportPicker
                            id="flight-dest-input"
                            label="To"
                            value={destination}
                            onChange={setDestination}
                          />
                        </div>

                        {/* Combined DEPARTURE DATE | RETURN DATE Split Box */}
                        <div className="md:col-span-1 lg:col-span-4 grid grid-cols-2 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#161615] divide-x divide-[#E2DFD7] dark:divide-[#2B2A27] overflow-hidden">
                          {/* Departure Date */}
                          <div
                            onClick={() => openNativePicker(depInputRef)}
                            className="relative px-3.5 py-3 hover:bg-[#F6F5F0]/70 dark:hover:bg-[#1C1C1A] transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
                              Departure Date
                              <ChevronDown className="w-3 h-3" />
                            </span>
                            <span className="block font-display text-base font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums mt-0.5">
                              {depDisplay.shortDate}
                            </span>
                            <span className="block text-xs text-[#575652] dark:text-neutral-400 truncate mt-0.5">
                              {depDisplay.weekday}
                            </span>
                            <input
                              ref={depInputRef}
                              type="date"
                              min={today}
                              value={departureDate}
                              onChange={(e) => {
                                const nextDep = e.target.value;
                                if (!nextDep) return;
                                setDepartureDate(nextDep);
                                if (!returnDate || returnDate < nextDep) {
                                  setReturnDate(addDaysToISODate(nextDep, 7));
                                }
                              }}
                              aria-label="Departure Date"
                              className="sr-only"
                            />
                          </div>

                          {/* Return Date */}
                          <div
                            onClick={() => {
                              if (tripType === 'one-way') {
                                setTripType('round-trip');
                              }
                              window.setTimeout(() => openNativePicker(retInputRef), 40);
                            }}
                            className="relative px-3.5 py-3 hover:bg-[#F6F5F0]/70 dark:hover:bg-[#1C1C1A] transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
                              Return Date
                              <ChevronDown className="w-3 h-3" />
                            </span>
                            {tripType === 'round-trip' ? (
                              <>
                                <span className="block font-display text-base font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums mt-0.5">
                                  {retDisplay.shortDate}
                                </span>
                                <span className="block text-xs text-[#575652] dark:text-neutral-400 truncate mt-0.5">
                                  {retDisplay.weekday}
                                </span>
                              </>
                            ) : (
                              <span className="block text-xs text-[#575652] dark:text-neutral-400 mt-1.5 leading-snug">
                                Save more on return flight
                              </span>
                            )}
                            <input
                              ref={retInputRef}
                              type="date"
                              value={returnDate}
                              min={departureDate || today}
                              onChange={(e) => {
                                const nextRet = e.target.value;
                                if (!nextRet) return;
                                setReturnDate(
                                  nextRet < departureDate ? departureDate : nextRet
                                );
                              }}
                              aria-label="Return Date"
                              className="sr-only"
                            />
                          </div>
                        </div>

                        {/* TRAVELER, CLASS */}
                        <div ref={travelerRef} className="md:col-span-1 lg:col-span-2 relative">
                          <button
                            type="button"
                            onClick={() => setTravelerOpen((prev) => !prev)}
                            className="w-full h-full text-left px-4 py-3 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#161615] hover:border-[#141517] dark:hover:border-neutral-500 transition-colors cursor-pointer"
                          >
                            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
                              Traveler, Class
                            </span>
                            <span className="block font-display text-base sm:text-lg font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums truncate mt-0.5">
                              {totalPassengers} {totalPassengers === 1 ? 'Traveler' : 'Travelers'}
                            </span>
                            <span className="block text-xs text-[#575652] dark:text-neutral-400 truncate mt-0.5">
                              {cabinClass}
                            </span>
                          </button>

                          {travelerOpen && (
                            <div className="absolute right-0 mt-1.5 w-72 z-50 rounded-[6px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] p-4 shadow-lg space-y-4">
                              {(
                                [
                                  { key: 'adults', label: 'Adults', sub: '12+ years' },
                                  { key: 'children', label: 'Children', sub: '2–11 years' },
                                  { key: 'infants', label: 'Infants', sub: 'Under 2 years' },
                                ] as const
                              ).map((row) => (
                                <div key={row.key} className="flex items-center justify-between">
                                  <div>
                                    <p className="text-sm font-semibold text-[#141517] dark:text-[#F4F3EF]">
                                      {row.label}
                                    </p>
                                    <p className="text-xs text-[#575652] dark:text-neutral-400">
                                      {row.sub}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2.5">
                                    <button
                                      type="button"
                                      onClick={() => updatePassenger(row.key, -1)}
                                      className="w-7 h-7 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] flex items-center justify-center text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] cursor-pointer"
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span className="w-5 text-center text-sm font-semibold text-[#141517] dark:text-[#F4F3EF] tabular-nums">
                                      {passengers[row.key]}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => updatePassenger(row.key, 1)}
                                      className="w-7 h-7 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] flex items-center justify-center text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] cursor-pointer"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))}

                              <div className="pt-3 border-t border-[#E2DFD7] dark:border-[#2B2A27]">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400 mb-2">
                                  Cabin Class
                                </p>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {(
                                    ['Economy', 'Business', 'First Class'] as CabinClass[]
                                  ).map((cls) => (
                                    <button
                                      key={cls}
                                      type="button"
                                      onClick={() => setCabinClass(cls)}
                                      className={`px-2.5 py-2 rounded-[4px] text-xs font-medium border transition-colors cursor-pointer ${
                                        cabinClass === cls
                                          ? 'bg-[#141517] text-white border-[#141517] dark:bg-[#F4F3EF] dark:text-[#141517] dark:border-[#F4F3EF]'
                                          : 'border-[#D4D2CA] dark:border-[#32322E] text-[#575652] dark:text-neutral-300 hover:bg-[#EAE8E1] hover:text-[#141517] dark:hover:bg-[#272724] dark:hover:text-white'
                                      }`}
                                    >
                                      {cls}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      /* Multi-City Legs */
                      <div className="space-y-3">
                        {multiCityLegs.map((leg, idx) => (
                          <div
                            key={leg.id}
                            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch"
                          >
                            <div className="md:col-span-4">
                              <BoxAirportPicker
                                id={`hero-mc-from-${idx}`}
                                label={`Flight ${idx + 1} · From`}
                                value={leg.origin}
                                onChange={(code) =>
                                  setMultiCityLegs((prev) =>
                                    prev.map((item) =>
                                      item.id === leg.id ? { ...item, origin: code } : item
                                    )
                                  )
                                }
                              />
                            </div>
                            <div className="md:col-span-4">
                              <BoxAirportPicker
                                id={`hero-mc-to-${idx}`}
                                label={`Flight ${idx + 1} · To`}
                                value={leg.destination}
                                onChange={(code) =>
                                  setMultiCityLegs((prev) =>
                                    prev.map((item) =>
                                      item.id === leg.id ? { ...item, destination: code } : item
                                    )
                                  )
                                }
                              />
                            </div>
                            <div className="md:col-span-3">
                              <label className="block h-full px-4 py-3 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#161615]">
                                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
                                  Departure
                                </span>
                                <input
                                  type="date"
                                  min={idx === 0 ? today : multiCityLegs[idx - 1]?.departureDate || today}
                                  value={leg.departureDate}
                                  onChange={(e) =>
                                    setMultiCityLegs((prev) =>
                                      prev.map((item) =>
                                        item.id === leg.id
                                          ? { ...item, departureDate: e.target.value }
                                          : item
                                      )
                                    )
                                  }
                                  className="mt-1 w-full bg-transparent text-sm font-semibold text-[#141517] dark:text-[#F4F3EF] tabular-nums focus:outline-none"
                                />
                              </label>
                            </div>
                            <div className="md:col-span-1 flex items-center justify-end">
                              {multiCityLegs.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setMultiCityLegs((prev) =>
                                      prev.filter((item) => item.id !== leg.id)
                                    )
                                  }
                                  aria-label="Remove flight leg"
                                  className="p-2.5 rounded-[4px] text-[#575652] hover:text-red-600 dark:text-neutral-400 dark:hover:text-red-400 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                        {multiCityLegs.length < 4 && (
                          <button
                            type="button"
                            onClick={() => {
                              const last = multiCityLegs[multiCityLegs.length - 1];
                              setMultiCityLegs((prev) => [
                                ...prev,
                                {
                                  id: `leg-${Date.now()}`,
                                  origin: last?.destination || 'DXB',
                                  destination: 'SIN',
                                  departureDate: addDaysToISODate(last?.departureDate || today, 4),
                                },
                              ]);
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#141517] dark:text-[#F4F3EF] hover:underline cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add another flight
                          </button>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'hotel' && (
                  <motion.div
                    key="tab-hotel"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch"
                  >
                    {/* CITY / DESTINATION */}
                    <div className="md:col-span-5">
                      <label className="block h-full px-4 py-3 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#161615] hover:border-[#141517] dark:hover:border-neutral-500 transition-colors">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
                          City / Destination
                        </span>
                        <select
                          value={hotelCity}
                          onChange={(e) => {
                            setHotelCity(e.target.value);
                            setExpandedHotelId(null);
                          }}
                          className="w-full bg-transparent font-display text-base sm:text-lg font-bold text-[#141517] dark:text-[#F4F3EF] mt-0.5 focus:outline-none cursor-pointer"
                        >
                          {HOTEL_DESTINATIONS.map((d) => (
                            <option key={d.city} value={d.city} className="bg-white dark:bg-[#1C1C1A]">
                              {d.city}
                            </option>
                          ))}
                        </select>
                        <span className="block text-xs text-[#575652] dark:text-neutral-400 truncate mt-0.5">
                          {HOTEL_DESTINATIONS.find((d) => d.city === hotelCity)?.subtitle}
                        </span>
                      </label>
                    </div>

                    {/* CHECK-IN | CHECK-OUT */}
                    <div className="md:col-span-4 grid grid-cols-2 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#161615] divide-x divide-[#E2DFD7] dark:divide-[#2B2A27] overflow-hidden">
                      <div
                        onClick={() => openNativePicker(hotelInRef)}
                        className="px-3.5 py-3 hover:bg-[#F6F5F0]/70 dark:hover:bg-[#1C1C1A] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
                          Check-In <ChevronDown className="w-3 h-3" />
                        </span>
                        <span className="block font-display text-base font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums mt-0.5">
                          {checkInDisplay.shortDate}
                        </span>
                        <span className="block text-xs text-[#575652] dark:text-neutral-400 mt-0.5">
                          {checkInDisplay.weekday}
                        </span>
                        <input
                          ref={hotelInRef}
                          type="date"
                          min={today}
                          value={hotelCheckIn}
                          onChange={(e) => {
                            const nextIn = e.target.value;
                            if (!nextIn) return;
                            setHotelCheckIn(nextIn);
                            if (!hotelCheckOut || hotelCheckOut <= nextIn) {
                              setHotelCheckOut(addDaysToISODate(nextIn, 3));
                            }
                          }}
                          aria-label="Check-in Date"
                          className="sr-only"
                        />
                      </div>

                      <div
                        onClick={() => openNativePicker(hotelOutRef)}
                        className="px-3.5 py-3 hover:bg-[#F6F5F0]/70 dark:hover:bg-[#1C1C1A] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
                          Check-Out <ChevronDown className="w-3 h-3" />
                        </span>
                        <span className="block font-display text-base font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums mt-0.5">
                          {checkOutDisplay.shortDate}
                        </span>
                        <span className="block text-xs text-[#575652] dark:text-neutral-400 mt-0.5">
                          {checkOutDisplay.weekday}
                        </span>
                        <input
                          ref={hotelOutRef}
                          type="date"
                          value={hotelCheckOut}
                          min={addDaysToISODate(hotelCheckIn, 1)}
                          onChange={(e) => {
                            const nextOut = e.target.value;
                            if (!nextOut) return;
                            setHotelCheckOut(nextOut);
                          }}
                          aria-label="Check-out Date"
                          className="sr-only"
                        />
                      </div>
                    </div>

                    {/* ROOMS & GUESTS */}
                    <div ref={hotelGuestRef} className="md:col-span-3 relative">
                      <button
                        type="button"
                        onClick={() => setHotelGuestOpen((prev) => !prev)}
                        className="w-full h-full text-left px-4 py-3 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#161615] hover:border-[#141517] dark:hover:border-neutral-500 transition-colors cursor-pointer"
                      >
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
                          Rooms &amp; Guests
                        </span>
                        <span className="block font-display text-base sm:text-lg font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums truncate mt-0.5">
                          {hotelRooms} {hotelRooms === 1 ? 'Room' : 'Rooms'}, {hotelGuests}{' '}
                          {hotelGuests === 1 ? 'Guest' : 'Guests'}
                        </span>
                        <span className="block text-xs text-[#575652] dark:text-neutral-400 mt-0.5 tabular-nums">
                          {hotelNights} {hotelNights === 1 ? 'Night' : 'Nights'} stay
                        </span>
                      </button>

                      {hotelGuestOpen && (
                        <div className="absolute right-0 mt-1.5 w-64 z-50 rounded-[6px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] p-4 shadow-lg space-y-3.5">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-[#141517] dark:text-[#F4F3EF]">
                              Rooms
                            </span>
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => setHotelRooms((r) => Math.max(1, r - 1))}
                                className="w-7 h-7 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] flex items-center justify-center text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-5 text-center text-sm font-semibold tabular-nums text-[#141517] dark:text-[#F4F3EF]">
                                {hotelRooms}
                              </span>
                              <button
                                type="button"
                                onClick={() => setHotelRooms((r) => Math.min(6, r + 1))}
                                className="w-7 h-7 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] flex items-center justify-center text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-[#141517] dark:text-[#F4F3EF]">
                              Guests
                            </span>
                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => setHotelGuests((g) => Math.max(1, g - 1))}
                                className="w-7 h-7 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] flex items-center justify-center text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-5 text-center text-sm font-semibold tabular-nums text-[#141517] dark:text-[#F4F3EF]">
                                {hotelGuests}
                              </span>
                              <button
                                type="button"
                                onClick={() => setHotelGuests((g) => Math.min(12, g + 1))}
                                className="w-7 h-7 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] flex items-center justify-center text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'tour' && (
                  <motion.div
                    key="tab-tour"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch"
                  >
                    {/* DESTINATION / DIVISION */}
                    <div className="md:col-span-5">
                      <label className="block h-full px-4 py-3 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#161615] hover:border-[#141517] dark:hover:border-neutral-500 transition-colors">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
                          Destination / Division
                        </span>
                        <select
                          value={tourDest}
                          onChange={(e) => setTourDest(e.target.value)}
                          className="w-full bg-transparent font-display text-base sm:text-lg font-bold text-[#141517] dark:text-[#F4F3EF] mt-0.5 focus:outline-none cursor-pointer"
                        >
                          {TOUR_DESTINATIONS.map((t) => (
                            <option key={t.name} value={t.name} className="bg-white dark:bg-[#1C1C1A]">
                              {t.name}
                            </option>
                          ))}
                        </select>
                        <span className="block text-xs text-[#575652] dark:text-neutral-400 truncate mt-0.5">
                          {TOUR_DESTINATIONS.find((t) => t.name === tourDest)?.division}
                        </span>
                      </label>
                    </div>

                    {/* PREFERRED MONTH / DATE */}
                    <div
                      onClick={() => openNativePicker(tourDateRef)}
                      className="md:col-span-4 px-4 py-3 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#161615] hover:border-[#141517] dark:hover:border-neutral-500 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
                        Preferred Date <Calendar className="w-3 h-3" />
                      </span>
                      <span className="block font-display text-base sm:text-lg font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums mt-0.5">
                        {tourDateDisplay.shortDate}
                      </span>
                      <span className="block text-xs text-[#575652] dark:text-neutral-400 mt-0.5">
                        {tourDateDisplay.weekday}
                      </span>
                      <input
                        ref={tourDateRef}
                        type="date"
                        min={today}
                        value={tourDate}
                        onChange={(e) => setTourDate(e.target.value)}
                        aria-label="Preferred Tour Date"
                        className="sr-only"
                      />
                    </div>

                    {/* TRAVELERS */}
                    <div className="md:col-span-3 px-4 py-3 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#161615] flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
                          Travelers
                        </span>
                        <span className="block font-display text-base sm:text-lg font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums mt-0.5">
                          {tourTravelers} {tourTravelers === 1 ? 'Adult' : 'Adults'}
                        </span>
                        <span className="block text-xs text-[#575652] dark:text-neutral-400 mt-0.5">
                          Return flights included
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setTourTravelers((n) => Math.max(1, n - 1))}
                          className="w-7 h-7 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] flex items-center justify-center text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setTourTravelers((n) => Math.min(12, n + 1))}
                          className="w-7 h-7 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] flex items-center justify-center text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'visa' && (
                  <motion.div
                    key="tab-visa"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch"
                  >
                    {/* COUNTRY */}
                    <div className="md:col-span-5">
                      <label className="block h-full px-4 py-3 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#161615] hover:border-[#141517] dark:hover:border-neutral-500 transition-colors">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
                          Country
                        </span>
                        <select
                          value={visaCountry}
                          onChange={(e) => setVisaCountry(e.target.value)}
                          className="w-full bg-transparent font-display text-base sm:text-lg font-bold text-[#141517] dark:text-[#F4F3EF] mt-0.5 focus:outline-none cursor-pointer"
                        >
                          {VISA_COUNTRIES.map((v) => (
                            <option key={v.country} value={v.country} className="bg-white dark:bg-[#1C1C1A]">
                              {v.country}
                            </option>
                          ))}
                        </select>
                        <span className="block text-xs text-[#575652] dark:text-neutral-400 truncate mt-0.5">
                          {selectedVisaInfo.region}
                        </span>
                      </label>
                    </div>

                    {/* VISA TYPE */}
                    <div className="md:col-span-4 px-4 py-3 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#161615]">
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400 mb-2">
                        Visa Type
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {VISA_TYPES.map((vt) => (
                          <button
                            key={vt}
                            type="button"
                            onClick={() => setVisaType(vt)}
                            className={`py-1.5 rounded-[4px] text-xs font-medium border transition-colors cursor-pointer ${
                              visaType === vt
                                ? 'bg-[#141517] text-white border-[#141517] dark:bg-[#F4F3EF] dark:text-[#141517] dark:border-[#F4F3EF]'
                                : 'border-[#D4D2CA] dark:border-[#32322E] text-[#575652] dark:text-neutral-300 hover:bg-[#EAE8E1] hover:text-[#141517] dark:hover:bg-[#272724] dark:hover:text-white'
                            }`}
                          >
                            {vt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* ENTRY DATE */}
                    <div
                      onClick={() => openNativePicker(visaDateRef)}
                      className="md:col-span-3 px-4 py-3 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#161615] hover:border-[#141517] dark:hover:border-neutral-500 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#575652] dark:text-neutral-400">
                        Entry Date <Calendar className="w-3 h-3" />
                      </span>
                      <span className="block font-display text-base sm:text-lg font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums mt-0.5">
                        {visaDateDisplay.shortDate}
                      </span>
                      <span className="block text-xs text-[#575652] dark:text-neutral-400 mt-0.5">
                        {visaDateDisplay.weekday}
                      </span>
                      <input
                        ref={visaDateRef}
                        type="date"
                        min={today}
                        value={visaEntryDate}
                        onChange={(e) => setVisaEntryDate(e.target.value)}
                        aria-label="Expected Entry Date"
                        className="sr-only"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Overlapping Primary Search CTA Button */}
            <button
              id="hero-search-submit"
              type="submit"
              className="-mb-5 absolute left-1/2 -translate-x-1/2 bottom-0 z-30 bg-[#141517] text-white hover:bg-[#27292D] hover:text-white dark:bg-[#F4F3EF] dark:text-[#141517] dark:hover:bg-white dark:hover:text-[#141517] rounded-[4px] h-11 px-10 font-medium text-sm tracking-[-0.01em] active:scale-[0.98] transition-colors duration-150 cursor-pointer inline-flex items-center gap-2 shadow-sm"
            >
              <Search className="w-4 h-4" />
              <span>{isSearching && activeTab === 'flight' ? 'Search flights' : 'Search'}</span>
            </button>
          </form>
        </div>
      </section>

      {/* Inline Service Results Drawer for Hotel & Visa Searches */}
      <AnimatePresence>
        {(hotelResultsOpen || visaResultOpen) && (
          <motion.section
            id="hero-service-results"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4"
          >
            {hotelResultsOpen && (
              <div className="rounded-[4px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2DFD7] dark:border-[#2B2A27]">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0F2942] dark:text-[#8FA8C2]">
                      Intrega Wings Partner Stays &middot; {hotelCity || 'All Destinations'}
                    </p>
                    <h3 className="font-serif text-2xl font-medium text-[#141517] dark:text-[#F4F3EF] mt-1 tabular-nums">
                      {activeHotels.length} {activeHotels.length === 1 ? 'hotel' : 'hotels'} found &middot;{' '}
                      {checkInDisplay.shortDate} – {checkOutDisplay.shortDate} ({hotelNights}{' '}
                      {hotelNights === 1 ? 'Night' : 'Nights'})
                    </h3>
                    <p className="text-xs text-[#575652] dark:text-neutral-400 mt-1 tabular-nums">
                      {hotelRooms} {hotelRooms === 1 ? 'Room' : 'Rooms'} &middot; {hotelGuests}{' '}
                      {hotelGuests === 1 ? 'Guest' : 'Guests'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHotelResultsOpen(false)}
                    aria-label="Close hotel results"
                    className="p-2 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {activeHotels.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <p className="font-serif text-xl text-[#141517] dark:text-[#F4F3EF]">
                      0 hotels found for &ldquo;{hotelCity}&rdquo;
                    </p>
                    <p className="text-xs text-[#575652] dark:text-neutral-400">
                      No partner stays match this destination right now. Try searching Cox&apos;s Bazar, Dubai, Singapore, Dhaka, Bangkok, London, or Tokyo.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5 mt-6">
                    {activeHotels.map((hotel) => {
                      const startingPriceBdt = Math.min(
                        ...hotel.rooms.map((r) => r.pricePerNight)
                      );
                      const isExpanded = expandedHotelId === hotel.id;

                      return (
                        <article
                          key={hotel.id}
                          className="rounded-[4px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0]/45 dark:bg-[#161615] overflow-hidden"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
                            {/* Cover Photo */}
                            <div className="md:col-span-4 relative bg-[#EAE8E1] dark:bg-[#141517] overflow-hidden">
                              <img
                                src={hotel.coverImage}
                                alt={hotel.name}
                                loading="lazy"
                                decoding="async"
                                onError={(e) => {
                                  const img = e.currentTarget;
                                  if (img.dataset.fallbackApplied) return;
                                  img.dataset.fallbackApplied = '1';
                                  img.src = HOTEL_FALLBACK_IMAGE;
                                }}
                                className="w-full h-full aspect-[16/10] md:aspect-auto object-cover"
                              />
                              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[4px] bg-[#141517]/85 text-[#F6F5F0] text-[10px] font-semibold uppercase tracking-wider">
                                {hotel.starCount}-Star
                              </span>
                            </div>

                            {/* Hotel Info & Actions */}
                            <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
                              <div>
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#0F2942] dark:text-[#8FA8C2]">
                                  <span>{hotel.rating}</span>
                                  <span>{hotel.board}</span>
                                </div>
                                <h4 className="font-serif text-xl sm:text-2xl font-medium text-[#141517] dark:text-[#F4F3EF] mt-1.5">
                                  {hotel.name}
                                </h4>
                                <p className="text-xs text-[#575652] dark:text-neutral-400 mt-1 flex items-center gap-1.5">
                                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                                  <span>
                                    {hotel.city}, {hotel.country} &middot; {hotel.district}
                                  </span>
                                </p>
                              </div>

                              <div className="pt-4 border-t border-[#E2DFD7] dark:border-[#2B2A27] flex flex-wrap items-end justify-between gap-4">
                                <div>
                                  <p className="text-[10px] uppercase tracking-wider text-[#575652] dark:text-neutral-400">
                                    Starting from
                                  </p>
                                  <p className="font-display text-xl font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums">
                                    BDT {startingPriceBdt.toLocaleString()}{' '}
                                    <span className="text-xs font-normal text-[#575652] dark:text-neutral-400">
                                      / night
                                    </span>
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedHotelId(isExpanded ? null : hotel.id)
                                    }
                                    className="group h-9 px-4 rounded-[4px] border border-[#141517]/25 dark:border-white/25 bg-white dark:bg-[#1C1C1A] text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                                  >
                                    <span>{isExpanded ? 'Hide Rooms' : 'View Rooms & Prices'}</span>
                                    <ArrowRight
                                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                                        isExpanded ? 'rotate-90' : 'group-hover:translate-x-0.5'
                                      }`}
                                    />
                                  </button>

                                  <a
                                    href={hotel.officialUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="h-9 px-4 rounded-[4px] bg-[#141517] text-[#F6F5F0] hover:bg-[#27292D] hover:text-white dark:bg-[#F6F5F0] dark:text-[#141517] dark:hover:bg-white dark:hover:text-[#141517] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                                  >
                                    View Rates on Official Site <ArrowUpRight className="w-3.5 h-3.5" />
                                  </a>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Expandable Room Options Grid */}
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="border-t border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] p-5 sm:p-6"
                              >
                                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F2942] dark:text-[#8FA8C2] mb-4">
                                  Available Room Types &middot; {hotelNights}{' '}
                                  {hotelNights === 1 ? 'Night' : 'Nights'} &times; {hotelRooms}{' '}
                                  {hotelRooms === 1 ? 'Room' : 'Rooms'}
                                </p>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                  {hotel.rooms.map((room) => {
                                    const totalBdt = room.pricePerNight * hotelNights * hotelRooms;
                                    return (
                                      <div
                                        key={room.id}
                                        className="rounded-[4px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0]/55 dark:bg-[#141517] overflow-hidden flex flex-col justify-between"
                                      >
                                        <div>
                                          <img
                                            src={room.image}
                                            alt={room.name}
                                            loading="lazy"
                                            decoding="async"
                                            onError={(e) => {
                                              const img = e.currentTarget;
                                              if (img.dataset.fallbackApplied) return;
                                              img.dataset.fallbackApplied = '1';
                                              img.src = HOTEL_FALLBACK_IMAGE;
                                            }}
                                            className="w-full aspect-[16/10] object-cover"
                                          />
                                          <div className="p-4 space-y-2.5">
                                            <h5 className="font-serif text-base font-medium text-[#141517] dark:text-[#F4F3EF]">
                                              {room.name}
                                            </h5>
                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#575652] dark:text-neutral-400">
                                              <span className="inline-flex items-center gap-1">
                                                <BedDouble className="w-3.5 h-3.5" />
                                                {room.bedType}
                                              </span>
                                              <span className="inline-flex items-center gap-1 tabular-nums">
                                                <Users className="w-3.5 h-3.5" />
                                                Max {room.maxGuests}
                                              </span>
                                              <span className="tabular-nums">{room.sizeSqm} m&sup2;</span>
                                            </div>
                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                              {room.highlights.map((hl) => (
                                                <span
                                                  key={hl}
                                                  className="px-2 py-0.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] text-[10px] font-medium text-[#141517] dark:text-neutral-300"
                                                >
                                                  {hl}
                                                </span>
                                              ))}
                                            </div>
                                          </div>
                                        </div>

                                        <div className="px-4 py-3 border-t border-[#E2DFD7] dark:border-[#2B2A27] flex items-end justify-between gap-2">
                                          <div>
                                            <p className="text-[10px] uppercase tracking-wider text-[#575652] dark:text-neutral-400">
                                              Per Night
                                            </p>
                                            <p className="font-display text-sm font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums">
                                              BDT {room.pricePerNight.toLocaleString()}
                                            </p>
                                          </div>
                                          <div className="text-right">
                                            <p className="text-[10px] uppercase tracking-wider text-[#575652] dark:text-neutral-400 tabular-nums">
                                              Total ({hotelNights}N &middot; {hotelRooms}R)
                                            </p>
                                            <p className="font-display text-sm font-bold text-[#0F2942] dark:text-[#8FA8C2] tabular-nums">
                                              BDT {totalBdt.toLocaleString()}
                                            </p>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {visaResultOpen && (
              <div className="rounded-[8px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2DFD7] dark:border-[#2B2A27]">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0F2942] dark:text-[#8FA8C2]">
                      Intrega Wings Visa Desk &middot; {visaType} Visa
                    </p>
                    <h3 className="font-serif text-2xl font-medium text-[#141517] dark:text-[#F4F3EF] mt-1">
                      {selectedVisaInfo.country} — Requirements &amp; Processing
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVisaResultOpen(false)}
                    aria-label="Close visa details"
                    className="p-2 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-5 items-start">
                  <div className="lg:col-span-4 space-y-3">
                    <div className="p-4 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0]/50 dark:bg-[#161615]">
                      <p className="text-[10px] uppercase tracking-wider text-[#575652] dark:text-neutral-400">
                        Processing Window
                      </p>
                      <p className="text-sm font-semibold text-[#141517] dark:text-[#F4F3EF] mt-1 flex items-center gap-1.5 tabular-nums">
                        <Clock className="w-4 h-4 text-[#0F2942] dark:text-[#8FA8C2]" />
                        {selectedVisaInfo.processing}
                      </p>
                    </div>
                    <div className="p-4 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0]/50 dark:bg-[#161615]">
                      <p className="text-[10px] uppercase tracking-wider text-[#575652] dark:text-neutral-400">
                        Validity &amp; Target Entry
                      </p>
                      <p className="text-sm font-semibold text-[#141517] dark:text-[#F4F3EF] mt-1 tabular-nums">
                        {selectedVisaInfo.validity} &middot; Entry {visaDateDisplay.shortDate}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#575652] dark:text-neutral-400 mb-3">
                      Core Document Checklist
                    </p>
                    <ul className="space-y-2.5">
                      {selectedVisaInfo.docs.map((doc) => (
                        <li
                          key={doc}
                          className="flex items-start gap-2.5 text-sm text-[#141517] dark:text-[#F4F3EF]"
                        >
                          <Check className="w-4 h-4 mt-0.5 text-[#0F2942] dark:text-[#8FA8C2] shrink-0" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-3 p-5 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0]/60 dark:bg-[#161615]">
                    <p className="text-[10px] uppercase tracking-wider text-[#575652] dark:text-neutral-400">
                      Embassy &amp; Handling Fee
                    </p>
                    <p className="font-display text-2xl font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums mt-1">
                      {formatPrice(selectedVisaInfo.feeUsd, currency)}
                    </p>
                    <p className="text-xs text-[#575652] dark:text-neutral-400 mt-1 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> Verified file pre-check
                    </p>
                    <a
                      href={selectedVisaInfo.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 w-full h-10 px-4 rounded-[4px] bg-[#141517] text-white hover:bg-[#27292D] hover:text-white dark:bg-[#F4F3EF] dark:text-[#141517] dark:hover:bg-white dark:hover:text-[#141517] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Apply on Official Portal <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                    <p className="text-[10px] text-[#575652] dark:text-neutral-400 text-center mt-2">
                      Opens {selectedVisaInfo.portalLabel}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};
