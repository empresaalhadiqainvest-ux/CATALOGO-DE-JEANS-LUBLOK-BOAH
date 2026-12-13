import { ArrowRight, Check, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DenimFit, JeanProduct } from '../types/denim';
import { DenimImage } from './DenimImage';

interface FashionStyleProfile {
  id: string;
  hookPrompt: string;
  moodLabel: string;
  editorialQuote: string;
  stylingAdvice: string;
  recommendedFits: DenimFit[];
  primaryFit: DenimFit;
}

const FASHION_HOOK_PROFILES: FashionStyleProfile[] = [
  {
    id: 'elongate',
    hookPrompt: '«Quiero alargar mi silueta y proyectar elegancia en cada paso.»',
    moodLabel: 'Porte estilizado y caída fluida',
    editorialQuote:
      'El movimiento empieza en la cintura: un tiro alto bien asentado con caída continua multiplica tu estatura visual al instante.',
    stylingAdvice:
      'Combínalo con botines de punta fina o tacón bloque y blusa fluida por dentro para marcar proporción sin perder frescura.',
    recommendedFits: ['Wide Leg', 'Flare'],
    primaryFit: 'Wide Leg',
  },
  {
    id: 'sculpt',
    hookPrompt: '«Busco ajuste anatómico, realce firme y seguridad todo el día.»',
    moodLabel: 'Silueta esculpida y realce posterior',
    editorialQuote:
      'Un buen jean no se adapta por casualidad: las costuras en V y el denim de alta recuperación abrazan tus curvas sin ceder.',
    stylingAdvice:
      'Llévalo con blazer estructurado o top ajustado y calzado limpio para transicionar de una cita de día a una salida nocturna.',
    recommendedFits: ['Skinny Push-Up'],
    primaryFit: 'Skinny Push-Up',
  },
  {
    id: 'urban',
    hookPrompt: '«Prefiero actitud urbana, comodidad real y un toque de tendencia.»',
    moodLabel: 'Denim con carácter contemporáneo',
    editorialQuote:
      'La comodidad auténtica también impone presencia: volúmenes equilibrados y sarga de cuerpo firme elevan cualquier look casual.',
    stylingAdvice:
      'Atrévete con zapatillas minimalistas, franela corta o camisa abierta en capas para un aire moderno de pasarela urbana.',
    recommendedFits: ['Mom Jeans', 'Cargo Denim'],
    primaryFit: 'Mom Jeans',
  },
  {
    id: 'timeless',
    hookPrompt: '«Necesito un clásico versátil que funcione de la oficina a la noche.»',
    moodLabel: 'Sofisticación limpia y atemporal',
    editorialQuote:
      'Cuando el corte es recto y el lavado es sobrio, el jean se convierte en la pieza más confiable y refinada de tu guardarropa.',
    stylingAdvice:
      'Acompáñalo con mocasines o sandalias de tiras finas y accesorios metálicos discretos para un acabado impecable.',
    recommendedFits: ['Straight Cut'],
    primaryFit: 'Straight Cut',
  },
];

interface FashionHookModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableJeans: JeanProduct[];
  onApplyFitFilter: (fit: DenimFit) => void;
  onSelectJean: (jean: JeanProduct) => void;
}

