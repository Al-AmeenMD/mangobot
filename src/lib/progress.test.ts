import { describe, expect, it } from 'vitest';
import {
  createEmptyProgress,
  getLevelItems,
  hasLevelSparkle,
  isLevelCompleted,
  isLevelUnlocked,
  loadProgress,
  markLevelCompleted,
  PROGRESS_STORAGE_KEY,
  resetProgress,
  saveProgress,
  unlockAllLevels,
} from './progress';
import type { StorageLike } from './storage';

function createMemoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

function createBlockedStorage(): StorageLike {
  return {
    getItem: () => {
      throw new Error('SecurityError: storage is blocked');
    },
    setItem: () => {
      throw new Error('SecurityError: storage is blocked');
    },
    removeItem: () => {
      throw new Error('SecurityError: storage is blocked');
    },
  };
}

describe('saved progress', () => {
  it('unlocks level 1 by default and subsequent levels in order', () => {
    let progress = createEmptyProgress();

    expect(isLevelUnlocked(progress, 'robot-path', 1)).toBe(true);
    expect(isLevelUnlocked(progress, 'robot-path', 2)).toBe(false);
    expect(isLevelUnlocked(progress, 'robot-path', 10)).toBe(false);

    progress = markLevelCompleted(progress, 'robot-path', 1, { sparkle: true });

    expect(isLevelCompleted(progress, 'robot-path', 1)).toBe(true);
    expect(hasLevelSparkle(progress, 'robot-path', 1)).toBe(true);
    expect(isLevelUnlocked(progress, 'robot-path', 2)).toBe(true);
    expect(isLevelUnlocked(progress, 'robot-path', 3)).toBe(false);

    // Completing again without sparkle preserves an already-earned sparkle.
    progress = markLevelCompleted(progress, 'robot-path', 1, {
      sparkle: false,
    });
    expect(hasLevelSparkle(progress, 'robot-path', 1)).toBe(true);
  });

  it('saves and loads progress cleanly from storage', () => {
    const storage = createMemoryStorage();
    let progress = createEmptyProgress();
    progress = markLevelCompleted(progress, 'pattern-party', 1);
    progress = markLevelCompleted(progress, 'pattern-party', 2);
    progress = markLevelCompleted(progress, 'robot-path', 1, { sparkle: true });

    expect(saveProgress(progress, storage)).toBe(true);

    const loaded = loadProgress(storage);
    expect(loaded).toEqual(progress);
    expect(getLevelItems(loaded, 'pattern-party')[2]?.unlocked).toBe(true);
    expect(getLevelItems(loaded, 'pattern-party')[3]?.unlocked).toBe(false);
  });

  it('supports unlocking all levels and resetting progress', () => {
    let progress = createEmptyProgress();
    progress = unlockAllLevels(progress);

    expect(isLevelUnlocked(progress, 'fix-the-robot', 8)).toBe(true);
    expect(isLevelUnlocked(progress, 'robot-path', 10)).toBe(true);

    const cleared = resetProgress();
    expect(cleared.allUnlocked).toBe(false);
    expect(isLevelUnlocked(cleared, 'fix-the-robot', 8)).toBe(false);
    expect(isLevelUnlocked(cleared, 'fix-the-robot', 1)).toBe(true);
  });

  it('continues working safely when localStorage is blocked or throws', () => {
    const blocked = createBlockedStorage();

    expect(() => loadProgress(blocked)).not.toThrow();
    const loaded = loadProgress(blocked);
    expect(loaded).toEqual(createEmptyProgress());

    const updated = markLevelCompleted(loaded, 'robot-path', 1);
    expect(() => saveProgress(updated, blocked)).not.toThrow();
    expect(saveProgress(updated, blocked)).toBe(false);
    expect(isLevelUnlocked(updated, 'robot-path', 2)).toBe(true);
  });

  it('continues working safely when localStorage is null or contains corrupted JSON', () => {
    expect(loadProgress(null)).toEqual(createEmptyProgress());
    expect(saveProgress(createEmptyProgress(), null)).toBe(false);

    const storage = createMemoryStorage();
    storage.setItem(PROGRESS_STORAGE_KEY, '{not valid json');
    expect(loadProgress(storage)).toEqual(createEmptyProgress());
  });
});
