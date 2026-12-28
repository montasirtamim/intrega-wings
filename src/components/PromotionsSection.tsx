import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Gift,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pauseLenis, resumeLenis } from './ScrollManager';

type HotDealCategory = 'All' | 'Flight' | 'Hotel' | 'Tour' | 'Partner Offers';
type SpecialOfferCategory = 'All' | 'Flight' | 'Hotel' | 'Corporate';

interface HotDeal {
  id: string;
  category: Exclude<HotDealCategory, 'All'>;
  partner: string;
  partnerSub: string;
  badgeHeadline: string;
  title: string;
  eligibility: string;
  promoCode: string;
  validUntil: string;
  ctaPath: string;
  ctaLabel: string;
}

interface SpecialOffer {
  id: string;
  category: Exclude<SpecialOfferCategory, 'All'>;
  partner: string;
  tag: string;
  title: string;
  summary: string;
  image: string;
  validUntil: string;
  ctaPath: string;
  ctaLabel: string;
}

interface FeatureBanner {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  visualType: 'gift' | 'club' | 'corporate';
  ctaPath: string;
  ctaLabel: string;
}

interface DetailModalContent {
  eyebrow: string;
  title: string;
  description: string;
  promoCode?: string;
  validUntil?: string;
  ctaPath: string;
  ctaLabel: string;
}

const HOT_DEAL_TABS: HotDealCategory[] = ['All', 'Flight', 'Hotel', 'Tour', 'Partner Offers'];
const SPECIAL_OFFER_TABS: SpecialOfferCategory[] = ['All', 'Flight', 'Hotel', 'Corporate'];

const HOT_DEALS: HotDeal[] = [
  {
    id: 'deal-mastercard',
    category: 'Flight',
    partner: 'Mastercard',
    partnerSub: 'Credit & Debit Cards',
    badgeHeadline: 'Up to 12% Discount*',
    title: "Up to 12% Discount* on Domestic & Int'l Flight Bookings",
    eligibility: 'On base fare with any Mastercard Credit or Debit Card issued in Bangladesh.',
    promoCode: 'FLYMC1126',
    validUntil: '31 Mar 2027',
    ctaPath: '/flights',
    ctaLabel: 'Browse Flights',
  },
  {
    id: 'deal-amex',
    category: 'Partner Offers',
    partner: 'City Bank Amex',
    partnerSub: 'Membership Rewards',
    badgeHeadline: 'Up to 18% Savings*',
    title: 'Up to 18% Savings* on International Business & Economy Corridors',
    eligibility: 'Applicable for City Bank American Express Platinum, Gold & Blue cardmembers.',
    promoCode: 'AMEX0126',
    validUntil: '30 Apr 2027',
    ctaPath: '/flights',
    ctaLabel: 'Search Routes',
  },
  {
    id: 'deal-bkash',
    category: 'Hotel',
    partner: 'bKash',
    partnerSub: 'Instant Checkout',
    badgeHeadline: 'Up to 15% Discount*',
    title: "Up to 15% Instant Discount* on Domestic Hotels & Cox's Bazar Stays",
    eligibility: 'Pay via bKash merchant checkout on qualifying 2+ night stays across Bangladesh.',
    promoCode: 'ABKASH27',
    validUntil: '15 May 2027',
    ctaPath: '/tours',
    ctaLabel: 'Explore Stays & Tours',
  },
  {
    id: 'deal-tour-sajek',
    category: 'Tour',
    partner: 'Intrega Expeditions',
    partnerSub: 'Curated Packages',
    badgeHeadline: 'Flat BDT 4,500 Off*',
    title: 'Flat BDT 4,500 Off* on Sajek, Sundarbans & Sylhet Guided Expeditions',
    eligibility: 'Valid on twin-sharing bookings including return airfare via Intrega Wings.',
    promoCode: 'EXPLORE45',
    validUntil: '20 Jun 2027',
    ctaPath: '/tours',
    ctaLabel: 'View Tour Packages',
  },
  {
    id: 'deal-ebl',
    category: 'Flight',
    partner: 'EBL Visa',
    partnerSub: 'Signature & Infinite',
    badgeHeadline: '0% EMI · 6 Months*',
    title: 'Up to 10% Fare Discount* + 0% Flexible EMI on Global Departures',
    eligibility: 'Available on DAC–LHR, DAC–DXB, and DAC–SIN bookings above BDT 35,000.',
    promoCode: 'EBLWING10',
    validUntil: '30 Apr 2027',
    ctaPath: '/flights',
    ctaLabel: 'Book International',
  },
  {
    id: 'deal-scb',
    category: 'Partner Offers',
    partner: 'Standard Chartered',
    partnerSub: 'Priority Banking',
    badgeHeadline: 'Complimentary Lounge*',
    title: 'Up to 14% Discount* & Complimentary Balaka Lounge Pass at HSIA',
    eligibility: 'Valid for Standard Chartered Priority & Visa Signature cardholders.',
    promoCode: 'SCBPRIO14',
    validUntil: '31 May 2027',
    ctaPath: '/flights',
    ctaLabel: 'Explore Corridors',
  },
];

