import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  Clock,
  Filter,
  Luggage,
  Plane,
  Server,
  SlidersHorizontal,
} from 'lucide-react';
import { AirlineLogo } from '../components/AirlineLogo';
import { FlightSearchEngine } from '../components/FlightSearchEngine';
import { useApp } from '../context/AppContext';
import { getAirportByCode } from '../data/airports';
import { getAllScheduledFlights } from '../data/intregaWingsFlights';
import type { CabinClass, Flight, FlightSearchParams, TripType } from '../types';
import { formatDuration, formatPrice } from '../utils/currency';
import {
  clampToTodayOrLater,
  ensureValidEndDate,
  formatEditorialDate,
  getDaysBetween,
} from '../utils/dateUtils';

type StopsFilter = 'ALL' | 'NON_STOP' | 'ONE_STOP';
type SortMode = 'RECOMMENDED' | 'PRICE_ASC' | 'DURATION_ASC' | 'DEPARTURE_ASC';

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
    durationMinutes: 570,
    departureTime: '21:15',
    arrivalTime: '12:45',
    nextDayArrival: true,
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
    durationMinutes: 330,
    departureTime: '08:30',
    arrivalTime: '12:00',
    nextDayArrival: false,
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
    durationMinutes: 60,
    departureTime: '09:45',
    arrivalTime: '10:45',
    nextDayArrival: false,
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
    durationMinutes: 255,
    departureTime: '13:20',
    arrivalTime: '19:35',
    nextDayArrival: false,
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
    durationMinutes: 285,
    departureTime: '02:15',
    arrivalTime: '09:00',
    nextDayArrival: false,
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
    durationMinutes: 405,
    departureTime: '14:10',
    arrivalTime: '00:55',
    nextDayArrival: true,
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
    durationMinutes: 575,
    departureTime: '03:10',
    arrivalTime: '17:45',
    nextDayArrival: false,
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
    durationMinutes: 445,
    departureTime: '19:30',
    arrivalTime: '08:55',
    nextDayArrival: true,
  },
];

