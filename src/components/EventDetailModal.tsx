import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BedDouble,
  Calendar,
  Check,
  Clock,
  Coffee,
  Copy,
  ExternalLink,
  Heart,
  MapPin,
  Minus,
  Navigation,
  Plus,
  Share2,
  Star,
  Ticket,
  Utensils,
  X,
} from 'lucide-react';
import { formatFcfa, getPoleById } from '../data/beninData';
import {
  BookingRecord,
  CulturalEvent,
  EventReview,
  PaymentMethod,
  UserAccount,
} from '../types';
import { BeninMap } from './BeninMap';
import { EventCard } from './EventCard';
import { EventVisual } from './EventVisual';
import { QrCodeSvg } from './QrCodeSvg';

interface EventDetailModalProps {
  event: CulturalEvent;
  allEvents: CulturalEvent[];
  userAccount?: UserAccount | null;
  isFavorite?: boolean;
  onToggleFavorite?: (eventId: string) => void;
  focusBooking?: boolean;
  onClose: () => void;
  onSelectRelated: (event: CulturalEvent) => void;
  onConfirmBooking: (booking: BookingRecord) => void;
  onAddReview: (eventId: string, review: EventReview) => void;
  onOpenAuthPrompt?: (mode?: 'register' | 'login') => void;
}

const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
  hint: string;
}[] = [
  { id: 'MTN Mobile Money', label: 'MTN Mobile Money', hint: 'Validation USSD *880#' },
  { id: 'MOOV Money', label: 'MOOV Money', hint: 'Validation Flooz *155#' },
  { id: 'CELTIIS Cash', label: 'CELTIIS Cash', hint: 'Validation mobile instantanée' },
];

