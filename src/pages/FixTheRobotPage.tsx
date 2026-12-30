import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Celebration,
  LargeButton,
  LevelPicker,
  MuteButton,
  SpeakerButton,
} from '../components/ui';
import { SPEECH } from '../content/speech';
import { useApp } from '../context/useApp';
import { EditablePlan } from '../games/fix-the-robot/EditablePlan';
import {
  FIX_THE_ROBOT_LEVELS,
  HINT_SPEECH_KEYS,
  shouldShowHint,
  type FixTheRobotLevel,
} from '../games/fix-the-robot/levels';
import {
  parseDirections,
  parseGrid,
  RobotGrid,
  useRobotRunner,
  type Direction,
} from '../games/robot';
import { getLevelItems } from '../lib/progress';

interface FixTheRobotGameProps {
  level: FixTheRobotLevel;
  hasNextLevel: boolean;
  onBackToLevels: () => void;
  onNextLevel: () => void;
}

function FixTheRobotGame({
  level,
  hasNextLevel,
  onBackToLevels,
  onNextLevel,
}: FixTheRobotGameProps) {
  const { muted, toggleMute, speak, playTone, completeLevel } = useApp();
  const parsedGrid = useMemo(() => parseGrid(level.grid), [level.grid]);
  const initialPlan = useMemo(() => parseDirections(level.plan), [level.plan]);

  const [cards, setCards] = useState<Direction[]>(initialPlan);
  const [failedRuns, setFailedRuns] = useState(0);

  const hintKey = HINT_SPEECH_KEYS[level.bug];
  const hintVisible = shouldShowHint(level.id, failedRuns);

  const runner = useRobotRunner(parsedGrid, {
    onBump: () => {
      playTone('bump');
    },
    onFail: () => {
      setFailedRuns((prev) => {
        const nextCount = prev + 1;
        if (nextCount === 2 && level.id >= 7) {
          void speak(hintKey);
        } else {
          void speak('robot-path-try-again');
        }
        return nextCount;
      });
    },
    onWin: () => {
      completeLevel('fix-the-robot', level.id);
      playTone('win');
      void speak('fix-robot-win');
    },
  });

  const editingDisabled = runner.isRunning || runner.hasWon;

  const handlePlanChange = (nextCards: Direction[]) => {
    if (editingDisabled) return;
    runner.clearFeedback();
    setCards(nextCards);
  };

  const handleGo = () => {
    if (editingDisabled || cards.length === 0) return;
    runner.run(cards);
  };

  const handleStartAgain = () => {
    if (runner.isRunning) return;
    runner.reset();
    setCards(initialPlan);
  };

  return (
    <div className="flex min-h-screen flex-col bg-emerald-50 px-2 py-2 sm:px-4 sm:py-3">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LargeButton
            variant="neutral"
            onClick={onBackToLevels}
            className="px-3 text-base"
            aria-label="Back to levels"
          >
            ← Levels
          </LargeButton>
          <span className="rounded-xl bg-emerald-200 px-3 py-1.5 text-base font-extrabold text-emerald-950">
            Level {level.id}
          </span>
        </div>

        <div className="hidden items-center gap-2 landscape:flex lg:flex">
          <SpeakerButton
            onClick={() =>
              void speak('fix-robot-intro', { userInitiated: true })
            }
            label={`Read aloud: ${SPEECH['fix-robot-intro']}`}
          />
          <p className="text-base font-bold text-emerald-950">
            {SPEECH['fix-robot-intro']}
          </p>
        </div>

        <MuteButton muted={muted} onToggle={toggleMute} />
      </header>

      <div className="mx-auto mt-1.5 flex w-full max-w-5xl items-center justify-center gap-2 landscape:hidden lg:hidden">
        <SpeakerButton
          onClick={() =>
            void speak('fix-robot-intro', { userInitiated: true })
          }
          label={`Read aloud: ${SPEECH['fix-robot-intro']}`}
        />
        <p className="text-base font-bold text-emerald-950">
          {SPEECH['fix-robot-intro']}
        </p>
      </div>

      <main className="mx-auto mt-2 flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-2 landscape:flex-row landscape:items-center landscape:gap-5 lg:flex-row lg:items-center lg:gap-8">
        <section
          aria-label="Game board"
          className="flex shrink-0 items-center justify-center"
        >
          <RobotGrid
            grid={parsedGrid}
            robotPosition={runner.robotPosition}
            robotMood={runner.robotMood}
            className="h-[196px] w-[196px] sm:h-[260px] sm:w-[260px] landscape:h-[220px] landscape:w-[220px] lg:h-[320px] lg:w-[320px]"
          />
        </section>

        <section
          aria-label="Robot plan and controls"
          className="flex w-full max-w-md flex-col gap-2"
        >
          {hintVisible && (
            <div
              role="status"
              aria-label="Hint"
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-amber-400 bg-amber-100 px-3 py-1.5 text-center"
            >
              <SpeakerButton
                onClick={() => void speak(hintKey, { userInitiated: true })}
                label={`Read hint: ${SPEECH[hintKey]}`}
              />
              <p className="text-base font-extrabold text-amber-950">
                {SPEECH[hintKey]}
              </p>
            </div>
          )}

          <EditablePlan
            cards={cards}
            onChange={handlePlanChange}
            disabled={editingDisabled}
            activeCardIndex={runner.activeCardIndex}
            bumpedCardIndex={runner.bumpedCardIndex}
          />

          <div className="flex items-center gap-2">
            <LargeButton
              variant="primary"
              onClick={handleGo}
              disabled={editingDisabled || cards.length === 0}
              className="flex-1 text-xl"
              aria-label="Go"
            >
              <span aria-hidden="true">▶</span>
              <span>Go</span>
            </LargeButton>

            <LargeButton
              variant="amber"
              onClick={handleStartAgain}
              disabled={runner.isRunning}
              className="px-4 text-base"
              aria-label="Start Again"
            >
              Start Again
            </LargeButton>
          </div>
        </section>
      </main>

      {runner.hasWon && (
        <Celebration
          message="Well done!"
          hasNextLevel={hasNextLevel}
          onNext={hasNextLevel ? onNextLevel : onBackToLevels}
        />
      )}
    </div>
  );
}

