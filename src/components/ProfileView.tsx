import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Megaphone,
  Ticket,
  User,
} from 'lucide-react';
import { getPoleById } from '../data/beninData';
import { AppView, PromoterProfile } from '../types';

interface ProfileViewProps {
  promoterProfile: PromoterProfile | null;
  ticketsCount: number;
  favoritesCount: number;
  onNavigate: (view: AppView) => void;
  onBackHome: () => void;
}

export function ProfileView({
  promoterProfile,
  ticketsCount,
  favoritesCount,
  onNavigate,
  onBackHome,
}: ProfileViewProps) {
  const pole = promoterProfile
    ? getPoleById(promoterProfile.primaryPoleId)
    : null;

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBackHome}
        className="mb-6 inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#6B3F22] transition-colors hover:text-[#3B2212]"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour à l&apos;accueil
      </button>

      <div className="rounded-3xl bg-[#3B2212] p-6 text-[#FFFCF6] sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E9A820] text-[#3B2212]">
            <User className="h-7 w-7" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl font-semibold sm:text-3xl">
              {promoterProfile
                ? `${promoterProfile.firstName} ${promoterProfile.lastName}`
                : 'Mon espace Kulturmap'}
            </h1>
            <p className="mt-1 truncate text-xs text-[#EFE5D3] sm:text-sm">
              {promoterProfile
                ? `${promoterProfile.organization || 'Promoteur Culturel'} · ${pole?.name}`
                : 'Retrouve tes billets, tes favoris et ton espace organisateur.'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('tickets')}
          className="group flex flex-col justify-between rounded-2xl bg-[#FFFCF6] p-5 text-left ring-1 ring-[#6B3F22]/12 transition-colors hover:bg-[#EFE5D3]"
        >
          <div className="flex items-center justify-between">
            <Ticket className="h-5 w-5 text-[#E9A820]" />
            <ArrowRight className="h-4 w-4 text-[#6B3F22] transition-transform group-hover:translate-x-1" />
          </div>
          <div className="mt-5">
            <p className="font-display text-2xl font-bold tabular-nums text-[#3B2212]">
              {ticketsCount}
            </p>
            <p className="text-xs font-medium text-[#6B3F22]">
              Mes billets / Inscriptions
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('favorites')}
          className="group flex flex-col justify-between rounded-2xl bg-[#FFFCF6] p-5 text-left ring-1 ring-[#6B3F22]/12 transition-colors hover:bg-[#EFE5D3]"
        >
          <div className="flex items-center justify-between">
            <Heart className="h-5 w-5 text-[#E9A820]" />
            <ArrowRight className="h-4 w-4 text-[#6B3F22] transition-transform group-hover:translate-x-1" />
          </div>
          <div className="mt-5">
            <p className="font-display text-2xl font-bold tabular-nums text-[#3B2212]">
              {favoritesCount}
            </p>
            <p className="text-xs font-medium text-[#6B3F22]">
              Événements favoris
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('promoter')}
          className="group flex flex-col justify-between rounded-2xl bg-[#EFE5D3] p-5 text-left ring-1 ring-[#6B3F22]/12 transition-colors hover:bg-[#E9A820]"
        >
          <div className="flex items-center justify-between">
            <Megaphone className="h-5 w-5 text-[#3B2212]" />
            <ArrowRight className="h-4 w-4 text-[#3B2212] transition-transform group-hover:translate-x-1" />
          </div>
          <div className="mt-5">
            <p className="font-display text-lg font-semibold text-[#3B2212]">
              Espace promoteur
            </p>
            <p className="text-xs text-[#6B3F22] group-hover:text-[#3B2212]">
              Publier & booster un événement
            </p>
          </div>
        </button>
      </div>
    </section>
  );
}
