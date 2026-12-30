import { useState } from 'react';
import { DirectionCard, type Direction } from '../robot';

type EditTarget =
  | { kind: 'replace'; index: number }
  | { kind: 'insert'; index: number }
  | null;

const PICKER_ORDER: readonly Direction[] = ['L', 'U', 'D', 'R'];

const DIRECTION_LABELS: Record<Direction, string> = {
  L: 'Left',
  U: 'Up',
  D: 'Down',
  R: 'Right',
};

export interface EditablePlanProps {
  cards: readonly Direction[];
  onChange: (nextCards: Direction[]) => void;
  disabled?: boolean;
  activeCardIndex?: number | null;
  bumpedCardIndex?: number | null;
}

export function EditablePlan({
  cards,
  onChange,
  disabled = false,
  activeCardIndex = null,
  bumpedCardIndex = null,
}: EditablePlanProps) {
  const [target, setTarget] = useState<EditTarget>(null);

  const activeTarget = disabled ? null : target;

  const handleSelectDirection = (dir: Direction) => {
    if (!activeTarget || disabled) return;

    if (activeTarget.kind === 'replace') {
      const next = [...cards];
      next[activeTarget.index] = dir;
      onChange(next);
    } else {
      const next = [
        ...cards.slice(0, activeTarget.index),
        dir,
        ...cards.slice(activeTarget.index),
      ];
      onChange(next);
    }

    setTarget(null);
  };

  const handleRemove = () => {
    if (!activeTarget || activeTarget.kind !== 'replace' || disabled) return;
    onChange(cards.filter((_, i) => i !== activeTarget.index));
    setTarget(null);
  };

  const toggleInsert = (index: number) => {
    if (disabled) return;
    setTarget((prev) =>
      prev && prev.kind === 'insert' && prev.index === index
        ? null
        : { kind: 'insert', index },
    );
  };

  const toggleReplace = (index: number) => {
    if (disabled) return;
    setTarget((prev) =>
      prev && prev.kind === 'replace' && prev.index === index
        ? null
        : { kind: 'replace', index },
    );
  };

  return (
    <div className="flex w-full flex-col gap-2">
      {/* Editable card strip with + insert buttons at both ends and between cards */}
      <div
        role="list"
        aria-label="Robot plan"
        className="flex flex-wrap items-center justify-center gap-1 rounded-2xl border-2 border-emerald-300 bg-white/90 p-2"
      >
        <button
          type="button"
          onClick={() => toggleInsert(0)}
          disabled={disabled}
          aria-label="Insert card at start"
          title="Insert card"
          className={`flex h-12 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 text-lg font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
            activeTarget?.kind === 'insert' && activeTarget.index === 0
              ? 'border-emerald-700 bg-emerald-200 text-emerald-950'
              : 'border-dashed border-emerald-400 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
          }`}
        >
          +
        </button>

        {cards.map((dir, index) => (
          <div key={index} role="listitem" className="flex items-center gap-1">
            <DirectionCard
              direction={dir}
              onClick={() => toggleReplace(index)}
              disabled={disabled}
              highlighted={activeCardIndex === index}
              bumped={bumpedCardIndex === index}
              selected={
                activeTarget?.kind === 'replace' && activeTarget.index === index
              }
              ariaLabel={`Edit step ${index + 1}, ${DIRECTION_LABELS[dir]}`}
              className="w-14"
            />
            <button
              type="button"
              onClick={() => toggleInsert(index + 1)}
              disabled={disabled}
              aria-label={`Insert card after step ${index + 1}`}
              title="Insert card"
              className={`flex h-12 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 text-lg font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                activeTarget?.kind === 'insert' &&
                activeTarget.index === index + 1
                  ? 'border-emerald-700 bg-emerald-200 text-emerald-950'
                  : 'border-dashed border-emerald-400 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`}
            >
              +
            </button>
          </div>
        ))}
      </div>

      {/* Inline picker when editing or inserting a card */}
      {activeTarget && (
        <div
          role="group"
          aria-label={
            activeTarget.kind === 'replace'
              ? 'Change or remove card'
              : 'Insert an arrow card'
          }
          className="animate-gentle-pop flex flex-col gap-2 rounded-2xl border-2 border-emerald-500 bg-emerald-100 p-2.5 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-emerald-950">
              {activeTarget.kind === 'replace'
                ? `Step ${activeTarget.index + 1}: change or remove`
                : 'Pick a card to add'}
            </span>
            <button
              type="button"
              onClick={() => setTarget(null)}
              aria-label="Close picker"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border-2 border-emerald-400 bg-white text-sm font-extrabold text-emerald-900 hover:bg-emerald-50"
            >
              ✕
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {PICKER_ORDER.map((dir) => (
              <DirectionCard
                key={dir}
                direction={dir}
                onClick={() => handleSelectDirection(dir)}
                ariaLabel={
                  activeTarget.kind === 'replace'
                    ? `Change to ${DIRECTION_LABELS[dir]}`
                    : `Insert ${DIRECTION_LABELS[dir]}`
                }
                className="w-14"
              />
            ))}

            {activeTarget.kind === 'replace' && (
              <button
                type="button"
                onClick={handleRemove}
                aria-label="Remove this card"
                title="Remove card"
                className="inline-flex h-14 w-14 min-h-[56px] min-w-[56px] cursor-pointer items-center justify-center rounded-2xl border-2 border-b-4 border-slate-500 bg-white text-slate-800 shadow-sm transition-transform duration-150 hover:bg-slate-100 active:translate-y-0.5"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-7 w-7"
                  aria-hidden="true"
                >
                  <path
                    d="M4 7 H20 M9 7 V4 H15 V7 M6 7 L7 20 H17 L18 7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