export const FlightsPage: React.FC = () => {
  const {
    searchParams: ctxSearchParams,
    updateSearchParams,
    currency,
    setSelectedFlight,
    user,
    showToast,
  } = useApp();

  const [urlParams, setUrlParams] = useSearchParams();
  const navigate = useNavigate();

  // Filter states
  const [stopsFilter, setStopsFilter] = useState<StopsFilter>('ALL');
  const [airlineFilter, setAirlineFilter] = useState<string>('ALL');
  const [sortMode, setSortMode] = useState<SortMode>('RECOMMENDED');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Reactive search criteria parsed directly from URL query params
  const urlCriteria = useMemo(() => {
    const searchFrom = (urlParams.get('from') || '').trim().toUpperCase();
    const searchTo = (urlParams.get('to') || '').trim().toUpperCase();
    const hasActiveSearch = Boolean(searchFrom || searchTo);
    const rawDeparture =
      urlParams.get('departure') || urlParams.get('dep') || ctxSearchParams.departureDate;
    const departure = clampToTodayOrLater(rawDeparture, 0);
    const rawReturn = urlParams.get('return') || urlParams.get('ret') || '';
    const returnDate = rawReturn ? ensureValidEndDate(departure, rawReturn, 7, true) : '';
    const tripType = (urlParams.get('tripType') ||
      urlParams.get('trip') ||
      (returnDate ? 'round-trip' : ctxSearchParams.tripType)) as TripType;
    const rawCabin = urlParams.get('cabin') || ctxSearchParams.cabinClass;
    const cabinClass: CabinClass =
      rawCabin === 'Economy' || rawCabin === 'Business' || rawCabin === 'First Class'
        ? rawCabin
        : 'Economy';

    const paxParam = urlParams.get('passengers');
    let totalPassengers = 1;
    if (paxParam !== null && Number.isFinite(Number(paxParam))) {
      totalPassengers = Math.max(1, Math.floor(Number(paxParam)));
    } else if (
      urlParams.has('adults') ||
      urlParams.has('children') ||
      urlParams.has('infants')
    ) {
      totalPassengers = Math.max(
        1,
        (Number(urlParams.get('adults')) || 0) +
          (Number(urlParams.get('children')) || 0) +
          (Number(urlParams.get('infants')) || 0)
      );
    } else {
      totalPassengers = Math.max(
        1,
        ctxSearchParams.passengers.adults +
          ctxSearchParams.passengers.children +
          ctxSearchParams.passengers.infants
      );
    }

    return {
      searchFrom,
      searchTo,
      hasActiveSearch,
      departure,
      returnDate,
      tripType,
      cabinClass,
      totalPassengers,
    };
  }, [urlParams, ctxSearchParams]);

  const {
    searchFrom,
    searchTo,
    hasActiveSearch,
    departure,
    returnDate,
    tripType,
    cabinClass,
    totalPassengers,
  } = urlCriteria;

  // Build search engine initialParams synced to current URL query params
  const consoleParams: FlightSearchParams = useMemo(
    () => ({
      tripType,
      origin: searchFrom || ctxSearchParams.origin,
      destination: searchTo || ctxSearchParams.destination,
      departureDate: departure,
      returnDate:
        returnDate || ensureValidEndDate(departure, ctxSearchParams.returnDate, 7, true),
      cabinClass,
      passengers: {
        adults: totalPassengers,
        children: 0,
        infants: 0,
      },
    }),
    [tripType, searchFrom, searchTo, departure, returnDate, cabinClass, totalPassengers, ctxSearchParams]
  );

  // Strict dataset built from INTREGA_WINGS_SCHEDULE (date is NOT used to exclude routes)
  const allScheduledFlights = useMemo(
    () => getAllScheduledFlights(cabinClass, departure),
    [cabinClass, departure]
  );

  const isRoundTripSearch =
    hasActiveSearch && tripType === 'round-trip' && Boolean(searchFrom && searchTo);

  // Strict Outbound matching (normalized IATA codes, ZERO date exclusion, ZERO fallback)
  const outboundMatchedFlights = useMemo(() => {
    if (!hasActiveSearch) {
      return allScheduledFlights;
    }

    return allScheduledFlights.filter((flight) => {
      const flightFrom = flight.origin.code.trim().toUpperCase();
      const flightTo = flight.destination.code.trim().toUpperCase();
      if (searchFrom && flightFrom !== searchFrom) return false;
      if (searchTo && flightTo !== searchTo) return false;
      return true;
    });
  }, [allScheduledFlights, hasActiveSearch, searchFrom, searchTo]);

  // Strict Return matching (only when tripType === 'round-trip' and both origin & destination set)
  const returnMatchedFlights = useMemo(() => {
    if (!isRoundTripSearch) return [];

    return allScheduledFlights.filter((flight) => {
      const flightFrom = flight.origin.code.trim().toUpperCase();
      const flightTo = flight.destination.code.trim().toUpperCase();
      return flightFrom === searchTo && flightTo === searchFrom;
    });
  }, [allScheduledFlights, isRoundTripSearch, searchFrom, searchTo]);

  const routeMatchedFlights = useMemo(
    () =>
      isRoundTripSearch
        ? [...outboundMatchedFlights, ...returnMatchedFlights]
        : outboundMatchedFlights,
    [isRoundTripSearch, outboundMatchedFlights, returnMatchedFlights]
  );

  const maxAvailablePriceUsd = useMemo(() => {
    if (routeMatchedFlights.length === 0) return 5000;
    return Math.ceil(Math.max(...routeMatchedFlights.map((f) => f.priceUsd)) / 50) * 50;
  }, [routeMatchedFlights]);

  const [customMaxPriceUsd, setCustomMaxPriceUsd] = useState<number | null>(null);
  const maxPriceUsd =
    customMaxPriceUsd === null
      ? maxAvailablePriceUsd
      : Math.min(customMaxPriceUsd, maxAvailablePriceUsd);

  const handleSearchSubmit = (params: FlightSearchParams) => {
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

    const totalPax = Math.max(
      1,
      params.passengers.adults + params.passengers.children + params.passengers.infants
    );

    const next = new URLSearchParams({
      from: rawFrom.trim().toUpperCase(),
      to: rawTo.trim().toUpperCase(),
      departure: rawDeparture,
      tripType: params.tripType,
      passengers: String(totalPax),
      cabin: params.cabinClass,
    });
    if (params.tripType === 'round-trip' && params.returnDate) {
      next.set('return', params.returnDate);
    }
    setStopsFilter('ALL');
    setAirlineFilter('ALL');
    setCustomMaxPriceUsd(null);
    setUrlParams(next);
  };

  const handleClearSearch = () => {
    setStopsFilter('ALL');
    setAirlineFilter('ALL');
    setSortMode('RECOMMENDED');
    setCustomMaxPriceUsd(null);
    navigate('/flights');
  };

  const uniqueAirlines = useMemo(() => {
    const names = Array.from(new Set(routeMatchedFlights.map((f) => f.airline)));
    return names.sort((a, b) => (a === 'Intrega Wings' ? -1 : b === 'Intrega Wings' ? 1 : a.localeCompare(b)));
  }, [routeMatchedFlights]);

  const applySidebarFilters = useMemo(
    () => (source: Flight[]) => {
      let list = source.filter((f) => f.priceUsd <= maxPriceUsd);

      if (stopsFilter === 'NON_STOP') {
        list = list.filter((f) => f.stops === 0);
      } else if (stopsFilter === 'ONE_STOP') {
        list = list.filter((f) => f.stops >= 1);
      }

      if (airlineFilter === 'INTREGA_ONLY') {
        list = list.filter((f) => f.isOfficialIntrega);
      } else if (airlineFilter !== 'ALL') {
        list = list.filter((f) => f.airline === airlineFilter);
      }

      if (sortMode === 'PRICE_ASC') {
        list.sort((a, b) => a.priceUsd - b.priceUsd);
      } else if (sortMode === 'DURATION_ASC') {
        list.sort((a, b) => a.durationMinutes - b.durationMinutes);
      } else if (sortMode === 'DEPARTURE_ASC') {
        list.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
      }
      return list;
    },
    [maxPriceUsd, stopsFilter, airlineFilter, sortMode]
  );

  const outboundFlights = useMemo(
    () => applySidebarFilters(outboundMatchedFlights),
    [applySidebarFilters, outboundMatchedFlights]
  );

  const returnFlights = useMemo(
    () => applySidebarFilters(returnMatchedFlights),
    [applySidebarFilters, returnMatchedFlights]
  );

  const filteredFlights = useMemo(
    () => (isRoundTripSearch ? [...outboundFlights, ...returnFlights] : outboundFlights),
    [isRoundTripSearch, outboundFlights, returnFlights]
  );

  const hasSidebarFilter =
    stopsFilter !== 'ALL' || airlineFilter !== 'ALL' || maxPriceUsd < maxAvailablePriceUsd;

  const isSearching = false;

  const handleSelectFlight = (flight: Flight) => {
    updateSearchParams(consoleParams);
    setSelectedFlight(flight);
    const targetBookingUrl = `/booking/${encodeURIComponent(flight.id)}`;

    if (!user) {
      const msg = 'Please create an account or log in to book a ticket.';
      showToast(msg);
      navigate('/login', {
        state: {
          from: targetBookingUrl,
          authMessage: msg,
        },
      });
      return;
    }

    navigate(targetBookingUrl);
  };

  const handleFeaturedRouteBook = (route: (typeof FEATURED_CORRIDORS)[number]) => {
    const existing = allScheduledFlights.find(
      (f) => f.flightNumber === route.flightNo && f.origin.code === route.from && f.destination.code === route.to
    );
    if (existing) {
      handleSelectFlight(existing);
      return;
    }

    const directFlight: Flight = {
      id: `iw-featured-${route.flightNo.toLowerCase()}-${route.from.toLowerCase()}-${route.to.toLowerCase()}`,
      source: 'INTREGA_FLEET',
      isOfficialIntrega: true,
      airline: 'Intrega Wings',
      airlineCode: 'IW',
      flightNumber: route.flightNo,
      aircraft: route.aircraft,
      origin: getAirportByCode(route.from),
      destination: getAirportByCode(route.to),
      departureDate: consoleParams.departureDate,
      departureTime: route.departureTime,
      arrivalTime: route.arrivalTime,
      nextDayArrival: route.nextDayArrival,
      durationMinutes: route.durationMinutes,
      stops: 0,
      cabinClass: consoleParams.cabinClass,
      priceUsd: route.fromUsd,
      seatsAvailable: 14,
      baggageAllowance: '30 kg Checked + 7 kg Cabin',
      amenities: ['Starlink Wi-Fi', 'Chef-Curated Dining', 'Priority Boarding', 'Flexible Rebooking'],
      refundable: true,
      terminalDep: 'Terminal 2',
      terminalArr: 'Terminal 3',
    };
    handleSelectFlight(directFlight);
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Editorial Page Header with Subtle Gliding Aircraft Motif */}
      <section className="relative overflow-hidden bg-[#1B365D] dark:bg-[#141413] text-white pt-12 pb-28 border-b border-[#0F2942] dark:border-[#8FA8C2]/25">

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-xs font-semibold uppercase tracking-[0.24em] text-[#0F2942] dark:text-[#8FA8C2]"
          >
            International Ticketing &amp; Live GDS Inventory
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="font-serif text-3xl sm:text-5xl font-medium mt-2"
          >
            Search &amp; Compare Global Flights
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl"
          >
            Compare official Intrega Wings fleet departures alongside Bangladesh &amp; global
            partner airlines. Select any flight to proceed to dedicated seat selection and verified
            checkout.
          </motion.p>
        </div>
      </section>

      {/* Search Console */}
      <FlightSearchEngine
        initialParams={consoleParams}
        onSearch={handleSearchSubmit}
        isSearching={isSearching}
      />

      {/* Quick Global International Corridors Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0F2942] dark:text-[#8FA8C2] mr-1">
            Global Routes:
          </span>
          {[
            { from: 'DAC', to: 'DXB', label: 'Dhaka → Dubai' },
            { from: 'CGP', to: 'DXB', label: 'Chattogram → Dubai' },
            { from: 'LHR', to: 'DAC', label: 'London → Dhaka' },
            { from: 'DAC', to: 'JFK', label: 'Dhaka → New York' },
            { from: 'LHR', to: 'JFK', label: 'London → New York' },
            { from: 'DXB', to: 'HND', label: 'Dubai → Tokyo' },
            { from: 'SIN', to: 'ZRH', label: 'Singapore → Zurich' },
            { from: 'JFK', to: 'CDG', label: 'New York → Paris' },
            { from: 'DAC', to: 'CXB', label: "Dhaka → Cox's Bazar" },
          ].map((corridor) => (
            <button
              key={`${corridor.from}-${corridor.to}`}
              type="button"
              onClick={() =>
                handleSearchSubmit({
                  ...consoleParams,
                  tripType: 'round-trip',
                  origin: corridor.from,
                  destination: corridor.to,
                })
              }
              className="px-3 py-1.5 rounded-[4px] text-xs font-medium bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] text-slate-700 dark:text-slate-300 hover:border-[#0F2942] dark:hover:border-neutral-500 hover:text-[#141517] dark:hover:text-white transition-colors cursor-pointer"
            >
              {corridor.label}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Official Intrega Wings Routes (hidden during active search for strict route isolation) */}
      {!hasActiveSearch && (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2]">
              Flagship International Corridors
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#141413] dark:text-white mt-2">
              Featured Intrega Wings Routes
            </h2>
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#575652] dark:text-neutral-400 tabular-nums">
            {FEATURED_CORRIDORS.length} Direct Corridors
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURED_CORRIDORS.map((route, idx) => (
            <motion.button
              key={route.flightNo}
              type="button"
              onClick={() => handleFeaturedRouteBook(route)}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="group text-left p-6 rounded-2xl bg-white hover:bg-[#FBFAF7] dark:bg-[#161615] dark:hover:bg-[#1C1C1A] border border-[#E2DFD7] hover:border-[#A8A59C] dark:border-neutral-800 dark:hover:border-neutral-500 hover:-translate-y-0.5 transition-[translate,background-color,border-color] duration-200 ease-out cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2942] dark:focus-visible:ring-[#8FA8C2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F0] dark:focus-visible:ring-offset-[#141413]"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#0F2942] dark:text-[#8FA8C2] tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <AirlineLogo code={route.flightNo.slice(0, 2)} size="sm" showCode={false} />
                    <span>{route.flightNo} &bull; Non-Stop</span>
                  </span>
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
      )}

      {/* Main Results + Sidebar Filters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Filter Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-3 rounded-2xl bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] p-5 space-y-6 lg:sticky lg:top-24"
          >
            <div className="flex items-center justify-between border-b border-[#E2DFD7] dark:border-[#2B2A27] pb-3.5">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#141413] dark:text-[#F4F3EF]">
                <Filter className="w-3.5 h-3.5" />
                Refine Flights
              </span>
              <button
                type="button"
                onClick={() => {
                  setStopsFilter('ALL');
                  setAirlineFilter('ALL');
                  setCustomMaxPriceUsd(null);
                }}
                className="text-[11px] font-semibold text-slate-500 hover:text-[#141517] dark:hover:text-[#F4F3EF] cursor-pointer"
              >
                Reset
              </button>
            </div>

            {/* Stops Filter */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Stops
              </p>
              <div className="flex flex-col gap-1.5">
                {(
                  [
                    { id: 'ALL', label: 'Any Number of Stops' },
                    { id: 'NON_STOP', label: 'Non-Stop Only' },
                    { id: 'ONE_STOP', label: '1 Stop Connections' },
                  ] as { id: StopsFilter; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStopsFilter(opt.id)}
                    className={`w-full px-3 py-2 rounded-lg text-left text-xs font-semibold transition-colors cursor-pointer ${
                      stopsFilter === opt.id
                        ? 'bg-[#1B365D] text-white dark:bg-[#F4F3EF] dark:text-[#141517]'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-[#1B365D]/5 dark:hover:bg-white/5'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range Slider */}
            <div className="space-y-2.5 pt-4 border-t border-[#E2DFD7] dark:border-[#2B2A27]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Max Fare / Pax
                </span>
                <span className="font-bold text-[#0F172A] dark:text-white tabular-nums">
                  {formatPrice(maxPriceUsd, currency)}
                </span>
              </div>
              <input
                type="range"
                min={200}
                max={Math.max(500, maxAvailablePriceUsd)}
                step={25}
                value={maxPriceUsd}
                onChange={(e) => setCustomMaxPriceUsd(Number(e.target.value))}
                className="w-full accent-[#0F2942] cursor-pointer"
              />
            </div>

            {/* Airline Carrier Filter */}
            <div className="space-y-2.5 pt-4 border-t border-[#E2DFD7] dark:border-[#2B2A27]">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Airlines
              </p>
              <div data-lenis-prevent className="flex flex-col gap-1.5 max-h-56 overflow-y-auto">
                <button
                  type="button"
                  onClick={() => setAirlineFilter('ALL')}
                  className={`w-full px-3 py-2 rounded-lg text-left text-xs font-semibold transition-colors cursor-pointer ${
                    airlineFilter === 'ALL'
                      ? 'bg-[#1B365D] text-white dark:bg-[#F4F3EF] dark:text-[#141517]'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-[#1B365D]/5 dark:hover:bg-white/5'
                  }`}
                >
                  All Carriers ({routeMatchedFlights.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAirlineFilter('INTREGA_ONLY')}
                  className={`w-full px-3 py-2 rounded-lg text-left text-xs font-semibold transition-colors cursor-pointer ${
                    airlineFilter === 'INTREGA_ONLY'
                      ? 'bg-[#141517] dark:bg-[#F4F3EF] text-white dark:text-[#141517]'
                      : 'text-[#0F2942] dark:text-[#8FA8C2] hover:bg-[#0F2942]/10'
                  }`}
                >
                  Official Intrega Wings Only
                </button>
                {uniqueAirlines
                  .filter((name) => name !== 'Intrega Wings')
                  .map((airline) => (
                    <button
                      key={airline}
                      type="button"
                      onClick={() => setAirlineFilter(airline)}
                      className={`w-full px-3 py-2 rounded-lg text-left text-xs font-medium transition-colors cursor-pointer ${
                        airlineFilter === airline
                          ? 'bg-[#1B365D] text-white dark:bg-[#F4F3EF] dark:text-[#141517] font-semibold'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-[#1B365D]/5 dark:hover:bg-white/5'
                      }`}
                    >
                      {airline}
                    </button>
                  ))}
              </div>
            </div>
          </motion.aside>

          {/* Right Flight Results List */}
          <div className="lg:col-span-9 space-y-5">
            {/* Sort & Count Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl text-[#141517] dark:text-[#F4F3EF]">
                  {hasActiveSearch
                    ? `${searchFrom || 'Any'} ${isRoundTripSearch ? '↔' : '→'} ${searchTo || 'Any'}`
                    : 'All Available Intrega Wings Routes'}
                </h2>
                <p className="text-xs sm:text-sm text-[#575652] dark:text-neutral-400 mt-1 tabular-nums">
                  <strong>
                    {filteredFlights.length} {filteredFlights.length === 1 ? 'flight' : 'flights'} found
                    {hasActiveSearch
                      ? ` for ${searchFrom || 'Any'} ${isRoundTripSearch ? '↔' : '→'} ${searchTo || 'Any'}`
                      : ''}
                  </strong>
                  {' '}&bull;{' '}
                  {tripType === 'round-trip'
                    ? 'Round Trip'
                    : tripType === 'multi-city'
                      ? 'Multi City'
                      : 'One Way'}
                  {departure
                    ? ` • ${formatEditorialDate(departure).shortDate} (${formatEditorialDate(departure).weekday})`
                    : ''}
                  {tripType === 'round-trip' && returnDate
                    ? ` → ${formatEditorialDate(returnDate).shortDate} (${Math.max(0, getDaysBetween(departure, returnDate))} ${getDaysBetween(departure, returnDate) === 1 ? 'night' : 'nights'})`
                    : ''}
                  {' '}&bull; {totalPassengers} passenger{totalPassengers > 1 ? 's' : ''}
                  {' '}&bull; {cabinClass}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {(hasActiveSearch || hasSidebarFilter) && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="h-9 px-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-xs font-medium text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] transition-colors cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}

                <div className="relative flex items-center">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2] absolute left-3 pointer-events-none" />
                  <select
                    aria-label="Sort flights"
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                    className="h-9 pl-8 pr-3 text-xs font-semibold rounded-[4px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] text-[#141517] dark:text-[#F4F3EF] focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2] cursor-pointer"
                  >
                    <option value="RECOMMENDED">Sort: Recommended</option>
                    <option value="PRICE_ASC">Sort: Lowest Fare</option>
                    <option value="DURATION_ASC">Sort: Shortest Duration</option>
                    <option value="DEPARTURE_ASC">Sort: Earliest Departure</option>
                  </select>
                </div>
              </div>
            </div>

            {isSearching ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-36 rounded-[4px] bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] animate-pulse"
                  />
                ))}
              </div>
            ) : filteredFlights.length === 0 ? (
              <div className="rounded-[4px] bg-[#F6F5F0] dark:bg-[#141517] border border-[#E2DFD7] dark:border-[#2B2A27] p-12 text-center space-y-4">
                {routeMatchedFlights.length === 0 ? (
                  <>
                    <h3 className="font-serif text-2xl font-medium text-[#141517] dark:text-[#F4F3EF]">
                      No flights found for {searchFrom || 'Any'} → {searchTo || 'Any'}
                    </h3>
                    <p className="text-sm text-[#575652] dark:text-neutral-400 max-w-md mx-auto leading-relaxed">
                      No scheduled flights match this route right now. Try swapping airports or
                      viewing all available routes.
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleClearSearch}
                        className="h-10 px-5 rounded-[4px] bg-[#141517] text-[#F6F5F0] hover:bg-[#27292D] dark:bg-[#F6F5F0] dark:text-[#141517] dark:hover:bg-white text-sm font-medium transition-colors cursor-pointer"
                      >
                        Clear Search / Show All Routes
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 className="font-serif text-xl font-medium text-[#141517] dark:text-[#F4F3EF]">
                      No flights match your active filter criteria.
                    </h3>
                    <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setStopsFilter('ALL');
                          setAirlineFilter('ALL');
                          setCustomMaxPriceUsd(null);
                        }}
                        className="h-10 px-5 rounded-[4px] bg-[#141517] text-[#F6F5F0] hover:bg-[#27292D] dark:bg-[#F6F5F0] dark:text-[#141517] dark:hover:bg-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Reset Sidebar Filters
                      </button>
                      <button
                        type="button"
                        onClick={handleClearSearch}
                        className="h-10 px-5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] text-xs font-semibold uppercase tracking-wider text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] transition-colors cursor-pointer"
                      >
                        Show All Routes
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              (() => {
                const renderFlightCard = (flight: Flight, index: number) => {
                  const isExpanded = expandedId === flight.id;
                  const totalFareUsd = flight.priceUsd * totalPassengers;

                  return (
                    <motion.article
                      key={flight.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.25) }}
                      className={`rounded-2xl bg-white dark:bg-[#1C1C1A] transition-all overflow-hidden ${
                        flight.isOfficialIntrega
                          ? 'border border-[#0F2942] dark:border-[#8FA8C2]/65 dark:border-[#0F2942] dark:border-[#8FA8C2]/45 shadow-[0_10px_28px_-14px_rgba(197,160,89,0.28)]'
                          : 'border border-[#E2DFD7] dark:border-[#2B2A27] hover:border-[#0B1F3A]/25'
                      }`}
                    >
                      {flight.isOfficialIntrega && (
                        <div className="px-5 py-2 bg-[#1B365D] dark:bg-[#0A1629] border-b border-[#0F2942] dark:border-[#8FA8C2]/30 flex flex-wrap items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-2 text-[#0F2942] dark:text-[#8FA8C2] text-xs font-semibold tracking-[0.14em] uppercase">
                            <Award className="w-3.5 h-3.5" />
                            <span>Official Intrega Wings Flight</span>
                          </div>
                          <span className="text-[11px] text-slate-300">
                            Operated by Intrega Wings Fleet &bull; Flexible Refund &amp; Priority Baggage
                          </span>
                        </div>
                      )}

                      <div className="p-5 sm:p-6">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                          {/* Airline */}
                          <div className="md:col-span-3 flex items-center gap-3">
                            <AirlineLogo code={flight.airlineCode} name={flight.airline} size="md" />
                            <div className="min-w-0">
                              <h3 className="font-semibold text-sm sm:text-base text-[#141413] dark:text-white truncate">
                                {flight.airline}
                              </h3>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
                                {flight.flightNumber} &bull; {flight.aircraft}
                              </p>
                            </div>
                          </div>

                          {/* Route Timeline */}
                          <div className="md:col-span-6 flex items-center justify-between gap-3">
                            <div>
                              <p className="font-display text-xl sm:text-2xl font-bold text-[#141413] dark:text-white tabular-nums">
                                {flight.departureTime}
                              </p>
                              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                {flight.origin.code} &bull; {flight.origin.city}
                              </p>
                            </div>

                            <div className="flex-1 flex flex-col items-center px-2">
                              <span className="text-[11px] font-medium text-slate-500 inline-flex items-center gap-1 tabular-nums">
                                <Clock className="w-3 h-3 text-[#0F2942] dark:text-[#8FA8C2]" />
                                {formatDuration(flight.durationMinutes)}
                              </span>
                              <div className="w-full flex items-center gap-1 my-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#0F2942] dark:bg-[#8FA8C2]" />
                                <div className="flex-1 h-[1.5px] bg-[#1B365D]/20 dark:bg-white/20 relative">
                                  <Plane className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2] absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-[#1C1C1A] px-0.5" />
                                </div>
                                <span className="w-1.5 h-1.5 rounded-full border-2 border-[#0B1F3A] dark:border-[#0F2942] dark:border-[#8FA8C2]" />
                              </div>
                              <span
                                className={`text-[11px] font-semibold ${
                                  flight.stops === 0
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-[#0F2942] dark:text-[#8FA8C2]'
                                }`}
                              >
                                {flight.stops === 0 ? 'Non-Stop' : `1 Stop (${flight.stopoverCity})`}
                              </span>
                            </div>

                            <div className="text-right">
                              <p className="font-display text-xl sm:text-2xl font-bold text-[#141413] dark:text-white tabular-nums">
                                {flight.arrivalTime}
                                {flight.nextDayArrival && (
                                  <sup className="text-[10px] font-semibold text-[#0F2942] dark:text-[#8FA8C2] ml-0.5">
                                    +1
                                  </sup>
                                )}
                              </p>
                              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                {flight.destination.code} &bull; {flight.destination.city}
                              </p>
                            </div>
                          </div>

                          {/* Fare & Book */}
                          <div className="md:col-span-3 flex md:flex-col items-center md:items-end justify-between gap-2 pt-3 md:pt-0 border-t md:border-t-0 md:border-l border-[#E2DFD7] dark:border-[#2B2A27] md:pl-5">
                            <div className="md:text-right">
                              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                                {totalPassengers > 1 ? `Total (${totalPassengers} pax)` : flight.cabinClass}
                              </p>
                              <p className="font-display text-2xl font-bold text-[#141413] dark:text-white tabular-nums">
                                {formatPrice(totalFareUsd, currency)}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setExpandedId(isExpanded ? null : flight.id)}
                                aria-label="Toggle flight details"
                                className="p-2 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] text-slate-600 dark:text-slate-300 hover:border-[#0F2942] dark:hover:border-neutral-500 cursor-pointer"
                              >
                                <ChevronDown
                                  className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                                />
                              </button>
                              <button
                                id={`book-flight-${flight.flightNumber}`}
                                type="button"
                                onClick={() => handleSelectFlight(flight)}
                                className={`px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                                  flight.isOfficialIntrega
                                    ? 'bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517]'
                                    : 'bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517]'
                                }`}
                              >
                                Book Flight
                              </button>
                            </div>
                          </div>
                        </div>

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-5 pt-5 border-t border-[#E2DFD7] dark:border-[#2B2A27] grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                                <div className="space-y-1">
                                  <p className="font-semibold uppercase tracking-wider text-slate-500">
                                    Terminals &amp; Baggage
                                  </p>
                                  <p className="text-[#141413] dark:text-slate-200">
                                    Dep: {flight.origin.name} ({flight.terminalDep})
                                  </p>
                                  <p className="text-[#141413] dark:text-slate-200">
                                    Arr: {flight.destination.name} ({flight.terminalArr})
                                  </p>
                                  <p className="inline-flex items-center gap-1.5 text-[#0F2942] dark:text-[#8FA8C2] font-medium pt-1">
                                    <Luggage className="w-3.5 h-3.5" />
                                    {flight.baggageAllowance}
                                  </p>
                                </div>
                                <div className="space-y-1">
                                  <p className="font-semibold uppercase tracking-wider text-slate-500">
                                    Amenities
                                  </p>
                                  {flight.amenities.map((a) => (
                                    <p key={a} className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                      <Check className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2]" />
                                      {a}
                                    </p>
                                  ))}
                                </div>
                                <div className="space-y-1">
                                  <p className="font-semibold uppercase tracking-wider text-slate-500">
                                    Source Feed
                                  </p>
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F6F5F0] dark:bg-[#141413] border border-[#E2DFD7] dark:border-[#2B2A27] text-slate-600 dark:text-slate-300">
                                    <Server className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2]" />
                                    {flight.source === 'INTREGA_FLEET'
                                      ? 'Intrega Wings Fleet Config'
                                      : 'External Global GDS API'}
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.article>
                  );
                };

                if (isRoundTripSearch) {
                  return (
                    <div className="space-y-8">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-3 pb-2 border-b border-[#E2DFD7] dark:border-[#2B2A27]">
                          <h3 className="font-serif text-xl font-medium text-[#141517] dark:text-[#F4F3EF]">
                            Outbound: {searchFrom} &rarr; {searchTo}
                          </h3>
                          <span className="text-xs font-medium text-[#575652] dark:text-neutral-400 tabular-nums">
                            {outboundFlights.length} {outboundFlights.length === 1 ? 'flight' : 'flights'}
                            {departure ? ` · ${departure}` : ''}
                          </span>
                        </div>
                        {outboundFlights.length === 0 ? (
                          <div className="rounded-[4px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141517] p-6 text-center text-sm text-[#575652] dark:text-neutral-400">
                            0 outbound flights found for {searchFrom} &rarr; {searchTo}.
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {outboundFlights.map((flight, index) => renderFlightCard(flight, index))}
                          </div>
                        )}
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-3 pb-2 border-b border-[#E2DFD7] dark:border-[#2B2A27]">
                          <h3 className="font-serif text-xl font-medium text-[#141517] dark:text-[#F4F3EF]">
                            Return: {searchTo} &rarr; {searchFrom}
                          </h3>
                          <span className="text-xs font-medium text-[#575652] dark:text-neutral-400 tabular-nums">
                            {returnFlights.length} {returnFlights.length === 1 ? 'flight' : 'flights'}
                            {returnDate ? ` · ${returnDate}` : ''}
                          </span>
                        </div>
                        {returnFlights.length === 0 ? (
                          <div className="rounded-[4px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141517] p-6 text-center text-sm text-[#575652] dark:text-neutral-400">
                            0 return flights found for {searchTo} &rarr; {searchFrom}.
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {returnFlights.map((flight, index) => renderFlightCard(flight, index))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    {outboundFlights.map((flight, index) => renderFlightCard(flight, index))}
                  </div>
                );
              })()
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
