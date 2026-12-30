import { useEffect, useRef, useState } from 'react';
import {
  Celebration,
  LargeButton,
  MuteButton,
  SpeakerButton,
} from '../../components/ui';
import { SPEECH } from '../../content/speech';
import { useApp } from '../../context/useApp';
import {
  ALL_PATTERN_SHAPES,
  checkRepeatAnswer,
  REPEAT_MAX_TIMES,
  REPEAT_MIN_TIMES,
  REPEAT_UNIT_SLOTS,
  SHAPE_LABELS,
  type PatternShape,
  type RepeatPatternLevel,
} from './engine';
import { PatternShapeSvg, PatternShapeTile } from './PatternShapeTile';

const BUILD_STEP_MS = 400;

export interface PatternPartyPartBProps {
  level: RepeatPatternLevel;
  hasNextLevel: boolean;
  onBackToLevels: () => void;
  onNextLevel: () => void;
}

export function PatternPartyPartB({
  level,
  hasNextLevel,
  onBackToLevels,
  onNextLevel,
}: PatternPartyPartBProps) {
  const { muted, toggleMute, speak, playTone, completeLevel } = useApp();

  const [unit, setUnit] = useState<PatternShape[]>([]);
  const [times, setTimes] = useState<number>(2);
  const [builtItems, setBuiltItems] = useState<PatternShape[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [activeUnitIndex, setActiveUnitIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'none' | 'mismatch' | 'need-two'>(
    'none',
  );
  const [hasWon, setHasWon] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  const schedule = (fn: () => void, delayMs: number) => {
    const id = window.setTimeout(fn, delayMs);
    timersRef.current.push(id);
  };

  const editingDisabled = isRunning || hasWon;

  const handleAddShape = (shape: PatternShape) => {
    if (editingDisabled || unit.length >= REPEAT_UNIT_SLOTS) return;
    playTone(shape, { userInitiated: true });
    setFeedback('none');
    setBuiltItems([]);
    setUnit((prev) => [...prev, shape]);
  };

  const handleRemoveShape = (index: number) => {
    if (editingDisabled) return;
    setFeedback('none');
    setBuiltItems([]);
    setUnit((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClear = () => {
    if (editingDisabled || unit.length === 0) return;
    setFeedback('none');
    setBuiltItems([]);
    setUnit([]);
  };

  const handleMinus = () => {
    if (editingDisabled || times <= REPEAT_MIN_TIMES) return;
    setFeedback('none');
    setBuiltItems([]);
    setTimes((prev) => Math.max(REPEAT_MIN_TIMES, prev - 1));
  };

  const handlePlus = () => {
    if (editingDisabled || times >= REPEAT_MAX_TIMES) return;
    setFeedback('none');
    setBuiltItems([]);
    setTimes((prev) => Math.min(REPEAT_MAX_TIMES, prev + 1));
  };

  const handleGo = () => {
    if (editingDisabled || unit.length === 0) return;

    clearTimers();
    setIsRunning(true);
    setFeedback('none');
    setBuiltItems([]);
    setActiveUnitIndex(null);

    const check = checkRepeatAnswer(level.target, unit, times);
    const expanded = check.expanded;

    const buildAt = (index: number) => {
      const shape = expanded[index];
      if (!shape) {
        setActiveUnitIndex(null);
        setIsRunning(false);
        if (check.passed) {
          completeLevel('pattern-party', level.id);
          setHasWon(true);
          playTone('win');
          void speak('pattern-party-win');
        } else if (check.reason === 'too-few-repeats') {
          setFeedback('need-two');
          playTone('bump');
          void speak('pattern-party-try-again');
        } else {
          setFeedback('mismatch');
          playTone('bump');
          void speak('pattern-party-try-again');
        }
        return;
      }

      const unitIdx = index % unit.length;
      setActiveUnitIndex(unitIdx);
      setBuiltItems((prev) => [...prev, shape]);
      playTone(shape);
      schedule(() => buildAt(index + 1), BUILD_STEP_MS);
    };

    schedule(() => buildAt(0), 120);
  };

  return (
    <div className="flex min-h-screen flex-col bg-sky-50 px-2 py-2 sm:px-4 sm:py-3">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LargeButton
            variant="neutral"
            onClick={onBackToLevels}
            className="px-3 text-base"
            aria-label="Back to levels"
          >
            ← Levels
          </LargeButton>
          <span className="rounded-xl bg-sky-200 px-3 py-1.5 text-base font-extrabold text-sky-950">
            Level {level.id}
          </span>
        </div>
        <MuteButton muted={muted} onToggle={toggleMute} />
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-3 py-2">
        {/* Instruction */}
        <div className="flex items-center justify-center gap-2 text-center">
          <SpeakerButton
            onClick={() =>
              void speak('pattern-party-repeat', { userInitiated: true })
            }
            label={`Read aloud: ${SPEECH['pattern-party-repeat']}`}
          />
          <h1 className="text-lg font-extrabold text-sky-950 sm:text-xl">
            {SPEECH['pattern-party-repeat']}
          </h1>
        </div>

        {/* Target pattern */}
        <section
          aria-label="Target pattern"
          className="flex w-full max-w-2xl flex-wrap items-center justify-center gap-1.5 rounded-3xl border-4 border-sky-300 bg-white p-2.5 shadow-sm sm:gap-2 sm:p-3"
        >
          {level.target.map((shape, index) => (
            <PatternShapeTile key={index} shape={shape} size="sm" />
          ))}
        </section>

        {/* Built output preview while/after running */}
        {builtItems.length > 0 && (
          <section
            aria-label="Your pattern"
            className={`flex w-full max-w-2xl flex-wrap items-center justify-center gap-1.5 rounded-2xl border-2 p-2 sm:gap-2 ${
              feedback === 'none'
                ? 'border-amber-300 bg-amber-50'
                : 'border-amber-500 bg-amber-100'
            }`}
          >
            {builtItems.map((shape, index) => (
              <PatternShapeTile
                key={index}
                shape={shape}
                size="sm"
                highlighted={isRunning && index === builtItems.length - 1}
              />
            ))}
          </section>
        )}

        {/* Friendly nudge message */}
        {feedback !== 'none' && (
          <p
            role="status"
            className="rounded-2xl border-2 border-amber-400 bg-amber-100 px-4 py-1.5 text-center text-base font-extrabold text-amber-950"
          >
            {feedback === 'need-two'
              ? 'Try repeating at least 2 times.'
              : 'Almost! Have another try.'}
          </p>
        )}

        {/* Scratch-style C-shaped repeat block */}
        <section
          aria-label="Repeat block"
          className="w-full max-w-md overflow-hidden rounded-3xl shadow-md"
        >
          {/* Top bar: repeat [ - ] count [ + ] */}
          <div className="flex items-center justify-between gap-2 rounded-t-3xl border-2 border-b-0 border-amber-600 bg-amber-400 px-3 py-2">
            <span className="text-lg font-extrabold text-amber-950">
              repeat
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleMinus}
                disabled={editingDisabled || times <= REPEAT_MIN_TIMES}
                aria-label="Decrease repeat count"
                className="flex h-14 w-14 min-h-[56px] min-w-[56px] cursor-pointer items-center justify-center rounded-2xl border-2 border-b-4 border-amber-700 bg-white text-2xl font-extrabold text-amber-950 shadow-sm active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                −
              </button>
              <span
                aria-live="polite"
                aria-label={`Repeat ${times} times`}
                className="flex h-14 min-w-[44px] items-center justify-center rounded-2xl border-2 border-amber-600 bg-amber-50 px-3 text-2xl font-extrabold text-amber-950"
              >
                {times}
              </span>
              <button
                type="button"
                onClick={handlePlus}
                disabled={editingDisabled || times >= REPEAT_MAX_TIMES}
                aria-label="Increase repeat count"
                className="flex h-14 w-14 min-h-[56px] min-w-[56px] cursor-pointer items-center justify-center rounded-2xl border-2 border-b-4 border-amber-700 bg-white text-2xl font-extrabold text-amber-950 shadow-sm active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                +
              </button>
            </div>
          </div>

          {/* Middle C-block mouth with 4 unit slots */}
          <div className="flex border-x-2 border-amber-600 bg-amber-400">
            <div className="w-4 shrink-0 bg-amber-400" aria-hidden="true" />
            <div
              role="list"
              aria-label="Repeat slots"
              className="flex flex-1 flex-wrap items-center justify-center gap-2 rounded-l-2xl border-y-2 border-l-2 border-amber-600 bg-amber-50 p-2"
            >
              {Array.from({ length: REPEAT_UNIT_SLOTS }, (_, index) => {
                const shape = unit[index];
                if (shape) {
                  return (
                    <div key={index} role="listitem">
                      <button
                        type="button"
                        onClick={() => handleRemoveShape(index)}
                        disabled={editingDisabled}
                        aria-label={`Remove ${SHAPE_LABELS[shape]} from slot ${index + 1}`}
                        className={`flex h-14 w-14 min-h-[56px] min-w-[56px] cursor-pointer items-center justify-center rounded-2xl border-2 border-b-4 border-sky-300 bg-white shadow-sm transition-transform duration-150 active:translate-y-0.5 disabled:cursor-not-allowed ${
                          activeUnitIndex === index
                            ? 'scale-105 ring-4 ring-yellow-400 border-amber-500 bg-yellow-50'
                            : ''
                        }`.trim()}
                      >
                        <PatternShapeSvg shape={shape} className="h-10 w-10" />
                      </button>
                    </div>
                  );
                }

                return (
                  <div
                    key={index}
                    role="listitem"
                    aria-label={`Empty repeat slot ${index + 1}`}
                    className="flex h-14 w-14 min-h-[56px] min-w-[56px] items-center justify-center rounded-2xl border-2 border-dashed border-amber-300 bg-white/70 text-sm font-extrabold text-amber-400"
                  >
                    {index + 1}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom bar of the C-block */}
          <div className="flex items-center justify-end rounded-b-3xl border-2 border-t-0 border-amber-600 bg-amber-400 px-4 py-1.5">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-amber-950"
              aria-hidden="true"
            >
              <path
                d="M17 1 A8 8 0 1 1 9 4 M9 4 L5 4 M9 4 L9 8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                transform="translate(0, 4)"
              />
            </svg>
          </div>
        </section>

        {/* Shape palette */}
        <section
          aria-label="Shapes to add"
          className="grid w-full max-w-md grid-cols-4 gap-2"
        >
          {ALL_PATTERN_SHAPES.map((shape) => (
            <button
              key={shape}
              type="button"
              onClick={() => handleAddShape(shape)}
              disabled={editingDisabled || unit.length >= REPEAT_UNIT_SLOTS}
              aria-label={`Add ${SHAPE_LABELS[shape]}`}
              className="flex h-14 min-h-[56px] min-w-[56px] cursor-pointer items-center justify-center rounded-2xl border-2 border-b-4 border-sky-400 bg-white shadow-sm transition-transform duration-150 hover:bg-sky-100 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PatternShapeSvg shape={shape} className="h-10 w-10" />
            </button>
          ))}
        </section>

        {/* Go & Clear controls */}
        <div className="flex w-full max-w-md items-center gap-2">
          <LargeButton
            variant="primary"
            onClick={handleGo}
            disabled={editingDisabled || unit.length === 0}
            className="flex-1 text-xl"
            aria-label="Go"
          >
            <span aria-hidden="true">▶</span>
            <span>Go</span>
          </LargeButton>

          <LargeButton
            variant="neutral"
            onClick={handleClear}
            disabled={editingDisabled || unit.length === 0}
            className="px-4 text-base"
            aria-label="Clear repeat block"
          >
            Clear
          </LargeButton>
        </div>
      </main>

      {hasWon && (
        <Celebration
          message="Well done!"
          hasNextLevel={hasNextLevel}
          onNext={hasNextLevel ? onNextLevel : onBackToLevels}
        />
      )}
    </div>
  );
}
