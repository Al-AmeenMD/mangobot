import type { Direction } from './engine';

export interface DirectionMeta {
  label: string;
  rotation: number;
  cardClass: string;
}

const DIRECTION_META: Record<Direction, DirectionMeta> = {
  U: {
    label: 'Up',
    rotation: 0,
    cardClass:
      'border-sky-600 bg-sky-100 text-sky-900 hover:bg-sky-200',
  },
  R: {
    label: 'Right',
    rotation: 90,
    cardClass:
      'border-teal-600 bg-teal-100 text-teal-950 hover:bg-teal-200',
  },
  D: {
    label: 'Down',
    rotation: 180,
    cardClass:
      'border-indigo-600 bg-indigo-100 text-indigo-950 hover:bg-indigo-200',
  },
  L: {
    label: 'Left',
    rotation: 270,
    cardClass:
      'border-orange-600 bg-orange-100 text-orange-950 hover:bg-orange-200',
  },
};

export interface DirectionCardProps {
  direction: Direction;
  onClick?: () => void;
  disabled?: boolean;
  highlighted?: boolean;
  bumped?: boolean;
  selected?: boolean;
  ariaLabel?: string;
  className?: string;
}

export function DirectionCard({
  direction,
  onClick,
  disabled = false,
  highlighted = false,
  bumped = false,
  selected = false,
  ariaLabel,
  className = '',
}: DirectionCardProps) {
  const meta = DIRECTION_META[direction];

  const stateClass = bumped
    ? 'ring-4 ring-amber-500 border-amber-700 bg-amber-200 text-amber-950 animate-robot-wobble'
    : highlighted
      ? 'ring-4 ring-yellow-400 scale-105 border-amber-600 bg-yellow-100 text-amber-950'
      : selected
        ? 'ring-4 ring-blue-500'
        : '';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel ?? meta.label}
      title={ariaLabel ?? meta.label}
      className={`inline-flex h-14 min-h-[56px] min-w-[56px] cursor-pointer items-center justify-center rounded-2xl border-2 border-b-4 shadow-sm transition-transform duration-150 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-y-0 ${meta.cardClass} ${stateClass} ${className}`.trim()}
    >
      <svg
        viewBox="0 0 36 36"
        className="h-9 w-9"
        style={{ transform: `rotate(${meta.rotation}deg)` }}
        aria-hidden="true"
      >
        <path
          d="M18 6 L29 18 H22 V30 H14 V18 H7 Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
