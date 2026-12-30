export interface SpeakerButtonProps {
  onClick: () => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function SpeakerButton({
  onClick,
  label = 'Read aloud',
  disabled = false,
  className = '',
}: SpeakerButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`inline-flex h-14 w-14 min-h-[56px] min-w-[56px] shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 border-b-4 border-sky-600 bg-sky-100 text-sky-900 shadow-sm transition-transform duration-150 hover:bg-sky-200 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 ${className}`.trim()}
    >
      <svg
        viewBox="0 0 32 32"
        className="h-8 w-8"
        aria-hidden="true"
      >
        <path
          d="M5 12 H11 L18 6 V26 L11 20 H5 Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M22 11.5 C24.2 13.7, 24.2 18.3, 22 20.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M25.5 8.5 C29.2 12.5, 29.2 19.5, 25.5 23.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
