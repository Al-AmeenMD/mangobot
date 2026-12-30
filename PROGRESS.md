# Mango Bot: Build Progress

## Phase 1: Foundation

- [x] Step 1: Set up project (`chore: set up project`)
- [x] Step 2: Add home page and routes (`feat: add home page and routes`)
- [x] Step 3: Add shared interface parts (`feat: add shared interface parts`)
- [x] Step 4: Add sound and saved progress (`feat: add sound and saved progress`)

**CHECKPOINT 1**

## Phase 2: Robot Path

- [x] Step 5: Add robot run logic with tests (`feat: add robot run logic with tests`)
- [x] Step 6: Add robot path levels (`feat: add robot path levels`)
- [x] Step 7: Build robot path screen (`feat: build robot path screen`)
- [x] Step 8: Make robot path playable (`feat: make robot path playable`)

**CHECKPOINT 2**

## Phase 3: Pattern Party

- [x] Step 9: Add pattern party logic and levels (`feat: add pattern party logic and levels`)
- [x] Step 10: Build pattern party part A (`feat: build pattern party part A`)
- [x] Step 11: Build pattern party part B (`feat: build pattern party part B`)

**CHECKPOINT 3**

## Phase 4: Fix the Robot

- [x] Step 12: Add fix the robot levels (`feat: add fix the robot levels`)
- [x] Step 13: Build plan editing (`feat: build plan editing`)
- [x] Step 14: Make fix the robot playable (`feat: make fix the robot playable`)

**CHECKPOINT 4**

## Phase 5: Finish

- [x] Step 15: Add teacher page (`feat: add teacher page`)
- [x] Step 16: Add offline support (`feat: add offline support`)
- [x] Step 17: Record device checks (`test: record device checks`)
- [ ] Step 18: Finish README (`docs: finish readme`)

## Device & Offline Checks (Step 17)

Live browser tests were skipped at user request and should be run manually before classroom release.

### Automated & Static Checks Completed
- `npm run check` passes: ESLint (0 errors, 0 warnings), strict `tsc --noEmit`, 47 Vitest tests (all 28 levels validated), production `vite build`.
- Bundle size (production build, excluding optional recorded audio):
  - JS: `329.87 kB` (`99.41 kB` gzip)
  - CSS: `32.05 kB` (`6.85 kB` gzip)
  - Fonts (bundled locally via `@fontsource/nunito`): `~49 kB` woff2
  - Total first load is well under the 500 KB compressed target.
- Responsive layout classes reviewed:
  - Portrait (`360 × 640`, `820 × 1180`): stacked grid above controls, compact `196px` board on small portrait, `overflow-x: hidden`.
  - Landscape / laptop (`640 × 360`, `1366 × 768`): `landscape:flex-row` and `lg:flex-row` place the grid beside the cards.
- PWA build verified: `dist/sw.js`, `dist/workbox-*.js`, `dist/manifest.webmanifest`, and `dist/registerSW.js` generated with `navigateFallback: '/index.html'` and 13 precached entries.

### Manual Browser Checks Still To Run
- [ ] Play all 28 levels with taps only at `360 × 640` (verify Go button, grid, and cards fit without scrolling).
- [ ] Check layout with no horizontal scroll at `640 × 360`, `820 × 1180`, and `1366 × 768`.
- [ ] Complete levels using keyboard only (`Tab` and `Enter`) and confirm visible focus outlines.
- [ ] Load the production build once online, switch to airplane mode / offline, and refresh each route (`/`, `/robot-path`, `/pattern-party`, `/fix-the-robot`, `/teacher`).
- [ ] Verify speaker buttons, mute toggle persistence, and Teacher Guide reset confirmation in a real browser.
