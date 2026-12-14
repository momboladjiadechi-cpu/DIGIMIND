import { Clock, Heart, MapPin, Ticket } from 'lucide-react';
import { getPoleById } from '../data/beninData';
import { CulturalEvent } from '../types';
import { EventVisual } from './EventVisual';

interface EventCardProps {
  event: CulturalEvent;
  isFavorite?: boolean;
  onToggleFavorite?: (eventId: string) => void;
  onOpen: (event: CulturalEvent) => void;
  onQuickAction: (event: CulturalEvent) => void;
}

const WEEKDAYS_FR = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'];
const MONTHS_FR = [
  'JAN',
  'FÉV',
  'MAR',
  'AVR',
  'MAI',
  'JUIN',
  'JUIL',
  'AOÛ',
  'SEP',
  'OCT',
  'NOV',
  'DÉC',
];

function getDateBadge(dateIso: string): { dow: string; day: string; mon: string } {
  const d = new Date(`${dateIso}T12:00:00`);
  if (Number.isNaN(d.getTime())) {
    return { dow: 'BIN', day: '--', mon: '' };
  }
  return {
    dow: WEEKDAYS_FR[d.getDay()],
    day: String(d.getDate()).padStart(2, '0'),
    mon: MONTHS_FR[d.getMonth()],
  };
}

export function EventCard({
  event,
  isFavorite = false,
  onToggleFavorite,
  onOpen,
  onQuickAction,
}: EventCardProps) {
  const pole = getPoleById(event.poleId);
  const dateParts = getDateBadge(event.dateIso);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-[#FFFCF6] shadow-sm shadow-[#3B2212]/6 ring-1 ring-[#6B3F22]/12 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Top image area with golden category badge & circular white heart */}
      <div className="relative">
        <button
          type="button"
          onClick={() => onOpen(event)}
          className="relative block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E9A820]"
        >
          <EventVisual event={event} aspectClass="aspect-[16/10]" />
        </button>

        <span className="pointer-events-none absolute left-3 top-3 rounded-lg bg-[#E9A820] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#3B2212] shadow-sm">
          {event.category.split(' & ')[0]}
        </span>

        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(event.id)}
            aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            aria-pressed={isFavorite}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFCF6] text-[#3B2212] shadow-sm transition-transform active:scale-95"
          >
            <Heart
              className={`h-4 w-4 ${
                isFavorite ? 'fill-[#E9A820] text-[#E9A820]' : 'text-[#3B2212]'
              }`}
            />
          </button>
        )}
      </div>

      {/* Main Content: Left Date Block + Right Title & Location */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-3">
          {/* Date Calendar Badge matching video */}
          <div className="flex w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-[#F8F3EA] py-2 text-center ring-1 ring-[#6B3F22]/10">
            <span className="text-[9px] font-bold tracking-wider text-[#6B3F22]">
              {dateParts.dow}
            </span>
            <span className="text-base font-extrabold leading-tight tabular-nums text-[#3B2212]">
              {dateParts.day}
            </span>
            <span className="text-[9px] font-bold tracking-wider text-[#E9A820]">
              {dateParts.mon}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => onOpen(event)}
              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A820] rounded"
            >
              <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-[#3B2212] transition-colors group-hover:text-[#6B3F22]">
                {event.title}
              </h3>
            </button>

            <div className="mt-1.5 space-y-1 text-[11px] font-medium text-[#6B3F22]">
              <p className="flex items-center gap-1.5 truncate">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#6B3F22]" />
                <span className="truncate">{event.venue}</span>
              </p>
              <p className="flex items-center gap-1.5 truncate">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#6B3F22]" />
                <span className="truncate">
                  {event.timeDisplay} · {pole.name.split(' & ')[0]}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Footer price & Réserver dark button matching video */}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-[#EFE5D3] pt-3">
            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-wider text-[#6B3F22]">
                {event.isFree ? 'Entrée' : 'À partir de'}
              </p>
              <p className="truncate text-sm font-extrabold tabular-nums text-[#3B2212]">
                {event.priceLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onQuickAction(event)}
              className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#3B2212] px-3.5 text-xs font-bold text-[#FFFCF6] transition-colors hover:bg-[#6B3F22] whitespace-nowrap"
            >
              <Ticket className="h-3.5 w-3.5" />
              <span>{event.isFree ? "S'inscrire" : 'Réserver'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
