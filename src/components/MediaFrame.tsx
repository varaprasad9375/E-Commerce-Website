import { Gem } from 'lucide-react';
import { useState } from 'react';
import { isSafeMediaUrl } from '../utils/format.ts';

interface MediaFrameProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export function MediaFrame({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  priority = false,
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = src && isSafeMediaUrl(src) ? src : '';

  if (!safeSrc || failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#F1ECE2] via-[#E8DFD1] to-[#DDD2C0] flex flex-col items-center justify-center p-6 text-center ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gem className="w-7 h-7 text-[#9A7434]/70 mb-2" strokeWidth={1.3} />
        <span className="font-serif text-base text-[#4A433B] leading-snug max-w-[18ch]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F1ECE2] ${aspectClass} ${className}`}>
      <img
        src={safeSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}
