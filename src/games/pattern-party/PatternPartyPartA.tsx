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
  checkNextAnswer,
  fillPatternGap,
  type NextPatternLevel,
  type PatternShape,
} from './engine';
import {
  PatternShapeSvg,
  PatternShapeTile,
  SHAPE_LABELS,
} from './PatternShapeTile';

const PLAYBACK_STEP_MS = 450;

export interface PatternPartyPartAProps {
  level: NextPatternLevel;
  hasNextLevel: boolean;
  onBackToLevels: () => void;
  onNextLevel: () => void;
}

export function PatternPartyPartA({
  level,
  hasNextLevel,
  onBackToLevels,
  onNextLevel,
}: PatternPartyPartAProps) {
  const { muted, toggleMute, speak, playTone, completeLevel } = useApp();

  const [selectedAnswer, setSelectedAnswer] = useState<PatternShape | null>(
    null,
  );
  const [wigglingChoice, setWigglingChoice] = useState<PatternShape | null>(
    null,
  );
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [isPlayingBack, setIsPlayingBack] = useState(false);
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

  const handleChoose = (choice: PatternShape) => {
    if (isPlayingBack || hasWon) return;

    playTone(choice, { userInitiated: true });

    if (!checkNextAnswer(level, choice)) {
      setWigglingChoice(choice);
      void speak('pattern-party-try-again');
      schedule(() => {
        setWigglingChoice((prev) => (prev === choice ? null : prev));
      }, 500);
      return;
    }

    // Correct choice: fill the gap and play the entire pattern aloud.
    const completed = fillPatternGap(level.pattern, choice);
    setSelectedAnswer(choice);
    setIsPlayingBack(true);

    const playAt = (index: number) => {
      const shape = completed[index];
      if (!shape) {
        setPlayingIndex(null);
        setIsPlayingBack(false);
        completeLevel('pattern-party', level.id);
        setHasWon(true);
        playTone('win');
        void speak('pattern-party-win');
        return;
      }

      setPlayingIndex(index);
      playTone(shape);
      schedule(() => playAt(index + 1), PLAYBACK_STEP_MS);
    };

    schedule(() => playAt(0), 250);
  };

  return (
    <div className="flex min-h-screen flex-col bg-sky-50 px-3 py-3 sm:px-6 sm:py-4">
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

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-6 py-4">
        {/* Instruction */}
        <div className="flex items-center justify-center gap-3 text-center">
          <SpeakerButton
            onClick={() =>
              void speak('pattern-party-next', { userInitiated: true })
            }
            label={`Read aloud: ${SPEECH['pattern-party-next']}`}
          />
          <h1 className="text-xl font-extrabold text-sky-950 sm:text-2xl">
            {SPEECH['pattern-party-next']}
          </h1>
        </div>

        {/* Pattern row */}
        <section
          aria-label="Pattern"
          className="flex flex-wrap items-center justify-center gap-2 rounded-3xl border-4 border-sky-300 bg-white p-3 shadow-sm sm:gap-3 sm:p-5"
        >
          {level.pattern.map((token, index) => {
            const displayShape =
              token === '?' && selectedAnswer ? selectedAnswer : token;
            return (
              <PatternShapeTile
                key={index}
                shape={displayShape}
                highlighted={playingIndex === index}
                size="md"
              />
            );
          })}
        </section>

        {/* Choices */}
        <section
          aria-label="Shape choices"
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
        >
          {level.choices.map((choice) => {
            const isWiggling = wigglingChoice === choice;
            return (
              <button
                key={choice}
                type="button"
                disabled={isPlayingBack || hasWon}
                onClick={() => handleChoose(choice)}
                aria-label={SHAPE_LABELS[choice]}
                className={`flex h-20 w-20 min-h-[64px] min-w-[64px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-b-4 border-sky-400 bg-white shadow-sm transition-transform duration-150 hover:bg-sky-100 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isWiggling ? 'animate-robot-wobble border-amber-500 bg-amber-50' : ''
                }`.trim()}
              >
                <PatternShapeSvg shape={choice} className="h-12 w-12" />
              </button>
            );
          })}
        </section>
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