const SPECIAL_OFFERS: SpecialOffer[] = [
  {
    id: 'offer-air-india',
    category: 'Flight',
    partner: 'Air India',
    tag: 'Europe & UK Corridors',
    title: 'Special Return Fares to London, Paris & Frankfurt via New Delhi',
    summary:
      'Enjoy streamlined single-ticket connections, 30 kg checked baggage allowance, and flexible date change protection on European departures.',
    image: `${import.meta.env.BASE_URL}images/spot-eiffel-tower.jpg`,
    validUntil: '30 Apr 2027',
    ctaPath: '/flights',
    ctaLabel: 'View European Flights',
  },
  {
    id: 'offer-tropical-daisy',
    category: 'Hotel',
    partner: 'Hotel Tropical Daisy Dhaka',
    tag: 'Gulshan-2 Executive Stay',
    title: 'Preferential Executive Suite Rates with Complimentary Airport Transfer',
    summary:
      'Direct corporate and transit rates in Dhaka’s diplomatic quarter, including buffet breakfast, early check-in, and HSIA terminal sedan pickup.',
    image: `${import.meta.env.BASE_URL}images/hero-skyline.jpg`,
    validUntil: '31 May 2027',
    ctaPath: '/contact',
    ctaLabel: 'Request Corporate Rate',
  },
  {
    id: 'offer-idp-student',
    category: 'Corporate',
    partner: 'IDP Education & Travel',
    tag: 'Student Mobility Desk',
    title: 'Exclusive Student Flight Fares & Extra 15 kg Baggage for Fall 2027 Intake',
    summary:
      'Verified student fares to the UK, Australia, Canada, and Europe with free first date change and dedicated Dhaka documentation support.',
    image: `${import.meta.env.BASE_URL}images/intrega-staff-banner.jpg`,
    validUntil: '31 Aug 2027',
    ctaPath: '/flights',
    ctaLabel: 'Check Student Fares',
  },
  {
    id: 'offer-dubai-stopover',
    category: 'Flight',
    partner: 'Intrega Wings × Dubai',
    tag: 'Stopover Privilege',
    title: '2-Night Dubai Downtown Stopover Package on Long-Haul Business Class',
    summary:
      'Break your journey to London or New York with a curated 48-hour Dubai stopover including fast-track immigration and hotel transfer.',
    image: `${import.meta.env.BASE_URL}images/spot-burj-khalifa.jpg`,
    validUntil: '15 Jun 2027',
    ctaPath: '/tours',
    ctaLabel: 'Explore Stopovers',
  },
  {
    id: 'offer-coxs-retreat',
    category: 'Hotel',
    partner: "Cox's Bazar Coastal Collection",
    tag: 'Weekend Staycation',
    title: '3-Night Marine Drive Resort Rates with Direct Dhaka Flight Pairing',
    summary:
      'Bundle your DAC–CXB Airbus A220 return ticket with ocean-view resort rooms and private airport shuttle transfers.',
    image: `${import.meta.env.BASE_URL}images/spot-coxs-bazar.jpg`,
    validUntil: '30 Jun 2027',
    ctaPath: '/tours',
    ctaLabel: 'Explore Coastal Stays',
  },
  {
    id: 'offer-corporate-desk',
    category: 'Corporate',
    partner: 'Intrega Corporate Desk',
    tag: 'Enterprise Travel',
    title: 'Centralized Monthly Invoicing & Priority Rebooking for Corporate Teams',
    summary:
      'Dedicated account desk for companies with 10+ monthly international trips—featuring instant PNR issuance and GST/VAT-ready ledger statements.',
    image: `${import.meta.env.BASE_URL}images/spot-mount-fuji.jpg`,
    validUntil: 'Ongoing 2027',
    ctaPath: '/contact',
    ctaLabel: 'Open Corporate Account',
  },
];

