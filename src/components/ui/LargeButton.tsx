import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type LargeButtonVariant =
  | 'primary'
  | 'secondary'
  | 'neutral'
  | 'amber';

export interface LargeButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: LargeButtonVariant;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<LargeButtonVariant, string> = {
  primary:
    'bg-emerald-500 border-emerald-700 text-white hover:bg-emerald-600 active:bg-emerald-600',
  secondary:
    'bg-sky-500 border-sky-700 text-white hover:bg-sky-600 active:bg-sky-600',
  amber:
    'bg-amber-400 border-amber-600 text-amber-950 hover:bg-amber-500 active:bg-amber-500',
  neutral:
    'bg-white border-slate-300 text-slate-900 hover:bg-slate-50 active:bg-slate-100',
};

export function LargeButton({
  variant = 'neutral',
  className = '',
  type = 'button',
  disabled,
  children,
  ...rest
}: LargeButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex min-h-[56px] min-w-[56px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-b-4 px-5 py-3 text-lg font-extrabold shadow-sm transition-transform duration-150 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0 ${VARIANT_CLASSES[variant]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}
