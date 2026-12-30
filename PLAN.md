# Mango Bot: Build Plan

This file is the instruction for the coding agent. Read all of it before writing any code, then follow the steps in order.

## 1. What we are building

A simple website with three browser games that prepare Key Stage 1 children (about 5 to 7 years old) for programming in Scratch.

| Game | Idea it teaches | What the child does |
|---|---|---|
| Robot Path | Sequencing | Lines up arrow cards to guide a robot to a mango tree |
| Pattern Party | Patterns and loops | Completes patterns, then uses a repeat card |
| Fix the Robot | Debugging | Finds and corrects one mistake in a robot's plan |

The games open from a link in a normal browser on phones, tablets and laptops. Nothing is installed from an app store. After the first visit, the site must keep working without internet.

### Out of scope

Do not add accounts, a database, a backend, analytics, adverts, chat, leaderboards, countdown timers or external links in the children's screens. Do not collect names or any other personal data. Do not add features that are not in this plan.

## 2. GitHub rule: push every step

Repository: `https://github.com/Al-AmeenMD/mangobot.git`

This rule is mandatory. Work must reach GitHub after **every numbered step** in section 9, not at the end of the project.

After each step:

1. Run `npm run check` (defined in step 1). Fix any failure before continuing.
2. Commit only that step's work, using the commit message given for the step.
3. Push immediately with `git push origin main`.
4. Run `git fetch origin`, then `git status -sb`, and confirm that the local branch is not ahead of `origin/main`.
5. Tick the step in `PROGRESS.md`. Make this edit before the commit, so it is included in the same push.
6. Report the step number, the commit hash, and what to test.

More rules:

- Never combine two steps in one commit, and never start a step while the previous one is unpushed.
- If a push fails, stop and report the exact error. Do not continue building locally.
- If a bug is found in an earlier step, fix it in its own commit starting with `fix:` and push it at once.
- Never force push or rewrite history.
- Never commit `node_modules`, `dist`, `.env` files, or any key or token.

At each **CHECKPOINT** in section 9, stop and wait for approval before starting the next phase.

## 3. Technology

- Vite, React and TypeScript in strict mode
- Tailwind CSS
- React Router
- `vite-plugin-pwa` for offline use
- Vitest for the game logic tests
- `localStorage` for progress, wrapped in try/catch so that the games still work when storage is blocked
- Deployment on Vercel from the `main` branch, with a rewrite so that refreshing any route works

Use CSS transitions for animation. Do not add a game engine or an animation library. Bundle fonts and all other assets locally, with no CDN requests.

## 4. Rules for every screen

**For young children**

- Use pictures first. Any instruction on screen is one sentence of at most eight simple words.
- Every instruction has a large speaker button that reads it aloud.
- A child never loses, and never sees a red cross, a lost life or the word "wrong". After a mistake, the robot looks puzzled and the child tries again with their cards kept in place.
- After a level is completed, show a short celebration of under two seconds and a large Next button.
- Never use colour alone to carry meaning. Each colour also has its own shape.

**For touch and small screens**

- Everything works by **tapping**. Dragging is not needed anywhere.
- Buttons and cards are at least 56 by 56 CSS pixels, with at least 8 pixels between them.
- The grid, the cards and the Go button are visible together without scrolling at 360 by 640. In landscape and on laptops, place the grid beside the cards.
- No horizontal scrolling at any width from 320 pixels upward.
- Keyboard support on laptops: Tab and Enter work everywhere, and focus is clearly visible.
- Respect `prefers-reduced-motion`.

**Sound**

- Look for a recorded file first, at `public/audio/<key>.mp3`. If it is missing, use the browser's `speechSynthesis`. If neither works, continue silently without an error.
- Keep all spoken text and keys in one file, `src/content/speech.ts`, so that voices can be recorded later.
- Sound starts only after the child's first tap. A mute button is always visible, and its setting is remembered.

**Look**

- Bright, warm and uncluttered, with rounded shapes and a large readable font.
- Draw all artwork as original SVG. Do not use existing cartoon characters, logos or branded images.

**Performance**

- The first load should be under 500 KB in total after compression, excluding recorded audio.
- Animations must feel smooth on a low cost Android phone.

## 5. Pages

| Route | Purpose |
|---|---|
| `/` | Home, with one large picture card for each game |
| `/robot-path` | Level picker and game |
| `/pattern-party` | Level picker and game |
| `/fix-the-robot` | Level picker and game |
| `/teacher` | Facilitator page, reached from a small link at the bottom of Home |

Levels unlock in order. Progress is stored on the device only.

The teacher page has:

- "Unlock all levels" and "Reset progress" buttons. Reset asks for confirmation, because classroom devices are shared.
- For each game, the class activity in this table:

| Game | Before playing, without computers | After playing, build in Scratch |
|---|---|---|
| Robot Path | One child gives another "robot" directions across the room | Make a sprite walk to a goal |
| Pattern Party | Clap and stamp a repeating pattern together | Use repeat to grow a flower or bounce a ball |
| Fix the Robot | Follow directions that contain one deliberate mistake | Repair a Scratch project with one wrong block |

## 6. Game 1: Robot Path

