import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  Gift,
  Lock,
  Sparkles,
  Store,
  Ticket,
} from 'lucide-react';
import { formatFcfa } from '../data/beninData';
import { BookingRecord, UserAccount } from '../types';

interface KtribuViewProps {
  isAuthenticated: boolean;
  userAccount: UserAccount | null;
  bookings: BookingRecord[];
  onBackHome: () => void;
  onOpenAuth: (mode: 'register' | 'login') => void;
  onOpenEventById: (eventId: string) => void;
}

function buildMemberCode(account: UserAccount): string {
  const seed = `${account.firstName}${account.lastName}${account.email}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 1000000;
  }
  return `KT-${String(Math.abs(hash)).padStart(6, '0')}`;
}

export function KtribuView({
  isAuthenticated,
  userAccount,
  bookings,
  onBackHome,
  onOpenAuth,
  onOpenEventById,
}: KtribuViewProps) {
  const paidBookings = bookings.filter((b) => b.type === 'paid' && b.totalAmount > 0);
  const totalPaidFcfa = paidBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const totalPoints = paidBookings.reduce(
    (sum, b) => sum + Math.floor(b.totalAmount / 1000),
    0,
  );
  const unlockedRewardsCount = Math.floor(totalPoints / 100);
  const unlockedDiscountFcfa = unlockedRewardsCount * 1000;
  const pointsInCurrentCycle = totalPoints % 100;
  const remainingToNextReward = pointsInCurrentCycle === 0 && totalPoints > 0 ? 100 : 100 - pointsInCurrentCycle;
  const progressPercent = Math.min(100, Math.round((pointsInCurrentCycle / 100) * 100));

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBackHome}
        className="mb-6 inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#6B3F22] transition-colors hover:text-[#3B2212]"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour à l&apos;accueil
      </button>

      <div className="flex flex-col gap-2 border-b border-[#6B3F22]/15 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#E9A820]">Programme fidélité</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#3B2212]">
            Espace Ktribu
          </h1>
          <p className="mt-1 text-sm text-[#6B3F22]">
            Réservé aux membres inscrits sur KulturMap. Cumule des points sur tes sorties culturelles.
          </p>
        </div>
        {isAuthenticated && userAccount && (
          <span className="text-sm font-semibold tabular-nums text-[#6B3F22]">
            {totalPoints} point{totalPoints > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {!isAuthenticated || !userAccount ? (
        <div className="mt-10 rounded-3xl bg-[#FFFCF6] p-10 text-center ring-1 ring-[#6B3F22]/12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3B2212] text-[#E9A820]">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="mt-5 font-display text-xl font-bold text-[#3B2212]">
            Rejoins la tribu pour accéder à Ktribu
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#6B3F22]">
            Cet espace est uniquement accessible aux membres inscrits. Crée ton compte gratuitement pour débloquer ta carte Ktribu et suivre tes points.
          </p>
          <div className="mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-3 text-left sm:grid-cols-3">
            <div className="rounded-2xl bg-[#F8F3EA] p-4">
              <p className="text-xs font-bold text-[#3B2212]">1 pt / 1 000 FCFA</p>
              <p className="mt-1 text-[11px] text-[#6B3F22]">
                Cumulés sur chaque billet payant.
              </p>
            </div>
            <div className="rounded-2xl bg-[#F8F3EA] p-4">
              <p className="text-xs font-bold text-[#3B2212]">100 pts = 1 000 FCFA</p>
              <p className="mt-1 text-[11px] text-[#6B3F22]">
                De réduction sur tes sorties culturelles.
              </p>
            </div>
            <div className="rounded-2xl bg-[#F8F3EA] p-4">
              <p className="text-xs font-bold text-[#3B2212]">Carte personnelle</p>
              <p className="mt-1 text-[11px] text-[#6B3F22]">
                Numéro de membre et suivi de tes points.
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#3B2212] px-6 text-sm font-bold text-[#FFFCF6] transition-colors hover:bg-[#6B3F22]"
            >
              S&apos;inscrire gratuitement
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
      ) : (
        <div className="mt-8 space-y-6">
          {/* Carte membre Ktribu */}
          <div className="relative overflow-hidden rounded-3xl bg-[#3B2212] p-6 text-[#FFFCF6] shadow-lg shadow-[#3B2212]/15 sm:p-8">
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#E9A820]/15 blur-2xl" />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#E9A820]">
                  <Sparkles className="h-4 w-4" />
                  <span>Carte membre Ktribu</span>
                </div>
                <h2 className="font-display text-2xl font-bold sm:text-3xl">
                  Salut {userAccount.firstName} {userAccount.lastName}
                </h2>
                <p className="text-xs text-[#EFE5D3] sm:text-sm">
                  {userAccount.email} · Membre depuis le {userAccount.createdAt}
                </p>
                <p className="pt-1 font-mono text-xs font-semibold tracking-wider text-[#E9A820]">
                  N° {buildMemberCode(userAccount)}
                </p>
              </div>

              <div className="rounded-2xl bg-[#FFFCF6]/10 px-6 py-4 text-left md:text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#EFE5D3]">
                  Solde Ktribu
                </p>
                <p className="mt-1 font-display text-4xl font-extrabold tabular-nums text-[#E9A820]">
                  {totalPoints}
                  <span className="ml-1.5 text-base font-semibold text-[#FFFCF6]">
                    pt{totalPoints > 1 ? 's' : ''}
                  </span>
                </p>
                <p className="mt-1 text-xs text-[#EFE5D3]">
                  {unlockedDiscountFcfa > 0
                    ? `${formatFcfa(unlockedDiscountFcfa)} de réduction débloqués`
                    : `${remainingToNextReward} pt${remainingToNextReward > 1 ? 's' : ''} avant 1 000 FCFA de réduction`}
                </p>
              </div>
            </div>

            {/* Barre de progression vers 100 points */}
            <div className="relative mt-6 border-t border-[#FFFCF6]/15 pt-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#EFE5D3]">
                <span>Progression vers la prochaine réduction de 1 000 FCFA</span>
                <span className="tabular-nums font-bold text-[#E9A820]">
                  {pointsInCurrentCycle} / 100 pts
                </span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#FFFCF6]/15">
                <div
                  className="h-full rounded-full bg-[#E9A820] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* 3 indicateurs clés */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#FFFCF6] p-5 ring-1 ring-[#6B3F22]/12">
              <Award className="h-5 w-5 text-[#E9A820]" />
              <p className="mt-4 font-display text-2xl font-bold tabular-nums text-[#3B2212]">
                {totalPoints} pt{totalPoints > 1 ? 's' : ''}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#6B3F22]">
                Points cumulés (1 pt / 1 000 FCFA)
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFFCF6] p-5 ring-1 ring-[#6B3F22]/12">
              <Gift className="h-5 w-5 text-[#E9A820]" />
              <p className="mt-4 font-display text-2xl font-bold tabular-nums text-[#3B2212]">
                {formatFcfa(unlockedDiscountFcfa)}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#6B3F22]">
                Équivalent réduction (100 pts = 1 000 FCFA)
              </p>
            </div>
            <div className="rounded-2xl bg-[#FFFCF6] p-5 ring-1 ring-[#6B3F22]/12">
              <Ticket className="h-5 w-5 text-[#E9A820]" />
              <p className="mt-4 font-display text-2xl font-bold tabular-nums text-[#3B2212]">
                {formatFcfa(totalPaidFcfa)}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#6B3F22]">
                Total des billets payants enregistrés
              </p>
            </div>
          </div>

          {/* Règles & avantages partenaires */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-[#EFE5D3] p-6 ring-1 ring-[#6B3F22]/12">
              <h3 className="font-display text-lg font-bold text-[#3B2212]">
                Comment ça fonctionne
              </h3>
              <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[#3B2212]">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3B2212] text-[10px] font-bold text-[#E9A820]">
                    1
                  </span>
                  <span>
                    Tu gagnes <strong>1 point</strong> par tranche complète de <strong>1 000 FCFA</strong> sur chaque billet payant.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3B2212] text-[10px] font-bold text-[#E9A820]">
                    2
                  </span>
                  <span>
                    Chaque palier de <strong>100 points</strong> équivaut à <strong>1 000 FCFA de réduction</strong> sur la billetterie.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3B2212] text-[10px] font-bold text-[#E9A820]">
                    3
                  </span>
                  <span>
                    Les réservations gratuites ne créditent pas de points mais restent accessibles dans « Mes billets ».
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl bg-[#FFFCF6] p-6 ring-1 ring-[#6B3F22]/12">
              <div className="flex items-center gap-2.5">
                <Store className="h-5 w-5 text-[#E9A820]" />
                <h3 className="font-display text-lg font-bold text-[#3B2212]">
                  Avantages hors billetterie
                </h3>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#6B3F22]">
                Les offres partenaires (restaurants, lieux culturels, hébergements et créateurs) seront publiées ici dès leur confirmation officielle par l&apos;équipe KulturMap.
              </p>
              <p className="mt-4 rounded-2xl bg-[#F8F3EA] p-3.5 text-[11px] leading-relaxed text-[#6B3F22]">
                <strong>Transparence :</strong> en mode démonstration, tes points sont calculés localement à partir de tes réservations enregistrées sur cet appareil. L&apos;utilisation réelle des réductions sera activée avec FedaPay Live et le serveur KulturMap.
              </p>
            </div>
          </div>

          {/* Historique des points */}
          <div className="rounded-3xl bg-[#FFFCF6] p-6 ring-1 ring-[#6B3F22]/12 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-[#3B2212]">
                Historique de tes points
              </h3>
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6B3F22] hover:text-[#3B2212]"
              >
                <span>Découvrir d&apos;autres sorties</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {bookings.length === 0 ? (
              <div className="mt-6 rounded-2xl bg-[#F8F3EA] p-8 text-center">
                <p className="text-sm font-bold text-[#3B2212]">
                  Aucune activité enregistrée pour le moment
                </p>
                <p className="mt-1 text-xs text-[#6B3F22]">
                  Réserve ton premier billet culturel pour commencer à cumuler tes points Ktribu.
                </p>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#3B2212] px-6 text-xs font-bold text-[#FFFCF6] hover:bg-[#6B3F22]"
                >
                  Explorer les événements
                </button>
              </div>
            ) : (
              <ul className="mt-5 divide-y divide-[#EFE5D3]">
                {bookings.map((bk) => {
                  const pts = bk.type === 'paid' ? Math.floor(bk.totalAmount / 1000) : 0;
                  return (
                    <li
                      key={bk.id}
                      className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onOpenEventById(bk.eventId)}
                          className="truncate text-left text-sm font-bold text-[#3B2212] hover:text-[#6B3F22]"
                        >
                          {bk.eventTitle}
                        </button>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#6B3F22]">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {bk.eventDate} · {bk.quantity} place{bk.quantity > 1 ? 's' : ''} ·{' '}
                            {bk.type === 'free' ? 'Gratuit' : formatFcfa(bk.totalAmount)}
                          </span>
                        </p>
                      </div>
                      <span
                        className={`shrink-0 self-start rounded-full px-3 py-1 text-xs font-bold tabular-nums sm:self-center ${
                          pts > 0
                            ? 'bg-[#3B2212] text-[#E9A820]'
                            : 'bg-[#EFE5D3] text-[#6B3F22]'
                        }`}
                      >
                        {pts > 0 ? `+${pts} pt${pts > 1 ? 's' : ''}` : '0 pt'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
