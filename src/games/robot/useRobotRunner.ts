import { useCallback, useEffect, useRef, useState } from 'react';
import type { RobotMood } from '../../components/artwork';
import {
  runPlan,
  type Direction,
  type ParsedGrid,
  type Position,
  type RunResult,
} from './engine';

export const STEP_DURATION_MS = 600;
const FAIL_RETURN_DELAY_MS = 900;

export interface RobotRunnerCallbacks {
  onWin?: (result: RunResult) => void;
  onFail?: (result: RunResult) => void;
  onBump?: (cardIndex: number) => void;
}

export interface RobotRunnerState {
  robotPosition: Position;
  robotMood: RobotMood;
  isRunning: boolean;
  activeCardIndex: number | null;
  bumpedCardIndex: number | null;
  hasWon: boolean;
  run: (cards: readonly Direction[]) => void;
  clearFeedback: () => void;
  reset: () => void;
}

export function useRobotRunner(
  grid: ParsedGrid,
  callbacks: RobotRunnerCallbacks = {},
): RobotRunnerState {
  const [robotPosition, setRobotPosition] = useState<Position>(grid.start);
  const [robotMood, setRobotMood] = useState<RobotMood>('idle');
  const [isRunning, setIsRunning] = useState(false);
  const [activeCardIndex, setActiveCardIndex] = useState<number | null>(null);
  const [bumpedCardIndex, setBumpedCardIndex] = useState<number | null>(null);
  const [hasWon, setHasWon] = useState(false);

  const timersRef = useRef<number[]>([]);
  const callbacksRef = useRef<RobotRunnerCallbacks>(callbacks);
  callbacksRef.current = callbacks;

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(fn, delayMs);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  const clearFeedback = useCallback(() => {
    if (isRunning) return;
    setBumpedCardIndex(null);
    setRobotMood('idle');
    setRobotPosition(grid.start);
  }, [grid.start, isRunning]);

  const reset = useCallback(() => {
    clearTimers();
    setIsRunning(false);
    setActiveCardIndex(null);
    setBumpedCardIndex(null);
    setHasWon(false);
    setRobotMood('idle');
    setRobotPosition(grid.start);
  }, [clearTimers, grid.start]);

  const run = useCallback(
    (cards: readonly Direction[]) => {
      if (isRunning || cards.length === 0) return;

      clearTimers();
      setIsRunning(true);
      setHasWon(false);
      setBumpedCardIndex(null);
      setRobotMood('idle');
      setRobotPosition(grid.start);

      const result = runPlan(grid, cards);

      const runStepAt = (stepIdx: number) => {
        const step = result.steps[stepIdx];
        if (!step) {
          // All cards finished without bumping.
          if (result.status === 'won') {
            setActiveCardIndex(null);
            setRobotMood('happy');
            setIsRunning(false);
            setHasWon(true);
            callbacksRef.current.onWin?.(result);
          } else {
            setActiveCardIndex(null);
            setRobotMood('puzzled');
            callbacksRef.current.onFail?.(result);
            schedule(() => {
              setRobotPosition(grid.start);
              setIsRunning(false);
            }, FAIL_RETURN_DELAY_MS);
          }
          return;
        }

        setActiveCardIndex(step.cardIndex);

        if (step.bumped) {
          setRobotMood('bump');
          setBumpedCardIndex(step.cardIndex);
          callbacksRef.current.onBump?.(step.cardIndex);

          schedule(() => {
            setRobotPosition(grid.start);
            setRobotMood('puzzled');
            setActiveCardIndex(null);
            setIsRunning(false);
            callbacksRef.current.onFail?.(result);
          }, FAIL_RETURN_DELAY_MS);
          return;
        }

        setRobotPosition(step.to);
        schedule(() => {
          runStepAt(stepIdx + 1);
        }, STEP_DURATION_MS);
      };

      // Small tick so starting from start renders cleanly before step 0 moves.
      schedule(() => {
        runStepAt(0);
      }, 40);
    },
    [clearTimers, grid, isRunning, schedule],
  );

  return {
    robotPosition,
    robotMood,
    isRunning,
    activeCardIndex,
    bumpedCardIndex,
    hasWon,
    run,
    clearFeedback,
    reset,
  };
}
