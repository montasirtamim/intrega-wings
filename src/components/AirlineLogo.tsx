import React from 'react';

interface AirlineLogoProps {
  code: string;
  name?: string;
  size?: 'sm' | 'md';
  showCode?: boolean;
  className?: string;
}

const AIRLINE_LABELS: Record<string, string> = {
  BG: 'Biman Bangladesh Airlines',
  BS: 'US-Bangla Airlines',
  VQ: 'Novoair',
  '2A': 'Air Astra',
  EK: 'Emirates',
  QR: 'Qatar Airways',
  SQ: 'Singapore Airlines',
  EY: 'Etihad Airways',
  AI: 'Air India',
  TK: 'Turkish Airlines',
  BA: 'British Airways',
  LH: 'Lufthansa',
  LX: 'SWISS',
  AF: 'Air France',
  IW: 'Intrega Wings',
};

const renderEmblem = (code: string) => {
  switch (code) {
    case 'BG':
      // Biman Bangladesh Airlines — red & green Balaka flag carrier emblem
      return (
        <svg viewBox="0 0 28 20" className="w-5 h-3.5 shrink-0" aria-hidden="true">
          <circle cx="14" cy="10" r="8.5" fill="#006A4E" />
          <circle cx="13.2" cy="10" r="5" fill="#F42A41" />
          <path
            d="M7.5 11.2c3.2-2.2 6.8-2.8 11.8-2.2-3.4 1.6-6.2 2.8-9.2 4.1l-2.6-1.9z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'BS':
      // US-Bangla Airlines — midnight navy & crimson wing chevron
      return (
        <svg viewBox="0 0 28 20" className="w-5 h-3.5 shrink-0" aria-hidden="true">
          <path d="M3 15L12.5 4h5.5L8.5 15H3z" fill="#0F2942" />
          <path d="M12.5 15L20 6.2h5L17.5 15h-5z" fill="#C8102E" />
        </svg>
      );
    case 'VQ':
      // Novoair — deep navy & sky delta wing
      return (
        <svg viewBox="0 0 28 20" className="w-5 h-3.5 shrink-0" aria-hidden="true">
          <path d="M3 15.5L14 3.5l11 12h-4.6L14 8.6l-6.4 6.9H3z" fill="#0B3D91" />
          <path d="M11 15.5l3-3.5 3 3.5h-6z" fill="#00A3E0" />
        </svg>
      );
    case '2A':
      // Air Astra — indigo star-wing emblem
      return (
        <svg viewBox="0 0 28 20" className="w-5 h-3.5 shrink-0" aria-hidden="true">
          <polygon
            points="14,2 16.6,7.6 22.8,8.3 18.1,12.3 19.4,18.2 14,15.1 8.6,18.2 9.9,12.3 5.2,8.3 11.4,7.6"
            fill="#1D3557"
          />
          <circle cx="14" cy="10.5" r="2.2" fill="#E63946" />
        </svg>
      );
    case 'EK':
      // Emirates — crimson emblem bar
      return (
        <svg viewBox="0 0 28 20" className="w-5 h-3.5 shrink-0" aria-hidden="true">
          <rect x="2" y="3" width="24" height="14" rx="2" fill="#D71921" />
          <path
            d="M6.5 12.5c2.2-2.4 5.2-4 9.5-4.3 1.8-.1 3.6.2 5.5.8-2.4 1.1-5.1 1.7-8.2 1.8-2.6.1-4.9.7-6.8 1.7z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'QR':
      // Qatar Airways — burgundy oryx emblem
      return (
        <svg viewBox="0 0 28 20" className="w-5 h-3.5 shrink-0" aria-hidden="true">
          <rect x="2" y="3" width="24" height="14" rx="2" fill="#5C0632" />
          <path
            d="M9 14c1.2-3.4 3.2-6.1 6.4-7.8-.9 2.2-1.1 4.2-.5 6.1 1.3-.9 2.7-1.4 4.1-1.6-1.5 1.8-3.4 2.9-5.8 3.3H9z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'SQ':
      // Singapore Airlines — refined navy wing mark
      return (
        <svg viewBox="0 0 28 20" className="w-5 h-3.5 shrink-0" aria-hidden="true">
          <path d="M4 14.5C9.2 12.2 14.4 8.2 22.5 4.2c-2.6 4.8-7.4 8.9-14.2 11.4L4 14.5z" fill="#0F2942" />
          <path d="M10.5 14.8c4.4-1.7 8.4-4.5 12.5-8.4-1.5 4.2-4.8 7.4-9.8 9.2l-2.7-.8z" fill="#64748B" />
        </svg>
      );
    case 'EY':
      // Etihad Airways — geometric tail facet
      return (
        <svg viewBox="0 0 28 20" className="w-5 h-3.5 shrink-0" aria-hidden="true">
          <polygon points="4,16 14,4 24,16 18,16 14,10.5 10,16" fill="#2B2A27" />
          <polygon points="14,11.5 17,16 11,16" fill="#7C6A46" />
        </svg>
      );
    case 'AI':
      // Air India — crimson & indigo vista frame
      return (
        <svg viewBox="0 0 28 20" className="w-5 h-3.5 shrink-0" aria-hidden="true">
          <path d="M5 16L13 4h10l-8 12H5z" fill="#DA0E29" />
          <path d="M11 16l6-9h4l-6 9h-4z" fill="#2A1A5E" />
        </svg>
      );
    case 'TK':
      // Turkish Airlines — crimson circle wild goose
      return (
        <svg viewBox="0 0 28 20" className="w-5 h-3.5 shrink-0" aria-hidden="true">
          <circle cx="14" cy="10" r="8" fill="#C8102E" />
          <path
            d="M8.5 12.5c2.8-3.2 6.4-4.6 10.8-4.5-2.6 1.5-4.7 3.2-6.6 5.5l-4.2-1z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'BA':
      // British Airways — navy & red speedmarque ribbon
      return (
        <svg viewBox="0 0 28 20" className="w-5 h-3.5 shrink-0" aria-hidden="true">
          <path d="M3 13c5-2.5 12-4.2 21.5-4.8-4.8 2.4-10.5 4.4-17.5 6.2L3 13z" fill="#075AAA" />
          <path d="M4 9.5c5.2-1.8 11.4-2.8 19.5-2.8-4.5 1.4-9.8 2.6-16 3.7L4 9.5z" fill="#EF2B2D" />
        </svg>
      );
    case 'IW':
      // Intrega Wings — swept obsidian & heritage navy wing mark
      return (
        <svg viewBox="0 0 28 20" className="w-5 h-3.5 shrink-0" aria-hidden="true">
          <path d="M3 13.8L23.5 4.2l-3.4 4.4L9.2 14.5 3 13.8z" fill="#141517" />
          <path d="M9.8 15.6L21.5 9.8l-2.4 3.4-7.2 3.1-2.1-.7z" fill="#0F2942" />
        </svg>
      );
    default:
      return (
        <span className="inline-flex items-center justify-center w-5 h-3.5 rounded-[2px] bg-[#141517] text-[9px] font-bold text-white tracking-tighter">
          {code.slice(0, 2)}
        </span>
      );
  }
};

export const AirlineLogo: React.FC<AirlineLogoProps> = ({
  code,
  name,
  size = 'md',
  showCode = true,
  className = '',
}) => {
  const normalized = (code || 'IW').toUpperCase();
  const label = name || AIRLINE_LABELS[normalized] || normalized;

  return (
    <span
      title={label}
      className={`inline-flex items-center gap-1.5 bg-white rounded-[4px] border border-neutral-200 dark:border-neutral-700 shrink-0 ${
        size === 'sm' ? 'px-1.5 py-0.5' : 'px-2 py-1'
      } ${className}`}
    >
      {renderEmblem(normalized)}
      {showCode && (
        <span
          className={`font-display font-bold tracking-wider text-[#141517] tabular-nums leading-none ${
            size === 'sm' ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          {normalized}
        </span>
      )}
    </span>
  );
};
