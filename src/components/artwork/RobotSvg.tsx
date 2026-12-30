export type RobotMood = 'idle' | 'happy' | 'puzzled' | 'bump';

export interface RobotSvgProps {
  mood?: RobotMood;
  className?: string;
  label?: string;
}

export function RobotSvg({
  mood = 'idle',
  className = 'h-14 w-14',
  label,
}: RobotSvgProps) {
  const isPuzzled = mood === 'puzzled' || mood === 'bump';
  const isHappy = mood === 'happy';
  const wobbleClass = mood === 'bump' ? 'animate-robot-wobble' : '';

  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} ${wobbleClass}`.trim()}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {/* Leaf antenna */}
      <line
        x1="50"
        y1="14"
        x2="50"
        y2="26"
        stroke="#92400e"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <ellipse
        cx="58"
        cy="13"
        rx="10"
        ry="5.5"
        transform="rotate(-22 58 13)"
        fill="#22c55e"
        stroke="#15803d"
        strokeWidth="2.5"
      />

      {/* Side ears / bolts */}
      <rect
        x="11"
        y="46"
        width="9"
        height="16"
        rx="4"
        fill="#fb923c"
        stroke="#b45309"
        strokeWidth="2.5"
      />
      <rect
        x="80"
        y="46"
        width="9"
        height="16"
        rx="4"
        fill="#fb923c"
        stroke="#b45309"
        strokeWidth="2.5"
      />

      {/* Mango-inspired rounded robot body */}
      <rect
        x="19"
        y="25"
        width="62"
        height="56"
        rx="22"
        fill="#fbbf24"
        stroke="#b45309"
        strokeWidth="3.5"
      />

      {/* Faceplate */}
      <rect
        x="28"
        y="35"
        width="44"
        height="34"
        rx="12"
        fill="#fffbeb"
        stroke="#d97706"
        strokeWidth="2.5"
      />

      {/* Eyes */}
      {isHappy ? (
        <>
          <path
            d="M35 49 Q40 42 45 49"
            fill="none"
            stroke="#1e293b"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M55 49 Q60 42 65 49"
            fill="none"
            stroke="#1e293b"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Rosy cheeks */}
          <circle cx="34" cy="56" r="3.5" fill="#fb7185" opacity="0.7" />
          <circle cx="66" cy="56" r="3.5" fill="#fb7185" opacity="0.7" />
        </>
      ) : isPuzzled ? (
        <>
          {/* Uneven curious eyes */}
          <circle cx="40" cy="49" r="4" fill="#1e293b" />
          <circle cx="60" cy="47" r="5.5" fill="#1e293b" />
          <circle cx="61.5" cy="45.5" r="1.6" fill="#ffffff" />
          {/* Tilted eyebrows */}
          <line
            x1="34"
            y1="42"
            x2="45"
            y2="43"
            stroke="#92400e"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line
            x1="55"
            y1="39"
            x2="66"
            y2="37"
            stroke="#92400e"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="40" cy="48" r="4.5" fill="#1e293b" />
          <circle cx="60" cy="48" r="4.5" fill="#1e293b" />
          <circle cx="41.5" cy="46.5" r="1.5" fill="#ffffff" />
          <circle cx="61.5" cy="46.5" r="1.5" fill="#ffffff" />
        </>
      )}

      {/* Mouth */}
      {isPuzzled ? (
        <path
          d="M42 60 Q46 57 50 60 T58 60"
          fill="none"
          stroke="#1e293b"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ) : isHappy ? (
        <path
          d="M39 56 Q50 68 61 56"
          fill="none"
          stroke="#1e293b"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M41 58 Q50 65 59 58"
          fill="none"
          stroke="#1e293b"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}

      {/* Feet / wheels */}
      <rect
        x="30"
        y="80"
        width="14"
        height="10"
        rx="5"
        fill="#475569"
        stroke="#1e293b"
        strokeWidth="2.5"
      />
      <rect
        x="56"
        y="80"
        width="14"
        height="10"
        rx="5"
        fill="#475569"
        stroke="#1e293b"
        strokeWidth="2.5"
      />

      {/* Gentle question mark badge when puzzled */}
      {isPuzzled && (
        <g>
          <circle
            cx="84"
            cy="22"
            r="12"
            fill="#fef08a"
            stroke="#ca8a04"
            strokeWidth="2.5"
          />
          <text
            x="84"
            y="27"
            textAnchor="middle"
            fill="#854d0e"
            fontSize="16"
            fontWeight="800"
          >
            ?
          </text>
        </g>
      )}
    </svg>
  );
}
