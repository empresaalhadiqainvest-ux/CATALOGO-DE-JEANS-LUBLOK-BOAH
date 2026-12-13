import { ArrowDownRight, Sparkles } from 'lucide-react';
import { JeanProduct } from '../types/denim';
import { DenimImage } from './DenimImage';

interface HeroSectionProps {
  availableCount: number;
  featuredJean?: JeanProduct;
  onSelectFeatured: (jean: JeanProduct) => void;
  onOpenFashionHook: () => void;
}

export function HeroSection({
  availableCount,
  featuredJean,
  onSelectFeatured,
  onOpenFashionHook,
}: HeroSectionProps) {
  return (
    <section id="inicio" className="relative z-10 mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6 sm:pt-12 lg:px-8 lg:pt-14 lg:pb-14">
      <div className="glassy-surface relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
        {/* Subtle volumetric cyan corner sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl"
        />

        {/* Centered Corporate Brand Emblem, Lettering & Company Data */}
        <div className="relative mb-8 flex flex-col items-center border-b border-cyan-400/20 pb-7 text-center">
          <img
            src="./assets/aistudio/Gemini_Generated_Image_djmlf8djmlf8djml_6d0b370d.jpeg"
            alt="Emblema oficial Lublok Boah .C.A. Denim Jeans"
            className="h-20 w-20 rounded-2xl border border-cyan-400/45 object-cover shadow-[0_0_28px_-6px_rgba(34,211,238,0.55)] sm:h-24 sm:w-24"
          />

          <div className="mt-4 flex flex-col items-center">
            <h2 className="font-display text-3xl font-bold tracking-[0.12em] sm:text-4xl lg:text-[2.65rem]">
              <span className="corporate-wordmark">LUBLÓK BOAH</span>{' '}
              <span className="font-semibold tracking-[0.16em] text-cyan-200/95">.C.A.</span>
            </h2>

            <div className="mt-2.5 flex w-full max-w-md items-center justify-center gap-3">
              <span className="corporate-rule-left flex-1" aria-hidden="true" />
              <span className="corporate-subline text-[11px] font-semibold text-amber-200/95 sm:text-xs whitespace-nowrap">
                Denim Jeans · Fabricantes al Mayor
              </span>
              <span className="corporate-rule-right flex-1" aria-hidden="true" />
            </div>
          </div>

          <p className="mt-3 text-xs font-medium tracking-[0.08em] text-cyan-200/90 sm:text-[13px]">
            <span className="font-mono-tabular">RIF J-501179077</span>
            <span className="mx-2 text-cyan-400/50" aria-hidden="true">·</span>
            <span>Colección Femenina</span>
            <span className="mx-2 text-cyan-400/50" aria-hidden="true">·</span>
            <span>Calle la Providencia</span>
            <span className="mx-2 text-cyan-400/50" aria-hidden="true">·</span>
            <span>
              Tlf:{' '}
              <a
                href="tel:04220273766"
                className="font-mono-tabular text-white transition-colors hover:text-cyan-200"
              >
                0422-0273766
              </a>
            </span>
          </p>
        </div>

        <div className="relative grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Copy Column */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <h1
                className="font-display text-4xl font-semibold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[3.55rem]"
                style={{ textWrap: 'balance' }}
              >
                No sigues la tendencia: caminas la pasarela en tu propio denim.
              </h1>

              {/* Editorial Fashion Hook Dialogue */}
              <div className="mt-5 max-w-xl rounded-2xl border border-cyan-400/20 bg-white/[0.03] px-4 py-3.5 sm:px-5">
                <p className="text-sm font-medium leading-relaxed text-cyan-100 sm:text-[15px]">
                  “Un jean extraordinario no solo viste tu silueta: transforma cómo entras a cada
                  lugar.”
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  Sarga de algodón seleccionada, tiro anatómico que realza tu postura y lavados de
                  atelier diseñados para perdurar temporada tras temporada.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="#catalogo"
                  className="btn-cyan-glow inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap shrink-0"
                >
                  <span>Explorar catálogo</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onOpenFashionHook}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-400/10 px-5 text-sm font-medium text-cyan-50 transition-all hover:border-cyan-300/65 hover:bg-cyan-400/20 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <Sparkles className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                  <span>¿Qué silueta va contigo?</span>
                </button>
              </div>
            </div>

            {/* Clean unboxed editorial summary strip */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-cyan-400/20 pt-6">
              <div>
                <p className="font-mono-tabular text-xl font-semibold text-cyan-300 sm:text-2xl">
                  {availableCount}
                </p>
                <p className="mt-0.5 text-xs text-slate-300">Modelos activos</p>
              </div>
              <div>
                <p className="font-mono-tabular text-xl font-semibold text-white sm:text-2xl">
                  26–36
                </p>
                <p className="mt-0.5 text-xs text-slate-300">Tallas disponibles</p>
              </div>
              <div>
                <p className="font-mono-tabular text-xl font-semibold text-white sm:text-2xl">
                  6
                </p>
                <p className="mt-0.5 text-xs text-slate-300">Cortes de autor</p>
              </div>
            </div>
          </div>

          {/* Editorial Lookbook Spotlight */}
          <div className="lg:col-span-5">
            {featuredJean ? (
              <button
                type="button"
                onClick={() => onSelectFeatured(featuredJean)}
                className="group relative block h-full min-h-[340px] w-full overflow-hidden rounded-2xl border border-cyan-400/35 shadow-[0_0_32px_-12px_rgba(34,211,238,0.35)] text-left transition-all duration-200 hover:border-cyan-300/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                <DenimImage
                  src={featuredJean.imageUrl}
                  alt={`${featuredJean.name} — ${featuredJean.fit}`}
                  fitLabel={featuredJean.fit}
                  priority
                  className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03] lg:h-full"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020612]/92 via-[#020612]/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <p className="text-xs tracking-wider text-cyan-300">
                    {featuredJean.fit} · {featuredJean.wash}
                  </p>
                  <div className="mt-1 flex items-baseline justify-between gap-4">
                    <h2 className="font-display text-2xl font-semibold text-white">
                      {featuredJean.name}
                    </h2>
                    <span className="font-mono-tabular text-base font-semibold text-cyan-200 shrink-0">
                      ${featuredJean.price.toFixed(2)}
                    </span>
                  </div>
                </div>
              </button>
            ) : (
              <div className="flex h-full min-h-[320px] items-center justify-center rounded-2xl border border-cyan-400/20 bg-white/[0.03] p-8 text-center">
                <div>
                  <p className="font-display text-2xl font-semibold text-white">
                    Lublok Boah .C.A.
                  </p>
                  <p className="mt-2 text-sm text-slate-300">
                    Nueva cápsula en preparación desde el panel de inventario.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
