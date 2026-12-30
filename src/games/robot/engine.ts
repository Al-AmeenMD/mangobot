export type Direction = 'U' | 'D' | 'L' | 'R';

export interface Position {
  row: number;
  col: number;
}

export type CellKind = 'empty' | 'start' | 'goal' | 'obstacle';

export interface ParsedGrid {
  rows: number;
  cols: number;
  cells: CellKind[][];
  start: Position;
  goal: Position;
}

export interface RunStep {
  cardIndex: number;
  direction: Direction;
  from: Position;
  to: Position;
  attempted: Position;
  bumped: boolean;
  bumpReason?: 'wall' | 'obstacle';
  onGoal: boolean;
}

export type RunStatus = 'won' | 'bumped' | 'not-at-goal';

export interface RunResult {
  status: RunStatus;
  steps: RunStep[];
  finalPosition: Position;
  bumpedIndex: number | null;
  passedOverGoal: boolean;
}

const DELTAS: Record<Direction, Position> = {
  U: { row: -1, col: 0 },
  D: { row: 1, col: 0 },
  L: { row: 0, col: -1 },
  R: { row: 0, col: 1 },
};

export const ALL_DIRECTIONS: readonly Direction[] = ['U', 'D', 'L', 'R'];

export function samePosition(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

export function isDirection(value: string): value is Direction {
  return value === 'U' || value === 'D' || value === 'L' || value === 'R';
}

export function parseDirections(plan: string): Direction[] {
  const result: Direction[] = [];
  for (const ch of plan) {
    if (!isDirection(ch)) {
      throw new Error(`Invalid direction character: "${ch}"`);
    }
    result.push(ch);
  }
  return result;
}

export function parseGrid(gridRows: readonly string[]): ParsedGrid {
  if (gridRows.length === 0) {
    throw new Error('Grid must have at least one row');
  }

  const firstRow = gridRows[0];
  if (!firstRow || firstRow.length === 0) {
    throw new Error('Grid rows must not be empty');
  }

  const rows = gridRows.length;
  const cols = firstRow.length;
  const cells: CellKind[][] = [];
  let start: Position | null = null;
  let goal: Position | null = null;

  for (let r = 0; r < rows; r += 1) {
    const rowStr = gridRows[r];
    if (!rowStr || rowStr.length !== cols) {
      throw new Error(`Grid row ${r} does not match expected width ${cols}`);
    }

    const rowCells: CellKind[] = [];
    for (let c = 0; c < cols; c += 1) {
      const ch = rowStr[c];
      switch (ch) {
        case '.':
          rowCells.push('empty');
          break;
        case '#':
          rowCells.push('obstacle');
          break;
        case 'S':
          if (start) {
            throw new Error('Grid contains more than one start (S)');
          }
          start = { row: r, col: c };
          rowCells.push('start');
          break;
        case 'G':
          if (goal) {
            throw new Error('Grid contains more than one goal (G)');
          }
          goal = { row: r, col: c };
          rowCells.push('goal');
          break;
        default:
          throw new Error(`Unexpected grid character "${ch}" at (${r}, ${c})`);
      }
    }
    cells.push(rowCells);
  }

  if (!start) {
    throw new Error('Grid is missing a start (S)');
  }
  if (!goal) {
    throw new Error('Grid is missing a goal (G)');
  }

  return { rows, cols, cells, start, goal };
}

export function isInsideGrid(grid: ParsedGrid, pos: Position): boolean {
  return (
    pos.row >= 0 &&
    pos.row < grid.rows &&
    pos.col >= 0 &&
    pos.col < grid.cols
  );
}

export function isObstacle(grid: ParsedGrid, pos: Position): boolean {
  const row = grid.cells[pos.row];
  if (!row) return false;
  return row[pos.col] === 'obstacle';
}

export function stepPosition(pos: Position, direction: Direction): Position {
  const delta = DELTAS[direction];
  return {
    row: pos.row + delta.row,
    col: pos.col + delta.col,
  };
}

export function runPlan(
  grid: ParsedGrid,
  cards: readonly Direction[],
): RunResult {
  let current: Position = { ...grid.start };
  const steps: RunStep[] = [];
  let passedOverGoal = false;

  for (let i = 0; i < cards.length; i += 1) {
    const direction = cards[i];
    if (!direction) continue;

    const attempted = stepPosition(current, direction);
    const outOfBounds = !isInsideGrid(grid, attempted);
    const hitObstacle = !outOfBounds && isObstacle(grid, attempted);

    if (outOfBounds || hitObstacle) {
      steps.push({
        cardIndex: i,
        direction,
        from: current,
        to: current,
        attempted,
        bumped: true,
        bumpReason: outOfBounds ? 'wall' : 'obstacle',
        onGoal: samePosition(current, grid.goal),
      });
      return {
        status: 'bumped',
        steps,
        finalPosition: current,
        bumpedIndex: i,
        passedOverGoal,
      };
    }

    const onGoal = samePosition(attempted, grid.goal);
    if (onGoal && i < cards.length - 1) {
      passedOverGoal = true;
    }

    steps.push({
      cardIndex: i,
      direction,
      from: current,
      to: attempted,
      attempted,
      bumped: false,
      onGoal,
    });
    current = attempted;
  }

  const finishedOnGoal = samePosition(current, grid.goal);
  return {
    status: finishedOnGoal ? 'won' : 'not-at-goal',
    steps,
    finalPosition: current,
    bumpedIndex: null,
    passedOverGoal,
  };
}

/**
 * Breadth-first search for a shortest valid path from start to goal.
 * Returns the sequence of directions, or null if no path exists.
 */
export function findShortestPath(grid: ParsedGrid): Direction[] | null {
  if (samePosition(grid.start, grid.goal)) {
    return [];
  }

  interface QueueNode {
    pos: Position;
    path: Direction[];
  }

  const visited = new Set<string>([`${grid.start.row},${grid.start.col}`]);
  const queue: QueueNode[] = [{ pos: grid.start, path: [] }];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;

    for (const dir of ALL_DIRECTIONS) {
      const next = stepPosition(current.pos, dir);
      if (!isInsideGrid(grid, next) || isObstacle(grid, next)) {
        continue;
      }

      const key = `${next.row},${next.col}`;
      if (visited.has(key)) {
        continue;
      }

      const nextPath = [...current.path, dir];
      if (samePosition(next, grid.goal)) {
        return nextPath;
      }

      visited.add(key);
      queue.push({ pos: next, path: nextPath });
    }
  }

  return null;
}
