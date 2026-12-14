import { ArrowLeft, Calendar, Lock, MapPin, Ticket, Trash2 } from 'lucide-react';
import { formatFcfa } from '../data/beninData';
import { BookingRecord } from '../types';
import { QrCodeSvg } from './QrCodeSvg';

interface TicketsViewProps {
  isAuthenticated: boolean;
  bookings: BookingRecord[];
  onBackHome: () => void;
  onRemoveBooking: (id: string) => void;
  onOpenEventById: (eventId: string) => void;
  onOpenAuth: (mode: 'register' | 'login') => void;
}

export function TicketsView({
  isAuthenticated,
  bookings,
  onBackHome,
  onRemoveBooking,
  onOpenEventById,
  onOpenAuth,
}: TicketsViewProps) {
  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBackHome}
        className="mb-6 inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#6B3F22] transition-colors hover:text-[#3B2212]"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour aux événements
      </button>

      <div className="flex flex-col gap-2 border-b border-[#6B3F22]/15 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#3B2212]">
            Mes billets & inscriptions
          </h1>
          <p className="mt-1 text-sm text-[#6B3F22]">
            Présente simplement ton QR code KulturMap à l&apos;entrée de l&apos;événement.
          </p>
        </div>
        {isAuthenticated && (
          <span className="text-sm font-semibold tabular-nums text-[#6B3F22]">
            {bookings.length} pass enregistré{bookings.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {!isAuthenticated ? (
        <div className="mt-10 rounded-3xl bg-[#FFFCF6] p-10 text-center ring-1 ring-[#6B3F22]/10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3B2212] text-[#E9A820]">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="mt-5 font-display text-xl font-semibold text-[#3B2212]">
            Connecte-toi pour voir tes billets
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6B3F22]">
            Crée ton compte gratuitement pour accéder à tes tickets, tes inscriptions et tes QR codes.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#3B2212] px-6 text-sm font-bold text-[#FFFCF6] transition-colors hover:bg-[#6B3F22]"
            >
              S&apos;inscrire
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#EFE5D3] px-6 text-sm font-bold text-[#3B2212] transition-colors hover:bg-[#E9A820]"
            >
              Se connecter
            </button>
          </div>
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-[#FFFCF6] p-10 text-center ring-1 ring-[#6B3F22]/10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFE5D3] text-[#3B2212]">
            <Ticket className="h-7 w-7" />
          </div>
          <h2 className="mt-5 font-display text-xl font-semibold text-[#3B2212]">
            Aucun billet pour le moment
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6B3F22]">
            Explore l&apos;agenda culturel des 6 pôles du Bénin pour réserver ton prochain concert, festival ou marché gratuit.
          </p>
          <button
            type="button"
            onClick={onBackHome}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#3B2212] px-6 text-sm font-semibold text-[#FFFCF6] transition-colors hover:bg-[#6B3F22]"
          >
            Découvrir les événements
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {bookings.map((bk) => (
            <article
              key={bk.id}
              className="flex flex-col gap-5 overflow-hidden rounded-2xl bg-[#FFFCF6] p-5 ring-1 ring-[#6B3F22]/12 sm:flex-row sm:items-center sm:justify-between sm:p-6"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center">
                <div className="shrink-0 self-start sm:self-center">
                  <QrCodeSvg value={bk.reference} size={92} />
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-xs font-semibold text-[#E9A820]">
                    {bk.type === 'free' ? 'Inscription gratuite' : `Payé · ${bk.paymentMethod}`}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenEventById(bk.eventId)}
                    className="text-left font-display text-xl font-semibold text-[#3B2212] hover:text-[#6B3F22]"
                  >
                    {bk.eventTitle}
                  </button>
                  <p className="flex items-center gap-1.5 text-xs text-[#6B3F22]">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {bk.eventDate} · {bk.eventTime}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-[#6B3F22]">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{bk.eventVenue}</span>
                  </p>
                  <p className="pt-1 text-xs text-[#3B2212]">
                    Titulaire : <strong>{bk.fullName}</strong> · {bk.quantity} place
                    {bk.quantity > 1 ? 's' : ''} ·{' '}
                    <strong className="tabular-nums">
                      {bk.type === 'free' ? 'Gratuit' : formatFcfa(bk.totalAmount)}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[#EFE5D3] pt-3 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                <div className="text-left sm:text-right">
                  <p className="text-[11px] text-[#6B3F22]">Référence</p>
                  <p className="font-mono text-sm font-bold tabular-nums text-[#3B2212]">
                    {bk.reference}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveBooking(bk.id)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#EFE5D3] px-3 text-xs font-medium text-[#3B2212] transition-colors hover:bg-[#3B2212] hover:text-[#FFFCF6]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Supprimer
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
