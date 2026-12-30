import { Link } from 'react-router-dom';
import { MuteButton } from '../components/ui';
import { useApp } from '../context/useApp';

export function FixTheRobotPage() {
  const { muted, toggleMute } = useApp();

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
      <div className="flex flex-1 items-center justify-center text-center">
        <p className="text-lg font-bold text-emerald-900">Coming soon.</p>
      </div>
    </main>
  );
}
