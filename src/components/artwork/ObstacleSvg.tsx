export interface ObstacleSvgProps {
  className?: string;
  label?: string;
}

export function ObstacleSvg({
  className = 'h-14 w-14',
  label,
}: ObstacleSvgProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {/* Ground shadow */}
      <ellipse cx="50" cy="84" rx="34" ry="7" fill="#cbd5e1" />

      {/* Main boulder */}
      <path
        d="M16 78 C14 54, 24 30, 48 26 C72 22, 86 44, 84 78 C84 82, 16 82, 16 78 Z"
        fill="#94a3b8"
        stroke="#475569"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* Lighter rock highlight */}
      <path
        d="M28 54 C30 40, 40 34, 52 34 C44 40, 38 48, 36 58 Z"
        fill="#cbd5e1"
      />

      {/* Rock texture lines */}
      <path
        d="M54 58 L66 54 M44 68 L60 68"
        stroke="#475569"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Small mossy tuft on top */}
      <path
        d="M38 28 Q44 16 50 26 Q56 17 62 28 Z"
        fill="#4ade80"
        stroke="#15803d"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