export function FixTheRobotPage() {
  const { progress, muted, toggleMute, speak } = useApp();
  const [selectedLevelId, setSelectedLevelId] = useState<number | null>(null);

  const selectedLevel =
    selectedLevelId !== null
      ? FIX_THE_ROBOT_LEVELS.find((l) => l.id === selectedLevelId) ?? null
      : null;

  if (selectedLevel) {
    const nextLevel = FIX_THE_ROBOT_LEVELS.find(
      (l) => l.id === selectedLevel.id + 1,
    );

    return (
      <FixTheRobotGame
        key={selectedLevel.id}
        level={selectedLevel}
        hasNextLevel={Boolean(nextLevel)}
        onBackToLevels={() => setSelectedLevelId(null)}
        onNextLevel={() => {
          if (nextLevel) {
            setSelectedLevelId(nextLevel.id);
          } else {
            setSelectedLevelId(null);
          }
        }}
      />
    );
  }

  const levelItems = getLevelItems(progress, 'fix-the-robot');

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col bg-emerald-50 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-2xl border-2 border-b-4 border-emerald-400 bg-white px-4 text-lg font-extrabold text-emerald-950 transition-transform active:translate-y-0.5"
          >
            ← Home
          </Link>
          <h1 className="text-2xl font-extrabold text-emerald-950 sm:text-3xl">
            Fix the Robot
          </h1>
        </div>
        <MuteButton muted={muted} onToggle={toggleMute} />
      </header>

      <div className="mt-5 flex items-center justify-center gap-3">
        <SpeakerButton
          onClick={() =>
            void speak('fix-robot-levels', { userInitiated: true })
          }
          label={`Read aloud: ${SPEECH['fix-robot-levels']}`}
        />
        <p className="text-lg font-bold text-emerald-950 sm:text-xl">
          {SPEECH['fix-robot-levels']}
        </p>
      </div>

      <section aria-label="Choose a level" className="mt-6">
        <LevelPicker
          levels={levelItems}
          onSelect={(id) => setSelectedLevelId(id)}
          accent="emerald"
        />
      </section>
    </main>
  );
}
