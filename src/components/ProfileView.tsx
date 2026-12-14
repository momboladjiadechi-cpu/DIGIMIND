import {
  ArrowLeft,
  ArrowRight,
  Award,
  Heart,
  LogOut,
  Megaphone,
  Ticket,
  User,
} from 'lucide-react';
import { getPoleById } from '../data/beninData';
import { AppView, PromoterProfile, UserAccount } from '../types';

interface ProfileViewProps {
  userAccount: UserAccount | null;
  promoterProfile: PromoterProfile | null;
  ticketsCount: number;
  favoritesCount: number;
  ktribuPoints: number;
  onNavigate: (view: AppView) => void;
  onBackHome: () => void;
  onLogout: () => void;
}

export function ProfileView({
  userAccount,
  promoterProfile,
  ticketsCount,
  favoritesCount,
  ktribuPoints,
  onNavigate,
  onBackHome,
  onLogout,
}: ProfileViewProps) {
  const pole = promoterProfile
    ? getPoleById(promoterProfile.primaryPoleId)
    : null;

  const displayName = userAccount
    ? `${userAccount.firstName} ${userAccount.lastName}`.trim()
    : promoterProfile
    ? `${promoterProfile.firstName} ${promoterProfile.lastName}`.trim()
    : 'Mon espace KulturMap';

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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E9A820] text-[#3B2212]">
              <User className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-display text-2xl font-semibold sm:text-3xl">
                {displayName}
              </h1>
              <p className="mt-1 truncate text-xs text-[#EFE5D3] sm:text-sm">
                {userAccount
                  ? `${userAccount.email} · Membre KulturMap`
                  : promoterProfile
                  ? `${promoterProfile.organization || 'Promoteur Culturel'} · ${pole?.name}`
                  : 'Retrouve tes billets, tes favoris et ton espace organisateur.'}
              </p>
            </div>
          </div>

          {userAccount && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 self-start rounded-full bg-[#FFFCF6]/12 px-4 text-xs font-bold text-[#FFFCF6] transition-colors hover:bg-[#FFFCF6]/20 sm:self-center"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Se déconnecter</span>
            </button>
          )}
        </div>
      </div>

      {/* Accès Ktribu réservé aux membres inscrits */}
      {userAccount && (
        <button
          type="button"
          onClick={() => onNavigate('ktribu')}
          className="group mt-6 flex w-full flex-col justify-between gap-4 rounded-3xl bg-[#EFE5D3] p-6 text-left ring-1 ring-[#6B3F22]/15 transition-colors hover:bg-[#E9A820] sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#3B2212] text-[#E9A820]">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B3F22] group-hover:text-[#3B2212]">
                Réservé aux membres inscrits
              </p>
              <h2 className="font-display text-xl font-bold text-[#3B2212]">
                Mon espace Ktribu
              </h2>
              <p className="text-xs text-[#6B3F22] group-hover:text-[#3B2212]">
                Consulte ta carte membre, tes points cumulés et tes récompenses.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 self-end sm:self-center">
            <span className="rounded-full bg-[#3B2212] px-4 py-1.5 text-sm font-bold tabular-nums text-[#E9A820]">
              {ktribuPoints} pt{ktribuPoints > 1 ? 's' : ''}
            </span>
            <ArrowRight className="h-5 w-5 text-[#3B2212] transition-transform group-hover:translate-x-1" />
          </div>
        </button>
      )}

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
              Présenter un événement
            </p>
          </div>
        </button>
      </div>
    </section>
  );
}
