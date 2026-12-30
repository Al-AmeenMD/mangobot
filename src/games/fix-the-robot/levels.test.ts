import { describe, expect, it } from 'vitest';
import { parseDirections, parseGrid, runPlan } from '../robot/engine';
import { FIX_THE_ROBOT_LEVELS, shouldShowHint } from './levels';

describe('fix the robot levels', () => {
  it('has 8 levels numbered 1 to 8 in order', () => {
    expect(FIX_THE_ROBOT_LEVELS).toHaveLength(8);
    expect(FIX_THE_ROBOT_LEVELS.map((l) => l.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
    ]);
  });

  for (const level of FIX_THE_ROBOT_LEVELS) {
    it(`level ${level.id}: initial plan fails and fix succeeds`, () => {
      const grid = parseGrid(level.grid);
      const brokenResult = runPlan(grid, parseDirections(level.plan));
      const fixedResult = runPlan(grid, parseDirections(level.fix));

      expect(brokenResult.status).not.toBe('won');
      expect(fixedResult.status).toBe('won');
    });
  }

  it('shows hints at once for levels 1-6 and after 2 failed runs for levels 7-8', () => {
    for (let id = 1; id <= 6; id += 1) {
      expect(shouldShowHint(id, 0)).toBe(true);
    }
    for (const id of [7, 8]) {
      expect(shouldShowHint(id, 0)).toBe(false);
      expect(shouldShowHint(id, 1)).toBe(false);
      expect(shouldShowHint(id, 2)).toBe(true);
    }
  });
});
