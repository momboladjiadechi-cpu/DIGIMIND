import { useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  ControlPosition,
  InfoWindow,
  Map as GoogleMap,
  MapControl,
  useMap,
} from '@vis.gl/react-google-maps';
import { ArrowRight, MapPin, Minus, Plus } from 'lucide-react';
import { CULTURAL_POLES } from '../data/beninData';
import { CulturalEvent, PoleId } from '../types';

interface BeninMapProps {
  events: CulturalEvent[];
  selectedPoleId: PoleId | 'all';
  onSelectPole: (poleId: PoleId) => void;
  onSelectEvent: (event: CulturalEvent) => void;
  compact?: boolean;
}

// Geographic bounds of Benin (from Atlantic coast up to Niger border)
const BENIN_BOUNDS = {
  north: 12.42,
  south: 6.12,
  east: 3.85,
  west: 0.77,
};

const BENIN_CENTER = { lat: 9.25, lng: 2.3158 };

function MapControlsAndSync({
  selectedPoleId,
  compact,
  skipNextSyncRef,
}: {
  selectedPoleId: PoleId | 'all';
  compact: boolean;
  skipNextSyncRef: React.MutableRefObject<boolean>;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }
    if (selectedPoleId === 'all') {
      map.fitBounds(BENIN_BOUNDS, { top: 20, right: 20, bottom: 20, left: 20 });
      return;
    }
    const pole = CULTURAL_POLES.find((p) => p.id === selectedPoleId);
    if (!pole) return;
    map.panTo(pole.coordinates);
    map.setZoom(compact ? 11 : 8);
  }, [map, selectedPoleId, compact, skipNextSyncRef]);

  const handleZoom = (delta: number) => {
    if (!map) return;
    const current = map.getZoom() ?? (compact ? 11 : 7);
    const next = Math.min(18, Math.max(5, current + delta));
    map.setZoom(next);
  };

  return (
    <MapControl position={ControlPosition.TOP_LEFT}>
      <div className="m-3 flex flex-col overflow-hidden rounded-xl border border-[#6B3F22]/15 bg-[#FFFCF6] shadow-md">
        <button
          type="button"
          onClick={() => handleZoom(1)}
          aria-label="Zoom avant"
          className="flex h-9 w-9 items-center justify-center text-[#3B2212] transition-colors hover:bg-[#EFE5D3] active:bg-[#E9A820]/30"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
        </button>
        <div className="h-px w-full bg-[#6B3F22]/15" />
        <button
          type="button"
          onClick={() => handleZoom(-1)}
          aria-label="Zoom arrière"
          className="flex h-9 w-9 items-center justify-center text-[#3B2212] transition-colors hover:bg-[#EFE5D3] active:bg-[#E9A820]/30"
        >
          <Minus className="h-4 w-4 stroke-[2.5]" />
        </button>
      </div>
    </MapControl>
  );
}

export function BeninMap({
  events,
  selectedPoleId,
  onSelectPole,
  onSelectEvent,
  compact = false,
}: BeninMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const [infoEventId, setInfoEventId] = useState<string | null>(null);
  const skipNextSyncRef = useRef(false);

  const activePole =
    selectedPoleId === 'all'
      ? CULTURAL_POLES[0]
      : CULTURAL_POLES.find((p) => p.id === selectedPoleId) || CULTURAL_POLES[0];

  const activeInfoEvent = events.find((e) => e.id === infoEventId) || null;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl bg-[#E9E2D2] ring-1 ring-[#6B3F22]/15 ${
        compact ? 'h-[280px]' : 'h-[380px] sm:h-[440px] lg:h-[500px]'
      }`}
    >
      {apiKey ? (
        <GoogleMap
          defaultCenter={compact ? activePole.coordinates : BENIN_CENTER}
          defaultZoom={compact ? 11 : 7}
          defaultBounds={compact ? undefined : BENIN_BOUNDS}
          mapId="DEMO_MAP_ID"
          gestureHandling="greedy"
          streetViewControl={false}
          mapTypeControl={false}
          fullscreenControl={false}
          zoomControl={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          className="h-full w-full"
          style={{ width: '100%', height: '100%' }}
        >
          <MapControlsAndSync
            selectedPoleId={selectedPoleId}
            compact={compact}
            skipNextSyncRef={skipNextSyncRef}
          />

          {/* Clean dark circular dot markers matching the reference screenshot */}
          {events.map((evt) => {
            const isActive = infoEventId === evt.id;

            return (
              <AdvancedMarker
                key={evt.id}
                position={evt.coordinates}
                title={`${evt.title} — ${evt.venue}`}
                zIndex={isActive ? 50 : 20}
                onClick={() => {
                  skipNextSyncRef.current = true;
                  onSelectPole(evt.poleId);
                  setInfoEventId(evt.id);
                }}
              >
                <div
                  className={`flex cursor-pointer items-center justify-center rounded-full bg-[#3B2212] shadow-md transition-transform duration-150 ${
                    isActive
                      ? 'h-6 w-6 scale-110 ring-[3px] ring-[#E9A820]'
                      : 'h-[18px] w-[18px] ring-2 ring-[#FFFCF6] hover:scale-125'
                  }`}
                />
              </AdvancedMarker>
            );
          })}

          {/* Interactive InfoWindow when a marker is clicked */}
          {activeInfoEvent && (
            <InfoWindow
              position={activeInfoEvent.coordinates}
              pixelOffset={[0, -18]}
              onCloseClick={() => setInfoEventId(null)}
            >
              <div className="max-w-[220px] p-1 text-[#3B2212]">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B3F22]">
                  {activeInfoEvent.category}
                </p>
                <p className="mt-0.5 text-sm font-bold leading-snug text-[#3B2212]">
                  {activeInfoEvent.title}
                </p>
                <p className="mt-1 text-xs text-[#6B3F22]">
                  {activeInfoEvent.dateDisplay} · {activeInfoEvent.venue}
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#3B2212]">
                    {activeInfoEvent.priceLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectEvent(activeInfoEvent)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#3B2212] px-3 py-1 text-[11px] font-bold text-[#FFFCF6] hover:bg-[#6B3F22]"
                  >
                    Voir
                    <ArrowRight className="h-3 w-3 text-[#E9A820]" />
                  </button>
                </div>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#3B2212]">
          <MapPin className="h-8 w-8 text-[#6B3F22]" />
          <p className="mt-3 text-sm font-bold">
            Carte Google Maps indisponible
          </p>
          <p className="mt-1 max-w-xs text-xs text-[#6B3F22]">
            La clé Google Maps n’est pas encore configurée pour cet environnement.
          </p>
        </div>
      )}
    </div>
  );
}
