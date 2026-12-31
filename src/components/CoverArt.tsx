import {useState} from 'react';
import {BookOpen} from 'lucide-react';

interface CoverArtProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  accentColor?: string;
  className?: string;
  imgClassName?: string;
}

export function CoverArt({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  accentColor = '#1E3A5F',
  className = '',
  imgClassName = 'w-full h-full object-cover',
}: CoverArtProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden ${className}`}
        style={{
          background: `linear-gradient(155deg, ${accentColor} 0%, #152A46 100%)`,
          color: '#FBF9F5',
        }}
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-4 border border-[#FBF9F5]/20 pointer-events-none"
          aria-hidden="true"
        />
        <BookOpen className="w-8 h-8 mb-3 opacity-80" strokeWidth={1.5} />
        <p className="font-display text-lg font-medium leading-snug">{fallbackTitle}</p>
        {fallbackSubtitle && (
          <p className="mt-1.5 text-xs opacity-75 font-serif">{fallbackSubtitle}</p>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#EBE3D7] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={imgClassName}
      />
    </div>
  );
}