export function EventDetailModal({
  event,
  allEvents,
  userAccount = null,
  isFavorite = false,
  onToggleFavorite,
  focusBooking = false,
  onClose,
  onSelectRelated,
  onConfirmBooking,
  onAddReview,
  onOpenAuthPrompt,
}: EventDetailModalProps) {
  const pole = getPoleById(event.poleId);
  const [activeTab, setActiveTab] = useState<'essentiel' | 'programme' | 'yaller'>('essentiel');

  const [quantity, setQuantity] = useState(1);
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('MTN Mobile Money');
  const [bookingError, setBookingError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [sharedOk, setSharedOk] = useState(false);

  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    setQuantity(1);
    setBookingError('');
    setConfirmedBooking(null);
    setActiveTab('essentiel');
    if (focusBooking) {
      window.setTimeout(() => {
        document.getElementById('booking-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  }, [event.id, focusBooking]);

  useEffect(() => {
    if (userAccount) {
      setFullName((prev) => prev || `${userAccount.firstName} ${userAccount.lastName}`.trim());
      setContact((prev) => prev || userAccount.phone || userAccount.email);
    }
  }, [userAccount]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const unitPrice = event.isFree ? 0 : event.price || 0;
  const totalAmount = unitPrice * quantity;

  const relatedEvents = allEvents
    .filter(
      (item) =>
        item.id !== event.id &&
        (item.category === event.category || item.poleId === event.poleId),
    )
    .slice(0, 3);

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${event.venue}, ${event.address}`,
  )}`;
  const wazeUrl = `https://waze.com/ul?ll=${event.coordinates.lat},${event.coordinates.lng}&navigate=yes`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${event.title} — ${event.dateDisplay} à ${event.venue}. Découvre sur KulturMap !`,
  )}`;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${event.venue}, ${event.address}`);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      setCopiedAddress(false);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: event.title,
          text: `${event.title} — ${event.dateDisplay} à ${event.venue}`,
        });
      } else {
        await navigator.clipboard.writeText(`${event.title} — ${event.dateDisplay} à ${event.venue}`);
      }
      setSharedOk(true);
      window.setTimeout(() => setSharedOk(false), 2000);
    } catch {
      setSharedOk(false);
    }
  };

  const scrollToTab = (tab: 'essentiel' | 'programme' | 'yaller', id: string) => {
    setActiveTab(tab);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAccount) {
      onOpenAuthPrompt?.('register');
      return;
    }
    const safeName = fullName.trim().slice(0, 80);
    const safeContact = contact.trim().slice(0, 120);
    const safeQty = Math.min(Math.max(1, quantity), Math.max(1, Math.min(10, event.spotsRemaining)));
    if (!safeName || !safeContact) {
      setBookingError('Remplis tous les champs obligatoires pour continuer.');
      return;
    }
    setBookingError('');
    const ref = `KM-${event.poleId.slice(0, 3).toUpperCase()}-${Math.floor(
      100000 + Math.random() * 900000,
    )}`;
    const record: BookingRecord = {
      id: `bk-${Date.now()}`,
      reference: ref,
      eventId: event.id,
      eventTitle: event.title,
      eventDate: event.dateDisplay,
      eventTime: event.timeDisplay,
      eventVenue: `${event.venue}, ${event.address}`,
      poleName: pole.name,
      type: event.isFree ? 'free' : 'paid',
      quantity: safeQty,
      unitPrice,
      totalAmount: unitPrice * safeQty,
      paymentMethod: event.isFree ? undefined : paymentMethod,
      fullName: safeName,
      contact: safeContact,
      createdAt: new Date().toLocaleDateString('fr-FR'),
    };
    setConfirmedBooking(record);
    onConfirmBooking(record);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const verifiedAuthor = userAccount
      ? `${userAccount.firstName} ${userAccount.lastName}`.trim()
      : reviewAuthor.trim();
    const safeComment = reviewComment.trim().slice(0, 500);
    const safeRating = Math.min(5, Math.max(1, Math.round(reviewRating)));
    if (!verifiedAuthor || !safeComment) return;
    onAddReview(event.id, {
      id: `rev-${Date.now()}`,
      author: verifiedAuthor.slice(0, 60),
      rating: safeRating,
      comment: safeComment,
      date: new Date().toLocaleDateString('fr-FR'),
    });
    setReviewAuthor('');
    setReviewComment('');
    setReviewRating(5);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#F8F3EA] text-[#3B2212]"
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
    >
      {/* Top fixed scroll container */}
      <div className="flex-1 overflow-y-auto pb-16">
        {/* Espresso Hero Header matching the reference video (00:40–00:45) */}
        <div className="bg-[#3B2212] text-[#FFFCF6]">
          <div className="mx-auto max-w-5xl px-4 pb-8 pt-5 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[38px] items-center gap-2 text-xs font-semibold text-[#EFE5D3] hover:text-[#E9A820]"
              >
                <ArrowLeft className="h-4 w-4" />
                Tous les événements
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFFCF6]/12 text-[#FFFCF6] hover:bg-[#E9A820] hover:text-[#3B2212]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#E9A820] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#3B2212]">
                    {event.category.split(' & ')[0]}
                  </span>
                  <span className="rounded-md border border-[#FFFCF6]/25 px-2.5 py-1 text-[10px] font-semibold text-[#EFE5D3]">
                    Pôle {pole.name.split(' & ')[0]}
                  </span>
                </div>

                <h2 className="mt-3 text-3xl font-bold leading-tight text-[#FFFCF6] sm:text-4xl">
                  {event.title}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#EFE5D3]">
                  {event.summary}
                </p>

                <div className="mt-5 space-y-2.5 text-xs text-[#EFE5D3]">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-[#E9A820]" />
                    <span>
                      <strong className="text-[#FFFCF6]">Dates :</strong> {event.dateDisplay}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 text-[#E9A820]" />
                    <span>
                      <strong className="text-[#FFFCF6]">Horaire :</strong> {event.timeDisplay}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-[#E9A820]" />
                    <span>
                      <strong className="text-[#FFFCF6]">Lieu :</strong> {event.venue}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById('booking-panel')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                    }
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#E9A820] px-5 text-xs font-bold text-[#3B2212] transition-colors hover:bg-[#FFFCF6]"
                  >
                    <Ticket className="h-4 w-4" />
                    {event.isFree ? "S'inscrire gratuitement" : 'Réserver mes billets'}
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#FFFCF6]/30 px-4 text-xs font-semibold text-[#FFFCF6] transition-colors hover:bg-[#FFFCF6]/15"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    {sharedOk ? 'Lien copié' : 'Partager'}
                  </button>
                  {onToggleFavorite && (
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(event.id)}
                      aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#FFFCF6]/30 text-[#FFFCF6] hover:bg-[#FFFCF6]/15"
                    >
                      <Heart
                        className={`h-4 w-4 ${isFavorite ? 'fill-[#E9A820] text-[#E9A820]' : ''}`}
                      />
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl ring-1 ring-[#FFFCF6]/15">
                  <EventVisual event={event} aspectClass="aspect-[4/3]" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Tab Bar matching video: L'essentiel | Programme | Y aller */}
        <div className="sticky top-0 z-20 border-b border-[#6B3F22]/15 bg-[#FFFCF6]">
          <div className="mx-auto flex max-w-5xl items-center gap-6 px-4 sm:px-6 lg:px-8">
            {[
              { id: 'essentiel' as const, label: "L'essentiel", target: 'sec-essentiel' },
              { id: 'programme' as const, label: 'Programme', target: 'sec-programme' },
              { id: 'yaller' as const, label: 'Y aller', target: 'sec-yaller' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => scrollToTab(tab.id, tab.target)}
                className={`border-b-2 py-3.5 text-xs font-bold transition-colors sm:text-sm ${
                  activeTab === tab.id
                    ? 'border-[#3B2212] text-[#3B2212]'
                    : 'border-transparent text-[#6B3F22] hover:text-[#3B2212]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Detail Body */}
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-8 lg:col-span-7">
            {/* L'essentiel */}
            <section id="sec-essentiel" className="scroll-mt-20">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B3F22]">
                L&apos;expérience
              </p>
              <h3 className="mt-1 text-2xl font-extrabold text-[#3B2212]">
                Pourquoi y aller
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6B3F22]">
                {event.subtitle}
              </p>

              <dl className="mt-5 grid grid-cols-1 gap-4 rounded-2xl bg-[#FFFCF6] p-5 text-xs ring-1 ring-[#6B3F22]/10 sm:grid-cols-2">
                <div>
                  <dt className="font-semibold text-[#6B3F22]">Public</dt>
                  <dd className="mt-1 font-bold text-[#3B2212]">{event.audience}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#6B3F22]">Durée</dt>
                  <dd className="mt-1 font-bold text-[#3B2212]">{event.duration}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#6B3F22]">Organisation</dt>
                  <dd className="mt-1 font-bold text-[#3B2212]">{event.organizer}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#6B3F22]">Contact</dt>
                  <dd className="mt-1 font-bold text-[#3B2212] break-words">{event.contact}</dd>
                </div>
              </dl>

              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-[#6B3F22]/25 bg-[#FFFCF6] px-5 text-xs font-bold text-[#3B2212] hover:bg-[#EFE5D3]"
              >
                <Share2 className="h-3.5 w-3.5" />
                Partager sur WhatsApp
              </a>
            </section>

            {/* Programme */}
            <section id="sec-programme" className="scroll-mt-20 border-t border-[#6B3F22]/15 pt-7">
              <h3 className="text-2xl font-extrabold text-[#3B2212]">Programme</h3>
              <ol className="mt-4 divide-y divide-[#6B3F22]/12 rounded-2xl bg-[#FFFCF6] px-5 ring-1 ring-[#6B3F22]/10">
                {event.schedule.map((step, i) => (
                  <li key={`${step.time}-${i}`} className="flex gap-4 py-4">
                    <span className="w-14 shrink-0 text-sm font-extrabold tabular-nums text-[#E9A820]">
                      {step.time}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#3B2212]">{step.title}</p>
                      <p className="mt-0.5 text-xs text-[#6B3F22]">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Y aller */}
            <section id="sec-yaller" className="scroll-mt-20 border-t border-[#6B3F22]/15 pt-7">
              <h3 className="text-2xl font-extrabold text-[#3B2212]">Y aller</h3>
              <p className="mt-1 text-xs font-medium text-[#6B3F22]">
                {event.venue}, {event.address}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#3B2212] px-4 text-xs font-bold text-[#FFFCF6]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Itinéraire Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={wazeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#EFE5D3] px-4 text-xs font-bold text-[#3B2212]"
                >
                  Waze
                </a>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#FFFCF6] px-4 text-xs font-bold text-[#3B2212] ring-1 ring-[#6B3F22]/20"
                >
                  {copiedAddress ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedAddress ? 'Copiée' : "Copier l'adresse"}
                </button>
              </div>
              <div className="mt-4">
                <BeninMap
                  events={allEvents}
                  selectedPoleId={event.poleId}
                  onSelectPole={() => {}}
                  onSelectEvent={onSelectRelated}
                  compact
                />
              </div>
            </section>

            {/* Où manger, boire & dormir */}
            <section className="border-t border-[#6B3F22]/15 pt-7">
              <h3 className="text-xl font-extrabold text-[#3B2212]">
                Autour du lieu
              </h3>
              <p className="mt-1 text-xs text-[#6B3F22]">
                Ces raccourcis ouvrent une recherche externe sur Google Maps près de {event.venue}.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`restaurant près de ${event.venue} ${event.address}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#FFFCF6] px-4 text-xs font-bold text-[#3B2212] ring-1 ring-[#6B3F22]/18 transition-colors hover:bg-[#EFE5D3]"
                >
                  <Utensils className="h-3.5 w-3.5 text-[#E9A820]" />
                  <span>Où manger</span>
                  <ExternalLink className="h-3 w-3 text-[#6B3F22]" />
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`bar café près de ${event.venue} ${event.address}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#FFFCF6] px-4 text-xs font-bold text-[#3B2212] ring-1 ring-[#6B3F22]/18 transition-colors hover:bg-[#EFE5D3]"
                >
                  <Coffee className="h-3.5 w-3.5 text-[#E9A820]" />
                  <span>Où boire</span>
                  <ExternalLink className="h-3 w-3 text-[#6B3F22]" />
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`hôtel hébergement près de ${event.venue} ${event.address}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#FFFCF6] px-4 text-xs font-bold text-[#3B2212] ring-1 ring-[#6B3F22]/18 transition-colors hover:bg-[#EFE5D3]"
                >
                  <BedDouble className="h-3.5 w-3.5 text-[#E9A820]" />
                  <span>Où dormir</span>
                  <ExternalLink className="h-3 w-3 text-[#6B3F22]" />
                </a>
              </div>
            </section>

            {/* Avis */}
            <section className="border-t border-[#6B3F22]/15 pt-7">
              <h3 className="text-xl font-extrabold text-[#3B2212]">
                Avis du public ({event.reviews.length})
              </h3>
              <div className="mt-4 space-y-3">
                {event.reviews.length === 0 ? (
                  <p className="text-xs text-[#6B3F22]">
                    Aucun avis pour le moment. Partage ton expérience après ta visite.
                  </p>
                ) : (
                  event.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl bg-[#FFFCF6] p-4 ring-1 ring-[#6B3F22]/10"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#3B2212]">{rev.author}</span>
                        <span className="flex items-center gap-0.5 text-[#E9A820]">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                          ))}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#6B3F22]">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleReviewSubmit}
                className="mt-4 space-y-2.5 rounded-2xl bg-[#EFE5D3] p-4"
              >
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {userAccount ? (
                    <div className="flex min-h-[40px] items-center rounded-xl bg-[#FFFCF6] px-3 text-xs font-bold text-[#3B2212]">
                      Auteur : {userAccount.firstName} {userAccount.lastName}
                    </div>
                  ) : (
                    <input
                      type="text"
                      maxLength={60}
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(e.target.value)}
                      placeholder="Ton prénom"
                      className="min-h-[40px] rounded-xl bg-[#FFFCF6] px-3 text-xs text-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                    />
                  )}
                  <div className="flex items-center gap-1 rounded-xl bg-[#FFFCF6] px-3">
                    <span className="mr-1 text-xs text-[#6B3F22]">Note</span>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button key={s} type="button" onClick={() => setReviewRating(s)}>
                        <Star
                          className={`h-4 w-4 ${
                            s <= reviewRating ? 'fill-[#E9A820] text-[#E9A820]' : 'text-[#6B3F22]/30'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Laisse ton avis..."
                  className="w-full rounded-xl bg-[#FFFCF6] p-3 text-xs text-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                />
                <button
                  type="submit"
                  className="min-h-[38px] rounded-full bg-[#3B2212] px-4 text-xs font-bold text-[#FFFCF6]"
                >
                  Publier
                </button>
              </form>
            </section>
          </div>

          {/* Right Column: Billets et entrée card matching the video */}
          <aside id="booking-panel" className="lg:col-span-5">
            <div className="lg:sticky lg:top-16 rounded-3xl bg-[#FFFCF6] p-5 shadow-md shadow-[#3B2212]/8 ring-1 ring-[#6B3F22]/12 sm:p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B3F22]">
                Accès à l&apos;événement
              </p>
              <h3 className="mt-1 text-2xl font-bold text-[#3B2212]">
                Billets <span className="italic font-semibold">et entrée</span>
              </h3>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#E9A820]">
                {event.priceLabel}
              </p>

              {confirmedBooking ? (
                <div className="mt-5 space-y-4 rounded-2xl bg-[#EFE5D3] p-5 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#3B2212] text-[#E9A820]">
                    <Check className="h-6 w-6" />
                  </div>
                  <p className="text-base font-bold text-[#3B2212]">
                    {confirmedBooking.type === 'free'
                      ? 'Inscription confirmée !'
                      : 'Billet confirmé !'}
                  </p>
                  <p className="text-xs font-semibold tabular-nums text-[#6B3F22]">
                    Réf. {confirmedBooking.reference}
                  </p>
                  <div className="flex justify-center">
                    <QrCodeSvg value={confirmedBooking.reference} size={112} />
                  </div>
                  <p className="text-xs font-medium text-[#3B2212]">
                    {confirmedBooking.quantity} place(s) · {confirmedBooking.fullName}
                  </p>
                </div>
              ) : !userAccount ? (
                <div className="mt-5 space-y-4 rounded-2xl bg-[#EFE5D3] p-5 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#3B2212] text-[#E9A820]">
                    <Ticket className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#3B2212]">
                      Inscris-toi pour continuer
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#6B3F22]">
                      {event.isFree
                        ? 'Crée ton compte gratuitement pour réserver ta place et retrouver ton QR code.'
                        : 'Crée ton compte gratuitement avant d’acheter ton ticket et retrouver ton pass.'}
                    </p>
                  </div>
                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenAuthPrompt?.('register')}
                      className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#3B2212] px-5 text-xs font-bold text-[#FFFCF6] transition-colors hover:bg-[#6B3F22]"
                    >
                      {event.isFree
                        ? "S'inscrire pour réserver"
                        : "S'inscrire pour acheter"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAuthPrompt?.('login')}
                      className="inline-flex min-h-[38px] w-full items-center justify-center rounded-full bg-[#FFFCF6] px-4 text-xs font-bold text-[#3B2212] ring-1 ring-[#6B3F22]/20 transition-colors hover:bg-[#E9A820]"
                    >
                      Déjà un compte ? Se connecter
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="mt-5 space-y-3.5">
                  <div className="flex items-center justify-between rounded-xl bg-[#F8F3EA] p-3">
                    <span className="text-xs font-bold text-[#3B2212]">Nombre de places</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFFCF6] ring-1 ring-[#6B3F22]/20"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center text-sm font-bold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFFCF6] ring-1 ring-[#6B3F22]/20"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nom et prénom *"
                    className="min-h-[42px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-xs font-medium text-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                  />
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="Téléphone (WhatsApp) ou email *"
                    className="min-h-[42px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-xs font-medium text-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                  />

                  {!event.isFree && (
                    <div className="space-y-2">
                      {PAYMENT_METHODS.map((pm) => (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentMethod(pm.id)}
                          className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs transition-colors ${
                            paymentMethod === pm.id
                              ? 'bg-[#3B2212] text-[#FFFCF6]'
                              : 'bg-[#F8F3EA] text-[#3B2212] hover:bg-[#EFE5D3]'
                          }`}
                        >
                          <span className="font-bold">{pm.label}</span>
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                              paymentMethod === pm.id
                                ? 'border-[#E9A820] bg-[#E9A820] text-[#3B2212]'
                                : 'border-[#6B3F22]/40'
                            }`}
                          >
                            {paymentMethod === pm.id && <Check className="h-2.5 w-2.5" />}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {bookingError && (
                    <p className="rounded-xl bg-[#3B2212]/10 p-2.5 text-xs font-semibold text-[#3B2212]">
                      {bookingError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#3B2212] px-5 text-xs font-bold text-[#FFFCF6] transition-colors hover:bg-[#6B3F22]"
                  >
                    <Ticket className="h-4 w-4" />
                    {event.isFree
                      ? "S'inscrire gratuitement"
                      : `Acheter mon ticket · ${formatFcfa(totalAmount)}`}
                  </button>
                  <p className="text-center text-[11px] leading-relaxed text-[#6B3F22]">
                    Mode démonstration : aucun paiement réel n&apos;est débité tant que FedaPay Live n&apos;est pas activé.
                  </p>
                </form>
              )}
            </div>
          </aside>
        </div>

        {/* D'autres sorties à découvrir */}
        {relatedEvents.length > 0 && (
          <div className="mx-auto max-w-5xl border-t border-[#6B3F22]/15 px-4 pt-8 sm:px-6 lg:px-8">
            <h3 className="text-2xl font-bold text-[#3B2212]">
              D&apos;autres sorties à{' '}
              <span className="italic font-semibold text-[#E9A820]">découvrir</span>
            </h3>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {relatedEvents.map((rel) => (
                <EventCard
                  key={rel.id}
                  event={rel}
                  onOpen={onSelectRelated}
                  onQuickAction={onSelectRelated}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
