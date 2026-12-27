import React from 'react';

export type PaymentBrand =
  | 'bkash'
  | 'nagad'
  | 'rocket'
  | 'upay'
  | 'visa'
  | 'mastercard'
  | 'amex'
  | 'binance'
  | 'usdt';

interface PaymentIconProps {
  brand: PaymentBrand;
  className?: string;
}

const BRAND_META: Record<PaymentBrand, { label: string }> = {
  bkash: { label: 'bKash' },
  nagad: { label: 'Nagad' },
  rocket: { label: 'Rocket' },
  upay: { label: 'Upay' },
  visa: { label: 'Visa' },
  mastercard: { label: 'Mastercard' },
  amex: { label: 'American Express' },
  binance: { label: 'Binance Pay' },
  usdt: { label: 'USDT' },
};

export const PaymentIcon: React.FC<PaymentIconProps> = ({ brand, className = '' }) => {
  const renderMark = () => {
    switch (brand) {
      case 'bkash':
        return (
          <span className="inline-flex items-center gap-1">
            <svg viewBox="0 0 18 18" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
              <polygon points="9,2 15,8 10,10" fill="#E2136E" />
              <polygon points="3,7 10,10 7,16" fill="#C20F5E" />
              <polygon points="10,10 15,8 13,15" fill="#9E0B4B" />
            </svg>
            <span className="text-[11px] font-bold tracking-tight text-[#E2136E]">bKash</span>
          </span>
        );
      case 'nagad':
        return (
          <span className="inline-flex items-center gap-1">
            <svg viewBox="0 0 18 18" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
              <circle cx="9" cy="9" r="7.5" fill="#F26522" />
              <path d="M9 4.2c2.2 2 3.1 3.7 3.1 5.3a3.1 3.1 0 1 1-6.2 0c0-1.6.9-3.3 3.1-5.3z" fill="#FFFFFF" />
            </svg>
            <span className="text-[11px] font-bold tracking-tight text-[#D9381E]">Nagad</span>
          </span>
        );
      case 'rocket':
        return (
          <span className="inline-flex items-center gap-1">
            <svg viewBox="0 0 18 18" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
              <rect x="1.5" y="1.5" width="15" height="15" rx="3" fill="#8C3494" />
              <path d="M5.5 12.5L12.5 5.5M8 5.5h4.5V10" stroke="#FFFFFF" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-[11px] font-bold tracking-tight text-[#8C3494]">Rocket</span>
          </span>
        );
      case 'upay':
        return (
          <span className="inline-flex items-center gap-1">
            <svg viewBox="0 0 18 18" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
              <rect x="1.5" y="1.5" width="15" height="15" rx="3" fill="#0055A5" />
              <path d="M6 6.2v4.1a3 3 0 0 0 6 0V6.2" stroke="#FFFFFF" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            </svg>
            <span className="text-[11px] font-bold tracking-tight text-[#0055A5]">upay</span>
          </span>
        );
      case 'visa':
        return (
          <span className="text-[11px] font-extrabold italic tracking-tight text-[#1A1F71]">
            VISA
          </span>
        );
      case 'mastercard':
        return (
          <span className="inline-flex items-center gap-1">
            <svg viewBox="0 0 24 16" className="w-5 h-3.5 shrink-0" aria-hidden="true">
              <circle cx="9" cy="8" r="6" fill="#EB001B" />
              <circle cx="15" cy="8" r="6" fill="#F79E1B" fillOpacity="0.9" />
            </svg>
            <span className="text-[10px] font-semibold tracking-tight text-[#141517]">Mastercard</span>
          </span>
        );
      case 'amex':
        return (
          <span className="px-1 py-0.5 rounded-[2px] bg-[#006FCF] text-[9px] font-extrabold tracking-wider text-white leading-none">
            AMEX
          </span>
        );
      case 'binance':
        return (
          <span className="inline-flex items-center gap-1">
            <svg viewBox="0 0 18 18" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
              <polygon points="9,2 12.2,5.2 9,8.4 5.8,5.2" fill="#141517" />
              <polygon points="4.2,6.8 6.4,9 4.2,11.2 2,9" fill="#141517" />
              <polygon points="13.8,6.8 16,9 13.8,11.2 11.6,9" fill="#141517" />
              <polygon points="9,9.6 12.2,12.8 9,16 5.8,12.8" fill="#141517" />
            </svg>
            <span className="text-[10px] font-bold tracking-tight text-[#141517]">Binance Pay</span>
          </span>
        );
      case 'usdt':
        return (
          <span className="inline-flex items-center gap-1">
            <svg viewBox="0 0 18 18" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
              <circle cx="9" cy="9" r="7.5" fill="#26A17B" />
              <path d="M5.5 5.8h7v1.4H9.8v5.5H8.2V7.2H5.5V5.8z" fill="#FFFFFF" />
            </svg>
            <span className="text-[10px] font-bold tracking-tight text-[#141517]">USDT</span>
          </span>
        );
    }
  };

  return (
    <span
      title={BRAND_META[brand].label}
      className={`inline-flex items-center justify-center bg-white px-2 py-1 rounded-[4px] border border-neutral-200 dark:border-neutral-700 leading-none select-none ${className}`}
    >
      {renderMark()}
    </span>
  );
};

const ALL_PAYMENT_BRANDS: PaymentBrand[] = [
  'bkash',
  'nagad',
  'rocket',
  'upay',
  'visa',
  'mastercard',
  'amex',
  'binance',
  'usdt',
];

interface PaymentMethodIconsProps {
  brands?: PaymentBrand[];
  label?: string;
  className?: string;
}

export const PaymentMethodIcons: React.FC<PaymentMethodIconsProps> = ({
  brands = ALL_PAYMENT_BRANDS,
  label = 'We Accept',
  className = '',
}) => {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {label && (
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#575652] dark:text-neutral-400 mr-1">
          {label}
        </span>
      )}
      {brands.map((brand) => (
        <PaymentIcon key={brand} brand={brand} />
      ))}
    </div>
  );
};
