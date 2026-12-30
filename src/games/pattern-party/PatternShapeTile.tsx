import type { PatternShape } from './engine';

export const SHAPE_LABELS: Record<PatternShape, string> = {
  red: 'Red circle',
  blue: 'Blue square',
  star: 'Yellow star',
  green: 'Green triangle',
};

export interface PatternShapeSvgProps {
  shape: PatternShape;
  className?: string;
}

export function PatternShapeSvg({
  shape,
  className = 'h-10 w-10',
}: PatternShapeSvgProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {shape === 'red' && (
        <circle
          cx="32"
          cy="32"
          r="22"
          fill="#ef4444"
          stroke="#b91c1c"
          strokeWidth="4"
        />
      )}
      {shape === 'blue' && (
        <rect
          x="11"
          y="11"
          width="42"
          height="42"
          rx="8"
          fill="#3b82f6"
          stroke="#1d4ed8"
          strokeWidth="4"
        />
      )}
      {shape === 'star' && (
        <polygon
          points="32,7 39,23 56,24 43,35 47,52 32,43 17,52 21,35 8,24 25,23"
          fill="#facc15"
          stroke="#b45309"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      )}
      {shape === 'green' && (
        <polygon
          points="32,10 54,50 10,50"
          fill="#22c55e"
          stroke="#15803d"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export interface PatternShapeTileProps {
  shape: PatternShape | '?';
  highlighted?: boolean;
  wiggling?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-12 w-12 rounded-xl',
  md: 'h-14 w-14 min-h-[56px] min-w-[56px] rounded-2xl',
  lg: 'h-16 w-16 min-h-[64px] min-w-[64px] rounded-2xl',
};

const SVG_SIZE_CLASSES = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
};

export function PatternShapeTile({
  shape,
  highlighted = false,
  wiggling = false,
  size = 'md',
  className = '',
}: PatternShapeTileProps) {
  const isGap = shape === '?';
  const stateClass = wiggling
    ? 'animate-robot-wobble'
    : highlighted
      ? 'ring-4 ring-amber-400 scale-110 bg-yellow-50 border-amber-500'
      : '';

  return (
    <div
      aria-label={isGap ? 'Missing shape' : SHAPE_LABELS[shape]}
      className={`flex shrink-0 items-center justify-center border-2 shadow-sm transition-transform duration-150 ${
        SIZE_CLASSES[size]
      } ${
        isGap
          ? 'border-dashed border-sky-500 bg-sky-100 text-2xl font-extrabold text-sky-800'
          : 'border-sky-200 bg-white'
      } ${stateClass} ${className}`.trim()}
    >
      {isGap ? (
        <span aria-hidden="true">?</span>
      ) : (
        <PatternShapeSvg shape={shape} className={SVG_SIZE_CLASSES[size]} />
      )}
    </div>
  );
}
