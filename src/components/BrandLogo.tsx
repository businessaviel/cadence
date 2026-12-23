interface BrandLogoProps {
  size?: 'md' | 'hero';
}

/**
 * Logo officiel Cadence (icône SVG + mot-symbole), garanti visible sans troncature
 * en mode navigateur et en mode PWA standalone.
 */
export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const isHero = size === 'hero';
  return (
    <span className="inline-flex items-center gap-2 shrink-0 whitespace-nowrap select-none">
      {!isHero && (
        <svg
          width="24"
          height="24"
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="w-6 h-6 shrink-0 rounded-[6px]"
        >
          <rect width="100" height="100" rx="22" fill="#0d1a2b" />
          <circle
            cx="50"
            cy="50"
            r="28"
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="11"
          />
          <path
            d="M 70.3 30.8 A 28 28 0 1 0 70.3 69.2"
            fill="none"
            stroke="#5eb3f6"
            strokeWidth="11"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span
        className={
          isHero
            ? 'text-[38px] min-[780px]:text-[48px] font-bold tracking-[-0.04em] leading-none text-[#f8fafc]'
            : 'text-[18px] font-bold tracking-[-0.02em] leading-none text-[#f8fafc]'
        }
      >
        Caden<span className="text-[#5eb3f6]">ce</span>
      </span>
    </span>
  );
}
