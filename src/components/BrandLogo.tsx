interface BrandLogoProps {
  compact?: boolean;
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <div className="flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width={compact ? 26 : 30}
        height={compact ? 26 : 30}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="9"
          fill="#0B0B0E"
          stroke="#E11D2E"
          strokeWidth="2"
        />
        <path
          d="M18 7.5L26.5 27H22.2L18 16.4L13.8 27H9.5L18 7.5Z"
          fill="#F4F4F5"
        />
        <path d="M13.2 21.8H22.8L21.5 24.8H14.5L13.2 21.8Z" fill="#E11D2E" />
        <circle cx="18" cy="12.2" r="1.4" fill="#E11D2E" />
      </svg>
      <span
        className={`font-display font-bold tracking-tight text-white ${
          compact ? 'text-[15px]' : 'text-[17px]'
        }`}
      >
        ALIAN <span className="text-[#E11D2E]">ULTRA</span>
      </span>
    </div>
  );
}
