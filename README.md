# Mango Bot

Three simple browser games that prepare Key Stage 1 children (ages 5 to 7) for programming in Scratch:

- **Robot Path** (`/robot-path`) — Sequencing: line up arrow cards to guide a robot to a mango tree.
- **Pattern Party** (`/pattern-party`) — Patterns and loops: complete patterns, then build repeating units with a Scratch-style repeat block.
- **Fix the Robot** (`/fix-the-robot`) — Debugging: find and fix one mistake in a robot's plan.

Also included:

- **Teacher Guide** (`/teacher`) — classroom activities (unplugged and Scratch follow-ups), plus device-only **Unlock all levels** and confirmed **Reset progress** controls.
- **Offline support** — after the first online visit, a service worker (`vite-plugin-pwa`) caches the app so all three games work without internet.
- **No accounts, database, analytics, adverts, chat, timers, or external links.** Progress and mute settings stay in `localStorage` on the device.

## How to Run

Requires Node.js 20+ (tested with Node 24).

```bash
npm install
npm run dev
```

Run all checks (ESLint, TypeScript strict check, Vitest unit tests, and production build):

```bash
npm run check
```

Preview the production build locally (including the generated service worker and manifest):

```bash
npm run build
npm run preview
```

## How to Deploy (Vercel)

1. Push the `main` branch to GitHub.
2. Import the repository in Vercel.
3. Use the default Vite settings:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. `vercel.json` is already configured with a rewrite (`/(.*) -> /index.html`) so refreshing any route works without a 404.

## How to Add Levels

After editing level data, update `GAME_LEVEL_COUNTS` in `src/lib/progress.ts` to match the new total, then run `npm run check` to verify every level passes its tests.

- **Robot Path:** edit `src/games/robot-path/levels.ts`.
  - Each grid uses `S` (start), `G` (goal), `#` (obstacle), and `.` (empty).
  - Set `best` to the shortest valid path length. The test suite in `src/games/robot-path/levels.test.ts` proves every level is solvable and checks `best` with BFS.
- **Pattern Party:** edit `src/games/pattern-party/levels.ts`.
  - Shapes are `red` (red circle), `blue` (blue square), `star` (yellow star), and `green` (green triangle).
  - Part A uses `mode: 'next'` with one `'?'` gap, `choices`, and `answer`.
  - Part B uses `mode: 'repeat'` with `target`, `unit` (1–4 shapes), and `times` (2–5).
  - `src/games/pattern-party/engine.test.ts` validates every level.
- **Fix the Robot:** edit `src/games/fix-the-robot/levels.ts`.
  - Uses `U`, `D`, `L`, `R` strings for `plan` (must fail) and `fix` (must succeed), plus `bug` (`'replace'`, `'missing'`, or `'extra'`).
  - `src/games/fix-the-robot/levels.test.ts` proves every `plan` fails and every `fix` succeeds.

## How to Add Recorded Voices

All spoken lines and their keys live in `src/content/speech.ts`.

To replace browser speech synthesis with recorded voices:

1. Record each line in `SPEECH` and save it as an MP3 named `<key>.mp3` inside `public/audio/`.
   - For example, `home-welcome` goes at `public/audio/home-welcome.mp3`.
2. Rebuild and deploy.
   - The app checks `/audio/<key>.mp3` first.
   - If a file is missing or cannot play, it automatically falls back to browser `speechSynthesis`, and if that is unavailable, it continues silently without error.
3. Recorded MP3 files requested while online are cached locally by the service worker for offline use.

## Project Status

See [PLAN.md](./PLAN.md) for the full build plan and [PROGRESS.md](./PROGRESS.md) for step-by-step progress and manual browser checks still to run.
