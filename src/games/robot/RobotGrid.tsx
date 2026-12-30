import {
  MangoTreeSvg,
  ObstacleSvg,
  RobotSvg,
  type RobotMood,
} from '../../components/artwork';
import type { ParsedGrid, Position } from './engine';

export interface RobotGridProps {
  grid: ParsedGrid;
  robotPosition: Position;
  robotMood?: RobotMood;
  className?: string;
}

export function RobotGrid({
  grid,
  robotPosition,
  robotMood = 'idle',
  className = '',
}: RobotGridProps) {
  return (
    <div
      role="img"
      aria-label={`Robot grid, ${grid.rows} by ${grid.cols}`}
      className={`relative aspect-square overflow-hidden rounded-3xl border-4 border-amber-400 bg-amber-100 p-1.5 shadow-md ${className}`.trim()}
    >
      <div className="relative h-full w-full">
        {/* Static cells */}
        <div
          className="grid h-full w-full"
          style={{
            gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${grid.rows}, minmax(0, 1fr))`,
          }}
        >
          {grid.cells.map((rowCells, r) =>
            rowCells.map((cell, c) => {
              const isAlt = (r + c) % 2 === 1;
              const isGoal = cell === 'goal';
              const isStart = cell === 'start';

              return (
                <div key={`${r}-${c}`} className="p-0.5 sm:p-1">
                  <div
                    className={`relative flex h-full w-full items-center justify-center rounded-xl border-2 ${
                      isGoal
                        ? 'border-emerald-400 bg-emerald-100'
                        : isAlt
                          ? 'border-amber-200/80 bg-lime-100/80'
                          : 'border-amber-200/80 bg-amber-50'
                    }`}
                  >
                    {isStart && (
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 rounded-full bg-amber-300/80"
                      />
                    )}
                    {cell === 'obstacle' && (
                      <ObstacleSvg className="h-[82%] w-[82%]" />
                    )}
                    {isGoal && <MangoTreeSvg className="h-[88%] w-[88%]" />}
                  </div>
                </div>
              );
            }),
          )}
        </div>

        {/* Smoothly animated robot overlay */}
        <div
          className="pointer-events-none absolute top-0 left-0 flex items-center justify-center p-0.5 transition-transform duration-500 ease-in-out sm:p-1"
          style={{
            width: `${100 / grid.cols}%`,
            height: `${100 / grid.rows}%`,
            transform: `translate3d(${robotPosition.col * 100}%, ${robotPosition.row * 100}%, 0)`,
          }}
        >
          <RobotSvg mood={robotMood} className="h-[84%] w-[84%] drop-shadow-sm" />
        </div>
      </div>
    </div>
  );
}