const FEATURE_BANNERS: FeatureBanner[] = [
  {
    id: 'feat-gift-cards',
    eyebrow: 'Introducing Gift Cards',
    title: 'Give the gift of travel that lasts a lifetime',
    description:
      'Redeemable across all Intrega Wings flights, domestic & international hotel stays, and curated expeditions with 18-month validity.',
    visualType: 'gift',
    ctaPath: '/gift-cards',
    ctaLabel: 'Explore Gift Cards',
  },
  {
    id: 'feat-club-limitless',
    eyebrow: 'Welcome to Club Limitless',
    title: 'Exclusive traveler lounge & priority boarding privileges',
    description:
      'Earn tier credits on every international corridor, enjoy complimentary lounge entry at DAC, DXB & LHR, and zero rebooking service fees.',
    visualType: 'club',
    ctaPath: '/profile',
    ctaLabel: 'View Privileges',
  },
  {
    id: 'feat-corporate-desk',
    eyebrow: 'Intrega Corporate Aviation',
    title: 'Dedicated 24/7 itinerary management for executive travel',
    description:
      'Priority waitlist clearance, consolidated monthly billing, and verified multi-city PNR issuance for organizations operating globally.',
    visualType: 'corporate',
    ctaPath: '/contact',
    ctaLabel: 'Contact Desk',
  },
];

const PartnerMark: React.FC<{ partner: string }> = ({ partner }) => {
  if (partner === 'Mastercard') {
    return (
      <span className="inline-flex items-center gap-1.5" aria-hidden="true">
        <span className="inline-flex items-center">
          <span className="w-3.5 h-3.5 rounded-full bg-[#141517] dark:bg-[#F4F3EF]" />
          <span className="w-3.5 h-3.5 rounded-full bg-[#141517]/40 dark:bg-[#F4F3EF]/45 -ml-1.5" />
        </span>
      </span>
    );
  }
  if (partner === 'City Bank Amex') {
    return (
      <span className="px-1.5 py-0.5 rounded-[3px] border border-[#141517]/25 dark:border-[#F4F3EF]/25 text-[9px] font-bold tracking-wider uppercase text-[#141517] dark:text-[#F4F3EF]">
        AMEX
      </span>
    );
  }
  if (partner === 'bKash') {
    return (
      <span className="px-1.5 py-0.5 rounded-[3px] border border-[#141517]/25 dark:border-[#F4F3EF]/25 text-[9px] font-bold tracking-wider text-[#141517] dark:text-[#F4F3EF]">
        bKash
      </span>
    );
  }
  return <CreditCard className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2]" />;
};

interface SpecialOfferCardProps {
  offer: SpecialOffer;
  onOpen: (content: DetailModalContent) => void;
}

const SpecialOfferCard = React.memo(function SpecialOfferCard({ offer, onOpen }: SpecialOfferCardProps) {
  return (
        <article
                    className="group bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] hover:border-[#A8A59C] dark:hover:border-neutral-500 hover:-translate-y-0.5 rounded-[6px] overflow-hidden flex flex-col justify-between transition-[translate,border-color] duration-200 ease-out"
        >
          <div>
            <div className="relative h-44 overflow-hidden bg-[#EFECE4] dark:bg-[#161615]">
              <img
                src={offer.image}
                alt={offer.partner}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white tracking-tight">
                  {offer.partner}
                </span>
                <span className="px-2 py-0.5 rounded-[3px] bg-white/90 dark:bg-[#141517]/85 text-[10px] font-semibold uppercase tracking-wider text-[#141517] dark:text-[#F4F3EF]">
                  {offer.tag}
                </span>
              </div>
            </div>

            <div className="p-5">
              <h3 className="font-serif text-lg font-medium text-[#141517] dark:text-[#F4F3EF] leading-snug line-clamp-2">
                {offer.title}
              </h3>
              <p className="mt-2 text-xs text-[#575652] dark:text-neutral-400 leading-relaxed line-clamp-2">
                {offer.summary}
              </p>
            </div>
          </div>

          <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
            <span className="text-[11px] text-[#575652] dark:text-neutral-400 tabular-nums">
              Valid thru {offer.validUntil}
            </span>
            <button
              type="button"
              onClick={() =>
                onOpen({
                  eyebrow: `${offer.partner} · ${offer.tag}`,
                  title: offer.title,
                  description: offer.summary,
                  validUntil: offer.validUntil,
                  ctaPath: offer.ctaPath,
                  ctaLabel: offer.ctaLabel,
                })
              }
              className="group/btn inline-flex items-center gap-1.5 rounded-[4px] h-9 px-4 text-xs font-medium bg-[#141517] text-white hover:bg-[#27292D] hover:text-white dark:bg-[#F4F3EF] dark:text-[#141517] dark:hover:bg-white dark:hover:text-[#141517] active:scale-[0.98] transition-colors duration-150 cursor-pointer shrink-0"
            >
              <span>Learn more</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform duration-150" />
            </button>
          </div>
        </article>
  );
});

