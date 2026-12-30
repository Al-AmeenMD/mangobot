export interface MangoTreeSvgProps {
  className?: string;
  label?: string;
}

export function MangoTreeSvg({
  className = 'h-14 w-14',
  label,
}: MangoTreeSvgProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {/* Soft ground patch */}
      <ellipse cx="50" cy="88" rx="28" ry="6" fill="#bbf7d0" />

      {/* Trunk */}
      <path
        d="M42 86 L44 54 H56 L58 86 Z"
        fill="#92400e"
        stroke="#78350f"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Lush leafy canopy */}
      <circle
        cx="50"
        cy="34"
        r="24"
        fill="#16a34a"
        stroke="#15803d"
        strokeWidth="2.5"
      />
      <circle
        cx="31"
        cy="45"
        r="17"
        fill="#22c55e"
        stroke="#15803d"
        strokeWidth="2.5"
      />
      <circle
        cx="69"
        cy="45"
        r="17"
        fill="#22c55e"
        stroke="#15803d"
        strokeWidth="2.5"
      />
      <circle cx="50" cy="44" r="19" fill="#22c55e" />

      {/* Three bright mangoes */}
      <g transform="rotate(-12 36 42)">
        <ellipse
          cx="36"
          cy="42"
          rx="6.5"
          ry="8.5"
          fill="#facc15"
          stroke="#d97706"
          strokeWidth="2"
        />
        <ellipse cx="34" cy="39" rx="2" ry="3" fill="#fef9c3" opacity="0.8" />
      </g>
      <g transform="rotate(14 64 44)">
        <ellipse
          cx="64"
          cy="44"
          rx="6.5"
          ry="8.5"
          fill="#fb923c"
          stroke="#c2410c"
          strokeWidth="2"
        />
        <ellipse cx="62" cy="41" rx="2" ry="3" fill="#ffedd5" opacity="0.8" />
      </g>
      <g transform="rotate(5 50 28)">
        <ellipse
          cx="50"
          cy="28"
          rx="6"
          ry="8"
          fill="#fbbf24"
          stroke="#b45309"
          strokeWidth="2"
        />
      </g>
    </svg>
  );
}
