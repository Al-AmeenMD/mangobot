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
import {
  DirectionCard,
  DirectionPicker,
  parseGrid,
  RobotGrid,
  useRobotRunner,
  type Direction,
} from '../games/robot';
import {
  getSlotCount,
  ROBOT_PATH_LEVELS,
  type RobotPathLevel,
} from '../games/robot-path/levels';
import { getLevelItems } from '../lib/progress';

interface RobotPathGameProps {
  level: RobotPathLevel;
  hasNextLevel: boolean;
  onBackToLevels: () => void;
  onNextLevel: () => void;
}

function RobotPathGame({
  level,
  hasNextLevel,
  onBackToLevels,
  onNextLevel,
}: RobotPathGameProps) {
  const { muted, toggleMute, speak, playTone, completeLevel } = useApp();
  const parsedGrid = useMemo(() => parseGrid(level.grid), [level.grid]);
  const slotCount = getSlotCount(level);

  const [cards, setCards] = useState<Direction[]>([]);
  const [earnedSparkle, setEarnedSparkle] = useState(false);

  const runner = useRobotRunner(parsedGrid, {
    onBump: () => {
      playTone('bump');
    },
    onFail: () => {
      void speak('robot-path-try-again');
    },
    onWin: (result) => {
      const isShortest = result.steps.length === level.best;
      setEarnedSparkle(isShortest);
      completeLevel('robot-path', level.id, { sparkle: isShortest });
      playTone('win');
      void speak('robot-path-win');
    },
  });

  const editingDisabled = runner.isRunning || runner.hasWon;

  const handleAddCard = (dir: Direction) => {
    if (editingDisabled || cards.length >= slotCount) return;
    runner.clearFeedback();
    setCards((prev) => [...prev, dir]);
  };

  const handleRemoveCard = (index: number) => {
    if (editingDisabled) return;
    runner.clearFeedback();
    setCards((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUndo = () => {
    if (editingDisabled || cards.length === 0) return;
    runner.clearFeedback();
    setCards((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (editingDisabled || cards.length === 0) return;
    runner.clearFeedback();
    setCards([]);
  };

  const handleGo = () => {
    if (editingDisabled || cards.length === 0) return;
    runner.run(cards);
  };

  return (
    <div className="flex min-h-screen flex-col bg-amber-50 px-2 py-2 sm:px-4 sm:py-3">
      {/* Header bar */}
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
          <span className="rounded-xl bg-amber-200 px-3 py-1.5 text-base font-extrabold text-amber-950">
            Level {level.id}
          </span>
        </div>

        {/* Instruction inline on landscape / larger screens */}
        <div className="hidden items-center gap-2 landscape:flex lg:flex">
          <SpeakerButton
            onClick={() =>
              void speak('robot-path-intro', { userInitiated: true })
            }
            label={`Read aloud: ${SPEECH['robot-path-intro']}`}
          />
          <p className="text-base font-bold text-amber-950">
            {SPEECH['robot-path-intro']}
          </p>
        </div>

        <MuteButton muted={muted} onToggle={toggleMute} />
      </header>

      {/* Instruction bar on portrait mobile */}
      <div className="mx-auto mt-1.5 flex w-full max-w-5xl items-center justify-center gap-2 landscape:hidden lg:hidden">
        <SpeakerButton
          onClick={() =>
            void speak('robot-path-intro', { userInitiated: true })
          }
          label={`Read aloud: ${SPEECH['robot-path-intro']}`}
        />
        <p className="text-base font-bold text-amber-950">
          {SPEECH['robot-path-intro']}
        </p>
      </div>

      {/* Main play area: stacked in portrait, side-by-side in landscape / desktop */}
      <main className="mx-auto mt-2 flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-2 landscape:flex-row landscape:items-center landscape:gap-5 lg:flex-row lg:items-center lg:gap-8">
        {/* Grid */}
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

        {/* Slots + arrow cards + controls */}
        <section
          aria-label="Robot plan and controls"
          className="flex w-full max-w-md flex-col gap-2"
        >
          {/* Card slots */}
          <div
            role="list"
            aria-label="Plan slots"
            className="flex flex-wrap justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-white/90 p-1.5"
          >
            {Array.from({ length: slotCount }, (_, index) => {
              const card = cards[index];
              if (card) {
                return (
                  <div key={index} role="listitem">
                    <DirectionCard
                      direction={card}
                      onClick={() => handleRemoveCard(index)}
                      disabled={editingDisabled}
                      highlighted={runner.activeCardIndex === index}
                      bumped={runner.bumpedCardIndex === index}
                      ariaLabel={`Remove step ${index + 1}`}
                      className="w-14"
                    />
                  </div>
                );
              }
              return (
                <div
                  key={index}
                  role="listitem"
                  aria-label={`Empty slot ${index + 1}`}
                  className="flex h-14 w-14 min-h-[56px] min-w-[56px] items-center justify-center rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/70 text-sm font-extrabold text-amber-400"
                >
                  {index + 1}
                </div>
              );
            })}
          </div>

          {/* Four arrow cards */}
          <DirectionPicker
            onPick={handleAddCard}
            disabled={editingDisabled || cards.length >= slotCount}
          />

          {/* Action buttons: Go, Undo, Clear */}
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
              onClick={handleUndo}
              disabled={editingDisabled || cards.length === 0}
              className="px-3 text-base"
              aria-label="Undo last card"
            >
              <span aria-hidden="true">↩</span>
              <span>Undo</span>
            </LargeButton>

            <LargeButton
              variant="neutral"
              onClick={handleClear}
              disabled={editingDisabled || cards.length === 0}
              className="px-3 text-base"
              aria-label="Clear all cards"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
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
              <span>Clear</span>
            </LargeButton>
          </div>
        </section>
      </main>

      {runner.hasWon && (
        <Celebration
          message="Well done!"
          extraSparkle={earnedSparkle}
          hasNextLevel={hasNextLevel}
          onNext={hasNextLevel ? onNextLevel : onBackToLevels}
        />
      )}
    </div>
  );
}

export function RobotPathPage() {
  const { progress, muted, toggleMute, speak } = useApp();
  const [selectedLevelId, setSelectedLevelId] = useState<number | null>(null);

  const selectedLevel =
    selectedLevelId !== null
      ? ROBOT_PATH_LEVELS.find((l) => l.id === selectedLevelId) ?? null
      : null;

  if (selectedLevel) {
    const nextLevel = ROBOT_PATH_LEVELS.find(
      (l) => l.id === selectedLevel.id + 1,
    );

    return (
      <RobotPathGame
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

  const levelItems = getLevelItems(progress, 'robot-path');

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col bg-amber-50 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-2xl border-2 border-b-4 border-amber-400 bg-white px-4 text-lg font-extrabold text-amber-950 transition-transform active:translate-y-0.5"
          >
            ← Home
          </Link>
          <h1 className="text-2xl font-extrabold text-amber-950 sm:text-3xl">
            Robot Path
          </h1>
        </div>
        <MuteButton muted={muted} onToggle={toggleMute} />
      </header>

      <div className="mt-5 flex items-center justify-center gap-3">
        <SpeakerButton
          onClick={() =>
            void speak('robot-path-levels', { userInitiated: true })
          }
          label={`Read aloud: ${SPEECH['robot-path-levels']}`}
        />
        <p className="text-lg font-bold text-amber-950 sm:text-xl">
          {SPEECH['robot-path-levels']}
        </p>
      </div>

      <section aria-label="Choose a level" className="mt-6">
        <LevelPicker
          levels={levelItems}
          onSelect={(id) => setSelectedLevelId(id)}
          accent="amber"
        />
      </section>
    </main>
  );
}
