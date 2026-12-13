export function Footer() {
  return (
    <footer className="relative z-10 border-t border-cyan-400/20 bg-[#020612]/80 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-4 py-9 text-center sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-3">
          <img
            src="./assets/aistudio/Gemini_Generated_Image_djmlf8djmlf8djml_6d0b370d.jpeg"
            alt="Logo Lublok Boah .C.A."
            className="h-14 w-14 rounded-xl border border-cyan-400/40 object-cover shadow-[0_0_20px_-6px_rgba(34,211,238,0.5)] shrink-0"
          />
          <div>
            <p className="font-display text-2xl font-bold tracking-[0.12em]">
              <span className="corporate-wordmark">LUBLÓK BOAH</span>{' '}
              <span className="font-semibold text-cyan-200/95">.C.A.</span>
            </p>
            <div className="mx-auto mt-1.5 flex max-w-xs items-center justify-center gap-2.5">
              <span className="corporate-rule-left flex-1" aria-hidden="true" />
              <span className="corporate-subline text-[10px] font-semibold text-amber-200/90 whitespace-nowrap">
                Denim Jeans
              </span>
              <span className="corporate-rule-right flex-1" aria-hidden="true" />
            </div>
            <p className="mt-2 text-xs tracking-wide text-slate-300">
              RIF: <span className="font-mono-tabular text-cyan-200/95">J-501179077</span> · Moda y
              Denim Femenino · Calle la Providencia
            </p>
          </div>
        </div>

        <div className="w-full max-w-xl border-t border-cyan-400/15 pt-4 text-xs leading-relaxed text-slate-400">
          <p>
            Desarrollado por{' '}
            <span className="font-medium text-slate-200">Carlos Smith Zambrano González</span>
          </p>
          <p className="mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <span>
              Tlf:{' '}
              <a
                href="tel:04220273766"
                className="font-mono-tabular text-slate-300 transition-colors hover:text-white"
              >
                0422-0273766
              </a>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              E-mail:{' '}
              <a
                href="mailto:empresaalhadiqainvest@gmail.com"
                className="text-slate-300 transition-colors hover:text-white"
              >
                empresaalhadiqainvest@gmail.com
              </a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
