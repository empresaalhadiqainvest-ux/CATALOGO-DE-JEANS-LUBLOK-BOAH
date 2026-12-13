import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface DenimImageProps {
  src: string;
  alt: string;
  fitLabel: string;
  className?: string;
  priority?: boolean;
}

export function DenimImage({
  src,
  alt,
  fitLabel,
  className = '',
  priority = false,
}: DenimImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-[#08223a] to-slate-950 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-cyan-400/35 bg-cyan-400/10 text-cyan-200">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="font-display text-xl font-semibold tracking-wide text-slate-100">
          Lublok Boah .C.A.
        </p>
        <p className="mt-1 text-xs tracking-wider text-slate-400">{fitLabel}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}