**Screen:** a grid with a robot, a mango tree and obstacles; a row of empty slots; four arrow cards (up, down, left, right); and Go, Undo and Clear buttons.

**Play:**

1. Tapping an arrow adds that card to the next empty slot. Tapping a placed card removes it.
2. Go runs the cards one at a time, about 600 milliseconds each, and highlights the card being run. Editing is disabled while it runs.
3. Arrows always mean directions on the screen. The robot does not turn, because left and right turns are too hard at this age.
4. Moving into an obstacle or off the grid is a bump. The robot wobbles, the run stops there, and that card stays highlighted.
5. The level is complete only when **all cards have run and the robot is standing on the tree**. Passing over the tree does not count.
6. If the run fails, the robot returns to the start and the cards stay in place.

The number of slots is the shortest solution plus 2. Any working solution is accepted. Using the shortest one earns an extra sparkle, but the child is never told that a longer one is bad.

**Levels.** In each grid, `S` is the start, `G` is the goal, `#` is an obstacle and `.` is empty. Each string is one row, from top to bottom. `best` is the length of the shortest solution.

```json robot-path
[
  { "id": 1, "grid": ["...", "S.G", "..."], "best": 2 },
  { "id": 2, "grid": [".S.", "...", ".G."], "best": 2 },
  { "id": 3, "grid": ["S..", "...", ".G."], "best": 3 },
  { "id": 4, "grid": ["...", "..S", "G.."], "best": 3 },
  { "id": 5, "grid": ["S..", "...", "..G"], "best": 4 },
  { "id": 6, "grid": ["S#G", "...", "..."], "best": 4 },
  { "id": 7, "grid": ["..#G", "..#.", "S...", "...."], "best": 5 },
  { "id": 8, "grid": ["S.#.", "#...", "..#.", "...G"], "best": 6 },
  { "id": 9, "grid": ["S#..", ".#.#", "....", "##.G"], "best": 6 },
  { "id": 10, "grid": ["S...", "##..", "....", "G.##"], "best": 7 }
]
```

## 7. Game 2: Pattern Party

Items are coloured shapes, each with its own short sound: red circle, blue square, yellow star and green triangle.

**Part A, levels 1 to 5, "What comes next?"** Show the pattern with one gap, marked `?`, and two or three choices. A correct tap fills the gap and plays the whole pattern. An incorrect tap makes that choice wiggle gently, and the child tries again.

**Part B, levels 6 to 10, "Use repeat".** Show a finished pattern at the top. The child builds the small part that repeats inside a repeat card, and uses large plus and minus buttons to choose how many times (1 to 5). Go builds the pattern one item at a time, so the child sees the loop running.

Part B is complete when the result matches the target and the number of times is at least 2. This stops the child from placing every item by hand with one repeat. The repeat card has 4 slots. Make it look like a Scratch repeat block in general shape, so the child recognises the idea later.

```json pattern-party
[
  { "id": 1, "mode": "next", "pattern": ["red", "blue", "red", "blue", "red", "?"], "choices": ["red", "blue"], "answer": "blue" },
  { "id": 2, "mode": "next", "pattern": ["star", "star", "blue", "star", "star", "?"], "choices": ["star", "blue"], "answer": "blue" },
  { "id": 3, "mode": "next", "pattern": ["red", "blue", "star", "red", "blue", "?"], "choices": ["red", "blue", "star"], "answer": "star" },
  { "id": 4, "mode": "next", "pattern": ["green", "red", "?", "red", "green", "red"], "choices": ["red", "green", "star"], "answer": "green" },
  { "id": 5, "mode": "next", "pattern": ["red", "blue", "blue", "red", "?", "blue"], "choices": ["red", "blue", "green"], "answer": "blue" },
  { "id": 6, "mode": "repeat", "target": ["red", "red", "red"], "unit": ["red"], "times": 3 },
  { "id": 7, "mode": "repeat", "target": ["red", "blue", "red", "blue"], "unit": ["red", "blue"], "times": 2 },
  { "id": 8, "mode": "repeat", "target": ["star", "green", "star", "green", "star", "green"], "unit": ["star", "green"], "times": 3 },
  { "id": 9, "mode": "repeat", "target": ["red", "red", "blue", "red", "red", "blue"], "unit": ["red", "red", "blue"], "times": 2 },
  { "id": 10, "mode": "repeat", "target": ["red", "blue", "star", "red", "blue", "star", "red", "blue", "star"], "unit": ["red", "blue", "star"], "times": 3 }
]
```

The names `red`, `blue`, `star` and `green` mean the red circle, blue square, yellow star and green triangle.

## 8. Game 3: Fix the Robot

This game reuses the grid, robot, cards and run logic from Robot Path. Do not copy that code. Share it.

**Play:**

1. The robot's plan is already filled in. The child taps Go first and watches what goes wrong.
2. Tapping a card opens a small picker with the four arrows and a bin, to replace or remove that card.
3. Small plus buttons between the cards, and at both ends, insert a missing card.
4. The child taps Go again to test the fix. The completion rule is the same as in Robot Path.
5. A Start Again button restores the original plan.

