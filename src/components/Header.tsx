import { useState } from 'react';
import {
  Award,
  Compass,
  Heart,
  HelpCircle,
  Home,
  Lock,
  LogIn,
  MapPin,
  Menu,
  Megaphone,
  Ticket,
  User,
  X,
} from 'lucide-react';
import { AppView, UserAccount } from '../types';
import { KulturmapLogo } from './KulturmapLogo';

interface HeaderProps {
  activeView: AppView;
  ticketsCount: number;
  favoritesCount: number;
  userAccount: UserAccount | null;
  onNavigate: (view: AppView, sectionId?: string) => void;
  onOpenMapShortcut: () => void;
  onOpenAuthModal: (mode?: 'login' | 'register') => void;
}

export function Header({
  activeView,
  ticketsCount,
  favoritesCount,
  userAccount,
  onNavigate,
  onOpenMapShortcut,
  onOpenAuthModal,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleMenuAction = (view: AppView, sectionId?: string) => {
    setMenuOpen(false);
    onNavigate(view, sectionId);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#6B3F22]/12 bg-[#FFFCF6]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6 lg:px-8">
          {/* Left: Brand */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex min-h-[40px] shrink-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9A820]"
            aria-label="KulturMap — Retour à l'accueil"
          >
            <KulturmapLogo />
          </button>

          {/* Desktop streamlined navigation: exactly 4 items */}
          <nav
            aria-label="Navigation principale"
            className="hidden items-center gap-6 text-sm font-semibold text-[#6B3F22] md:flex lg:gap-7"
          >
            <button
              type="button"
              onClick={() => onNavigate('home', 'evenements')}
              className="whitespace-nowrap shrink-0 border-b-2 border-transparent py-1 transition-colors hover:border-[#E9A820] hover:text-[#3B2212]"
            >
              Tous les événements
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ktribu')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                activeView === 'ktribu'
                  ? 'border-[#E9A820] text-[#3B2212]'
                  : 'border-transparent hover:border-[#E9A820] hover:text-[#3B2212]'
              }`}
            >
              {userAccount ? (
                <Award className="h-3.5 w-3.5 text-[#E9A820]" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-[#6B3F22]" />
              )}
              <span>Ktribu</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home', 'faq')}
              className="whitespace-nowrap shrink-0 border-b-2 border-transparent py-1 transition-colors hover:border-[#E9A820] hover:text-[#3B2212]"
            >
              FAQ
            </button>
            <button
              type="button"
              onClick={() => {
                if (userAccount) {
                  onNavigate('profile');
                } else {
                  onOpenAuthModal('login');
                }
              }}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                activeView === 'profile'
                  ? 'border-[#E9A820] text-[#3B2212]'
                  : 'border-transparent hover:border-[#E9A820] hover:text-[#3B2212]'
              }`}
            >
              {userAccount ? (
                <>
                  <User className="h-4 w-4 text-[#E9A820]" />
                  <span>{userAccount.firstName}</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Se connecter</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('promoter')}
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#3B2212] px-5 text-xs font-bold text-[#FFFCF6] transition-colors hover:bg-[#6B3F22] whitespace-nowrap shrink-0"
            >
              Publier un événement
            </button>
          </nav>

          {/* Mobile compact header: Se connecter button + Menu icon */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => {
                if (userAccount) {
                  onNavigate('profile');
                } else {
                  onOpenAuthModal('login');
                }
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#EFE5D3] px-3.5 text-xs font-bold text-[#3B2212] transition-colors hover:bg-[#E9A820]"
            >
              {userAccount ? (
                <>
                  <User className="h-3.5 w-3.5" />
                  <span className="max-w-[90px] truncate">{userAccount.firstName}</span>
                </>
              ) : (
                <>
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Se connecter</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Ouvrir le menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#3B2212] hover:bg-[#EFE5D3]"
            >
              <Menu className="h-[20px] w-[20px]" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-over drawer menu */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#3B2212]/55 backdrop-blur-sm md:hidden"
          onClick={() => setMenuOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Menu KulturMap"
        >
          <div
            className="flex h-full w-72 max-w-[85vw] flex-col justify-between bg-[#FFFCF6] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#EFE5D3] pb-4">
                <KulturmapLogo />
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Fermer le menu"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFE5D3] text-[#3B2212]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 space-y-1.5 text-sm font-semibold text-[#3B2212]">
                <button
                  type="button"
                  onClick={() => handleMenuAction('home')}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 hover:bg-[#EFE5D3]"
                >
                  <Home className="h-4 w-4 text-[#6B3F22]" />
                  Accueil
                </button>
                <button
                  type="button"
                  onClick={() => handleMenuAction('home', 'evenements')}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 hover:bg-[#EFE5D3]"
                >
                  <Compass className="h-4 w-4 text-[#6B3F22]" />
                  Tous les événements
                </button>
                <button
                  type="button"
                  onClick={() => handleMenuAction('home', 'faq')}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 hover:bg-[#EFE5D3]"
                >
                  <HelpCircle className="h-4 w-4 text-[#6B3F22]" />
                  FAQ
                </button>
                <button
                  type="button"
                  onClick={() => handleMenuAction('tickets')}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 hover:bg-[#EFE5D3]"
                >
                  <span className="flex items-center gap-3">
                    <Ticket className="h-4 w-4 text-[#6B3F22]" />
                    Mes billets
                  </span>
                  {ticketsCount > 0 && (
                    <span className="rounded-md bg-[#E9A820] px-2 py-0.5 text-xs font-bold tabular-nums">
                      {ticketsCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleMenuAction('ktribu')}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 hover:bg-[#EFE5D3]"
                >
                  <span className="flex items-center gap-3">
                    <Award className="h-4 w-4 text-[#E9A820]" />
                    Espace Ktribu
                  </span>
                  {!userAccount && (
                    <Lock className="h-3.5 w-3.5 text-[#6B3F22]" />
                  )}
                </button>
                {userAccount && (
                  <button
                    type="button"
                    onClick={() => handleMenuAction('favorites')}
                    className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 hover:bg-[#EFE5D3]"
                  >
                    <span className="flex items-center gap-3">
                      <Heart className="h-4 w-4 text-[#6B3F22]" />
                      Mes favoris
                    </span>
                    {favoritesCount > 0 && (
                      <span className="rounded-md bg-[#EFE5D3] px-2 py-0.5 text-xs font-bold tabular-nums">
                        {favoritesCount}
                      </span>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleMenuAction('promoter')}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 hover:bg-[#EFE5D3]"
                >
                  <Megaphone className="h-4 w-4 text-[#6B3F22]" />
                  Publier un événement
                </button>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-[#EFE5D3] pt-4">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  if (userAccount) {
                    onNavigate('profile');
                  } else {
                    onOpenAuthModal('login');
                  }
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#EFE5D3] px-4 text-xs font-bold text-[#3B2212]"
              >
                <User className="h-4 w-4" />
                {userAccount
                  ? `${userAccount.firstName} ${userAccount.lastName}`.trim()
                  : 'Se connecter'}
              </button>
              <button
                type="button"
                onClick={() => handleMenuAction('promoter')}
                className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#3B2212] px-4 text-xs font-bold text-[#FFFCF6]"
              >
                Publier un événement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile bottom nav bar: Accueil | Carte (elevated center) | Explorer */}
      <nav
        aria-label="Navigation mobile"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-[60px] grid-cols-3 items-center border-t border-[#6B3F22]/12 bg-[#FFFCF6] shadow-[0_-4px_20px_rgba(59,34,18,0.06)] md:hidden"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            activeView === 'home' ? 'text-[#3B2212]' : 'text-[#6B3F22]/75'
          }`}
        >
          <Home className="h-[19px] w-[19px]" />
          <span>Accueil</span>
        </button>

        {/* Central elevated Carte button */}
        <div className="flex flex-col items-center justify-end pb-1">
          <button
            type="button"
            onClick={onOpenMapShortcut}
            aria-label="Carte des événements"
            className="flex h-13 w-13 -translate-y-3 items-center justify-center rounded-full bg-[#3B2212] text-[#FFFCF6] shadow-lg shadow-[#3B2212]/28 ring-4 ring-[#FFFCF6] transition-transform active:scale-95"
          >
            <MapPin className="h-6 w-6 text-[#FFFCF6]" />
          </button>
          <span className="-mt-2.5 text-[10px] font-bold text-[#3B2212]">Carte</span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('home', 'evenements')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            activeView !== 'home' ? 'text-[#3B2212]' : 'text-[#6B3F22]/75'
          }`}
        >
          <Compass className="h-[19px] w-[19px]" />
          <span>Explorer</span>
        </button>
      </nav>
    </>
  );
}
