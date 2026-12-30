import type { SpeechKey } from '../../content/speech';

export type BugKind = 'replace' | 'missing' | 'extra';

export interface FixTheRobotLevel {
  id: number;
  grid: readonly string[];
  plan: string;
  bug: BugKind;
  fix: string;
}

export const HINT_SPEECH_KEYS: Record<BugKind, SpeechKey> = {
  replace: 'fix-robot-hint-replace',
  missing: 'fix-robot-hint-missing',
  extra: 'fix-robot-hint-extra',
};

export function shouldShowHint(
  levelId: number,
  failedRuns: number,
): boolean {
  if (levelId <= 6) return true;
  return failedRuns >= 2;
}

export const FIX_THE_ROBOT_LEVELS: readonly FixTheRobotLevel[] = [
  { id: 1, grid: ['...', 'S.G', '...'], plan: 'RU', bug: 'replace', fix: 'RR' },
  { id: 2, grid: ['S..', '...', '.G.'], plan: 'DLR', bug: 'replace', fix: 'DDR' },
  { id: 3, grid: ['S..', '...', '..G'], plan: 'RRDU', bug: 'replace', fix: 'RRDD' },
  { id: 4, grid: ['...', '..S', 'G..'], plan: 'LL', bug: 'missing', fix: 'LLD' },
  { id: 5, grid: ['S#G', '...', '...'], plan: 'DRU', bug: 'missing', fix: 'DRRU' },
  { id: 6, grid: ['S..', '...', '..G'], plan: 'RRDLD', bug: 'extra', fix: 'RRDD' },
  {
    id: 7,
    grid: ['..#G', '..#.', 'S...', '....'],
    plan: 'RRUU',
    bug: 'missing',
    fix: 'RRRUU',
  },
  {
    id: 8,
    grid: ['S.#.', '#...', '..#.', '...G'],
    plan: 'RDLRRDD',
    bug: 'extra',
    fix: 'RDRRDD',
  },
];
