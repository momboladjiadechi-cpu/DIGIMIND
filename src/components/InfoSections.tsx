import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Eye,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
  Ticket,
  Users,
} from 'lucide-react';
import { FAQ_ITEMS } from '../data/beninData';
import { AppView } from '../types';
import { KulturmapLogo } from './KulturmapLogo';

interface InfoSectionsProps {
  isAuthenticated?: boolean;
  totalEvents: number;
  totalReviews: number;
  totalMembers: number;
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export function InfoSections({
  isAuthenticated = false,
  onNavigate,
}: InfoSectionsProps) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const audienceStats = [
    {
      label: 'Visites',
      value: (1365).toLocaleString('fr-FR'),
      Icon: Eye,
    },
    {
      label: 'Membres inscrits',
      value: (20).toLocaleString('fr-FR'),
      Icon: Users,
    },
    {
      label: 'Événements publiés',
      value: (12).toLocaleString('fr-FR'),
      Icon: Ticket,
    },
    {
      label: 'Avis du public',
      value: (20).toLocaleString('fr-FR'),
      Icon: MessageSquare,
    },
  ];

  return (
    <>
      {/* ESPACE PROMOTEURS dark banner matching the video */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#3B2212] p-7 text-[#FFFCF6] sm:p-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E9A820]">
            Espace promoteurs
          </p>
          <h2 className="mt-2 max-w-lg text-3xl font-extrabold leading-tight sm:text-4xl">
            Fais connaître{' '}
            <span className="italic font-semibold text-[#E9A820]">
              ton événement
            </span>
          </h2>
          <p className="mt-3 max-w-md text-sm font-medium leading-relaxed text-[#EFE5D3]">
            Présente ton événement à notre équipe et prépare sa mise en avant sur les 6 pôles du Bénin.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('promoter')}
            className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#E9A820] px-6 text-xs font-bold text-[#3B2212] transition-colors hover:bg-[#FFFCF6] sm:text-sm"
          >
            <span>Accéder à l&apos;espace promoteurs</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* NOTRE AUDIENCE 2x2 / 4-column stat cards matching the video */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B3F22]">
            Notre audience
          </p>
          <h2 className="mt-1 text-2xl font-extrabold leading-tight text-[#3B2212] sm:text-3xl">
            Un public 100 %{' '}
            <span className="italic font-semibold text-[#E9A820]">
              passionné de culture
            </span>
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {audienceStats.map(({ label, value, Icon }) => (
            <div
              key={label}
              className="rounded-2xl bg-[#FFFCF6] p-5 ring-1 ring-[#6B3F22]/10"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFE5D3] text-[#E9A820]">
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-4 text-3xl font-extrabold tabular-nums text-[#3B2212]">
                {value}
              </p>
              <p className="mt-1 text-xs font-medium text-[#6B3F22]">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section
        id="faq"
        className="mx-auto max-w-4xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="mb-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B3F22]">
            Questions fréquentes
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-[#3B2212] sm:text-3xl">
            Besoin d&apos;<span className="italic font-semibold text-[#E9A820]">aide ?</span>
          </h2>
        </div>

        <div className="divide-y divide-[#6B3F22]/15 rounded-2xl bg-[#FFFCF6] px-5 ring-1 ring-[#6B3F22]/10 sm:px-7">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left text-sm font-bold text-[#3B2212]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#6B3F22] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#E9A820]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-4 pr-6 text-xs leading-relaxed text-[#6B3F22] sm:text-sm">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Dark Footer matching the video EXACTLY */}
      <footer className="bg-[#3B2212] pb-24 pt-12 text-[#EFE5D3] md:pb-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
          {/* Brand + Payments */}
          <div>
            <div className="inline-flex rounded-xl bg-[#FFFCF6] px-3.5 py-2">
              <KulturmapLogo />
            </div>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#EFE5D3]/85">
              Tous les événements culturels et patrimoniaux du Bénin, au même endroit : agenda, carte et billetterie Mobile Money.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {['MTN Mobile Money', 'MOOV Money', 'CELTIIS Cash'].map((pm) => (
                <span
                  key={pm}
                  className="rounded-lg border border-[#FFFCF6]/20 bg-[#6B3F22]/40 px-2.5 py-1 text-[11px] font-semibold text-[#FFFCF6]"
                >
                  {pm}
                </span>
              ))}
            </div>
          </div>

          {/* Explorer */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E9A820]">
              Explorer
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-xs font-medium">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'evenements')}
                  className="text-[#EFE5D3]/90 hover:text-[#E9A820]"
                >
                  Tous les événements
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tickets')}
                  className="text-[#EFE5D3]/90 hover:text-[#E9A820]"
                >
                  Mes billets / Inscriptions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('ktribu')}
                  className="text-[#EFE5D3]/90 hover:text-[#E9A820]"
                >
                  Espace Ktribu
                </button>
              </li>
              {isAuthenticated && (
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('favorites')}
                    className="text-[#EFE5D3]/90 hover:text-[#E9A820]"
                  >
                    Mes favoris
                  </button>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('promoter')}
                  className="text-[#EFE5D3]/90 hover:text-[#E9A820]"
                >
                  Publier un événement
                </button>
              </li>
            </ul>
          </div>

          {/* Nous contacter */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E9A820]">
              Nous contacter
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-xs font-medium">
              <li>
                <a
                  href="tel:+2290160168362"
                  className="inline-flex items-center gap-2 text-[#EFE5D3]/90 hover:text-[#E9A820]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#E9A820]" />
                  <span className="tabular-nums">60168362</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/2290160168362"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#EFE5D3]/90 hover:text-[#E9A820]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#E9A820]" />
                  <span>WhatsApp</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:contact@kulturmap.bj"
                  className="inline-flex items-center gap-2 text-[#EFE5D3]/90 hover:text-[#E9A820]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#E9A820]" />
                  <span>contact@kulturmap.bj</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-[#FFFCF6]/12 px-4 pt-6 text-center text-[11px] text-[#EFE5D3]/65 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} KulturMap · Cotonou, Bénin · Tous droits réservés
        </div>
      </footer>
    </>
  );
}
