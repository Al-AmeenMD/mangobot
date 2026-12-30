import type { LevelItem } from '../components/ui/LevelPicker';
import { safeGetItem, safeSetItem, type StorageLike } from './storage';

export type GameId = 'robot-path' | 'pattern-party' | 'fix-the-robot';

export const GAME_LEVEL_COUNTS: Record<GameId, number> = {
  'robot-path': 10,
  'pattern-party': 10,
  'fix-the-robot': 8,
};

export interface GameProgress {
  completed: number[];
  sparkles: number[];
}

export interface ProgressState {
  games: Record<GameId, GameProgress>;
  allUnlocked: boolean;
}

export const PROGRESS_STORAGE_KEY = 'mangobot:progress:v1';

export function createEmptyProgress(): ProgressState {
  return {
    games: {
      'robot-path': { completed: [], sparkles: [] },
      'pattern-party': { completed: [], sparkles: [] },
      'fix-the-robot': { completed: [], sparkles: [] },
    },
    allUnlocked: false,
  };
}

function sanitizeLevelNumbers(value: unknown, maxLevel: number): number[] {
  if (!Array.isArray(value)) return [];
  const valid = new Set<number>();
  for (const item of value) {
    if (
      typeof item === 'number' &&
      Number.isInteger(item) &&
      item >= 1 &&
      item <= maxLevel
    ) {
      valid.add(item);
    }
  }
  return Array.from(valid).sort((a, b) => a - b);
}

function sanitizeGameProgress(value: unknown, maxLevel: number): GameProgress {
  if (!value || typeof value !== 'object') {
    return { completed: [], sparkles: [] };
  }
  const record = value as Record<string, unknown>;
  const completed = sanitizeLevelNumbers(record.completed, maxLevel);
  const completedSet = new Set(completed);
  const sparkles = sanitizeLevelNumbers(record.sparkles, maxLevel).filter((n) =>
    completedSet.has(n),
  );
  return { completed, sparkles };
}

export function loadProgress(storage?: StorageLike | null): ProgressState {
  const raw = safeGetItem(PROGRESS_STORAGE_KEY, storage);
  if (!raw) return createEmptyProgress();

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return createEmptyProgress();
    }
    const record = parsed as Record<string, unknown>;
    const gamesObj =
      record.games && typeof record.games === 'object'
        ? (record.games as Record<string, unknown>)
        : {};

    return {
      games: {
        'robot-path': sanitizeGameProgress(
          gamesObj['robot-path'],
          GAME_LEVEL_COUNTS['robot-path'],
        ),
        'pattern-party': sanitizeGameProgress(
          gamesObj['pattern-party'],
          GAME_LEVEL_COUNTS['pattern-party'],
        ),
        'fix-the-robot': sanitizeGameProgress(
          gamesObj['fix-the-robot'],
          GAME_LEVEL_COUNTS['fix-the-robot'],
        ),
      },
      allUnlocked: record.allUnlocked === true,
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(
  state: ProgressState,
  storage?: StorageLike | null,
): boolean {
  try {
    const serialized = JSON.stringify(state);
    return safeSetItem(PROGRESS_STORAGE_KEY, serialized, storage);
  } catch {
    return false;
  }
}

export function isLevelCompleted(
  progress: ProgressState,
  gameId: GameId,
  levelId: number,
): boolean {
  return progress.games[gameId].completed.includes(levelId);
}

export function hasLevelSparkle(
  progress: ProgressState,
  gameId: GameId,
  levelId: number,
): boolean {
  return progress.games[gameId].sparkles.includes(levelId);
}

export function isLevelUnlocked(
  progress: ProgressState,
  gameId: GameId,
  levelId: number,
): boolean {
  const total = GAME_LEVEL_COUNTS[gameId];
  if (!Number.isInteger(levelId) || levelId < 1 || levelId > total) {
    return false;
  }
  if (progress.allUnlocked || levelId === 1) {
    return true;
  }
  return progress.games[gameId].completed.includes(levelId - 1);
}

export function markLevelCompleted(
  progress: ProgressState,
  gameId: GameId,
  levelId: number,
  options?: { sparkle?: boolean },
): ProgressState {
  const maxLevel = GAME_LEVEL_COUNTS[gameId];
  if (!Number.isInteger(levelId) || levelId < 1 || levelId > maxLevel) {
    return progress;
  }

  const current = progress.games[gameId];
  const completed = current.completed.includes(levelId)
    ? current.completed
    : [...current.completed, levelId].sort((a, b) => a - b);

  const shouldHaveSparkle =
    Boolean(options?.sparkle) || current.sparkles.includes(levelId);
  const sparkles =
    shouldHaveSparkle && !current.sparkles.includes(levelId)
      ? [...current.sparkles, levelId].sort((a, b) => a - b)
      : current.sparkles;

  return {
    ...progress,
    games: {
      ...progress.games,
      [gameId]: { completed, sparkles },
    },
  };
}

export function unlockAllLevels(progress: ProgressState): ProgressState {
  return {
    ...progress,
    allUnlocked: true,
  };
}

export function resetProgress(): ProgressState {
  return createEmptyProgress();
}

export function getLevelItems(
  progress: ProgressState,
  gameId: GameId,
): LevelItem[] {
  const count = GAME_LEVEL_COUNTS[gameId];
  const items: LevelItem[] = [];
  for (let id = 1; id <= count; id += 1) {
    items.push({
      id,
      unlocked: isLevelUnlocked(progress, gameId, id),
      completed: isLevelCompleted(progress, gameId, id),
      sparkle: hasLevelSparkle(progress, gameId, id),
    });
  }
  return items;
}
