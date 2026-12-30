import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LargeButton,
  LevelPicker,
  MuteButton,
  SpeakerButton,
} from '../components/ui';
import { SPEECH } from '../content/speech';
import { useApp } from '../context/useApp';
import { PATTERN_PARTY_LEVELS } from '../games/pattern-party/levels';
import { PatternPartyPartA } from '../games/pattern-party/PatternPartyPartA';
import { getLevelItems } from '../lib/progress';

export function PatternPartyPage() {
  const { progress, muted, toggleMute, speak } = useApp();
  const [selectedLevelId, setSelectedLevelId] = useState<number | null>(null);

  const selectedLevel =
    selectedLevelId !== null
      ? PATTERN_PARTY_LEVELS.find((l) => l.id === selectedLevelId) ?? null
      : null;

  if (selectedLevel) {
    const nextLevel = PATTERN_PARTY_LEVELS.find(
      (l) => l.id === selectedLevel.id + 1,
    );

    if (selectedLevel.mode === 'next') {
      return (
        <PatternPartyPartA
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

    return (
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col bg-sky-50 p-4 sm:p-6">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <LargeButton
              variant="neutral"
              onClick={() => setSelectedLevelId(null)}
              className="px-3 text-base"
              aria-label="Back to levels"
            >
              ← Levels
            </LargeButton>
            <h1 className="text-2xl font-extrabold text-sky-950">
              Level {selectedLevel.id}
            </h1>
          </div>
          <MuteButton muted={muted} onToggle={toggleMute} />
        </header>
        <div className="flex flex-1 items-center justify-center text-center">
          <p className="text-lg font-bold text-sky-900">
            Repeat levels coming in the next step.
          </p>
        </div>
      </main>
    );
  }

  const levelItems = getLevelItems(progress, 'pattern-party');

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col bg-sky-50 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-2xl border-2 border-b-4 border-sky-400 bg-white px-4 text-lg font-extrabold text-sky-950 transition-transform active:translate-y-0.5"
          >
            ← Home
          </Link>
          <h1 className="text-2xl font-extrabold text-sky-950 sm:text-3xl">
            Pattern Party
          </h1>
        </div>
        <MuteButton muted={muted} onToggle={toggleMute} />
      </header>

      <div className="mt-5 flex items-center justify-center gap-3">
        <SpeakerButton
          onClick={() =>
            void speak('pattern-party-levels', { userInitiated: true })
          }
          label={`Read aloud: ${SPEECH['pattern-party-levels']}`}
        />
        <p className="text-lg font-bold text-sky-950 sm:text-xl">
          {SPEECH['pattern-party-levels']}
        </p>
      </div>

      <section aria-label="Choose a level" className="mt-6">
        <LevelPicker
          levels={levelItems}
          onSelect={(id) => setSelectedLevelId(id)}
          accent="sky"
        />
      </section>
    </main>
  );
}
