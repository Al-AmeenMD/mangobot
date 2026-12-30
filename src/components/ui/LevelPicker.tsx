export interface LevelItem {
  id: number;
  unlocked: boolean;
  completed: boolean;
  sparkle?: boolean;
}

export interface LevelPickerProps {
  levels: LevelItem[];
  onSelect: (levelId: number) => void;
  accent?: 'amber' | 'sky' | 'emerald';
}

const ACCENT_UNLOCKED: Record<'amber' | 'sky' | 'emerald', string> = {
  amber: 'border-amber-500 bg-amber-100 text-amber-950 hover:bg-amber-200',
  sky: 'border-sky-500 bg-sky-100 text-sky-950 hover:bg-sky-200',
  emerald:
    'border-emerald-500 bg-emerald-100 text-emerald-950 hover:bg-emerald-200',
};

export function LevelPicker({
  levels,
  onSelect,
  accent = 'amber',
}: LevelPickerProps) {
  return (
    <div
      role="list"
      aria-label="Levels"
      className="grid grid-cols-2 gap-3 sm:grid-cols-5"
    >
      {levels.map((level) => {
        const statusText = level.completed
          ? level.sparkle
            ? 'completed with extra sparkle'
            : 'completed'
          : level.unlocked
            ? 'unlocked'
            : 'locked';

        return (
          <div key={level.id} role="listitem">
            <button
              type="button"
              disabled={!level.unlocked}
              onClick={() => onSelect(level.id)}
              aria-label={`Level ${level.id}, ${statusText}`}
              className={`relative flex h-20 w-full min-h-[64px] min-w-[64px] flex-col items-center justify-center rounded-2xl border-2 border-b-4 p-2 font-extrabold shadow-sm transition-transform duration-150 ${
                level.completed
                  ? 'cursor-pointer border-emerald-600 bg-emerald-100 text-emerald-950 hover:bg-emerald-200 active:translate-y-0.5'
                  : level.unlocked
                    ? `cursor-pointer active:translate-y-0.5 ${ACCENT_UNLOCKED[accent]}`
                    : 'cursor-not-allowed border-slate-300 bg-slate-100 text-slate-500'
              }`}
            >
              <span className="text-2xl leading-none">{level.id}</span>

              <span className="mt-1.5 flex items-center gap-1" aria-hidden="true">
                {level.completed ? (
                  <>
                    <svg viewBox="0 0 24 24" className="h-5 w-5 text-emerald-700">
                      <path
                        d="M5 13 L10 18 L19 7"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {level.sparkle && (
                      <svg viewBox="0 0 24 24" className="h-5 w-5 text-amber-500">
                        <polygon
                          points="12,2 15,9 22,9 16.5,13.5 18.5,21 12,16.5 5.5,21 7.5,13.5 2,9 9,9"
                          fill="currentColor"
                          stroke="#b45309"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </>
                ) : level.unlocked ? (
                  <svg viewBox="0 0 24 24" className="h-4 w-4 opacity-80">
                    <polygon points="7,5 19,12 7,19" fill="currentColor" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-500">
                    <rect
                      x="5"
                      y="11"
                      width="14"
                      height="10"
                      rx="2.5"
                      fill="currentColor"
                    />
                    <path
                      d="M8 11 V8 A4 4 0 0 1 16 8 V11"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
