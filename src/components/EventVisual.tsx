import { useState } from 'react';
import { CulturalEvent } from '../types';
import { getPoleById } from '../data/beninData';

interface EventVisualProps {
  event: CulturalEvent;
  className?: string;
  aspectClass?: string;
  showCaption?: boolean;
}

const POSTER_THEMES = {
  groove: {
    bg: 'bg-[#3B2212]',
    text: 'text-[#FFFCF6]',
    sub: 'text-[#E9A820]',
    pattern: 'rgba(233, 168, 32, 0.22)',
  },
  market: {
    bg: 'bg-[#EFE5D3]',
    text: 'text-[#3B2212]',
    sub: 'text-[#6B3F22]',
    pattern: 'rgba(107, 63, 34, 0.16)',
  },
  vodun: {
    bg: 'bg-[#4E2A14]',
    text: 'text-[#FFFCF6]',
    sub: 'text-[#E9A820]',
    pattern: 'rgba(233, 168, 32, 0.2)',
  },
  royal: {
    bg: 'bg-[#6B3F22]',
    text: 'text-[#FFFCF6]',
    sub: 'text-[#EFE5D3]',
    pattern: 'rgba(233, 168, 32, 0.24)',
  },
  expo: {
    bg: 'bg-[#FFFCF6]',
    text: 'text-[#3B2212]',
    sub: 'text-[#6B3F22]',
    pattern: 'rgba(59, 34, 18, 0.12)',
  },
  theatre: {
    bg: 'bg-[#3B2212]',
    text: 'text-[#EFE5D3]',
    sub: 'text-[#E9A820]',
    pattern: 'rgba(239, 229, 211, 0.15)',
  },
  tata: {
    bg: 'bg-[#E5D4B8]',
    text: 'text-[#3B2212]',
    sub: 'text-[#6B3F22]',
    pattern: 'rgba(59, 34, 18, 0.14)',
  },
} as const;

export function EventVisual({
  event,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: EventVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const pole = getPoleById(event.poleId);

  if (event.imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#3B2212] ${aspectClass} ${className}`}>
        <img
          src={event.imageUrl}
          alt={`${event.title} — ${pole.name}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3B2212]/60 via-transparent to-[#3B2212]/10"
        />
      </div>
    );
  }

  // Bespoke Benin-inspired editorial festival poster visual
  const variant = event.posterVariant || 'market';
  const theme = POSTER_THEMES[variant];

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden p-5 ${theme.bg} ${theme.text} ${aspectClass} ${className}`}
    >
      {/* Geometric woven/appliqué inspired vector art */}
      <svg
        viewBox="0 0 320 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      >
        {variant === 'groove' && (
          <>
            <circle cx="250" cy="110" r="88" stroke={theme.pattern} strokeWidth="2" />
            <circle cx="250" cy="110" r="64" stroke={theme.pattern} strokeWidth="14" strokeDasharray="18 10" />
            <circle cx="250" cy="110" r="32" fill="#E9A820" fillOpacity="0.85" />
            <path d="M0 190 Q80 155 160 190 T320 190" stroke={theme.pattern} strokeWidth="2" />
            <path d="M0 205 Q80 170 160 205 T320 205" stroke={theme.pattern} strokeWidth="1.5" />
          </>
        )}
        {variant === 'market' && (
          <>
            <rect x="200" y="-10" width="130" height="240" fill="#E9A820" fillOpacity="0.24" />
            <path d="M210 30L250 10L290 30L250 50L210 30Z" fill="#3B2212" fillOpacity="0.16" />
            <path d="M210 90L250 70L290 90L250 110L210 90Z" fill="#6B3F22" fillOpacity="0.2" />
            <path d="M210 150L250 130L290 150L250 170L210 150Z" fill="#E9A820" fillOpacity="0.55" />
            <path d="M0 185H320" stroke="#6B3F22" strokeOpacity="0.2" strokeWidth="1" />
            <circle cx="250" cy="150" r="8" fill="#3B2212" />
          </>
        )}
        {variant === 'vodun' && (
          <>
            <circle cx="240" cy="130" r="70" fill="#E9A820" fillOpacity="0.22" />
            <path d="M160 140C195 110 265 110 320 140V220H160V140Z" fill="#E9A820" fillOpacity="0.18" />
            <path d="M0 160 Q80 120 160 160 T320 160" stroke="#E9A820" strokeOpacity="0.5" strokeWidth="2.5" />
            <path d="M0 180 Q80 140 160 180 T320 180" stroke="#EFE5D3" strokeOpacity="0.28" strokeWidth="1.5" />
          </>
        )}
        {variant === 'royal' && (
          <>
            <rect x="210" y="20" width="84" height="170" rx="42" stroke="#E9A820" strokeOpacity="0.45" strokeWidth="2" />
            <path d="M252 44V166" stroke="#E9A820" strokeOpacity="0.3" strokeWidth="1.5" />
            <circle cx="252" cy="84" r="18" fill="#E9A820" fillOpacity="0.7" />
            <path d="M228 134L252 110L276 134L252 158Z" stroke="#EFE5D3" strokeOpacity="0.4" strokeWidth="2" />
          </>
        )}
        {variant === 'expo' && (
          <>
            <rect x="206" y="24" width="88" height="118" fill="#3B2212" fillOpacity="0.07" />
            <rect x="220" y="38" width="88" height="118" fill="#E9A820" fillOpacity="0.35" />
            <circle cx="250" cy="96" r="24" fill="#3B2212" />
            <rect x="22" y="182" width="140" height="2" fill="#6B3F22" fillOpacity="0.25" />
          </>
        )}
        {variant === 'theatre' && (
          <>
            <path d="M185 220V78C185 40 215 18 250 18C285 18 315 40 315 78V220" stroke="#E9A820" strokeOpacity="0.42" strokeWidth="2.5" />
            <path d="M210 220V92C210 66 228 48 250 48C272 48 290 66 290 92V220" fill="#E9A820" fillOpacity="0.16" />
            <circle cx="250" cy="96" r="12" fill="#E9A820" />
          </>
        )}
        {variant === 'tata' && (
          <>
            <path d="M196 220V128C196 105 212 88 228 88C244 88 260 105 260 128V220Z" fill="#6B3F22" fillOpacity="0.2" />
            <path d="M244 220V108C244 82 262 62 280 62C298 62 316 82 316 108V220Z" fill="#3B2212" fillOpacity="0.18" />
            <path d="M192 128L228 74L264 128H192Z" fill="#E9A820" fillOpacity="0.55" />
            <path d="M240 108L280 46L320 108H240Z" fill="#6B3F22" fillOpacity="0.38" />
          </>
        )}
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-2 text-xs font-medium tracking-wide">
        <span className={theme.sub}>{event.posterEyebrow || event.category}</span>
      </div>

      <div className="relative z-10 max-w-[78%] space-y-1.5">
        <p className={`text-[11px] font-medium ${theme.sub}`}>{pole.name}</p>
        <p className="font-display text-lg font-semibold leading-snug tracking-tight sm:text-xl line-clamp-2">
          {event.title}
        </p>
      </div>
    </div>
  );
}
