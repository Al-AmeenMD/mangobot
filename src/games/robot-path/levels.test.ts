import { describe, expect, it } from 'vitest';
import { findShortestPath, parseGrid, runPlan } from '../robot/engine';
import { getSlotCount, ROBOT_PATH_LEVELS } from './levels';

describe('robot path levels', () => {
  it('has 10 levels numbered 1 to 10 in order', () => {
    expect(ROBOT_PATH_LEVELS).toHaveLength(10);
    expect(ROBOT_PATH_LEVELS.map((level) => level.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
  });

  for (const level of ROBOT_PATH_LEVELS) {
    it(`level ${level.id} is solvable and has exact best length ${level.best}`, () => {
      const grid = parseGrid(level.grid);
      const shortest = findShortestPath(grid);

      expect(shortest).not.toBeNull();
      expect(shortest!.length).toBe(level.best);
      expect(runPlan(grid, shortest!).status).toBe('won');
      expect(getSlotCount(level)).toBe(level.best + 2);
    });
  }
});
