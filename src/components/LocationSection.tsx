import { useCallback, useEffect, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import { Crosshair, ExternalLink, MapPin, Navigation } from 'lucide-react';

const STORE_POSITION = {
  lat: 10.4797509,
  lng: -66.9173239,
};

const GOOGLE_MAPS_SHARE_URL = 'https://maps.app.goo.gl/FXD6ubayvEPPwaoX7';

function StoreMapContent({
  recenterSignal,
}: {
  recenterSignal: number;
}) {
  const map = useMap();
  const status = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  useEffect(() => {
    if (recenterSignal > 0 && map) {
      map.panTo(STORE_POSITION);
      map.setZoom(17);
      setInfoOpen(true);
    }
  }, [recenterSignal, map]);

  useEffect(() => {
    if (status === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [status]);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-slate-950/90 p-6 text-center">
        <MapPin className="h-8 w-8 text-cyan-300" aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-white">
          No se pudo cargar el mapa interactivo
        </p>
        <p className="mt-1 max-w-sm text-xs text-slate-300">
          Puedes abrir directamente nuestra ubicación en Google Maps mediante el enlace oficial.
        </p>
        <a
          href={GOOGLE_MAPS_SHARE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-cyan-glow mt-4 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
        >
          <span>Abrir en Google Maps</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={STORE_POSITION}
        onClick={() => setInfoOpen(true)}
        title="Lublok Boah .C.A. — Calle la Providencia"
      >
        <Pin
          background="#22d3ee"
          borderColor="#0891b2"
          glyphColor="#020612"
          scale={1.15}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-slate-900">
            <p className="text-sm font-bold leading-snug">Lublok Boah .C.A.</p>
            <p className="mt-0.5 text-xs text-slate-600">Calle la Providencia</p>
            <p className="mt-1 font-mono text-[11px] text-slate-500">RIF: J-501179077</p>
            <a
              href={GOOGLE_MAPS_SHARE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
            >
              <span>Ver en Google Maps</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function LocationSection() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [recenterSignal, setRecenterSignal] = useState(0);

  const handleRecenter = useCallback(() => {
    setRecenterSignal((prev) => prev + 1);
  }, []);

  return (
    <section
      id="ubicacion"
      className="relative z-10 mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24"
    >
      <div className="glassy-surface overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Location Info Column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-medium tracking-widest text-cyan-300">
                Ubicación y Punto de Atención
              </p>
              <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Encuéntranos en Google Maps
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Visita la sede de <span className="font-medium text-white">Lublok Boah .C.A.</span>{' '}
                en <span className="font-medium text-white">Calle la Providencia</span> para
                atención comercial y pedidos al mayor de jeans para dama.
              </p>

              <dl className="mt-6 space-y-3 border-t border-cyan-400/18 pt-5 text-sm">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-xs text-slate-400">Dirección referencial</dt>
                  <dd className="text-right font-medium text-white">Calle la Providencia</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-xs text-slate-400">Coordenadas</dt>
                  <dd className="font-mono-tabular text-right text-xs text-cyan-200">
                    {STORE_POSITION.lat.toFixed(7)}, {STORE_POSITION.lng.toFixed(7)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-xs text-slate-400">Teléfono</dt>
                  <dd className="text-right">
                    <a
                      href="tel:04220273766"
                      className="font-mono-tabular text-xs font-medium text-slate-200 hover:text-cyan-200"
                    >
                      0422-0273766
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={GOOGLE_MAPS_SHARE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-cyan-glow inline-flex h-11 items-center gap-2 rounded-xl px-5 text-xs font-semibold sm:text-sm whitespace-nowrap shrink-0"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                <span>Cómo llegar en Google Maps</span>
              </a>

              {apiKey && (
                <button
                  type="button"
                  onClick={handleRecenter}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-400/10 px-4 text-xs font-medium text-cyan-50 transition-colors hover:border-cyan-300/65 hover:bg-cyan-400/20 whitespace-nowrap shrink-0"
                >
                  <Crosshair className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                  <span>Centrar pin</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Interactive Google Map Column */}
          <div className="lg:col-span-7">
            <div className="h-[340px] w-full overflow-hidden rounded-2xl border border-cyan-400/35 bg-slate-950/80 shadow-[0_0_32px_-12px_rgba(34,211,238,0.35)] sm:h-[420px]">
              {apiKey ? (
                <APIProvider
                  apiKey={apiKey}
                  libraries={['marker']}
                  language="es"
                  region="VE"
                >
                  <GoogleMap
                    mapId="DEMO_MAP_ID"
                    defaultCenter={STORE_POSITION}
                    defaultZoom={17}
                    gestureHandling="cooperative"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    style={{ width: '100%', height: '100%' }}
                  >
                    <StoreMapContent recenterSignal={recenterSignal} />
                  </GoogleMap>
                </APIProvider>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <MapPin className="h-8 w-8 text-cyan-300" aria-hidden="true" />
                  <p className="mt-3 text-sm font-semibold text-white">
                    Calle la Providencia — Lublok Boah .C.A.
                  </p>
                  <p className="mt-1 max-w-sm text-xs text-slate-300">
                    Configura la clave de Google Maps para visualizar el mapa interactivo o abre la
                    ubicación directa.
                  </p>
                  <a
                    href={GOOGLE_MAPS_SHARE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-cyan-glow mt-4 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
                  >
                    <span>Abrir en Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
