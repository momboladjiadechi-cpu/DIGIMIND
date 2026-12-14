import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Columns2,
  Eye,
  LayoutGrid,
  Megaphone,
  Upload,
} from 'lucide-react';
import {
  BOOSTER_PLANS,
  CULTURAL_POLES,
  EVENT_CATEGORIES,
  POLE_IMAGES,
  formatFcfa,
  getBoosterById,
  getPoleById,
} from '../data/beninData';
import {
  BoosterId,
  CulturalEvent,
  EventCategory,
  PoleId,
  PromoterProfile,
} from '../types';

interface PromoterFlowProps {
  profile: PromoterProfile | null;
  onSaveProfile: (profile: PromoterProfile) => void;
  onPublishEvent: (event: CulturalEvent) => void;
  onBackHome: () => void;
  onOpenEvent: (event: CulturalEvent) => void;
}

const IMAGE_PRESETS = [
  { label: 'Cotonou · Amazone', url: POLE_IMAGES.cotonou },
  { label: 'Ouidah · Porte', url: POLE_IMAGES.ouidah },
  { label: 'Abomey · Palais', url: POLE_IMAGES.abomey },
  { label: 'Porto-Novo · Mosquée', url: POLE_IMAGES.portonovo },
  { label: 'Parakou · Bio Guéra', url: POLE_IMAGES.parakou },
  { label: 'Natitingou · Tata Somba', url: POLE_IMAGES.natitingou },
];

