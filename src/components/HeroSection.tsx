import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { HERO_SCENES } from '../data/beninData';

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: () => void;
}

export function HeroSection({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
}: HeroSectionProps) {
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSceneIndex((prev) => (prev + 1) % HERO_SCENES.length);
    }, 7500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="relative overflow-hidden bg-[#3B2212] text-[#FFFCF6]">
      {/* Animated cultural scenes cycling seamlessly in the background */}
      {HERO_SCENES.map((scene, idx) => {
        const isActive = idx === activeSceneIndex;
        return (
          <div
            key={scene.id}
            aria-hidden="true"
            className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ease-out ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={scene.imageUrl}
              alt=""
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover object-center will-change-transform km-anim-${scene.motionClass}`}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(59, 34, 18, 0.38) 0%, rgba(59, 34, 18, 0.56) 52%, rgba(59, 34, 18, 0.84) 100%)',
              }}
            />
          </div>
        );
      })}

      {/* Left-aligned, lowered Hero content responsive across all screens */}
      <div className="relative z-10 mx-auto flex min-h-[430px] max-w-7xl flex-col items-start justify-end px-4 pb-10 pt-28 text-left sm:min-h-[490px] sm:px-6 sm:pb-12 sm:pt-36 lg:min-h-[540px] lg:px-8 lg:pb-14 lg:pt-44">
        <div className="w-full max-w-2xl">
          <h1 className="text-[clamp(1.7rem,4.6vw,3.15rem)] font-bold leading-[1.12] tracking-tight text-[#FFFCF6] [text-wrap:balance]">
            Retrouve ici tous les{' '}
            <span className="italic font-semibold text-[#E9A820]">
              événements culturels
            </span>{' '}
            du <span className="italic font-semibold text-[#E9A820]">Bénin</span>
          </h1>

          <p className="mt-3 max-w-xl text-[clamp(0.875rem,1.8vw,1.1rem)] font-medium leading-relaxed text-[#EFE5D3]">
            Où que tu sois, ne rate plus aucun événement culturel au Bénin
          </p>
        </div>

        {/* Clean search bar only (no outer card or extra label) */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
          role="search"
          className="mt-6 flex w-full max-w-xl items-center gap-2 rounded-2xl border border-[#6B3F22]/15 bg-[#FFFCF6] p-1.5 pl-4 text-left shadow-xl shadow-[#3B2212]/30 focus-within:border-[#E9A820] focus-within:ring-2 focus-within:ring-[#E9A820]/30 sm:mt-7 sm:pl-5"
        >
          <input
            id="hero-search-main"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Événement, ville, lieu..."
            aria-label="Rechercher un événement, une ville ou un lieu"
            className="min-h-[42px] w-full bg-transparent text-[clamp(0.875rem,1.5vw,0.975rem)] font-medium text-[#3B2212] placeholder:text-[#6B3F22]/60 focus:outline-none sm:min-h-[44px]"
          />
          <button
            type="submit"
            aria-label="Rechercher"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E9A820] text-[#3B2212] transition-colors hover:bg-[#3B2212] hover:text-[#E9A820] sm:h-11 sm:w-11"
          >
            <Search className="h-5 w-5" />
          </button>
        </form>
      </div>
    </section>
  );
}
