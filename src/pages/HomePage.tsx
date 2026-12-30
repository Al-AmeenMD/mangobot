import { Link } from 'react-router-dom';
import { MuteButton, SpeakerButton } from '../components/ui';
import { SPEECH } from '../content/speech';
import { useApp } from '../context/useApp';

function RobotPathPicture() {
  return (
    <svg
      viewBox="0 0 180 120"
      className="h-28 w-full max-w-[180px]"
      aria-hidden="true"
    >
      {/* Path squares */}
      <rect x="14" y="68" width="38" height="38" rx="10" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3" />
      <rect x="62" y="68" width="38" height="38" rx="10" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3" />
      <rect x="110" y="68" width="38" height="38" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="3" />

      {/* Friendly mini robot */}
      <line x1="33" y1="36" x2="33" y2="46" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
      <circle cx="33" cy="33" r="5" fill="#22c55e" />
      <rect x="16" y="45" width="34" height="30" rx="12" fill="#f59e0b" stroke="#b45309" strokeWidth="3" />
      <circle cx="27" cy="58" r="3.5" fill="#1e293b" />
      <circle cx="39" cy="58" r="3.5" fill="#1e293b" />
      <path d="M27 66 Q33 71 39 66" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />

      {/* Right arrow */}
      <path d="M72 87 H88 M82 80 L90 87 L82 94" fill="none" stroke="#d97706" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

      {/* Mini mango tree */}
      <rect x="124" y="64" width="10" height="28" rx="3" fill="#92400e" />
      <circle cx="129" cy="50" r="20" fill="#16a34a" />
      <circle cx="117" cy="56" r="13" fill="#22c55e" />
      <circle cx="141" cy="56" r="13" fill="#22c55e" />
      <ellipse cx="123" cy="52" rx="5" ry="6.5" fill="#facc15" stroke="#d97706" strokeWidth="1.5" />
      <ellipse cx="136" cy="57" rx="5" ry="6.5" fill="#fb923c" stroke="#c2410c" strokeWidth="1.5" />
    </svg>
  );
}

function PatternPartyPicture() {
  return (
    <svg
      viewBox="0 0 180 120"
      className="h-28 w-full max-w-[180px]"
      aria-hidden="true"
    >
      {/* Red circle */}
      <circle cx="32" cy="54" r="18" fill="#ef4444" stroke="#b91c1c" strokeWidth="3" />
      {/* Blue square */}
      <rect x="64" y="36" width="36" height="36" rx="7" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="3" />
      {/* Yellow star */}
      <polygon
        points="128,34 133,47 147,47 136,56 140,70 128,62 116,70 120,56 109,47 123,47"
        fill="#facc15"
        stroke="#b45309"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Green triangle */}
      <polygon
        points="90,82 106,108 74,108"
        fill="#22c55e"
        stroke="#15803d"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Repeat loop hint arrow */}
      <path
        d="M36 92 C48 106, 62 106, 66 96"
        fill="none"
        stroke="#0284c7"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M114 96 C122 106, 138 106, 146 90"
        fill="none"
        stroke="#0284c7"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FixTheRobotPicture() {
  return (
    <svg
      viewBox="0 0 180 120"
      className="h-28 w-full max-w-[180px]"
      aria-hidden="true"
    >
      {/* Puzzled robot */}
      <line x1="66" y1="24" x2="66" y2="36" stroke="#0f766e" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="66" cy="20" r="6" fill="#facc15" stroke="#b45309" strokeWidth="2" />
      <rect x="38" y="36" width="56" height="50" rx="16" fill="#14b8a6" stroke="#0f766e" strokeWidth="3.5" />
      <circle cx="55" cy="56" r="5" fill="#1e293b" />
      <circle cx="77" cy="54" r="6" fill="#1e293b" />
      <path d="M56 72 Q66 68 76 73" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />

      {/* Question bubble */}
      <circle cx="116" cy="34" r="16" fill="#fef08a" stroke="#ca8a04" strokeWidth="3" />
      <text
        x="116"
        y="41"
        textAnchor="middle"
        fill="#854d0e"
        fontSize="22"
        fontWeight="800"
      >
        ?
      </text>

      {/* Friendly wrench */}
      <path
        d="M118 76 L144 102"
        stroke="#475569"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="114" cy="72" r="12" fill="#94a3b8" stroke="#475569" strokeWidth="3" />
      <circle cx="111" cy="69" r="5" fill="#ecfdf5" />
    </svg>
  );
}

const GAMES = [
  {
    to: '/robot-path',
    title: 'Robot Path',
    caption: 'Guide the robot to mangoes.',
    cardClass:
      'bg-amber-100 border-amber-400 hover:bg-amber-200/80 text-amber-950',
    badgeClass: 'bg-amber-500 text-white',
    badgeSymbol: '→',
    picture: <RobotPathPicture />,
  },
  {
    to: '/pattern-party',
    title: 'Pattern Party',
    caption: 'Spot patterns and repeat them.',
    cardClass: 'bg-sky-100 border-sky-400 hover:bg-sky-200/80 text-sky-950',
    badgeClass: 'bg-sky-600 text-white',
    badgeSymbol: '★',
    picture: <PatternPartyPicture />,
  },
  {
    to: '/fix-the-robot',
    title: 'Fix the Robot',
    caption: 'Find and fix one mistake.',
    cardClass:
      'bg-emerald-100 border-emerald-400 hover:bg-emerald-200/80 text-emerald-950',
    badgeClass: 'bg-emerald-600 text-white',
    badgeSymbol: '✦',
    picture: <FixTheRobotPicture />,
  },
] as const;

export function HomePage() {
  const { muted, toggleMute, speak } = useApp();

  return (
    <div className="flex min-h-screen flex-col justify-between bg-amber-50 px-4 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto flex w-full max-w-4xl justify-end">
        <MuteButton muted={muted} onToggle={toggleMute} />
      </div>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center">
        <header className="mb-6 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-amber-950 sm:text-5xl">
            Mango Bot
          </h1>
          <div className="mt-3 flex items-center justify-center gap-3">
            <SpeakerButton
              onClick={() => void speak('home-welcome', { userInitiated: true })}
              label="Read aloud: Pick a game to play."
            />
            <p className="text-lg font-bold text-amber-900 sm:text-xl">
              {SPEECH['home-welcome']}
            </p>
          </div>
        </header>

        <nav
          aria-label="Games"
          className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3"
        >
          {GAMES.map((game) => (
            <Link
              key={game.to}
              to={game.to}
              className={`group flex min-h-[180px] flex-col items-center justify-between rounded-3xl border-2 border-b-8 p-5 text-center shadow-sm transition-transform duration-150 active:translate-y-0.5 ${game.cardClass}`}
            >
              <div className="flex w-full items-center justify-center">
                {game.picture}
              </div>
              <div className="mt-3 flex flex-col items-center gap-1">
                <span className="inline-flex items-center gap-2 text-2xl font-extrabold">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-base font-extrabold ${game.badgeClass}`}
                  >
                    {game.badgeSymbol}
                  </span>
                  {game.title}
                </span>
                <span className="text-base font-semibold opacity-90">
                  {game.caption}
                </span>
              </div>
            </Link>
          ))}
        </nav>
      </main>

      <footer className="mt-8 flex justify-center">
        <Link
          to="/teacher"
          className="inline-flex min-h-[44px] items-center rounded-xl px-4 py-2 text-sm font-bold text-amber-900/80 underline decoration-amber-400 underline-offset-4 transition-colors hover:bg-amber-100 hover:text-amber-950"
        >
          For teachers
        </Link>
      </footer>
    </div>
  );
}