export function PromoterFlow({
  profile,
  onSaveProfile,
  onPublishEvent,
  onBackHome,
  onOpenEvent,
}: PromoterFlowProps) {
  const [step, setStep] = useState<'A' | 'B' | 'done'>(profile ? 'B' : 'A');

  // Step A: Promoter registration fields
  const [lastName, setLastName] = useState(profile?.lastName || '');
  const [firstName, setFirstName] = useState(profile?.firstName || '');
  const [organization, setOrganization] = useState(profile?.organization || '');
  const [promoterContact, setPromoterContact] = useState(profile?.contact || '');
  const [primaryPoleId, setPrimaryPoleId] = useState<PoleId>(
    profile?.primaryPoleId || 'cotonou',
  );
  const [stepAError, setStepAError] = useState('');

  // Step B: Event + Booster fields
  const [title, setTitle] = useState('');
  const [poleId, setPoleId] = useState<PoleId>(profile?.primaryPoleId || 'cotonou');
  const [category, setCategory] = useState<EventCategory>('Concert & Groove');
  const [dateValue, setDateValue] = useState('2026-12-27');
  const [timeValue, setTimeValue] = useState('18:00');
  const [venue, setVenue] = useState('');
  const [description, setDescription] = useState('');
  const [isFree, setIsFree] = useState(false);
  const [priceInput, setPriceInput] = useState('5000');
  const [imageUrl, setImageUrl] = useState<string>(POLE_IMAGES.cotonou);
  const [selectedBoosterId, setSelectedBoosterId] = useState<BoosterId>('grand-public');
  const [compareMode, setCompareMode] = useState(false);
  const [stepBError, setStepBError] = useState('');
  const [publishedEvent, setPublishedEvent] = useState<CulturalEvent | null>(null);

  const selectedBooster = getBoosterById(selectedBoosterId);
  const selectedPole = getPoleById(poleId);
  const activePromoter = profile || {
    lastName: lastName.trim(),
    firstName: firstName.trim(),
    organization: organization.trim(),
    contact: promoterContact.trim(),
    primaryPoleId,
    createdAt: new Date().toLocaleDateString('fr-FR'),
  };

  const handleStepASubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !lastName.trim() ||
      !firstName.trim() ||
      !promoterContact.trim() ||
      !primaryPoleId
    ) {
      setStepAError('Remplis tous les champs obligatoires pour continuer.');
      return;
    }
    setStepAError('');
    const nextProfile: PromoterProfile = {
      lastName: lastName.trim(),
      firstName: firstName.trim(),
      organization: organization.trim(),
      contact: promoterContact.trim(),
      primaryPoleId,
      createdAt: new Date().toLocaleDateString('fr-FR'),
    };
    onSaveProfile(nextProfile);
    setPoleId(primaryPoleId);
    setStep('B');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };



  const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
  const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 Mo max

  const isSafeImageUrl = (url: string): boolean => {
    if (url.startsWith('/')) return true;
    if (/^data:image\/(jpeg|png|webp);base64,/i.test(url)) return true;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setStepBError('Format image non autorisé. Utilise JPG, PNG ou WebP.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setStepBError('Image trop volumineuse (2 Mo maximum).');
      e.target.value = '';
      return;
    }
    setStepBError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && isSafeImageUrl(reader.result)) {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !title.trim() ||
      !venue.trim() ||
      !description.trim() ||
      !dateValue ||
      !timeValue ||
      (!isFree && (!priceInput || Number(priceInput) <= 0))
    ) {
      setStepBError('Une erreur s’est produite, merci de réessayer.');
      return;
    }
    setStepBError('');

    const parsedDate = new Date(`${dateValue}T${timeValue}`);
    const dateDisplay = Number.isNaN(parsedDate.getTime())
      ? dateValue
      : parsedDate.toLocaleDateString('fr-FR', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
    const isWeekend =
      !Number.isNaN(parsedDate.getTime()) &&
      (parsedDate.getDay() === 0 || parsedDate.getDay() === 6);

    const rawPrice = Number(priceInput);
    const priceNum = isFree
      ? 0
      : Math.min(5000000, Math.max(100, Math.round(Number.isFinite(rawPrice) ? rawPrice : 0)));
    const safeImageUrl = isSafeImageUrl(imageUrl) ? imageUrl : POLE_IMAGES.cotonou;
    const newEvent: CulturalEvent = {
      id: `evt-promo-${Date.now()}`,
      title: title.trim().slice(0, 100),
      subtitle:
        description.trim().length > 110
          ? `${description.trim().slice(0, 107)}...`
          : description.trim().slice(0, 110),
      poleId,
      category,
      dateIso: dateValue,
      dateDisplay,
      timeDisplay: timeValue,
      isWeekend,
      venue: venue.trim().slice(0, 120),
      address: `${venue.trim().slice(0, 120)}, ${selectedPole.name}`,
      coordinates: selectedPole.coordinates,
      isFree,
      price: isFree ? undefined : priceNum,
      priceLabel: isFree ? 'Gratuit' : formatFcfa(priceNum),
      boosterId: selectedBoosterId,
      imageUrl: safeImageUrl,
      isFeatured:
        selectedBoosterId === 'grand-public' || selectedBoosterId === 'flagship',
      isPromoterSubmitted: true,
      summary: description.trim(),
      audience: 'Tout public',
      duration: 'À confirmer par l’organisateur',
      organizer:
        activePromoter.organization ||
        `${activePromoter.firstName} ${activePromoter.lastName}`,
      contact: activePromoter.contact,
      schedule: [
        {
          time: timeValue,
          title: 'Ouverture des portes',
          detail: `Accueil des participants à ${venue.trim()}.`,
        },
      ],
      practicalInfo: [
        'Billet ou pass gratuit Kulturmap demandé à l’entrée.',
        `Organisé par ${activePromoter.firstName} ${activePromoter.lastName}.`,
      ],
      nearbyPlaces: [
        {
          type: 'Manger',
          name: `Adresses du centre de ${selectedPole.name.split(' & ')[0]}`,
          distance: 'À proximité',
          priceHint: 'À partir de 2 000 FCFA',
        },
      ],
      reviews: [],
      spotsRemaining: 120,
    };

    onPublishEvent(newEvent);
    setPublishedEvent(newEvent);
    setStep('done');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBackHome}
        className="mb-6 inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#6B3F22] transition-colors hover:text-[#3B2212]"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour à l&apos;accueil
      </button>

      {/* Header */}
      <div className="mb-8 border-b border-[#6B3F22]/15 pb-6 text-center">
        <p className="text-xs font-semibold text-[#E9A820]">Espace promoteur</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#3B2212] sm:text-4xl">
          Présente ton événement
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-[#6B3F22]">
          Inscris ton profil organisateur puis présente ton événement pour le faire rayonner dans les six pôles du Bénin.
        </p>

        {/* Step Indicator */}
        {step !== 'done' && (
          <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-xl bg-[#EFE5D3] p-1.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setStep('A')}
              className={`min-h-[36px] rounded-lg px-3.5 transition-colors whitespace-nowrap ${
                step === 'A'
                  ? 'bg-[#3B2212] text-[#FFFCF6]'
                  : 'text-[#6B3F22] hover:text-[#3B2212]'
              }`}
            >
              1. Profil promoteur
            </button>
            <button
              type="button"
              onClick={() => {
                if (profile) setStep('B');
              }}
              className={`min-h-[36px] rounded-lg px-3.5 transition-colors whitespace-nowrap ${
                step === 'B'
                  ? 'bg-[#3B2212] text-[#FFFCF6]'
                  : profile
                  ? 'text-[#6B3F22] hover:text-[#3B2212]'
                  : 'cursor-not-allowed text-[#6B3F22]/45'
              }`}
            >
              2. Événement & mise en avant
            </button>
          </div>
        )}
      </div>

      {/* Inscription promoteur en 2 colonnes sur ordinateur */}
      {step === 'A' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Colonne gauche : étapes et conditions commerciales lisibles */}
          <aside className="space-y-4 lg:col-span-5">
            <div className="rounded-3xl bg-[#EFE5D3] p-6 ring-1 ring-[#6B3F22]/12 sm:p-7">
              <p className="text-xs font-semibold text-[#6B3F22]">Comment ça se passe</p>
              <ol className="mt-4 space-y-4">
                <li className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3B2212] text-xs font-bold text-[#E9A820]">
                    1
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-[#3B2212]">
                      Étape 1 : Parle-nous de ton événement
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#6B3F22]">
                      Renseigne ton contact et ton pôle principal pour que l&apos;équipe puisse échanger avec toi.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3B2212]/12 text-xs font-bold text-[#3B2212]">
                    2
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#3B2212]">
                      Complète la fiche et les détails
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#6B3F22]">
                      Ajoute le lieu, la date, les tarifs et ton visuel avant validation.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3B2212]/12 text-xs font-bold text-[#3B2212]">
                    3
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#3B2212]">
                      Validation et suivi KulturMap
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#6B3F22]">
                      On te recontacte au 60168362 (WhatsApp) pour confirmer la mise en ligne et la billetterie.
                    </p>
                  </div>
                </li>
              </ol>
            </div>

            <div className="rounded-3xl bg-[#3B2212] p-6 text-[#FFFCF6] shadow-md shadow-[#3B2212]/12 sm:p-7">
              <p className="text-xs font-semibold text-[#E9A820]">Conditions claires</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#FFFCF6]/8 p-4">
                  <p className="font-display text-3xl font-extrabold tabular-nums text-[#E9A820]">
                    5 %
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#FFFCF6]">
                    sur chaque ticket vendu
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FFFCF6]/8 p-4">
                  <p className="font-display text-3xl font-extrabold tabular-nums text-[#E9A820]">
                    8 %
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#FFFCF6]">
                    sur chaque ticket réservé
                  </p>
                </div>
              </div>
              <p className="mt-4 border-t border-[#FFFCF6]/15 pt-4 text-xs leading-relaxed text-[#EFE5D3]">
                La publicité est distincte de ces commissions. Son tarif dépend de la durée de mise en avant souhaitée et est confirmé avec l&apos;équipe selon ton besoin.
              </p>
            </div>
          </aside>

          {/* Colonne droite : formulaire d'inscription */}
          <div className="rounded-3xl bg-[#FFFCF6] p-6 shadow-sm shadow-[#3B2212]/6 ring-1 ring-[#6B3F22]/12 sm:p-8 lg:col-span-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3B2212] text-[#E9A820]">
                <Megaphone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#3B2212]">
                  Inscription du promoteur
                </h2>
                <p className="text-xs text-[#6B3F22]">
                  Tes nom et prénom permettent d&apos;identifier ton compte organisateur KulturMap.
                </p>
              </div>
            </div>

          <form onSubmit={handleStepASubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="promo-lastname"
                  className="mb-1.5 block text-xs font-semibold text-[#3B2212]"
                >
                  Nom *
                </label>
                <input
                  id="promo-lastname"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Ex. Houngbédji"
                  className="min-h-[44px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-sm text-[#3B2212] placeholder:text-[#6B3F22]/55 focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                />
              </div>
              <div>
                <label
                  htmlFor="promo-firstname"
                  className="mb-1.5 block text-xs font-semibold text-[#3B2212]"
                >
                  Prénom *
                </label>
                <input
                  id="promo-firstname"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Ex. Adélaïde"
                  className="min-h-[44px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-sm text-[#3B2212] placeholder:text-[#6B3F22]/55 focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="promo-org"
                className="mb-1.5 block text-xs font-semibold text-[#3B2212]"
              >
                Nom de l&apos;organisation / festival / marque (optionnel)
              </label>
              <input
                id="promo-org"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Ex. Collectif Arts & Rythmes du Bénin"
                className="min-h-[44px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-sm text-[#3B2212] placeholder:text-[#6B3F22]/55 focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
              />
            </div>

            <div>
              <label
                htmlFor="promo-contact"
                className="mb-1.5 block text-xs font-semibold text-[#3B2212]"
              >
                Téléphone (WhatsApp) et/ou Email *
              </label>
              <input
                id="promo-contact"
                type="text"
                value={promoterContact}
                onChange={(e) => setPromoterContact(e.target.value)}
                placeholder="Ex. +229 01 97 12 34 56 / contact@..."
                className="min-h-[44px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-sm text-[#3B2212] placeholder:text-[#6B3F22]/55 focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
              />
            </div>

            <div>
              <label
                htmlFor="promo-pole"
                className="mb-1.5 block text-xs font-semibold text-[#3B2212]"
              >
                Pôle principal *
              </label>
              <select
                id="promo-pole"
                value={primaryPoleId}
                onChange={(e) => setPrimaryPoleId(e.target.value as PoleId)}
                className="min-h-[44px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-sm text-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
              >
                {CULTURAL_POLES.map((pole) => (
                  <option key={pole.id} value={pole.id}>
                    {pole.name} · {pole.monumentName}
                  </option>
                ))}
              </select>
            </div>

            {stepAError && (
              <p
                role="alert"
                className="rounded-xl bg-[#3B2212]/10 p-3.5 text-xs font-semibold text-[#3B2212]"
              >
                {stepAError}
              </p>
            )}

            <button
              type="submit"
              className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#3B2212] px-6 text-sm font-semibold text-[#FFFCF6] transition-colors hover:bg-[#6B3F22]"
            >
              <span>Valider mon profil promoteur et continuer</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
          </div>
        </div>
      )}

      {/* ÉTAPE B — Publication & Choix du Booster */}
      {step === 'B' && (
        <form onSubmit={handlePublishSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {/* Confirmed Promoter Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#EFE5D3] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3B2212] text-[#E9A820]">
                  <Check className="h-4 w-4" />
                </div>
                <p className="text-sm text-[#3B2212]">
                  Promoteur inscrit :{' '}
                  <strong>
                    {activePromoter.firstName} {activePromoter.lastName}
                  </strong>
                  {activePromoter.organization ? ` · ${activePromoter.organization}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep('A')}
                className="text-xs font-semibold text-[#6B3F22] underline underline-offset-4 hover:text-[#3B2212]"
              >
                Modifier le profil
              </button>
            </div>

            {/* Event Details Form */}
            <div className="space-y-5 rounded-3xl bg-[#FFFCF6] p-6 ring-1 ring-[#6B3F22]/12 sm:p-7">
              <h2 className="font-display text-2xl font-semibold text-[#3B2212]">
                Détails de l&apos;événement
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="evt-title"
                    className="mb-1.5 block text-xs font-semibold text-[#3B2212]"
                  >
                    Nom de l&apos;événement *
                  </label>
                  <input
                    id="evt-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex. Nuit du Jazz & des Arts d'Abomey"
                    className="min-h-[44px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-sm text-[#3B2212] placeholder:text-[#6B3F22]/55 focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="evt-pole"
                    className="mb-1.5 block text-xs font-semibold text-[#3B2212]"
                  >
                    Pôle culturel *
                  </label>
                  <select
                    id="evt-pole"
                    value={poleId}
                    onChange={(e) => setPoleId(e.target.value as PoleId)}
                    className="min-h-[44px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-sm text-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                  >
                    {CULTURAL_POLES.map((pole) => (
                      <option key={pole.id} value={pole.id}>
                        {pole.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="evt-cat"
                    className="mb-1.5 block text-xs font-semibold text-[#3B2212]"
                  >
                    Catégorie *
                  </label>
                  <select
                    id="evt-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EventCategory)}
                    className="min-h-[44px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-sm text-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                  >
                    {EVENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="evt-date"
                    className="mb-1.5 block text-xs font-semibold text-[#3B2212]"
                  >
                    Date *
                  </label>
                  <input
                    id="evt-date"
                    type="date"
                    value={dateValue}
                    onChange={(e) => setDateValue(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-sm text-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="evt-time"
                    className="mb-1.5 block text-xs font-semibold text-[#3B2212]"
                  >
                    Heure de début *
                  </label>
                  <input
                    id="evt-time"
                    type="time"
                    value={timeValue}
                    onChange={(e) => setTimeValue(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-sm text-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="evt-venue"
                    className="mb-1.5 block text-xs font-semibold text-[#3B2212]"
                  >
                    Lieu précis *
                  </label>
                  <input
                    id="evt-venue"
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="Ex. Esplanade de l'Amazone, Boulevard de la Marina"
                    className="min-h-[44px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-sm text-[#3B2212] placeholder:text-[#6B3F22]/55 focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="evt-desc"
                    className="mb-1.5 block text-xs font-semibold text-[#3B2212]"
                  >
                    Description *
                  </label>
                  <textarea
                    id="evt-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Présente l'ambiance, les artistes ou les temps forts de ton événement..."
                    className="w-full rounded-xl bg-[#F8F3EA] p-3.5 text-sm text-[#3B2212] placeholder:text-[#6B3F22]/55 focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                  />
                </div>

                {/* Access type */}
                <div className="sm:col-span-2">
                  <p className="mb-2 text-xs font-semibold text-[#3B2212]">
                    Type d&apos;accès *
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setIsFree(false)}
                      className={`min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
                        !isFree
                          ? 'bg-[#3B2212] text-[#FFFCF6]'
                          : 'bg-[#F8F3EA] text-[#6B3F22] hover:bg-[#EFE5D3]'
                      }`}
                    >
                      Événement payant
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFree(true)}
                      className={`min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
                        isFree
                          ? 'bg-[#E9A820] text-[#3B2212]'
                          : 'bg-[#F8F3EA] text-[#6B3F22] hover:bg-[#EFE5D3]'
                      }`}
                    >
                      Événement gratuit
                    </button>
                  </div>
                </div>

                {!isFree && (
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="evt-price"
                      className="mb-1.5 block text-xs font-semibold text-[#3B2212]"
                    >
                      Tarif unitaire (FCFA) *
                    </label>
                    <input
                      id="evt-price"
                      type="number"
                      min="100"
                      step="100"
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl bg-[#F8F3EA] px-3.5 text-sm tabular-nums text-[#3B2212] focus:outline-none focus:ring-2 focus:ring-[#E9A820]"
                    />
                  </div>
                )}

                {/* Visual selector */}
                <div className="sm:col-span-2">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#3B2212]">
                      Visuel de l&apos;événement
                    </span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#6B3F22] hover:text-[#3B2212]">
                      <Upload className="h-3.5 w-3.5" />
                      Importer une image
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                    {IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setImageUrl(preset.url)}
                        aria-label={`Choisir ${preset.label}`}
                        className={`relative aspect-[4/3] overflow-hidden rounded-xl transition-all ${
                          imageUrl === preset.url
                            ? 'ring-2 ring-[#E9A820] ring-offset-2 ring-offset-[#FFFCF6]'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Booster Selection */}
            <div className="space-y-5 rounded-3xl bg-[#FFFCF6] p-6 ring-1 ring-[#6B3F22]/12 sm:p-7">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#3B2212]">
                    Choisis ton booster
                  </h2>
                  <p className="mt-1 text-xs text-[#6B3F22]">
                    Ajuste ta visibilité selon tes moyens et la portée recherchée.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCompareMode((m) => !m)}
                  className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-xl bg-[#EFE5D3] px-3.5 text-xs font-semibold text-[#3B2212] transition-colors hover:bg-[#E9A820]"
                >
                  {compareMode ? (
                    <>
                      <LayoutGrid className="h-4 w-4" />
                      Vue cartes
                    </>
                  ) : (
                    <>
                      <Columns2 className="h-4 w-4" />
                      Comparer les paliers
                    </>
                  )}
                </button>
              </div>

              {!compareMode ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {BOOSTER_PLANS.map((plan) => {
                    const isSelected = plan.id === selectedBoosterId;
                    const isGold =
                      plan.id === 'grand-public' || plan.id === 'flagship';
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedBoosterId(plan.id)}
                        className={`flex flex-col justify-between rounded-2xl p-5 text-left transition-all ${
                          isSelected
                            ? 'bg-[#3B2212] text-[#FFFCF6] shadow-md shadow-[#3B2212]/15 ring-2 ring-[#E9A820]'
                            : 'bg-[#F8F3EA] text-[#3B2212] ring-1 ring-[#6B3F22]/12 hover:bg-[#EFE5D3]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-xs font-semibold ${
                                isSelected
                                  ? 'text-[#E9A820]'
                                  : isGold
                                  ? 'text-[#6B3F22]'
                                  : 'text-[#6B3F22]'
                              }`}
                            >
                              {plan.badgeLabel || plan.placement}
                            </span>
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                isSelected
                                  ? 'border-[#E9A820] bg-[#E9A820] text-[#3B2212]'
                                  : 'border-[#6B3F22]/35'
                              }`}
                            >
                              {isSelected && <Check className="h-3 w-3" />}
                            </span>
                          </div>

                          <h3 className="mt-2 font-display text-lg font-semibold">
                            {plan.name}
                          </h3>
                          <p
                            className={`mt-1 font-display text-2xl font-bold tabular-nums ${
                              isSelected ? 'text-[#E9A820]' : 'text-[#3B2212]'
                            }`}
                          >
                            {formatFcfa(plan.price)}
                          </p>
                          <p
                            className={`mt-1 flex items-center gap-1.5 text-xs font-medium tabular-nums ${
                              isSelected ? 'text-[#EFE5D3]' : 'text-[#6B3F22]'
                            }`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            {plan.viewsLabel}
                          </p>
                        </div>

                        <ul
                          className={`mt-4 space-y-1.5 border-t pt-3 text-xs ${
                            isSelected
                              ? 'border-[#FFFCF6]/15 text-[#EFE5D3]'
                              : 'border-[#6B3F22]/12 text-[#6B3F22]'
                          }`}
                        >
                          {plan.highlights.map((h, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E9A820]" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#6B3F22]/20 text-[#6B3F22]">
                        <th className="py-3 pr-3 font-semibold">Formule</th>
                        <th className="px-3 py-3 font-semibold">Tarif</th>
                        <th className="px-3 py-3 font-semibold">Vues estimées</th>
                        <th className="px-3 py-3 font-semibold">Visibilité</th>
                        <th className="py-3 pl-3 text-right font-semibold">Choix</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE5D3]">
                      {BOOSTER_PLANS.map((plan) => {
                        const isSelected = plan.id === selectedBoosterId;
                        return (
                          <tr
                            key={plan.id}
                            className={isSelected ? 'bg-[#EFE5D3]/60' : ''}
                          >
                            <td className="py-3 pr-3 font-semibold text-[#3B2212]">
                              {plan.name}
                            </td>
                            <td className="px-3 py-3 font-bold tabular-nums text-[#3B2212]">
                              {formatFcfa(plan.price)}
                            </td>
                            <td className="px-3 py-3 tabular-nums text-[#6B3F22]">
                              {plan.viewsLabel}
                            </td>
                            <td className="px-3 py-3 text-[#6B3F22]">{plan.placement}</td>
                            <td className="py-3 pl-3 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedBoosterId(plan.id)}
                                className={`min-h-[34px] rounded-lg px-3 font-semibold transition-colors ${
                                  isSelected
                                    ? 'bg-[#3B2212] text-[#E9A820]'
                                    : 'bg-[#F8F3EA] text-[#3B2212] hover:bg-[#E9A820]'
                                }`}
                              >
                                {isSelected ? 'Sélectionné' : 'Choisir'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right Live Summary Sidebar */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 rounded-3xl bg-[#3B2212] p-6 text-[#FFFCF6] shadow-xl shadow-[#3B2212]/15">
              <p className="text-xs font-semibold text-[#E9A820]">
                Récapitulatif de publication
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold">
                {title.trim() || 'Ton événement culturel'}
              </h3>

              <div className="mt-4 overflow-hidden rounded-2xl bg-[#6B3F22]/30">
                <img
                  src={imageUrl}
                  alt="Aperçu de l'événement"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>

              <dl className="mt-5 space-y-3 border-t border-[#FFFCF6]/15 pt-4 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#EFE5D3]">Pôle</dt>
                  <dd className="font-semibold text-right">
                    {selectedPole.name.split(' & ')[0]}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#EFE5D3]">Accès public</dt>
                  <dd className="font-semibold tabular-nums">
                    {isFree ? 'Gratuit' : formatFcfa(Number(priceInput) || 0)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#EFE5D3]">Booster choisi</dt>
                  <dd className="font-semibold text-right text-[#E9A820]">
                    {selectedBooster.name}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#EFE5D3]">Vues estimées</dt>
                  <dd className="font-semibold tabular-nums">
                    {selectedBooster.viewsLabel}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2 border-t border-[#FFFCF6]/15 pt-3">
                  <dt className="font-medium text-[#EFE5D3]">Montant du booster</dt>
                  <dd className="font-display text-2xl font-bold tabular-nums text-[#E9A820]">
                    {formatFcfa(selectedBooster.price)}
                  </dd>
                </div>
              </dl>

              {/* Simple visual reach bar */}
              <div className="mt-4">
                <div className="flex justify-between text-[11px] text-[#EFE5D3]">
                  <span>Portée estimée</span>
                  <span className="tabular-nums">
                    {Math.round((selectedBooster.estimatedViews / 250000) * 100)}% du max
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#FFFCF6]/15">
                  <div
                    className="h-full rounded-full bg-[#E9A820] transition-all duration-300"
                    style={{
                      width: `${Math.max(
                        6,
                        Math.round((selectedBooster.estimatedViews / 250000) * 100),
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {stepBError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-[#E9A820]/20 p-3 text-xs font-medium text-[#FFFCF6]"
                >
                  {stepBError}
                </p>
              )}

              <button
                type="submit"
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#E9A820] px-5 text-sm font-bold text-[#3B2212] transition-colors hover:bg-[#FFFCF6]"
              >
                Publier l&apos;événement
              </button>
            </div>
          </aside>
        </form>
      )}

      {/* Confirmation State */}
      {step === 'done' && publishedEvent && (
        <div className="mx-auto max-w-2xl rounded-3xl bg-[#FFFCF6] p-8 text-center shadow-md shadow-[#3B2212]/8 ring-1 ring-[#6B3F22]/12 sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#3B2212] text-[#E9A820]">
            <Check className="h-8 w-8" />
          </div>
          <h2 className="mt-6 font-display text-2xl font-semibold text-[#3B2212] sm:text-3xl">
            Ta demande a bien été enregistrée. Merci de faire confiance à KULTURMAP !
          </h2>
          <p className="mt-3 text-sm text-[#6B3F22]">
            Ton événement <strong>{publishedEvent.title}</strong> est enregistré dans cet aperçu local avec la formule <strong>{selectedBooster.name}</strong> ({selectedBooster.viewsLabel}).
          </p>
          <p className="mt-2 text-xs text-[#6B3F22]">
            En mode démonstration, aucune facture ni mise en ligne serveur n&apos;est déclenchée automatiquement. Tu peux contacter l&apos;équipe KulturMap au <strong>60168362</strong> (WhatsApp) pour finaliser ta publication.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl bg-[#EFE5D3] p-5 text-left text-xs sm:grid-cols-3">
            <div>
              <p className="text-[#6B3F22]">Promoteur</p>
              <p className="mt-1 font-semibold text-[#3B2212]">
                {activePromoter.firstName} {activePromoter.lastName}
              </p>
            </div>
            <div>
              <p className="text-[#6B3F22]">Booster</p>
              <p className="mt-1 font-semibold text-[#3B2212]">{selectedBooster.name}</p>
            </div>
            <div>
              <p className="text-[#6B3F22]">Montant</p>
              <p className="mt-1 font-semibold tabular-nums text-[#3B2212]">
                {formatFcfa(selectedBooster.price)}
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onOpenEvent(publishedEvent)}
              className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#3B2212] px-6 text-sm font-semibold text-[#FFFCF6] transition-colors hover:bg-[#6B3F22]"
            >
              Voir ma fiche événement
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#EFE5D3] px-6 text-sm font-semibold text-[#3B2212] transition-colors hover:bg-[#E9A820]"
            >
              Retour au catalogue
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
