import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Calendar,
  ChevronDown,
  MapPin,
  Minus,
  PlaneTakeoff,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { getAirportByCode, searchAirports } from '../data/airports';
import type { CabinClass, FlightSearchParams, MultiCityLeg, TripType } from '../types';
import {
  addDaysToISODate,
  clampToTodayOrLater,
  ensureValidEndDate,
  getLocalISODate,
} from '../utils/dateUtils';

interface FlightSearchEngineProps {
  initialParams: FlightSearchParams;
  onSearch: (params: FlightSearchParams) => void;
  isSearching: boolean;
}

interface AirportPickerProps {
  id: string;
  label: string;
  value: string;
  onChange: (code: string) => void;
}

const AirportPicker: React.FC<AirportPickerProps> = ({ id, label, value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const selected = getAirportByCode(value);
  const matches = searchAirports(query).slice(0, 30);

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
    <div ref={wrapperRef} className="relative">
      <label
        htmlFor={id}
        className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-1.5"
      >
        {label}
      </label>
      <button
        id={id}
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setQuery('');
        }}
        className="w-full text-left px-3.5 py-3 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413] hover:border-[#0F2942] dark:hover:border-neutral-500 transition-colors flex items-center justify-between gap-2 cursor-pointer"
      >
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="font-display font-bold text-lg text-[#141413] dark:text-white tracking-tight">
              {selected.code}
            </span>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
              {selected.city}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {selected.country} &bull; {selected.name}
          </p>
        </div>
        <MapPin className="w-4 h-4 text-[#0F2942] dark:text-[#8FA8C2] shrink-0" />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-2 z-50 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A]  overflow-hidden">
          <div className="p-2.5 border-b border-[#E2DFD7] dark:border-[#2B2A27]">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city, country, or IATA code..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-[#F6F5F0] dark:bg-[#141413] border border-[#E2DFD7] dark:border-[#2B2A27] text-[#141413] dark:text-white focus:outline-none focus:border-[#0F2942] dark:border-[#8FA8C2]"
              />
            </div>
          </div>
          <ul data-lenis-prevent className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5">
            {matches.length === 0 ? (
              <li className="px-4 py-4 text-sm text-slate-500 text-center">
                No matching international airports found.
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
                    className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-[#1B365D]/5 dark:hover:bg-white/5 transition-colors cursor-pointer ${
                      airport.code === value ? 'bg-[#0F2942]/10' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#141413] dark:text-white truncate">
                        {airport.city}, {airport.country}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {airport.name}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 text-xs font-bold tracking-wider rounded bg-[#1B365D]/8 dark:bg-[#8FA8C2]/15 text-[#141413] dark:text-[#F4F3EF] shrink-0">
                      {airport.code}
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

const POPULAR_ROUTES = [
  { origin: 'DAC', destination: 'DXB', label: 'Dhaka → Dubai' },
  { origin: 'LHR', destination: 'DAC', label: 'London → Dhaka' },
  { origin: 'DAC', destination: 'CXB', label: "Dhaka → Cox's Bazar" },
  { origin: 'DAC', destination: 'SIN', label: 'Dhaka → Singapore' },
  { origin: 'LHR', destination: 'DXB', label: 'London → Dubai' },
];

export const FlightSearchEngine: React.FC<FlightSearchEngineProps> = ({
  initialParams,
  onSearch,
  isSearching,
}) => {
  const today = getLocalISODate(0);
  const [tripType, setTripType] = useState<TripType>(initialParams.tripType);
  const [origin, setOrigin] = useState(initialParams.origin);
  const [destination, setDestination] = useState(initialParams.destination);
  const [departureDate, setDepartureDate] = useState(() =>
    clampToTodayOrLater(initialParams.departureDate, 0)
  );
  const [returnDate, setReturnDate] = useState(() =>
    ensureValidEndDate(
      clampToTodayOrLater(initialParams.departureDate, 0),
      initialParams.returnDate,
      7,
      true
    )
  );
  const [multiCityLegs, setMultiCityLegs] = useState<MultiCityLeg[]>(() => {
    const baseDep = clampToTodayOrLater(initialParams.departureDate, 0);
    if (initialParams.multiCityLegs && initialParams.multiCityLegs.length > 0) {
      return initialParams.multiCityLegs.map((leg, idx) => ({
        ...leg,
        departureDate: clampToTodayOrLater(leg.departureDate, idx === 0 ? 0 : 7),
      }));
    }
    return [
      { id: 'leg-1', origin: 'LHR', destination: 'DXB', departureDate: baseDep },
      { id: 'leg-2', origin: 'DXB', destination: 'HND', departureDate: addDaysToISODate(baseDep, 4) },
    ];
  });
  const [passengers, setPassengers] = useState(initialParams.passengers);
  const [cabinClass, setCabinClass] = useState<CabinClass>(initialParams.cabinClass);
  const [paxOpen, setPaxOpen] = useState(false);
  const paxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nextDep = clampToTodayOrLater(initialParams.departureDate, 0);
    setTripType(initialParams.tripType);
    setOrigin(initialParams.origin.trim().toUpperCase());
    setDestination(initialParams.destination.trim().toUpperCase());
    setDepartureDate(nextDep);
    setReturnDate(ensureValidEndDate(nextDep, initialParams.returnDate, 7, true));
    setPassengers(initialParams.passengers);
    setCabinClass(initialParams.cabinClass);
  }, [
    initialParams.tripType,
    initialParams.origin,
    initialParams.destination,
    initialParams.departureDate,
    initialParams.returnDate,
    initialParams.cabinClass,
    initialParams.passengers.adults,
    initialParams.passengers.children,
    initialParams.passengers.infants,
  ]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (paxRef.current && !paxRef.current.contains(e.target as Node)) {
        setPaxOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const totalPassengers = passengers.adults + passengers.children + passengers.infants;

  const handleSwap = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const updatePax = (key: keyof typeof passengers, delta: number) => {
    setPassengers((prev) => {
      const next = prev[key] + delta;
      if (key === 'adults') return { ...prev, adults: Math.max(1, Math.min(9, next)) };
      if (key === 'children') return { ...prev, children: Math.max(0, Math.min(6, next)) };
      return { ...prev, infants: Math.max(0, Math.min(prev.adults, next)) };
    });
  };

  const handleAddLeg = () => {
    if (multiCityLegs.length >= 4) return;
    const lastLeg = multiCityLegs[multiCityLegs.length - 1];
    setMultiCityLegs([
      ...multiCityLegs,
      {
        id: `leg-${Date.now()}`,
        origin: lastLeg.destination,
        destination: lastLeg.destination === 'SIN' ? 'ZRH' : 'SIN',
        departureDate: addDaysToISODate(lastLeg?.departureDate || today, 4),
      },
    ]);
  };

  const handleRemoveLeg = (id: string) => {
    if (multiCityLegs.length <= 2) return;
    setMultiCityLegs(multiCityLegs.filter((l) => l.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPaxOpen(false);
    const safeDeparture = clampToTodayOrLater(departureDate, 0);
    onSearch({
      tripType: tripType || 'round-trip',
      origin: (origin || 'DAC').trim().toUpperCase(),
      destination: (destination || 'DXB').trim().toUpperCase(),
      departureDate: safeDeparture,
      returnDate:
        tripType === 'round-trip'
          ? ensureValidEndDate(safeDeparture, returnDate, 7, true)
          : undefined,
      multiCityLegs: tripType === 'multi-city' ? multiCityLegs : undefined,
      passengers: {
        adults: Math.max(1, Number(passengers?.adults) || 1),
        children: Math.max(0, Number(passengers?.children) || 0),
        infants: Math.max(0, Number(passengers?.infants) || 0),
      },
      cabinClass: cabinClass || 'Economy',
    });
  };

  const handleQuickRoute = (orig: string, dest: string) => {
    setTripType('round-trip');
    setOrigin(orig);
    setDestination(dest);
    onSearch({
      tripType: 'round-trip',
      origin: orig,
      destination: dest,
      departureDate,
      returnDate,
      passengers,
      cabinClass,
    });
  };

  return (
    <section id="flights" className="relative z-20 -mt-20 md:-mt-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-xl bg-white dark:bg-[#1C1C1A] border border-slate-200 dark:border-neutral-800  p-5 sm:p-8"
        >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Trip Type Tabs & Cabin Quick Summary */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DFD7] dark:border-[#2B2A27] pb-4">
            <div className="inline-flex rounded-[4px] bg-[#EAE8E1] dark:bg-[#242422] p-1 border border-[#D4D2CA] dark:border-[#2E2E2B]">
              {(
                [
                  { id: 'round-trip', label: 'Round-Trip' },
                  { id: 'one-way', label: 'One-Way' },
                  { id: 'multi-city', label: 'Multi-City' },
                ] as { id: TripType; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  id={`trip-tab-${tab.id}`}
                  type="button"
                  onClick={() => setTripType(tab.id)}
                  className={`px-4 h-9 text-sm font-medium tracking-[-0.01em] rounded-[4px] transition-colors duration-150 cursor-pointer ${
                    tripType === tab.id
                      ? 'bg-white dark:bg-[#141517] text-[#141517] dark:text-[#F4F3EF] border border-[#D4D2CA] dark:border-[#2E2E2B]'
                      : 'text-[#575652] dark:text-[#A5A39B] hover:text-[#141517] dark:hover:text-[#F4F3EF] border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium uppercase tracking-wider text-[#0F2942] dark:text-[#8FA8C2]">
                Popular:
              </span>
              {POPULAR_ROUTES.map((route) => (
                <button
                  key={route.label}
                  type="button"
                  onClick={() => handleQuickRoute(route.origin, route.destination)}
                  className="px-2.5 py-1 rounded-md border border-[#E2DFD7] dark:border-[#2B2A27] hover:border-[#0F2942] dark:hover:border-neutral-500 text-slate-600 dark:text-slate-300 hover:text-[#141413] dark:hover:text-white transition-colors cursor-pointer"
                >
                  {route.label}
                </button>
              ))}
            </div>
          </div>

          {/* Standard One-Way / Round-Trip Fields */}
          {tripType !== 'multi-city' ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              {/* Origin */}
              <div className="md:col-span-3">
                <AirportPicker
                  id="flight-origin"
                  label="Departure From"
                  value={origin}
                  onChange={setOrigin}
                />
              </div>

              {/* Swap Button */}
              <div className="hidden md:flex md:col-span-1 justify-center pb-3">
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="Swap Origin and Destination"
                  className="p-2.5 rounded-full border border-[#DCD9D0] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413] text-[#141413] dark:text-[#F4F3EF] hover:border-[#0F2942] dark:hover:border-neutral-500 hover:rotate-180 transition-all duration-300 cursor-pointer"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
              </div>

              {/* Destination */}
              <div className="md:col-span-3">
                <AirportPicker
                  id="flight-destination"
                  label="Arrival To"
                  value={destination}
                  onChange={setDestination}
                />
              </div>

              {/* Departure Date */}
              <div className={tripType === 'round-trip' ? 'md:col-span-2' : 'md:col-span-3'}>
                <label
                  htmlFor="flight-departure-date"
                  className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  Departure
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#0F2942] dark:text-[#8FA8C2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="flight-departure-date"
                    type="date"
                    required
                    min={today}
                    value={departureDate}
                    onChange={(e) => {
                      const nextDep = e.target.value;
                      setDepartureDate(nextDep);
                      if (nextDep && (!returnDate || returnDate < nextDep)) {
                        setReturnDate(addDaysToISODate(nextDep, 7));
                      }
                    }}
                    className="w-full pl-10 pr-3 py-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413] text-sm font-medium text-[#141413] dark:text-white focus:outline-none focus:border-[#0F2942] dark:border-[#8FA8C2] tabular-nums"
                  />
                </div>
              </div>

              {/* Return Date (Round-Trip) */}
              {tripType === 'round-trip' && (
                <div className="md:col-span-3">
                  <label
                    htmlFor="flight-return-date"
                    className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-1.5"
                  >
                    Return
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#0F2942] dark:text-[#8FA8C2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="flight-return-date"
                      type="date"
                      required
                      min={departureDate || today}
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full pl-10 pr-3 py-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413] text-sm font-medium text-[#141413] dark:text-white focus:outline-none focus:border-[#0F2942] dark:border-[#8FA8C2] tabular-nums"
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Multi-City Legs Builder */
            <div className="space-y-3">
              {multiCityLegs.map((leg, idx) => (
                <div
                  key={leg.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end p-3.5 rounded-xl bg-[#F6F5F0]/80 dark:bg-[#141413]/60 border border-[#E2DFD7] dark:border-[#2B2A27]"
                >
                  <div className="md:col-span-4">
                    <AirportPicker
                      id={`multi-origin-${leg.id}`}
                      label={`Flight ${idx + 1} — From`}
                      value={leg.origin}
                      onChange={(code) =>
                        setMultiCityLegs((prev) =>
                          prev.map((l) => (l.id === leg.id ? { ...l, origin: code } : l))
                        )
                      }
                    />
                  </div>
                  <div className="md:col-span-4">
                    <AirportPicker
                      id={`multi-dest-${leg.id}`}
                      label={`Flight ${idx + 1} — To`}
                      value={leg.destination}
                      onChange={(code) =>
                        setMultiCityLegs((prev) =>
                          prev.map((l) => (l.id === leg.id ? { ...l, destination: code } : l))
                        )
                      }
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-1.5">
                      Date
                    </label>
                    <input
                      type="date"
                      required
                      min={idx === 0 ? today : multiCityLegs[idx - 1]?.departureDate || today}
                      value={leg.departureDate}
                      onChange={(e) =>
                        setMultiCityLegs((prev) =>
                          prev.map((l) =>
                            l.id === leg.id ? { ...l, departureDate: e.target.value } : l
                          )
                        )
                      }
                      className="w-full px-3.5 py-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-white dark:bg-[#141413] text-sm font-medium text-[#141413] dark:text-white focus:outline-none focus:border-[#0F2942] dark:border-[#8FA8C2] tabular-nums"
                    />
                  </div>
                  <div className="md:col-span-1 flex justify-end pb-2">
                    {multiCityLegs.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveLeg(leg.id)}
                        aria-label="Remove flight leg"
                        className="p-2.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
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
                  onClick={handleAddLeg}
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F2942] dark:text-[#8FA8C2] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Another International Flight Leg
                </button>
              )}
            </div>
          )}

          {/* Bottom Row: Passengers, Cabin Class, and Submit */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pt-2">
            {/* Passengers & Cabin Selector */}
            <div ref={paxRef} className="md:col-span-5 relative">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-1.5">
                Passengers &amp; Cabin Class
              </label>
              <button
                id="passengers-cabin-trigger"
                type="button"
                onClick={() => setPaxOpen((prev) => !prev)}
                className="w-full px-4 py-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413] hover:border-[#0F2942] dark:hover:border-neutral-500 transition-colors flex items-center justify-between text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Users className="w-4 h-4 text-[#0F2942] dark:text-[#8FA8C2]" />
                  <span className="text-sm font-semibold text-[#141413] dark:text-white">
                    {totalPassengers} Passenger{totalPassengers > 1 ? 's' : ''} &bull;{' '}
                    <span className="text-[#0F2942] dark:text-[#8FA8C2]">{cabinClass}</span>
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${paxOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {paxOpen && (
                <div className="absolute left-0 right-0 mt-2 z-50 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A]  p-5 space-y-5">
                  <div className="space-y-3">
                    {(
                      [
                        { key: 'adults', label: 'Adults', sub: '12+ years' },
                        { key: 'children', label: 'Children', sub: '2 – 11 years' },
                        { key: 'infants', label: 'Infants', sub: 'Under 2 years' },
                      ] as const
                    ).map((item) => (
                      <div key={item.key} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-[#141413] dark:text-white">
                            {item.label}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{item.sub}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => updatePax(item.key, -1)}
                            className="w-8 h-8 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] flex items-center justify-center text-[#141413] dark:text-white hover:border-[#0F2942] dark:hover:border-neutral-500 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-5 text-center text-sm font-bold tabular-nums text-[#141413] dark:text-white">
                            {passengers[item.key]}
                          </span>
                          <button
                            type="button"
                            onClick={() => updatePax(item.key, 1)}
                            className="w-8 h-8 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] flex items-center justify-center text-[#141413] dark:text-white hover:border-[#0F2942] dark:hover:border-neutral-500 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#E2DFD7] dark:border-[#2B2A27]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-2.5">
                      Cabin Class
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {(['Economy', 'Business', 'First Class'] as CabinClass[]).map((cabin) => (
                        <button
                          key={cabin}
                          type="button"
                          onClick={() => setCabinClass(cabin)}
                          className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                            cabinClass === cabin
                              ? 'bg-[#1B365D] text-white border-[#0B1F3A] dark:bg-[#F4F3EF] dark:text-[#141517] dark:border-[#0F2942] dark:border-[#8FA8C2]'
                              : 'border-[#DCD9D0] dark:border-[#2B2A27] text-slate-600 dark:text-slate-300 hover:border-[#0F2942] dark:hover:border-neutral-500'
                          }`}
                        >
                          {cabin}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Cabin Pills (Desktop) */}
            <div className="hidden md:flex md:col-span-4 items-center gap-2">
              {(['Economy', 'Business', 'First Class'] as CabinClass[]).map((cabin) => (
                <button
                  key={cabin}
                  type="button"
                  onClick={() => setCabinClass(cabin)}
                  className={`flex-1 h-11 px-2 text-xs font-medium rounded-[4px] border transition-colors duration-150 cursor-pointer ${
                    cabinClass === cabin
                      ? 'border-[#0F2942] dark:border-[#8FA8C2] bg-[#EAE8E1] dark:bg-[#242422] text-[#141517] dark:text-[#F4F3EF]'
                      : 'border-[#D4D2CA] dark:border-[#2E2E2B] text-[#575652] dark:text-[#A5A39B] hover:border-[#0F2942] dark:hover:border-[#8FA8C2]'
                  }`}
                >
                  {cabin}
                </button>
              ))}
            </div>

            {/* Search Flights Button */}
            <div className="md:col-span-3">
              <button
                id="search-flights-submit"
                type="submit"
                disabled={isSearching}
                className="relative z-10 w-full h-11 px-5 rounded-[4px] bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] border border-[#141517] dark:border-[#F4F3EF] font-medium text-sm tracking-[-0.01em] flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer disabled:opacity-60"
              >
                <PlaneTakeoff className="w-4 h-4" />
                <span>{isSearching ? 'Searching flights...' : 'Search flights'}</span>
              </button>
            </div>
          </div>
        </form>
        </motion.div>
      </div>
    </section>
  );
};
