import { RobotSvg } from '../artwork/RobotSvg';
import { LargeButton } from './LargeButton';

export interface CelebrationProps {
  message?: string;
  extraSparkle?: boolean;
  hasNextLevel: boolean;
  onNext: () => void;
}

export function Celebration({
  message = 'Well done!',
  extraSparkle = false,
  hasNextLevel,
  onNext,
}: CelebrationProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
    >
      <div className="animate-gentle-pop flex w-full max-w-sm flex-col items-center rounded-3xl border-4 border-amber-400 bg-amber-50 p-6 text-center shadow-xl">
        {/* Sparkles row */}
        <div
          className="animate-sparkle-float mb-2 flex items-center justify-center gap-3"
          aria-hidden="true"
        >
          <svg viewBox="0 0 32 32" className="h-8 w-8 text-amber-400">
            <polygon
              points="16,2 20,12 30,12 22,18 25,29 16,22 7,29 10,18 2,12 12,12"
              fill="currentColor"
              stroke="#b45309"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <RobotSvg mood="happy" className="h-24 w-24" />
          <svg viewBox="0 0 32 32" className="h-8 w-8 text-amber-400">
            <polygon
              points="16,2 20,12 30,12 22,18 25,29 16,22 7,29 10,18 2,12 12,12"
              fill="currentColor"
              stroke="#b45309"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h2
          id="celebration-heading"
          className="text-3xl font-extrabold text-amber-950"
        >
          {message}
        </h2>

        {extraSparkle && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border-2 border-amber-400 bg-yellow-100 px-3 py-1 text-base font-extrabold text-amber-900">
            <span aria-hidden="true">✦</span>
            <span>Super short path!</span>
          </p>
        )}

        <div className="mt-5 w-full">
          <LargeButton
            variant="primary"
            onClick={onNext}
            className="w-full text-xl"
            autoFocus
          >
            {hasNextLevel ? 'Next →' : 'All Levels →'}
          </LargeButton>
        </div>
      </div>
    </div>
  );
}
