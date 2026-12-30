export interface MuteButtonProps {
  muted: boolean;
  onToggle: () => void;
  className?: string;
}

export function MuteButton({
  muted,
  onToggle,
  className = '',
}: MuteButtonProps) {
  const label = muted ? 'Turn sound on' : 'Mute sound';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={muted}
      aria-label={label}
      title={label}
      className={`inline-flex h-14 w-14 min-h-[56px] min-w-[56px] shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 border-b-4 shadow-sm transition-transform duration-150 active:translate-y-0.5 ${
        muted
          ? 'border-slate-500 bg-slate-200 text-slate-800 hover:bg-slate-300'
          : 'border-amber-500 bg-amber-100 text-amber-950 hover:bg-amber-200'
      } ${className}`.trim()}
    >
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <path
          d="M4 12 H10 L17 6 V26 L10 20 H4 Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {muted ? (
          <>
            <line
              x1="21"
              y1="11"
              x2="29"
              y2="21"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="29"
              y1="11"
              x2="21"
              y2="21"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <path
              d="M21 12 C23 14, 23 18, 21 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M24.5 8.5 C28 12.5, 28 19.5, 24.5 23.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </button>
  );
}
