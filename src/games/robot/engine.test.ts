import { describe, expect, it } from 'vitest';
import {
  findShortestPath,
  parseDirections,
  parseGrid,
  runPlan,
} from './engine';

describe('robot run logic', () => {
  it('moves in all four screen directions and finishes on the goal', () => {
    const grid = parseGrid(['S..', '...', '..G']);
    const result = runPlan(grid, ['R', 'D', 'R', 'D']);

    expect(result.status).toBe('won');
    expect(result.bumpedIndex).toBeNull();
    expect(result.finalPosition).toEqual({ row: 2, col: 2 });
    expect(result.steps).toHaveLength(4);
    expect(result.steps[0]?.to).toEqual({ row: 0, col: 1 });
    expect(result.steps[1]?.to).toEqual({ row: 1, col: 1 });
    expect(result.steps[2]?.to).toEqual({ row: 1, col: 2 });
    expect(result.steps[3]?.to).toEqual({ row: 2, col: 2 });
    expect(result.steps[3]?.onGoal).toBe(true);
  });

  it('moves up and left correctly', () => {
    const grid = parseGrid(['G..', '...', '..S']);
    const result = runPlan(grid, parseDirections('UULL'));

    expect(result.status).toBe('won');
    expect(result.finalPosition).toEqual({ row: 0, col: 0 });
  });

  it('stops on a bump when moving off the grid edge', () => {
    const grid = parseGrid(['S.G', '...', '...']);
    const result = runPlan(grid, ['U', 'R', 'R']);

    expect(result.status).toBe('bumped');
    expect(result.bumpedIndex).toBe(0);
    expect(result.steps).toHaveLength(1);
    expect(result.steps[0]?.bumped).toBe(true);
    expect(result.steps[0]?.bumpReason).toBe('wall');
    expect(result.steps[0]?.to).toEqual({ row: 0, col: 0 });
    expect(result.finalPosition).toEqual({ row: 0, col: 0 });
  });

  it('stops on a bump when moving into an obstacle and keeps remaining cards unrun', () => {
    const grid = parseGrid(['S#G', '...', '...']);
    const result = runPlan(grid, ['R', 'R']);

    expect(result.status).toBe('bumped');
    expect(result.bumpedIndex).toBe(0);
    expect(result.steps).toHaveLength(1);
    expect(result.steps[0]?.bumped).toBe(true);
    expect(result.steps[0]?.bumpReason).toBe('obstacle');
    expect(result.steps[0]?.attempted).toEqual({ row: 0, col: 1 });
    expect(result.finalPosition).toEqual({ row: 0, col: 0 });
  });

  it('does not count passing over the goal as winning if more cards move the robot away', () => {
    const grid = parseGrid(['...', 'SG.', '...']);
    const result = runPlan(grid, ['R', 'R']);

    expect(result.status).toBe('not-at-goal');
    expect(result.passedOverGoal).toBe(true);
    expect(result.bumpedIndex).toBeNull();
    expect(result.finalPosition).toEqual({ row: 1, col: 2 });
  });

  it('does not win if passing over the goal and then bumping into a wall', () => {
    const grid = parseGrid(['...', 'S.G', '...']);
    const result = runPlan(grid, ['R', 'R', 'R']);

    expect(result.status).toBe('bumped');
    expect(result.passedOverGoal).toBe(true);
    expect(result.bumpedIndex).toBe(2);
    expect(result.finalPosition).toEqual({ row: 1, col: 2 });
  });

  it('accepts a longer valid path that passes over the goal and returns to finish on it', () => {
    const grid = parseGrid(['...', 'SG.', '...']);
    const result = runPlan(grid, ['R', 'R', 'L']);

    expect(result.status).toBe('won');
    expect(result.passedOverGoal).toBe(true);
    expect(result.finalPosition).toEqual({ row: 1, col: 1 });
  });

  it('returns not-at-goal for an empty plan when start and goal differ', () => {
    const grid = parseGrid(['S.G']);
    const result = runPlan(grid, []);

    expect(result.status).toBe('not-at-goal');
    expect(result.steps).toHaveLength(0);
    expect(result.finalPosition).toEqual({ row: 0, col: 0 });
  });

  it('finds a shortest path around obstacles via BFS', () => {
    const grid = parseGrid(['S#G', '...', '...']);
    const shortest = findShortestPath(grid);

    expect(shortest).not.toBeNull();
    expect(shortest?.length).toBe(4);
    expect(runPlan(grid, shortest!).status).toBe('won');
  });
});