export const PromotionsSection: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useApp();

  const [hotDealTab, setHotDealTab] = useState<HotDealCategory>('All');
  const [specialOfferTab, setSpecialOfferTab] = useState<SpecialOfferCategory>('All');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [featureSlide, setFeatureSlide] = useState(0);
  const [activeModal, setActiveModal] = useState<DetailModalContent | null>(null);

  useEffect(() => {
    if (!activeModal) return;
    pauseLenis();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      resumeLenis();
    };
  }, [activeModal]);

  const visibleHotDeals = useMemo(() => {
    if (hotDealTab === 'All') return HOT_DEALS.slice(0, 3);
    return HOT_DEALS.filter((d) => d.category === hotDealTab);
  }, [hotDealTab]);

  const visibleSpecialOffers = useMemo(() => {
    if (specialOfferTab === 'All') return SPECIAL_OFFERS.slice(0, 3);
    return SPECIAL_OFFERS.filter((o) => o.category === specialOfferTab);
  }, [specialOfferTab]);

  const visibleFeatureBanners = useMemo(() => {
    const first = FEATURE_BANNERS[featureSlide % FEATURE_BANNERS.length];
    const second = FEATURE_BANNERS[(featureSlide + 1) % FEATURE_BANNERS.length];
    return [first, second];
  }, [featureSlide]);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Fallback silently if clipboard permission unavailable
    }
    setCopiedCode(code);
    showToast(`Promo code ${code} copied to clipboard.`);
    window.setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 2000);
  };

  return (
    <div className="space-y-16 py-8">
      {/* 1. HOT DEALS SECTION */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2]">
              Hot Deals &amp; Promotions
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#141517] dark:text-[#F4F3EF] mt-2">
              Hot Deals
            </h2>
          </div>

          {/* Compact Segmented Filter Tabs */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[6px] bg-[#EAE8E1] dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] self-start lg:self-auto">
            {HOT_DEAL_TABS.map((tab) => {
              const isActive = hotDealTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setHotDealTab(tab)}
                  className={`relative px-3.5 py-1.5 rounded-[4px] text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'text-[#141517] dark:text-[#F4F3EF]'
                      : 'text-[#575652] dark:text-neutral-400 hover:text-[#141517] dark:hover:text-[#F4F3EF]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="hot-deals-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-[4px] bg-white dark:bg-[#2B2A27] border border-[#D4D2CA] dark:border-[#3A3935]"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Desktop Grid / Horizontal Scroll on Mobile */}
        <div className="flex overflow-x-auto snap-x snap-mandatory gap-5 pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
          {visibleHotDeals.map((deal) => {
            const isCopied = copiedCode === deal.promoCode;
            return (
              <article
                key={deal.id}
                className="min-w-[84%] sm:min-w-[62%] md:min-w-0 snap-start bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] hover:border-[#A8A59C] dark:hover:border-neutral-500 hover:-translate-y-0.5 rounded-[6px] overflow-hidden flex flex-col justify-between transition-[translate,border-color] duration-200 ease-out"
              >
                <div>
                  {/* Partner Discount Badge Header */}
                  <div className="px-5 py-4 bg-[#F6F5F0] dark:bg-[#161615] border-b border-[#E2DFD7] dark:border-[#2B2A27] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <PartnerMark partner={deal.partner} />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#141517] dark:text-[#F4F3EF] truncate">
                          {deal.partner}
                        </p>
                        <p className="text-[10px] text-[#575652] dark:text-neutral-400 truncate">
                          {deal.partnerSub}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-xs font-semibold text-[#141517] dark:text-[#F4F3EF] tabular-nums">
                      {deal.badgeHeadline}
                    </span>
                  </div>

                  {/* Deal Body */}
                  <div className="p-5">
                    <h3 className="font-serif text-lg font-medium text-[#141517] dark:text-[#F4F3EF] leading-snug">
                      {deal.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#575652] dark:text-neutral-400 leading-relaxed">
                      {deal.eligibility}
                    </p>
                  </div>
                </div>

                {/* Footer Row with Click-to-Copy Code & Sharp CTA */}
                <div className="px-5 py-3.5 border-t border-[#E2DFD7] dark:border-[#2B2A27] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(deal.promoCode)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border border-dashed border-[#C8C5BC] dark:border-[#3A3935] bg-[#F6F5F0] dark:bg-[#161615] text-xs font-mono font-semibold text-[#141517] dark:text-[#F4F3EF] hover:border-[#141517] dark:hover:border-neutral-400 transition-colors cursor-pointer tabular-nums"
                    title="Click to copy promo code"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2]" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Tag className="w-3 h-3 text-[#575652] dark:text-neutral-400" />
                        <span>{deal.promoCode}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActiveModal({
                        eyebrow: `${deal.partner} · ${deal.badgeHeadline}`,
                        title: deal.title,
                        description: deal.eligibility,
                        promoCode: deal.promoCode,
                        validUntil: deal.validUntil,
                        ctaPath: deal.ctaPath,
                        ctaLabel: deal.ctaLabel,
                      })
                    }
                    className="group/btn inline-flex items-center gap-1.5 rounded-[4px] h-9 px-4 text-xs font-medium bg-[#141517] text-white hover:bg-[#27292D] hover:text-white dark:bg-[#F4F3EF] dark:text-[#141517] dark:hover:bg-white dark:hover:text-[#141517] active:scale-[0.98] transition-colors duration-150 cursor-pointer shrink-0"
                  >
                    <span>Learn more</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform duration-150" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </motion.section>

      {/* 2. FULL-WIDTH PROMOTIONAL BANNER (MID-SECTION AD) */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="relative rounded-[8px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Small Muted Ad Tag */}
          <span className="absolute top-3 left-3 z-10 px-2 py-0.5 rounded-[3px] bg-white/90 dark:bg-[#141517]/85 border border-[#E2DFD7] dark:border-[#2B2A27] text-[10px] font-semibold uppercase tracking-wider text-[#575652] dark:text-neutral-400">
            Ad
          </span>

          {/* Left Lifestyle Travel Photo */}
          <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-[240px]">
            <img
              src={`${import.meta.env.BASE_URL}images/promo-airport-travelers.jpg`}
              alt="Travelers departing at international airport terminal"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          </div>

          {/* Center / Right Co-Branded Editorial Offer */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="max-w-lg">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F2942] dark:text-[#8FA8C2]">
                <span>Intrega Wings</span>
                <span className="text-[#A8A59C] dark:text-neutral-500">&times;</span>
                <span>bKash</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#141517] dark:text-[#F4F3EF] mt-2 leading-snug tabular-nums">
                Up to 50% discount* on domestic hotels &amp; flights
              </h3>
              <p className="mt-2 text-xs text-[#575652] dark:text-neutral-400 leading-relaxed">
                Instant checkout savings across Dhaka, Chattogram, Sylhet &amp; Cox&apos;s Bazar
                corridors when paying via bKash. <span className="ml-1 opacity-80">*T&amp;C Apply</span>
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => navigate('/flights')}
                className="group/btn h-11 px-5 rounded-[4px] border border-[#141517] dark:border-[#F4F3EF] bg-transparent text-[#141517] dark:text-[#F4F3EF] hover:bg-[#141517] hover:text-white dark:hover:bg-[#F4F3EF] dark:hover:text-[#141517] text-sm font-medium tracking-[-0.01em] inline-flex items-center gap-2 active:scale-[0.98] transition-colors duration-150 cursor-pointer"
              >
                <span>Explore Deals</span>
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform duration-150" />
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 3. SPECIAL OFFERS SECTION */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2]">
              Special Offers
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#141517] dark:text-[#F4F3EF] mt-2">
              Special Offers
            </h2>
          </div>

          {/* Filter Tabs */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[6px] bg-[#EAE8E1] dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] self-start lg:self-auto">
            {SPECIAL_OFFER_TABS.map((tab) => {
              const isActive = specialOfferTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSpecialOfferTab(tab)}
                  className={`relative px-3.5 py-1.5 rounded-[4px] text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'text-[#141517] dark:text-[#F4F3EF]'
                      : 'text-[#575652] dark:text-neutral-400 hover:text-[#141517] dark:hover:text-[#F4F3EF]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="special-offers-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-[4px] bg-white dark:bg-[#2B2A27] border border-[#D4D2CA] dark:border-[#3A3935]"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {visibleSpecialOffers.map((offer) => (
            <SpecialOfferCard key={offer.id} offer={offer} onOpen={setActiveModal} />
          ))}
        </div>
      </motion.section>

      {/* 4. BOTTOM DUAL FEATURE BANNERS (HORIZONTAL SLIDER) */}
      <section id="gift-cards" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div id="club-limitless" className="scroll-mt-24" />
        <div className="flex items-center justify-between gap-4 mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2]">
            Membership &amp; Gifting
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setFeatureSlide((prev) => (prev - 1 + FEATURE_BANNERS.length) % FEATURE_BANNERS.length)
              }
              aria-label="Previous feature banner"
              className="w-8 h-8 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] hover:text-[#141517] dark:hover:bg-[#272724] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setFeatureSlide((prev) => (prev + 1) % FEATURE_BANNERS.length)}
              aria-label="Next feature banner"
              className="w-8 h-8 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] hover:text-[#141517] dark:hover:bg-[#272724] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleFeatureBanners.map((banner) => {
            const isGiftCard = banner.visualType === 'gift';

            return (
              <div
                key={banner.id}
                className="rounded-[8px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] p-6 sm:p-8 flex flex-col md:grid md:grid-cols-[1fr_auto] md:items-center gap-6 md:gap-x-8 md:gap-y-0"
              >
                {/* Copy Block */}
                <div className="order-1 md:col-start-1 md:row-start-1 max-w-md">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F2942] dark:text-[#8FA8C2]">
                    {banner.eyebrow}
                  </p>
                  <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#141517] dark:text-[#F4F3EF] mt-1.5 leading-snug">
                    {banner.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-[13px] text-[#575652] dark:text-neutral-400 leading-relaxed">
                    {banner.description}
                  </p>
                </div>

                {/* Minimalist Horizontal Card Preview */}
                <div className="order-2 md:col-start-2 md:row-start-1 md:row-span-2 md:self-center w-full md:w-[208px] shrink-0">
                  {isGiftCard ? (
                    <div className="w-full aspect-[1.68/1] rounded-[6px] border border-[#2B2A27] dark:border-white/15 bg-[#141517] dark:bg-[#1E2024] text-[#F6F5F0] p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#F6F5F0]/75">
                          Intrega Wings
                        </span>
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-[4px] border border-white/15 text-[#F6F5F0]/85">
                          <Gift className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <div className="pt-2 border-t border-white/12 flex items-end justify-between gap-2">
                        <div>
                          <p className="font-serif text-base font-medium leading-none text-[#F6F5F0]">
                            Gift Card
                          </p>
                          <p className="text-[10px] text-[#F6F5F0]/60 mt-1.5 tabular-nums tracking-wide">
                            BDT 10K – 250K
                          </p>
                        </div>
                        <span className="text-[8px] font-mono uppercase tracking-[0.16em] text-[#F6F5F0]/55 shrink-0">
                          18-Mo
                        </span>
                      </div>
                    </div>
                  ) : banner.visualType === 'club' ? (
                    <div className="w-full aspect-[1.68/1] rounded-[6px] border border-[#D4D2CA] dark:border-white/15 bg-[#F6F5F0] dark:bg-[#1E2024] text-[#141517] dark:text-[#F4F3EF] p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#0F2942] dark:text-[#8FA8C2]">
                          Tier Emblem
                        </span>
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-[4px] border border-[#141517]/20 dark:border-white/20 bg-white dark:bg-[#141517] text-[10px] font-semibold tracking-[0.08em] text-[#141517] dark:text-[#F4F3EF]">
                          IW
                        </span>
                      </div>
                      <div className="pt-2 border-t border-[#141517]/10 dark:border-white/12 flex items-end justify-between gap-2">
                        <div>
                          <p className="font-serif text-base font-medium leading-none text-[#141517] dark:text-[#F4F3EF]">
                            Club Limitless
                          </p>
                          <p className="text-[10px] text-[#575652] dark:text-neutral-400 mt-1.5 tracking-wide">
                            Lounge &amp; Priority
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full aspect-[1.68/1] rounded-[6px] border border-[#D4D2CA] dark:border-white/15 bg-[#F6F5F0] dark:bg-[#1E2024] text-[#141517] dark:text-[#F4F3EF] p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#0F2942] dark:text-[#8FA8C2]">
                          Enterprise
                        </span>
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-[4px] border border-[#141517]/20 dark:border-white/20 bg-white dark:bg-[#141517] text-[#141517] dark:text-[#F4F3EF]">
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <div className="pt-2 border-t border-[#141517]/10 dark:border-white/12">
                        <p className="font-serif text-base font-medium leading-none text-[#141517] dark:text-[#F4F3EF]">
                          Corporate Desk
                        </p>
                        <p className="text-[10px] text-[#575652] dark:text-neutral-400 mt-1.5 tracking-wide">
                          24/7 PNR Support
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* High-Contrast CTA Button */}
                <div className="order-3 md:col-start-1 md:row-start-2 md:mt-6 w-full md:w-auto">
                  <button
                    type="button"
                    onClick={() => {
                      if (banner.id === 'feat-gift-cards') {
                        navigate('/gift-cards');
                        return;
                      }
                      setActiveModal({
                        eyebrow: banner.eyebrow,
                        title: banner.title,
                        description: banner.description,
                        ctaPath: banner.ctaPath,
                        ctaLabel: 'Continue',
                      });
                    }}
                    className={`group w-full md:w-auto h-10 px-5 rounded-[4px] text-sm font-medium tracking-wide inline-flex items-center justify-between md:justify-center gap-2.5 transition-colors duration-150 cursor-pointer ${
                      isGiftCard
                        ? 'bg-[#141517] text-[#F6F5F0] hover:bg-[#27292D] hover:text-white dark:bg-[#F6F5F0] dark:text-[#141517] dark:hover:bg-white dark:hover:text-[#141517]'
                        : 'bg-[#F6F5F0] text-[#141517] border border-[#141517]/20 hover:bg-[#EAE8E1] hover:border-[#141517]/40 dark:bg-white/10 dark:text-[#F4F3EF] dark:border-white/20 dark:hover:bg-white/16 dark:hover:border-white/35'
                    }`}
                  >
                    <span>{banner.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Offer Details Modal */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModal(null)}
            className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-[8px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] p-6 shadow-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F2942] dark:text-[#8FA8C2]">
                    {activeModal.eyebrow}
                  </p>
                  <h3 className="font-serif text-2xl font-medium text-[#141517] dark:text-[#F4F3EF] mt-1.5 leading-snug">
                    {activeModal.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  aria-label="Close offer details"
                  className="p-1.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="mt-4 text-sm text-[#575652] dark:text-neutral-300 leading-relaxed">
                {activeModal.description}
              </p>

              {(activeModal.promoCode || activeModal.validUntil) && (
                <div className="mt-5 p-4 rounded-[6px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#161615] flex flex-wrap items-center justify-between gap-3">
                  {activeModal.promoCode && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#575652] dark:text-neutral-400">Promo Code:</span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(activeModal.promoCode!)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-dashed border-[#C8C5BC] dark:border-[#3A3935] bg-white dark:bg-[#1C1C1A] text-xs font-mono font-semibold text-[#141517] dark:text-[#F4F3EF] cursor-pointer"
                      >
                        {copiedCode === activeModal.promoCode ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2]" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Tag className="w-3 h-3" />
                            <span>{activeModal.promoCode}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                  {activeModal.validUntil && (
                    <span className="text-xs text-[#575652] dark:text-neutral-400 tabular-nums">
                      Valid through {activeModal.validUntil}
                    </span>
                  )}
                </div>
              )}

              <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="h-10 px-4 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] text-xs font-medium text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] hover:text-[#141517] dark:hover:bg-[#272724] dark:hover:text-white transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = activeModal.ctaPath;
                    setActiveModal(null);
                    navigate(target);
                  }}
                  className="h-10 px-5 rounded-[4px] bg-[#141517] text-white hover:bg-[#27292D] hover:text-white dark:bg-[#F4F3EF] dark:text-[#141517] dark:hover:bg-white dark:hover:text-[#141517] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{activeModal.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
