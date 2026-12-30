export type PatternShape = 'red' | 'blue' | 'star' | 'green';

export type PatternToken = PatternShape | '?';

export const ALL_PATTERN_SHAPES: readonly PatternShape[] = [
  'red',
  'blue',
  'star',
  'green',
];

export const SHAPE_LABELS: Record<PatternShape, string> = {
  red: 'Red circle',
  blue: 'Blue square',
  star: 'Yellow star',
  green: 'Green triangle',
};

export const REPEAT_UNIT_SLOTS = 4;
export const REPEAT_MIN_TIMES = 1;
export const REPEAT_MAX_TIMES = 5;
export const REPEAT_MIN_WIN_TIMES = 2;

export interface NextPatternLevel {
  id: number;
  mode: 'next';
  pattern: readonly PatternToken[];
  choices: readonly PatternShape[];
  answer: PatternShape;
}

export interface RepeatPatternLevel {
  id: number;
  mode: 'repeat';
  target: readonly PatternShape[];
  unit: readonly PatternShape[];
  times: number;
}

export type PatternPartyLevel = NextPatternLevel | RepeatPatternLevel;

export function checkNextAnswer(
  level: NextPatternLevel,
  choice: PatternShape,
): boolean {
  return choice === level.answer;
}

export function fillPatternGap(
  pattern: readonly PatternToken[],
  shape: PatternShape,
): PatternShape[] {
  return pattern.map((token) => (token === '?' ? shape : token));
}

export function expandRepeat(
  unit: readonly PatternShape[],
  times: number,
): PatternShape[] {
  const result: PatternShape[] = [];
  if (unit.length === 0 || times <= 0) return result;
  for (let t = 0; t < times; t += 1) {
    for (const shape of unit) {
      result.push(shape);
    }
  }
  return result;
}

export type RepeatCheckReason =
  | 'ok'
  | 'empty-unit'
  | 'too-few-repeats'
  | 'mismatch';

export interface RepeatCheckResult {
  passed: boolean;
  reason: RepeatCheckReason;
  expanded: PatternShape[];
}

export function checkRepeatAnswer(
  target: readonly PatternShape[],
  unit: readonly PatternShape[],
  times: number,
): RepeatCheckResult {
  const expanded = expandRepeat(unit, times);

  if (unit.length === 0) {
    return { passed: false, reason: 'empty-unit', expanded };
  }

  if (times < REPEAT_MIN_WIN_TIMES) {
    return { passed: false, reason: 'too-few-repeats', expanded };
  }

  if (expanded.length !== target.length) {
    return { passed: false, reason: 'mismatch', expanded };
  }

  for (let i = 0; i < target.length; i += 1) {
    if (expanded[i] !== target[i]) {
      return { passed: false, reason: 'mismatch', expanded };
    }
  }

  return { passed: true, reason: 'ok', expanded };
}
