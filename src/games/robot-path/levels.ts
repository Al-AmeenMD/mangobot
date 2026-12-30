export interface RobotPathLevel {
  id: number;
  grid: readonly string[];
  best: number;
}

export const ROBOT_PATH_LEVELS: readonly RobotPathLevel[] = [
  { id: 1, grid: ['...', 'S.G', '...'], best: 2 },
  { id: 2, grid: ['.S.', '...', '.G.'], best: 2 },
  { id: 3, grid: ['S..', '...', '.G.'], best: 3 },
  { id: 4, grid: ['...', '..S', 'G..'], best: 3 },
  { id: 5, grid: ['S..', '...', '..G'], best: 4 },
  { id: 6, grid: ['S#G', '...', '...'], best: 4 },
  { id: 7, grid: ['..#G', '..#.', 'S...', '....'], best: 5 },
  { id: 8, grid: ['S.#.', '#...', '..#.', '...G'], best: 6 },
  { id: 9, grid: ['S#..', '.#.#', '....', '##.G'], best: 6 },
  { id: 10, grid: ['S...', '##..', '....', 'G.##'], best: 7 },
];

export function getSlotCount(level: RobotPathLevel): number {
  return level.best + 2;
}
