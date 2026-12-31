interface BrandLogoProps {
  compact?: boolean;
  showSubtitle?: boolean;
  onClick?: () => void;
}

export function BrandLogo({compact = false, showSubtitle = false, onClick}: BrandLogoProps) {
  const inner = (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Custom Institutional Moroccan Academic Emblem */}
      <svg
        width={compact ? 30 : 36}
        height={compact ? 30 : 36}
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="10" fill="#1E3A5F" />
        {/* Pointed Moroccan arch silhouette */}
        <path
          d="M20 6C15.5 9.5 11.5 13 11.5 18.5V31.5H28.5V18.5C28.5 13 24.5 9.5 20 6Z"
          stroke="#FBF9F5"
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />
        {/* Open monograph pages */}
        <path
          d="M9.5 14.5C13.2 13.4 16.9 14 20 15.8C23.1 14 26.8 13.4 30.5 14.5V27.5C26.8 26.4 23.1 27 20 28.8C16.9 27 13.2 26.4 9.5 27.5V14.5Z"
          fill="#FBF9F5"
        />
        <line x1="20" y1="15.8" x2="20" y2="28.8" stroke="#1E3A5F" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M12.5 18.5H17M12.5 21.8H17M12.5 24.6H16" stroke="#1E3A5F" strokeOpacity="0.38" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M23 18.5H27.5M23 21.8H27.5" stroke="#1E3A5F" strokeOpacity="0.38" strokeWidth="1.2" strokeLinecap="round" />
        {/* Terracotta academic ribbon bookmark */}
        <path d="M23.5 12.2H27V21.5L25.25 19.9L23.5 21.5V12.2Z" fill="#9A3412" />
      </svg>

      <span className="flex flex-col leading-none text-left">
        <span
          className={`font-display font-semibold tracking-[-0.02em] text-[#1E3A5F] whitespace-nowrap ${
            compact ? 'text-[17px]' : 'text-[20px]'
          }`}
        >
          Biblio<span className="text-[#9A3412]">Bac</span>
        </span>
        {showSubtitle && (
          <span className="mt-0.5 text-[10px] font-medium tracking-[0.06em] uppercase text-[#574F46] whitespace-nowrap">
            1ère Bac · Maroc
          </span>
        )}
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="focus-visible:outline-offset-4 rounded-lg">
        {inner}
      </button>
    );
  }
  return inner;
}
