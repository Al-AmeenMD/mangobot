import { describe, expect, it } from 'vitest';
import {
  checkNextAnswer,
  checkRepeatAnswer,
  expandRepeat,
  fillPatternGap,
  REPEAT_MAX_TIMES,
  REPEAT_MIN_TIMES,
  REPEAT_UNIT_SLOTS,
} from './engine';
import { PATTERN_PARTY_LEVELS } from './levels';

describe('pattern party logic and levels', () => {
  it('has 10 levels numbered 1 to 10 in order', () => {
    expect(PATTERN_PARTY_LEVELS).toHaveLength(10);
    expect(PATTERN_PARTY_LEVELS.map((l) => l.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
  });

  it('validates all Part A ("next") levels', () => {
    const partA = PATTERN_PARTY_LEVELS.filter((l) => l.mode === 'next');
    expect(partA).toHaveLength(5);

    for (const level of partA) {
      expect(level.choices).toContain(level.answer);
      expect(level.pattern.filter((t) => t === '?')).toHaveLength(1);
      expect(checkNextAnswer(level, level.answer)).toBe(true);

      const filled = fillPatternGap(level.pattern, level.answer);
      expect(filled).toHaveLength(level.pattern.length);

      for (const choice of level.choices) {
        if (choice !== level.answer) {
          expect(checkNextAnswer(level, choice)).toBe(false);
        }
      }
    }
  });

  it('validates all Part B ("repeat") levels and canonical solutions', () => {
    const partB = PATTERN_PARTY_LEVELS.filter((l) => l.mode === 'repeat');
    expect(partB).toHaveLength(5);

    for (const level of partB) {
      expect(level.unit.length).toBeGreaterThanOrEqual(1);
      expect(level.unit.length).toBeLessThanOrEqual(REPEAT_UNIT_SLOTS);
      expect(level.times).toBeGreaterThanOrEqual(REPEAT_MIN_TIMES);
      expect(level.times).toBeLessThanOrEqual(REPEAT_MAX_TIMES);
      expect(level.times).toBeGreaterThanOrEqual(2);

      const expanded = expandRepeat(level.unit, level.times);
      expect(expanded).toEqual(level.target);

      const check = checkRepeatAnswer(level.target, level.unit, level.times);
      expect(check.passed).toBe(true);
      expect(check.reason).toBe('ok');
      expect(check.expanded).toEqual(level.target);
    }
  });

  it('rejects a repeat count of 1 even when the unit equals the target', () => {
    const result = checkRepeatAnswer(['red', 'red', 'red'], ['red', 'red', 'red'], 1);
    expect(result.passed).toBe(false);
    expect(result.reason).toBe('too-few-repeats');
    expect(result.expanded).toEqual(['red', 'red', 'red']);
  });

  it('rejects an empty unit', () => {
    const result = checkRepeatAnswer(['red', 'blue'], [], 2);
    expect(result.passed).toBe(false);
    expect(result.reason).toBe('empty-unit');
    expect(result.expanded).toEqual([]);
  });

  it('rejects a mismatched expanded sequence', () => {
    const result = checkRepeatAnswer(
      ['red', 'blue', 'red', 'blue'],
      ['blue', 'red'],
      2,
    );
    expect(result.passed).toBe(false);
    expect(result.reason).toBe('mismatch');
    expect(result.expanded).toEqual(['blue', 'red', 'blue', 'red']);
  });
});
