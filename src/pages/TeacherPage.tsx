import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LargeButton, MuteButton } from '../components/ui';
import { useApp } from '../context/useApp';
import { GAME_LEVEL_COUNTS } from '../lib/progress';

const CLASS_ACTIVITIES = [
  {
    game: 'Robot Path',
    before: 'One child gives another "robot" directions across the room',
    after: 'Make a sprite walk to a goal',
  },
  {
    game: 'Pattern Party',
    before: 'Clap and stamp a repeating pattern together',
    after: 'Use repeat to grow a flower or bounce a ball',
  },
  {
    game: 'Fix the Robot',
    before: 'Follow directions that contain one deliberate mistake',
    after: 'Repair a Scratch project with one wrong block',
  },
] as const;

export function TeacherPage() {
  const { progress, unlockAll, resetAll, muted, toggleMute } = useApp();
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleUnlockAll = () => {
    unlockAll();
    setConfirmingReset(false);
    setStatusMessage('All levels are now unlocked on this device.');
  };

  const handleConfirmReset = () => {
    resetAll();
    setConfirmingReset(false);
    setStatusMessage('Progress has been reset on this device.');
  };

  const completedTotal =
    progress.games['robot-path'].completed.length +
    progress.games['pattern-party'].completed.length +
    progress.games['fix-the-robot'].completed.length;
  const totalLevels =
    GAME_LEVEL_COUNTS['robot-path'] +
    GAME_LEVEL_COUNTS['pattern-party'] +
    GAME_LEVEL_COUNTS['fix-the-robot'];

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 bg-amber-50 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[56px] min-w-[56px] items-center justify-center rounded-2xl border-2 border-b-4 border-amber-400 bg-white px-4 text-lg font-extrabold text-amber-950 transition-transform active:translate-y-0.5"
          >
            ← Home
          </Link>
          <h1 className="text-2xl font-extrabold text-amber-950 sm:text-3xl">
            Teacher Guide
          </h1>
        </div>
        <MuteButton muted={muted} onToggle={toggleMute} />
      </header>

      <section
        aria-labelledby="progress-heading"
        className="flex flex-col gap-4 rounded-3xl border-2 border-amber-300 bg-white p-5 shadow-sm"
      >
        <div>
          <h2
            id="progress-heading"
            className="text-xl font-extrabold text-amber-950"
          >
            Device Progress
          </h2>
          <p className="mt-1 text-base font-semibold text-amber-900">
            Progress is saved on this device only. No accounts or personal data
            are collected.
          </p>
          <p className="mt-2 text-base font-bold text-slate-800">
            Completed: {completedTotal} of {totalLevels} levels
            {progress.allUnlocked ? ' · All levels unlocked' : ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <LargeButton
            variant="secondary"
            onClick={handleUnlockAll}
            disabled={progress.allUnlocked}
          >
            Unlock all levels
          </LargeButton>

          {!confirmingReset && (
            <LargeButton
              variant="amber"
              onClick={() => {
                setStatusMessage(null);
                setConfirmingReset(true);
              }}
            >
              Reset progress
            </LargeButton>
          )}
        </div>

        {confirmingReset && (
          <div
            role="alertdialog"
            aria-labelledby="reset-confirm-title"
            className="flex flex-col gap-3 rounded-2xl border-2 border-amber-500 bg-amber-100 p-4"
          >
            <p
              id="reset-confirm-title"
              className="text-base font-extrabold text-amber-950"
            >
              Reset all progress on this device? This cannot be undone.
            </p>
            <div className="flex flex-wrap gap-3">
              <LargeButton variant="primary" onClick={handleConfirmReset}>
                Yes, reset progress
              </LargeButton>
              <LargeButton
                variant="neutral"
                onClick={() => setConfirmingReset(false)}
              >
                Cancel
              </LargeButton>
            </div>
          </div>
        )}

        {statusMessage && (
          <p
            role="status"
            className="rounded-xl border border-emerald-400 bg-emerald-50 px-3 py-2 text-base font-bold text-emerald-950"
          >
            {statusMessage}
          </p>
        )}
      </section>

      <section
        aria-labelledby="activities-heading"
        className="rounded-3xl border-2 border-amber-300 bg-white p-5 shadow-sm"
      >
        <h2
          id="activities-heading"
          className="text-xl font-extrabold text-amber-950"
        >
          Classroom Activities
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[280px] border-collapse text-left text-base">
            <thead>
              <tr className="border-b-2 border-amber-300 bg-amber-100 text-amber-950">
                <th className="p-3 font-extrabold">Game</th>
                <th className="p-3 font-extrabold">
                  Before playing, without computers
                </th>
                <th className="p-3 font-extrabold">
                  After playing, build in Scratch
                </th>
              </tr>
            </thead>
            <tbody>
              {CLASS_ACTIVITIES.map((row) => (
                <tr
                  key={row.game}
                  className="border-b border-amber-200 last:border-b-0"
                >
                  <td className="p-3 font-extrabold text-amber-950">
                    {row.game}
                  </td>
                  <td className="p-3 font-semibold text-slate-800">
                    {row.before}
                  </td>
                  <td className="p-3 font-semibold text-slate-800">
                    {row.after}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
