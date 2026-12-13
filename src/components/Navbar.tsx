import { Pause, Search, ShieldCheck, Sparkles, SunMedium, X } from 'lucide-react';
import { RainMode } from '../types/denim';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  rainMode: RainMode;
  onCycleRainMode: () => void;
  onOpenAdmin: () => void;
  isAdminAuthenticated: boolean;
}

export function Navbar({
  searchQuery,
  onSearchChange,
  rainMode,
  onCycleRainMode,
  onOpenAdmin,
  isAdminAuthenticated,
}: NavbarProps) {
  const rainConfig: Record<RainMode, { label: string; title: string; Icon: typeof Sparkles }> = {
    normal: {
      label: 'Pasarela 3D',
      title: 'Luz de pasarela 3D activa — clic para modo suave',
      Icon: Sparkles,
    },
    subtle: {
      label: 'Luz suave',
      title: 'Luz de pasarela suave — clic para pausar efecto',
      Icon: SunMedium,
    },
    paused: {
      label: 'Pausada',
      title: 'Luz de pasarela pausada — clic para reanudar',
      Icon: Pause,
    },
  };

  const { label: rainLabel, title: rainTitle, Icon: RainIcon } = rainConfig[rainMode];

  return (
    <header className="sticky top-0 z-30 glassy-bar">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        {/* Brand Zone */}
        <a
          href="#inicio"
          className="group flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 rounded-xl px-1"
        >
          <img
            src="./assets/aistudio/Gemini_Generated_Image_djmlf8djmlf8djml_6d0b370d.jpeg"
            alt="Logo Lublok Boah .C.A."
            className="h-10 w-10 rounded-xl border border-cyan-400/40 object-cover shadow-[0_0_16px_-4px_rgba(34,211,238,0.45)] transition-transform duration-200 group-hover:scale-105 shrink-0"
          />
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-xl font-bold tracking-[0.08em] sm:text-2xl">
              <span className="corporate-wordmark">LUBLÓK BOAH</span>{' '}
              <span className="font-semibold text-cyan-200/90">.C.A.</span>
            </span>
            <span className="hidden text-xs text-cyan-400/60 sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="hidden font-mono-tabular text-xs tracking-wider text-cyan-200/85 sm:inline">
              RIF J-501179077
            </span>
          </div>
        </a>

        {/* Search Zone (Desktop) */}
        <div className="hidden flex-1 max-w-md md:block">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-300/70"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar modelo, corte o lavado..."
              aria-label="Buscar jeans en el catálogo"
              className="glassy-input w-full rounded-xl py-2 pl-10 pr-9 text-sm text-slate-100 placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-cyan-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Actions Zone */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onCycleRainMode}
            title={rainTitle}
            aria-label={rainTitle}
            className="flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-xs font-medium text-slate-200 transition-all hover:border-cyan-400/45 hover:bg-cyan-400/10 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
          >
            <RainIcon className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            <span className="hidden sm:inline">{rainLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="flex h-10 items-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-400/15 px-4 text-xs font-semibold tracking-wide text-cyan-50 shadow-[0_0_20px_-6px_rgba(34,211,238,0.55)] transition-all hover:border-cyan-300/80 hover:bg-cyan-400/25 hover:shadow-[0_0_24px_-4px_rgba(34,211,238,0.72)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <ShieldCheck className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            <span>{isAdminAuthenticated ? 'Panel Admin' : 'Admin'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
