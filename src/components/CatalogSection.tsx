import { Eye, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { DENIM_FITS, DENIM_SIZES, DenimFit, JeanProduct } from '../types/denim';
import { DenimImage } from './DenimImage';

interface CatalogSectionProps {
  jeans: JeanProduct[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedFit: DenimFit | 'Todos';
  onSelectFit: (fit: DenimFit | 'Todos') => void;
  selectedSize: string;
  onSelectSize: (size: string) => void;
  onSelectJean: (jean: JeanProduct) => void;
  onResetFilters: () => void;
  onOpenFashionHook: () => void;
}

export function CatalogSection({
  jeans,
  searchQuery,
  onSearchChange,
  selectedFit,
  onSelectFit,
  selectedSize,
  onSelectSize,
  onSelectJean,
  onResetFilters,
  onOpenFashionHook,
}: CatalogSectionProps) {
  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedFit !== 'Todos' || selectedSize !== 'Todas';

  return (
    <section
      id="catalogo"
      className="relative z-10 mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24"
    >
      {/* Filter & Search Toolbar */}
      <div className="glassy-surface mb-8 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-5">
          {/* Top row: heading + mobile search + fashion hook trigger */}
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Catálogo Digital
              </h2>
              <p className="mt-0.5 text-xs text-slate-300 sm:text-sm">
                <span className="font-mono-tabular font-medium text-white">{jeans.length}</span>{' '}
                {jeans.length === 1 ? 'modelo disponible' : 'modelos disponibles'} · Cortes curados
                para realzar cada paso
              </p>
            </div>

            {/* Mobile/tablet search input (always reachable) */}
            <div className="relative w-full md:hidden">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar modelo, corte o lavado..."
                aria-label="Buscar jeans en el catálogo"
                className="glassy-input w-full rounded-xl py-2.5 pl-10 pr-9 text-sm text-slate-100 placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenFashionHook}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-3.5 text-xs font-medium text-cyan-100 transition-all hover:border-cyan-300/65 hover:bg-cyan-400/20 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                <Sparkles className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span>Asesoría de estilo</span>
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/[0.06] px-3 text-xs font-medium text-slate-200 transition-colors hover:border-white/35 hover:text-white whitespace-nowrap shrink-0"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Limpiar filtros</span>
                </button>
              )}
            </div>
          </div>

          {/* Filter controls row: Cut/Style + Size */}
          <div className="flex flex-col gap-4 border-t border-cyan-400/18 pt-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Cut / Style segmented tabs */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por corte">
              <span className="mr-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                Corte:
              </span>
              <button
                type="button"
                onClick={() => onSelectFit('Todos')}
                className={`h-9 rounded-lg px-3 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  selectedFit === 'Todos'
                    ? 'bg-cyan-400 text-slate-950 shadow-[0_0_18px_-4px_rgba(34,211,238,0.65)]'
                    : 'bg-white/[0.05] text-slate-300 hover:bg-cyan-400/12 hover:text-white'
                }`}
              >
                Todos
              </button>
              {DENIM_FITS.map((fit) => (
                <button
                  key={fit}
                  type="button"
                  onClick={() => onSelectFit(fit)}
                  className={`h-9 rounded-lg px-3 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    selectedFit === fit
                      ? 'bg-cyan-400 text-slate-950 shadow-[0_0_18px_-4px_rgba(34,211,238,0.65)]'
                      : 'bg-white/[0.05] text-slate-300 hover:bg-cyan-400/12 hover:text-white'
                  }`}
                >
                  {fit}
                </button>
              ))}
            </div>

            {/* Size selector buttons */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por talla">
              <span className="mr-1.5 text-xs font-medium text-slate-300">Talla:</span>
              <button
                type="button"
                onClick={() => onSelectSize('Todas')}
                className={`h-9 rounded-lg px-2.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                  selectedSize === 'Todas'
                    ? 'border border-cyan-400/70 bg-cyan-400/20 text-cyan-50 shadow-[0_0_14px_-4px_rgba(34,211,238,0.5)]'
                    : 'border border-white/15 bg-white/[0.04] text-slate-300 hover:border-cyan-400/40 hover:text-white'
                }`}
              >
                Todas
              </button>
              {DENIM_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => onSelectSize(size)}
                  className={`font-mono-tabular h-9 min-w-[38px] rounded-lg px-2.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                    selectedSize === size
                      ? 'border border-cyan-400/70 bg-cyan-400/20 text-cyan-50 shadow-[0_0_14px_-4px_rgba(34,211,238,0.5)]'
                      : 'border border-white/15 bg-white/[0.04] text-slate-300 hover:border-cyan-400/40 hover:text-white'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {jeans.length === 0 ? (
        <div className="glassy-surface rounded-3xl px-6 py-16 text-center">
          <p className="font-display text-2xl font-semibold text-white">
            No encontramos modelos con esos filtros
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">
            Prueba otra combinación de corte, talla o término de búsqueda para explorar la colección
            disponible de Lublok Boah .C.A.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="btn-cyan-glow mt-6 inline-flex h-10 items-center rounded-xl px-5 text-xs font-semibold"
          >
            Mostrar todo el catálogo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {jeans.map((jean, index) => (
            <article
              key={jean.id}
              className="glassy-card group flex flex-col overflow-hidden rounded-2xl"
            >
              {/* 3:4 Studio Product Image */}
              <button
                type="button"
                onClick={() => onSelectJean(jean)}
                aria-label={`Ver detalle de ${jean.name}`}
                className="relative aspect-[3/4] w-full overflow-hidden bg-slate-950/70 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-300"
              >
                <DenimImage
                  src={jean.imageUrl}
                  alt={`${jean.name} — ${jean.fit} ${jean.wash}`}
                  fitLabel={jean.fit}
                  priority={index < 3}
                  className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#020612]/90 via-[#020612]/38 to-transparent" />
                <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-slate-200/90">
                  <span className="font-mono-tabular tracking-wider text-cyan-200/90">{jean.sku}</span>
                  <span>Disponible</span>
                </div>
              </button>

              {/* Card Body (Zero-Pill clean typographic hierarchy) */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <span className="font-medium text-cyan-300">{jean.fit}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{jean.wash}</span>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between gap-3">
                    <h3 className="text-base font-semibold leading-snug text-white sm:text-[17px]">
                      {jean.name}
                    </h3>
                    <p className="font-mono-tabular text-base font-semibold text-cyan-200 shrink-0">
                      ${jean.price.toFixed(2)}
                    </p>
                  </div>

                  <p className="mt-2.5 text-xs text-slate-300">
                    Tallas:{' '}
                    <span className="font-mono-tabular text-slate-100">
                      {jean.sizes.join(' · ')}
                    </span>
                  </p>
                </div>

                <div className="mt-5 border-t border-cyan-400/15 pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectJean(jean)}
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 text-xs font-semibold tracking-wide text-cyan-50 transition-all hover:border-cyan-300/70 hover:bg-cyan-400/20 hover:shadow-[0_0_20px_-6px_rgba(34,211,238,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                  >
                    <Eye className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                    <span>Ver detalle</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
