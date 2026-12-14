import { useEffect, useMemo, useRef, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Drum,
  Flame,
  Hammer,
  LocateFixed,
  Palette,
  RotateCcw,
  Sparkles,
  Tent,
  Theater,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import {
  CULTURAL_POLES,
  INITIAL_EVENTS,
  getBoosterById,
} from './data/beninData';
import {
  AppView,
  BookingRecord,
  CulturalEvent,
  EventReview,
  PoleId,
  PromoterProfile,
  UserAccount,
} from './types';
import { AuthModal } from './components/AuthModal';
import { BeninMap } from './components/BeninMap';
import { EventCard } from './components/EventCard';
import { EventDetailModal } from './components/EventDetailModal';
import { FavoritesView } from './components/FavoritesView';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { InfoSections } from './components/InfoSections';
import { KtribuView } from './components/KtribuView';
import { ProfileView } from './components/ProfileView';
import { PromoterFlow } from './components/PromoterFlow';
import { TicketsView } from './components/TicketsView';

const STORAGE_EVENTS = 'kulturmap_events_v3';
const STORAGE_BOOKINGS = 'kulturmap_bookings_v1';
const STORAGE_PROMOTER = 'kulturmap_promoter_v1';
const STORAGE_FAVORITES = 'kulturmap_favorites_v1';
const STORAGE_ACCOUNT = 'kulturmap_account_v1';
const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

type TasteFilterId =
  | 'all'
  | 'festivals'
  | 'musique'
  | 'theatre'
  | 'spiritualite'
  | 'artisanat'
  | 'danse'
  | 'exposition';

const TASTE_TILES: {
  id: TasteFilterId;
  label: string;
  Icon: typeof Sparkles;
  match: (e: CulturalEvent) => boolean;
}[] = [
  { id: 'all', label: 'Tous', Icon: Sparkles, match: () => true },
  {
    id: 'festivals',
    label: 'Festivals',
    Icon: Tent,
    match: (e) => e.category === 'Festival',
  },
  {
    id: 'musique',
    label: 'Musique',
    Icon: Drum,
    match: (e) => e.category === 'Concert & Groove',
  },
  {
    id: 'theatre',
    label: 'Théâtre',
    Icon: Theater,
    match: (e) => e.category === 'Théâtre & Contes',
  },
  {
    id: 'spiritualite',
    label: 'Spiritualité',
    Icon: Flame,
    match: (e) =>
      e.category === 'Patrimoine & Visite' ||
      e.title.toLowerCase().includes('vodun'),
  },
  {
    id: 'artisanat',
    label: 'Artisanat',
    Icon: Hammer,
    match: (e) =>
      e.category === 'Marché & Artisanat' || e.category === 'Atelier',
  },
  {
    id: 'danse',
    label: 'Danse',
    Icon: Users,
    match: (e) =>
      e.title.toLowerCase().includes('cavalcade') ||
      e.subtitle.toLowerCase().includes('danse') ||
      e.summary.toLowerCase().includes('danse'),
  },
  {
    id: 'exposition',
    label: 'Exposition',
    Icon: Palette,
    match: (e) => e.category === 'Exposition',
  },
];

const HOW_IT_WORKS_CARDS = [
  {
    step: '01 / 03',
    title: 'Découvre',
    desc: 'Parcours l’agenda, la carte et les 6 pôles pour trouver ta prochaine sortie.',
    Icon: Compass,
  },
  {
    step: '02 / 03',
    title: 'Réserve',
    desc: 'Achète ton ticket avec MTN, MOOV ou CELTIIS Cash, ou inscris-toi gratuitement.',
    Icon: Ticket,
  },
  {
    step: '03 / 03',
    title: 'Profite',
    desc: 'Présente ton QR code KulturMap à l’entrée et vis la culture béninoise en direct.',
    Icon: Sparkles,
  },
];

const SHORT_POLE_NAMES: Record<PoleId, string> = {
  cotonou: 'Grand Nokoué',
  parakou: 'Nord Est',
  natitingou: 'Nord Ouest',
  portonovo: 'Sud Est',
  ouidah: 'Sud Ouest',
  abomey: 'Centre',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [events, setEvents] = useState<CulturalEvent[]>(() =>
    readStorage<CulturalEvent[]>(STORAGE_EVENTS, INITIAL_EVENTS),
  );
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    readStorage<BookingRecord[]>(STORAGE_BOOKINGS, []),
  );
  const [promoterProfile, setPromoterProfile] = useState<PromoterProfile | null>(
    () => readStorage<PromoterProfile | null>(STORAGE_PROMOTER, null),
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_FAVORITES, [
      'evt-vodun-days-ouidah',
      'evt-marche-createurs',
    ]),
  );
  const [userAccount, setUserAccount] = useState<UserAccount | null>(() => {
    const raw = readStorage<Record<string, unknown> | null>(STORAGE_ACCOUNT, null);
    if (!raw || typeof raw.email !== 'string' || typeof raw.firstName !== 'string') {
      return null;
    }
    return {
      firstName: String(raw.firstName).slice(0, 60),
      lastName: typeof raw.lastName === 'string' ? raw.lastName.slice(0, 60) : '',
      phone: typeof raw.phone === 'string' ? raw.phone.slice(0, 30) : '',
      email: String(raw.email).slice(0, 120),
      role: 'member',
      createdAt:
        typeof raw.createdAt === 'string'
          ? raw.createdAt
          : new Date().toLocaleDateString('fr-FR'),
    };
  });
  const [authModalMode, setAuthModalMode] = useState<'register' | 'login' | null>(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPole, setSelectedPole] = useState<PoleId | 'all'>('all');
  const [activeTaste, setActiveTaste] = useState<TasteFilterId>('all');
  const [accessFilter, setAccessFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [geoStatus, setGeoStatus] = useState<string>('');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [welcomeBanner, setWelcomeBanner] = useState<string | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    if (!welcomeBanner) return;
    const timer = window.setTimeout(() => setWelcomeBanner(null), 6500);
    return () => window.clearTimeout(timer);
  }, [welcomeBanner]);

  // Event Detail modal state
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [focusBooking, setFocusBooking] = useState(false);

  // Horizontal carousel refs
  const stepsScrollRef = useRef<HTMLDivElement | null>(null);
  const eventsScrollRef = useRef<HTMLDivElement | null>(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EVENTS, JSON.stringify(events));
    } catch {
      // ignore
    }
  }, [events]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKINGS, JSON.stringify(bookings));
    } catch {
      // ignore
    }
  }, [bookings]);
  useEffect(() => {
    try {
      if (promoterProfile) {
        localStorage.setItem(STORAGE_PROMOTER, JSON.stringify(promoterProfile));
      }
    } catch {
      // ignore
    }
  }, [promoterProfile]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAVORITES, JSON.stringify(favoriteIds));
    } catch {
      // ignore
    }
  }, [favoriteIds]);
  useEffect(() => {
    try {
      if (userAccount) {
        localStorage.setItem(STORAGE_ACCOUNT, JSON.stringify(userAccount));
      }
    } catch {
      // ignore
    }
  }, [userAccount]);

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) || null,
    [events, selectedEventId],
  );

  const favoriteEvents = useMemo(
    () => events.filter((e) => favoriteIds.includes(e.id)),
    [events, favoriteIds],
  );

  const totalReviews = useMemo(
    () => events.reduce((acc, e) => acc + e.reviews.length, 0),
    [events],
  );

  const ktribuPoints = useMemo(
    () =>
      bookings.reduce(
        (sum, b) => sum + (b.type === 'paid' && b.totalAmount > 0 ? Math.floor(b.totalAmount / 1000) : 0),
        0,
      ),
    [bookings],
  );

  const handleLogout = () => {
    setUserAccount(null);
    try {
      localStorage.removeItem(STORAGE_ACCOUNT);
    } catch {
      // ignore
    }
    setActiveView('home');
    setWelcomeBanner(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredEvents = useMemo(() => {
    const q = normalizeSearch(searchQuery);
    const tasteRule = TASTE_TILES.find((t) => t.id === activeTaste);
    const todayIso = new Date().toISOString().slice(0, 10);

    return [...events]
      .filter((evt) => {
        if (evt.dateIso && evt.dateIso < todayIso) return false;
        if (selectedPole !== 'all' && evt.poleId !== selectedPole) return false;
        if (accessFilter === 'free' && !evt.isFree) return false;
        if (accessFilter === 'paid' && evt.isFree) return false;
        if (tasteRule && !tasteRule.match(evt)) return false;

        if (q) {
          const pole = CULTURAL_POLES.find((p) => p.id === evt.poleId);
          const haystack = normalizeSearch(
            [
              evt.title,
              evt.subtitle,
              evt.summary,
              evt.venue,
              evt.address,
              evt.category,
              pole?.name || '',
              pole?.featuredCities.join(' ') || '',
              SHORT_POLE_NAMES[evt.poleId],
            ].join(' '),
          );
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          getBoosterById(b.boosterId).rankScore -
          getBoosterById(a.boosterId).rankScore,
      )
      .slice(0, 7);
  }, [events, searchQuery, selectedPole, activeTaste, accessFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedPole !== 'all' ||
    activeTaste !== 'all' ||
    accessFilter !== 'all';

  const scrollToSection = (sectionId: string) => {
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  };

  const handleNavigate = (view: AppView, sectionId?: string) => {
    setActiveView(view);
    if (sectionId) {
      scrollToSection(sectionId);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleScrollCarousel = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: 'prev' | 'next',
  ) => {
    if (!ref.current) return;
    ref.current.scrollBy({
      left: direction === 'next' ? 320 : -320,
      behavior: 'smooth',
    });
  };

  const handleLocateMe = () => {
    setGeoStatus('Recherche de ta position...');
    if (!navigator.geolocation) {
      setSelectedPole('cotonou');
      setGeoStatus('Position estimée : Grand Nokoué (Cotonou)');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let closest = CULTURAL_POLES[0];
        let bestDist = Infinity;
        for (const pole of CULTURAL_POLES) {
          const d = Math.hypot(
            pole.coordinates.lat - latitude,
            pole.coordinates.lng - longitude,
          );
          if (d < bestDist) {
            bestDist = d;
            closest = pole;
          }
        }
        setSelectedPole(closest.id);
        setGeoStatus(`Pôle le plus proche : ${SHORT_POLE_NAMES[closest.id]}`);
      },
      () => {
        setSelectedPole('cotonou');
        setGeoStatus('Position estimée : Grand Nokoué (Cotonou)');
      },
      { timeout: 4500 },
    );
  };

  const handleToggleFavorite = (eventId: string) => {
    if (!userAccount) {
      setAuthModalMode('register');
      return;
    }
    setFavoriteIds((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [eventId, ...prev],
    );
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedPole('all');
    setActiveTaste('all');
    setAccessFilter('all');
    setGeoStatus('');
  };

  const handleConfirmBooking = (record: BookingRecord) => {
    setBookings((prev) => [record, ...prev]);
    setEvents((prev) =>
      prev.map((item) =>
        item.id === record.eventId
          ? {
              ...item,
              spotsRemaining: Math.max(0, item.spotsRemaining - record.quantity),
            }
          : item,
      ),
    );
  };

  const handleAddReview = (eventId: string, review: EventReview) => {
    setEvents((prev) =>
      prev.map((item) =>
        item.id === eventId
          ? { ...item, reviews: [review, ...item.reviews] }
          : item,
      ),
    );
  };

  const appShell = (
    <div className="min-h-screen bg-[#F8F3EA] text-[#3B2212]">
      {mapsQuotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <Header
        activeView={activeView}
        ticketsCount={userAccount ? bookings.length : 0}
        favoritesCount={userAccount ? favoriteIds.length : 0}
        userAccount={userAccount}
        onNavigate={handleNavigate}
        onOpenMapShortcut={() => handleNavigate('home', 'carte-benin')}
        onOpenAuthModal={(mode = 'login') => setAuthModalMode(mode)}
      />

      {welcomeBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 top-20 z-[70] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-2xl bg-[#3B2212] px-4 py-3.5 text-sm font-semibold text-[#FFFCF6] shadow-2xl shadow-[#3B2212]/35 ring-1 ring-[#E9A820]/50"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E9A820] text-[#3B2212]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate">{welcomeBanner}</p>
              {userAccount && (
                <button
                  type="button"
                  onClick={() => {
                    setWelcomeBanner(null);
                    handleNavigate('ktribu');
                  }}
                  className="text-xs font-bold text-[#E9A820] underline underline-offset-2 hover:text-[#FFFCF6]"
                >
                  Ouvrir mon espace Ktribu
                </button>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setWelcomeBanner(null)}
            aria-label="Fermer le message"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#EFE5D3] hover:bg-[#6B3F22] hover:text-[#FFFCF6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <main className={activeView === 'home' ? '' : 'pb-24 md:pb-10'}>
        {activeView === 'home' && (
          <>
            {/* 1. Centered Hero Banner matching the video */}
            <HeroSection
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSearchSubmit={() => scrollToSection('evenements')}
            />

            {/* 2. Comment ça marche ? (horizontal carousel with circular arrows) */}
            <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
              <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-[#3B2212] sm:text-2xl">
                  Comment ça{' '}
                  <span className="italic font-semibold text-[#E9A820]">
                    marche ?
                  </span>
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleScrollCarousel(stepsScrollRef, 'prev')}
                    aria-label="Étape précédente"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#6B3F22]/25 bg-[#FFFCF6] text-[#3B2212] transition-colors hover:bg-[#EFE5D3]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleScrollCarousel(stepsScrollRef, 'next')}
                    aria-label="Étape suivante"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3B2212] text-[#FFFCF6] transition-colors hover:bg-[#6B3F22]"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div
                ref={stepsScrollRef}
                className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible"
              >
                {HOW_IT_WORKS_CARDS.map(({ step, title, desc, Icon }) => (
                  <div
                    key={step}
                    className="flex w-[86%] shrink-0 snap-start items-start gap-4 rounded-2xl bg-[#FFFCF6] p-5 ring-1 ring-[#6B3F22]/10 sm:w-[360px] md:w-auto"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3B2212] text-[#E9A820]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold tracking-wider tabular-nums text-[#6B3F22]">
                        {step}
                      </p>
                      <h3 className="mt-0.5 text-base font-bold text-[#3B2212]">
                        {title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#6B3F22]">
                        {desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Dis-nous ce que tu aimes (exact dark square icon tiles from video) */}
            <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
              <div className="mb-5 flex items-end justify-between gap-4">
                <h2 className="text-xl font-bold text-[#3B2212] sm:text-2xl">
                  Dis-nous{' '}
                  <span className="italic font-semibold text-[#E9A820]">
                    ce que tu aimes
                  </span>
                </h2>
                {activeTaste !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setActiveTaste('all')}
                    className="text-xs font-bold text-[#6B3F22] underline underline-offset-4 hover:text-[#3B2212]"
                  >
                    Tout afficher
                  </button>
                )}
              </div>

              <div className="grid grid-cols-4 gap-x-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-8">
                {TASTE_TILES.map(({ id, label, Icon, match }) => {
                  const count = events.filter(match).length;
                  const active = activeTaste === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setActiveTaste(id);
                        scrollToSection('evenements');
                      }}
                      className="group flex flex-col items-center text-center focus-visible:outline-none"
                    >
                      <div
                        className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-[#3B2212] text-[#E9A820] transition-all sm:h-18 sm:w-18 ${
                          active
                            ? 'ring-[3px] ring-[#E9A820] ring-offset-2 ring-offset-[#F8F3EA]'
                            : 'group-hover:-translate-y-0.5 group-hover:bg-[#6B3F22]'
                        }`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="mt-2.5 text-xs font-bold text-[#3B2212]">
                        {label}
                      </span>
                      <span className="text-[10px] font-medium tabular-nums text-[#6B3F22]">
                        {count} événement{count > 1 ? 's' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4. Event Carousel / Catalog matching the video */}
            <section
              id="evenements"
              className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-12 sm:px-6 lg:px-8"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {(['all', 'free', 'paid'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setAccessFilter(mode)}
                      className={`min-h-[34px] rounded-full px-3.5 text-xs font-bold transition-colors ${
                        accessFilter === mode
                          ? 'bg-[#3B2212] text-[#FFFCF6]'
                          : 'bg-[#EFE5D3] text-[#6B3F22] hover:text-[#3B2212]'
                      }`}
                    >
                      {mode === 'all'
                        ? `Tous (${filteredEvents.length})`
                        : mode === 'free'
                        ? 'Gratuit'
                        : 'Payant'}
                    </button>
                  ))}
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-[#FFFCF6] px-3 text-xs font-bold text-[#3B2212] ring-1 ring-[#6B3F22]/20"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Réinitialiser
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleScrollCarousel(eventsScrollRef, 'prev')}
                    aria-label="Événements précédents"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#6B3F22]/25 bg-[#FFFCF6] text-[#3B2212] transition-colors hover:bg-[#EFE5D3]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleScrollCarousel(eventsScrollRef, 'next')}
                    aria-label="Événements suivants"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3B2212] text-[#FFFCF6] transition-colors hover:bg-[#6B3F22]"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {filteredEvents.length === 0 ? (
                <div className="rounded-3xl bg-[#FFFCF6] p-10 text-center ring-1 ring-[#6B3F22]/10">
                  <h3 className="text-lg font-bold text-[#3B2212]">
                    Aucun événement disponible pour ces critères
                  </h3>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#3B2212] px-6 text-xs font-bold text-[#FFFCF6]"
                  >
                    Réinitialiser les filtres
                  </button>
                </div>
              ) : (
                <div
                  ref={eventsScrollRef}
                  className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 lg:grid-cols-3 md:overflow-visible"
                >
                  {filteredEvents.map((evt) => (
                    <div
                      key={evt.id}
                      className="w-[82%] shrink-0 snap-start sm:w-[330px] md:w-auto"
                    >
                      <EventCard
                        event={evt}
                        isFavorite={Boolean(userAccount && favoriteIds.includes(evt.id))}
                        onToggleFavorite={handleToggleFavorite}
                        onOpen={(item) => {
                          setFocusBooking(false);
                          setSelectedEventId(item.id);
                        }}
                        onQuickAction={(item) => {
                          setFocusBooking(true);
                          setSelectedEventId(item.id);
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 5. GÉOLOCALISATION — Autour de moi + Carte interactive */}
            <section
              id="carte-benin"
              className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-12 sm:px-6 lg:px-8"
            >
              <div className="rounded-3xl bg-[#FFFCF6] p-5 ring-1 ring-[#6B3F22]/10 sm:p-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B3F22]">
                  Géolocalisation
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#3B2212]">
                  <span className="italic font-semibold">Autour de moi</span>
                </h2>
                <p className="mt-1 text-xs font-medium text-[#6B3F22]">
                  Active ta position pour voir les événements les plus proches.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleLocateMe}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#E9A820] px-5 text-xs font-bold text-[#3B2212] transition-colors hover:bg-[#3B2212] hover:text-[#FFFCF6]"
                  >
                    <LocateFixed className="h-4 w-4" />
                    Me localiser
                  </button>
                  {geoStatus && (
                    <span className="text-xs font-semibold text-[#6B3F22]">
                      {geoStatus}
                    </span>
                  )}
                </div>

                <div className="mt-5">
                  <BeninMap
                    events={events}
                    selectedPoleId={selectedPole}
                    onSelectPole={(pId) => setSelectedPole(pId)}
                    onSelectEvent={(evt) => {
                      setFocusBooking(false);
                      setSelectedEventId(evt.id);
                    }}
                  />
                </div>
              </div>
            </section>

            {/* 6. Dans les 6 pôles du Bénin (2-col mobile / 3-col desktop white cards matching video) */}
            <section
              id="poles"
              className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-12 sm:px-6 lg:px-8"
            >
              <h2 className="mb-5 text-xl font-bold text-[#3B2212] sm:text-2xl">
                Dans les 6{' '}
                <span className="italic font-semibold text-[#E9A820]">
                  pôles du Bénin
                </span>
              </h2>

              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3">
                {CULTURAL_POLES.map((pole) => {
                  const count = events.filter((e) => e.poleId === pole.id).length;
                  const shortName = SHORT_POLE_NAMES[pole.id];
                  const isActive = selectedPole === pole.id;
                  return (
                    <button
                      key={pole.id}
                      type="button"
                      onClick={() => {
                        setSelectedPole(pole.id);
                        setActiveTaste('all');
                        scrollToSection('evenements');
                      }}
                      className={`group overflow-hidden rounded-2xl bg-[#FFFCF6] text-left ring-1 transition-all hover:-translate-y-0.5 ${
                        isActive
                          ? 'ring-2 ring-[#E9A820]'
                          : 'ring-[#6B3F22]/12'
                      }`}
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#3B2212]">
                        <img
                          src={pole.imageUrl}
                          alt={`${pole.monumentName} — ${shortName}`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                        />
                      </div>
                      <div className="p-3.5 sm:p-4">
                        <h3 className="text-sm font-bold text-[#3B2212] sm:text-base">
                          {shortName}
                        </h3>
                        <p className="mt-0.5 text-[11px] font-medium tabular-nums text-[#6B3F22]">
                          {count} événement{count > 1 ? 's' : ''}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 7. Espace promoteurs, Notre audience, FAQ & Dark Footer */}
            <InfoSections
              isAuthenticated={Boolean(userAccount)}
              totalEvents={events.length}
              totalReviews={totalReviews}
              totalMembers={userAccount ? 10 : 9}
              onNavigate={handleNavigate}
            />
          </>
        )}

        {activeView === 'tickets' && (
          <TicketsView
            isAuthenticated={Boolean(userAccount)}
            bookings={bookings}
            onBackHome={() => handleNavigate('home')}
            onRemoveBooking={(id) =>
              setBookings((prev) => prev.filter((b) => b.id !== id))
            }
            onOpenEventById={(evtId) => {
              setFocusBooking(false);
              setSelectedEventId(evtId);
            }}
            onOpenAuth={(mode) => setAuthModalMode(mode)}
          />
        )}

        {activeView === 'favorites' && (
          <FavoritesView
            isAuthenticated={Boolean(userAccount)}
            favoriteEvents={favoriteEvents}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            onOpenEvent={(evt) => {
              setFocusBooking(false);
              setSelectedEventId(evt.id);
            }}
            onQuickAction={(evt) => {
              setFocusBooking(true);
              setSelectedEventId(evt.id);
            }}
            onOpenAuth={(mode) => setAuthModalMode(mode)}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {activeView === 'profile' && (
          <ProfileView
            userAccount={userAccount}
            promoterProfile={promoterProfile}
            ticketsCount={userAccount ? bookings.length : 0}
            favoritesCount={userAccount ? favoriteIds.length : 0}
            ktribuPoints={userAccount ? ktribuPoints : 0}
            onNavigate={(v) => handleNavigate(v)}
            onBackHome={() => handleNavigate('home')}
            onLogout={handleLogout}
          />
        )}

        {activeView === 'ktribu' && (
          <KtribuView
            isAuthenticated={Boolean(userAccount)}
            userAccount={userAccount}
            bookings={userAccount ? bookings : []}
            onBackHome={() => handleNavigate('home')}
            onOpenAuth={(mode) => setAuthModalMode(mode)}
            onOpenEventById={(evtId) => {
              setFocusBooking(false);
              setSelectedEventId(evtId);
            }}
          />
        )}

        {activeView === 'promoter' && (
          <PromoterFlow
            profile={promoterProfile}
            onSaveProfile={setPromoterProfile}
            onPublishEvent={(newEvent) => setEvents((prev) => [newEvent, ...prev])}
            onBackHome={() => handleNavigate('home')}
            onOpenEvent={(evt) => {
              setActiveView('home');
              setFocusBooking(false);
              setSelectedEventId(evt.id);
            }}
          />
        )}
      </main>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          allEvents={events}
          userAccount={userAccount}
          isFavorite={Boolean(userAccount && favoriteIds.includes(selectedEvent.id))}
          onToggleFavorite={handleToggleFavorite}
          focusBooking={focusBooking}
          onClose={() => {
            setSelectedEventId(null);
            setFocusBooking(false);
          }}
          onSelectRelated={(evt) => {
            setFocusBooking(false);
            setSelectedEventId(evt.id);
          }}
          onConfirmBooking={handleConfirmBooking}
          onAddReview={handleAddReview}
          onOpenAuthPrompt={(mode = 'register') => setAuthModalMode(mode)}
        />
      )}

      {/* Auth Modal (Créer un compte / Connexion) */}
      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onSuccess={(acc, mode) => {
            setUserAccount(acc);
            setAuthModalMode(null);
            setWelcomeBanner(
              mode === 'register'
                ? `Bienvenue sur KulturMap, ${acc.firstName} !`
                : `Bon retour sur KulturMap, ${acc.firstName} !`,
            );
          }}
        />
      )}
    </div>
  );

  if (!MAPS_API_KEY) {
    return appShell;
  }

  return (
    <APIProvider apiKey={MAPS_API_KEY} language="fr" region="BJ">
      {appShell}
    </APIProvider>
  );
}
