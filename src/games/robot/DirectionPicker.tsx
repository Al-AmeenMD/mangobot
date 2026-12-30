import { DirectionCard } from './DirectionCard';
import type { Direction } from './engine';

export interface DirectionPickerProps {
  onPick: (direction: Direction) => void;
  disabled?: boolean;
  className?: string;
}

const PICKER_ORDER: readonly Direction[] = ['L', 'U', 'D', 'R'];

const PICKER_LABELS: Record<Direction, string> = {
  L: 'Add Left',
  U: 'Add Up',
  D: 'Add Down',
  R: 'Add Right',
};

export function DirectionPicker({
  onPick,
  disabled = false,
  className = '',
}: DirectionPickerProps) {
  return (
    <div
      role="group"
      aria-label="Arrow cards"
      className={`grid grid-cols-4 gap-2 ${className}`.trim()}
    >
      {PICKER_ORDER.map((dir) => (
        <DirectionCard
          key={dir}
          direction={dir}
          onClick={() => onPick(dir)}
          disabled={disabled}
          ariaLabel={PICKER_LABELS[dir]}
          className="w-full"
        />
      ))}
    </div>
  );
}