Any plan that works is accepted. The `bug` value is used only to choose the hint:

- `replace`: "One card needs to change."
- `missing`: "One card is missing."
- `extra`: "There is one card too many."

Show the hint at once for levels 1 to 6. For levels 7 and 8, show it only after two failed runs.

`U`, `D`, `L` and `R` mean up, down, left and right. `fix` is one correct answer, for the tests only.

```json fix-the-robot
[
  { "id": 1, "grid": ["...", "S.G", "..."], "plan": "RU", "bug": "replace", "fix": "RR" },
  { "id": 2, "grid": ["S..", "...", ".G."], "plan": "DLR", "bug": "replace", "fix": "DDR" },
  { "id": 3, "grid": ["S..", "...", "..G"], "plan": "RRDU", "bug": "replace", "fix": "RRDD" },
  { "id": 4, "grid": ["...", "..S", "G.."], "plan": "LL", "bug": "missing", "fix": "LLD" },
  { "id": 5, "grid": ["S#G", "...", "..."], "plan": "DRU", "bug": "missing", "fix": "DRRU" },
  { "id": 6, "grid": ["S..", "...", "..G"], "plan": "RRDLD", "bug": "extra", "fix": "RRDD" },
  { "id": 7, "grid": ["..#G", "..#.", "S...", "...."], "plan": "RRUU", "bug": "missing", "fix": "RRRUU" },
  { "id": 8, "grid": ["S.#.", "#...", "..#.", "...G"], "plan": "RDLRRDD", "bug": "extra", "fix": "RDRRDD" }
]
```

## 9. Build steps

Each step ends with a commit and a push, as described in section 2.

### Phase 1: Foundation

| Step | Work | Commit message |
|---|---|---|
| 1 | Create the project with the tools in section 3. Add an `npm run check` script that runs lint, type check, tests and build. Add `.gitignore`, a README, this plan and `PROGRESS.md` listing all steps. | `chore: set up project` |
| 2 | Add the routes, the Home page and empty game pages, plus the Vercel rewrite. | `feat: add home page and routes` |
| 3 | Add shared parts: large button, speaker button, mute button, celebration, level picker, and SVG artwork for the robot, tree and obstacles. | `feat: add shared interface parts` |
| 4 | Add sound with the fallback order in section 4, and saved progress. Test that both work when storage and speech are unavailable. | `feat: add sound and saved progress` |

**CHECKPOINT 1.** Stop and wait for approval.

### Phase 2: Robot Path

| Step | Work | Commit message |
|---|---|---|
| 5 | Write the run logic as pure functions with no React. Test moving, bumping, passing over the goal, and finishing on it. | `feat: add robot run logic with tests` |
| 6 | Add the level data. Write a test that proves every level can be solved and that `best` is correct. | `feat: add robot path levels` |
| 7 | Build the screen: grid, cards, slots, Undo and Clear. | `feat: build robot path screen` |
| 8 | Connect Go, the animation, bumps, completion and unlocking. | `feat: make robot path playable` |

**CHECKPOINT 2.** Stop and wait for approval. The game should be tried with children here, before the other two are built.

### Phase 3: Pattern Party

| Step | Work | Commit message |
|---|---|---|
| 9 | Add the level data and checking logic, with tests. | `feat: add pattern party logic and levels` |
| 10 | Build Part A, "What comes next?". | `feat: build pattern party part A` |
| 11 | Build Part B, "Use repeat". | `feat: build pattern party part B` |

**CHECKPOINT 3.** Stop and wait for approval.

### Phase 4: Fix the Robot

| Step | Work | Commit message |
|---|---|---|
| 12 | Add the level data. Test that every `plan` fails and every `fix` works. | `feat: add fix the robot levels` |
| 13 | Build plan editing: replace, remove, insert and Start Again. | `feat: build plan editing` |
| 14 | Connect running, hints, completion and unlocking. | `feat: make fix the robot playable` |

**CHECKPOINT 4.** Stop and wait for approval.

### Phase 5: Finish

| Step | Work | Commit message |
|---|---|---|
| 15 | Build the teacher page. | `feat: add teacher page` |
| 16 | Add offline support. Test it on the production build with the network turned off. | `feat: add offline support` |
| 17 | Test every game at 360 by 640, 640 by 360, 820 by 1180 and 1366 by 768. Fix problems in separate `fix:` commits, then record the results in `PROGRESS.md`. | `test: record device checks` |
| 18 | Finish the README: how to run, deploy, add levels and add recorded voices. | `docs: finish readme` |

## 10. Done means

- [ ] All 28 levels can be completed using taps only.
- [ ] All 28 levels can also be completed using a keyboard only.
- [ ] No screen scrolls sideways, and the Go button is visible without scrolling at 360 by 640.
- [ ] After one online visit, all three games work in airplane mode.
- [ ] Refreshing any page keeps the child's progress and does not show a 404.
- [ ] Every instruction can be heard aloud, and mute works.
- [ ] There are no console errors, and `npm run check` passes.
- [ ] GitHub shows a separate commit for each of the 18 steps.

Do not claim that something works unless it was actually run and checked. If something could not be tested, say so in the report.
