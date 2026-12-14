import { ArrowLeft, Heart, Lock } from 'lucide-react';
import { CulturalEvent } from '../types';
import { EventCard } from './EventCard';

interface FavoritesViewProps {
  isAuthenticated: boolean;
  favoriteEvents: CulturalEvent[];
  favoriteIds: string[];
  onToggleFavorite: (eventId: string) => void;
  onOpenEvent: (event: CulturalEvent) => void;
  onQuickAction: (event: CulturalEvent) => void;
  onOpenAuth: (mode: 'register' | 'login') => void;
  onBackHome: () => void;
}

export function FavoritesView({
  isAuthenticated,
  favoriteEvents,
  favoriteIds,
  onToggleFavorite,
  onOpenEvent,
  onQuickAction,
  onOpenAuth,
  onBackHome,
}: FavoritesViewProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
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
            Mes favoris
          </h1>
          <p className="mt-1 text-sm text-[#6B3F22]">
            Garde sous la main les festivals, concerts et sorties culturelles qui t&apos;inspirent.
          </p>
        </div>
        {isAuthenticated && (
          <span className="text-sm font-semibold tabular-nums text-[#6B3F22]">
            {favoriteEvents.length} événement{favoriteEvents.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {!isAuthenticated ? (
        <div className="mt-10 rounded-3xl bg-[#FFFCF6] p-10 text-center ring-1 ring-[#6B3F22]/10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3B2212] text-[#E9A820]">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="mt-5 font-display text-xl font-semibold text-[#3B2212]">
            Connecte-toi pour voir tes favoris
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6B3F22]">
            Crée ton compte gratuitement pour sauvegarder tes événements préférés et y accéder à tout moment.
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
      ) : favoriteEvents.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-[#FFFCF6] p-10 text-center ring-1 ring-[#6B3F22]/10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFE5D3] text-[#3B2212]">
            <Heart className="h-7 w-7" />
          </div>
          <h2 className="mt-5 font-display text-xl font-semibold text-[#3B2212]">
            Aucun favori enregistré
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6B3F22]">
            Touche l&apos;icône cœur sur une carte d&apos;événement pour le retrouver ici instantanément.
          </p>
          <button
            type="button"
            onClick={onBackHome}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#3B2212] px-6 text-sm font-semibold text-[#FFFCF6] transition-colors hover:bg-[#6B3F22]"
          >
            Explorer les événements
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favoriteEvents.map((evt) => (
            <EventCard
              key={evt.id}
              event={evt}
              isFavorite={favoriteIds.includes(evt.id)}
              onToggleFavorite={onToggleFavorite}
              onOpen={onOpenEvent}
              onQuickAction={onQuickAction}
            />
          ))}
        </div>
      )}
    </section>
  );
}