export function FashionHookModal({
  isOpen,
  onClose,
  availableJeans,
  onApplyFitFilter,
  onSelectJean,
}: FashionHookModalProps) {
  const [selectedProfileId, setSelectedProfileId] = useState<string>(FASHION_HOOK_PROFILES[0].id);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const activeProfile = useMemo(
    () =>
      FASHION_HOOK_PROFILES.find((profile) => profile.id === selectedProfileId) ??
      FASHION_HOOK_PROFILES[0],
    [selectedProfileId]
  );

  const matchingJeans = useMemo(() => {
    return availableJeans
      .filter((jean) => activeProfile.recommendedFits.includes(jean.fit))
      .slice(0, 3);
  }, [availableJeans, activeProfile]);

  if (!isOpen) return null;

  const handleExploreFit = (fit: DenimFit) => {
    onApplyFitFilter(fit);
    onClose();
    const catalogEl = document.getElementById('catalogo');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020612]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fashion-hook-modal-title"
      onClick={onClose}
    >
      <div
        className="glassy-modal glassy-scroll relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl p-6 sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-cyan-400/20 pb-5">
          <div>
            <p className="text-xs font-medium tracking-widest text-cyan-300">
              Lublok Boah .C.A. · Área de Modas &amp; Asesoría de Silueta
            </p>
            <h2
              id="fashion-hook-modal-title"
              className="font-display mt-1 text-2xl font-semibold text-white sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              ¿Qué historia quieres contar hoy en denim?
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar diálogo de modas"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10 text-slate-200 transition-colors hover:border-cyan-300/60 hover:bg-cyan-400/20 hover:text-white shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Conversational Hook Prompts */}
          <div className="space-y-3 lg:col-span-5">
            <p className="text-xs font-medium text-slate-300">
              Elige la frase que mejor conecta con tu estilo:
            </p>

            <div className="space-y-2.5" role="radiogroup" aria-label="Estilo deseado">
              {FASHION_HOOK_PROFILES.map((profile) => {
                const isSelected = profile.id === activeProfile.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedProfileId(profile.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                      isSelected
                        ? 'border-cyan-400/70 bg-cyan-400/15 shadow-[0_0_24px_-8px_rgba(34,211,238,0.45)]'
                        : 'border-white/12 bg-white/[0.03] hover:border-cyan-400/35 hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium leading-snug text-white">
                        {profile.hookPrompt}
                      </p>
                      {isSelected && (
                        <Check
                          className="mt-0.5 h-4 w-4 text-cyan-300 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-cyan-200/85">{profile.moodLabel}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Editorial Answer & Live Matching Pieces */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-cyan-400/22 bg-white/[0.03] p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-medium text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Corte sugerido: {activeProfile.recommendedFits.join(' · ')}
                </span>
              </div>

              <p className="font-display mt-3 text-xl font-semibold leading-snug text-white sm:text-2xl">
                “{activeProfile.editorialQuote}”
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                <span className="font-semibold text-cyan-200">Tip de estilismo: </span>
                {activeProfile.stylingAdvice}
              </p>
            </div>

            {/* Recommended Live Available Models */}
            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-300">
                  Piezas disponibles para este look ({matchingJeans.length})
                </p>
                <button
                  type="button"
                  onClick={() => handleExploreFit(activeProfile.primaryFit)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:text-cyan-200 whitespace-nowrap shrink-0"
                >
                  <span>Filtrar {activeProfile.primaryFit} en catálogo</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {matchingJeans.length === 0 ? (
                <div className="rounded-2xl border border-white/12 bg-white/[0.02] p-5 text-sm text-slate-300">
                  Por el momento no hay inventario activo en este corte. Explora todos los modelos
                  disponibles en el catálogo principal.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {matchingJeans.map((jean) => (
                    <button
                      key={jean.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectJean(jean);
                      }}
                      className="group flex items-center gap-3.5 rounded-2xl border border-cyan-400/20 bg-white/[0.03] p-3 text-left transition-all hover:border-cyan-300/60 hover:bg-cyan-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                    >
                      <div className="h-20 w-16 overflow-hidden rounded-xl border border-white/10 bg-slate-950 shrink-0">
                        <DenimImage
                          src={jean.imageUrl}
                          alt={jean.name}
                          fitLabel={jean.fit}
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-cyan-300 truncate">{jean.fit}</p>
                        <p className="mt-0.5 text-sm font-semibold text-white truncate">
                          {jean.name}
                        </p>
                        <p className="mt-1 font-mono-tabular text-xs font-medium text-cyan-200">
                          ${jean.price.toFixed(2)} · Tallas {jean.sizes[0]}–
                          {jean.sizes[jean.sizes.length - 1]}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-cyan-400/15 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-xl border border-white/20 bg-white/[0.04] px-4 text-xs font-medium text-slate-200 transition-colors hover:border-white/35 hover:text-white whitespace-nowrap shrink-0"
              >
                Seguir explorando
              </button>
              <button
                type="button"
                onClick={() => handleExploreFit(activeProfile.primaryFit)}
                className="btn-cyan-glow inline-flex h-10 items-center gap-2 rounded-xl px-5 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <span>Ver corte {activeProfile.primaryFit}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
