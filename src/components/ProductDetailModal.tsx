import { useEffect, useState } from 'react';
import { Check, Copy, Mail, Phone, ShoppingBag, X } from 'lucide-react';
import { JeanProduct } from '../types/denim';
import { DenimImage } from './DenimImage';

interface ProductDetailModalProps {
  jean: JeanProduct | null;
  onClose: () => void;
}

export function ProductDetailModal({ jean, onClose }: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [orderRequested, setOrderRequested] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (jean) {
      setSelectedSize(jean.sizes[0] ?? '');
      setOrderRequested(false);
      setCopied(false);
    }
  }, [jean]);

  useEffect(() => {
    if (!jean) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [jean, onClose]);

  if (!jean) return null;

  const inquiryText = `Hola Lublok Boah .C.A., deseo consultar disponibilidad y pedido del modelo "${jean.name}" (${jean.sku} · ${jean.fit}), lavado ${jean.wash}, talla ${selectedSize || 'por confirmar'}, precio ref. $${jean.price.toFixed(2)} USD.`;

  const handleCopyInquiry = async () => {
    try {
      await navigator.clipboard.writeText(inquiryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-jean-title"
      onClick={onClose}
    >
      <div
        className="glassy-modal glassy-scroll relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle del producto"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-slate-950/60 text-slate-200 transition-colors hover:border-white/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Studio Image */}
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-950 md:col-span-5 md:aspect-auto md:min-h-[500px]">
            <DenimImage
              src={jean.imageUrl}
              alt={`${jean.name} — ${jean.fit}`}
              fitLabel={jean.fit}
              className="h-full w-full object-cover object-top"
            />
          </div>

          {/* Right Purchase & Spec Module */}
          <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
            <div>
              <p className="text-xs font-medium tracking-wider text-cyan-300">
                <span className="font-mono-tabular">{jean.sku}</span> · {jean.fit} · {jean.wash}
              </p>

              <h2
                id="modal-jean-title"
                className="font-display mt-2 text-3xl font-semibold leading-tight text-white sm:text-4xl"
              >
                {jean.name}
              </h2>

              <p className="font-mono-tabular mt-3 text-2xl font-semibold text-cyan-200">
                ${jean.price.toFixed(2)} <span className="text-xs font-normal text-slate-400">USD</span>
              </p>

              <p className="mt-5 text-sm leading-relaxed text-slate-300">{jean.description}</p>

              {/* Size Selector */}
              <div className="mt-6 border-t border-cyan-400/18 pt-5">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-medium">Selecciona tu talla</span>
                  <span className="font-mono-tabular text-cyan-300">
                    Seleccionada: {selectedSize || '—'}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {jean.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setOrderRequested(false);
                      }}
                      className={`font-mono-tabular h-10 min-w-[46px] rounded-xl px-3.5 text-sm font-semibold transition-all ${
                        selectedSize === size
                          ? 'bg-cyan-400 text-slate-950 shadow-[0_0_18px_-4px_rgba(34,211,238,0.65)]'
                          : 'border border-white/20 bg-white/[0.05] text-slate-200 hover:border-cyan-400/45 hover:bg-cyan-400/10'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Direct Order / Contact Block */}
            <div className="mt-8 border-t border-cyan-400/18 pt-6">
              {!orderRequested ? (
                <button
                  type="button"
                  onClick={() => setOrderRequested(true)}
                  className="btn-cyan-glow flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>Solicitar pedido · Talla {selectedSize}</span>
                </button>
              ) : (
                <div className="rounded-2xl border border-cyan-400/35 bg-cyan-400/10 p-4 shadow-[0_0_24px_-10px_rgba(34,211,238,0.3)]">
                  <p className="text-sm font-semibold text-white">
                    Solicitud lista — {jean.name} (Talla {selectedSize})
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Envía tu orden directamente a atención comercial de Lublok Boah .C.A. (RIF
                    J-501179077):
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleCopyInquiry}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-white/[0.08] px-3 text-xs font-medium text-white transition-colors hover:bg-cyan-400/15"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                          <span>Mensaje copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                          <span>Copiar detalle</span>
                        </>
                      )}
                    </button>

                    <a
                      href={`mailto:empresaalhadiqainvest@gmail.com?subject=${encodeURIComponent(
                        `Pedido Lublok Boah .C.A. - ${jean.sku} (Talla ${selectedSize})`
                      )}&body=${encodeURIComponent(inquiryText)}`}
                      className="btn-cyan-glow inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Enviar por correo</span>
                    </a>

                    <a
                      href="tel:04220273766"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/25 bg-white/[0.06] px-3 text-xs font-medium text-slate-100 transition-colors hover:border-cyan-400/45 hover:bg-cyan-400/10"
                    >
                      <Phone className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                      <span>0422-0273766</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
