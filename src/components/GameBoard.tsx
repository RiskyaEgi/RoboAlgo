'use client';

import React from 'react';
import { Direction, GameMode, MathOp, RobotSkinId } from '@/types/game';
import { Zap, BatteryCharging } from 'lucide-react';
import { Robot3D } from '@/components/Robot3D';

interface GameBoardProps {
  mode: GameMode;
  grid: number[][];
  robotRow: number;
  robotCol: number;
  robotDir: Direction;
  status: 'idle' | 'running' | 'success' | 'failed';
  bumpDir: Direction | null;
  skin: RobotSkinId;
  visitedCells: string[];
  collectedChips: string[];
  // Khusus Mode Matematika
  mathTiles?: Record<string, MathOp>;
  currentEnergy?: number;
  targetEnergy?: number;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  mode,
  grid,
  robotRow,
  robotCol,
  robotDir,
  status,
  bumpDir,
  skin,
  visitedCells,
  collectedChips,
  mathTiles,
  currentEnergy = 0,
  targetEnergy = 0,
}) => {
  const numRows = grid.length;
  const numCols = grid[0]?.length || 8;

  const isPath = (r: number, c: number) => {
    if (r < 0 || r >= numRows || c < 0 || c >= numCols) return false;
    return grid[r][c] !== 0;
  };

  const shouldShowWallDecor = (r: number, c: number) => {
    if (isPath(r, c)) return false;
    return (r * 3 + c * 5) % 4 === 0 || (r + c * 2) % 5 === 0;
  };

  const getRotationDeg = (dir: Direction) => {
    switch (dir) {
      case 'UP':
        return 0;
      case 'RIGHT':
        return 90;
      case 'DOWN':
        return 180;
      case 'LEFT':
        return 270;
    }
  };

  const getBumpOffset = (dir: Direction | null) => {
    if (!dir) return 'translate(0px, 0px)';
    switch (dir) {
      case 'UP':
        return 'translate(0px, -12px)';
      case 'RIGHT':
        return 'translate(12px, 0px)';
      case 'DOWN':
        return 'translate(0px, 12px)';
      case 'LEFT':
        return 'translate(-12px, 0px)';
    }
  };

  const themeStyles = {
    boti: {
      boardBg: 'bg-gradient-to-br from-[#eef2f6] to-[#e2e8f0] border-slate-300',
      wallBlock: 'bg-white/60 border-slate-300/70 shadow-2xs',
      roadBg: 'bg-[#fde047]',
      roadBorder: 'border-[#a16207]/60',
      trailDot: 'bg-violet-500/60',
      robotPrimary: 'from-cyan-400 via-sky-500 to-blue-600 border-blue-900',
      eyeColor: 'bg-cyan-300 shadow-[0_0_6px_#67e8f9]',
    },
    astro: {
      boardBg: 'bg-gradient-to-br from-slate-800 to-indigo-950 border-slate-700',
      wallBlock: 'bg-slate-700/40 border-slate-600/40 shadow-2xs',
      roadBg: 'bg-amber-400',
      roadBorder: 'border-amber-700',
      trailDot: 'bg-cyan-300/70',
      robotPrimary: 'from-orange-400 via-amber-500 to-orange-600 border-amber-900',
      eyeColor: 'bg-amber-200 shadow-[0_0_6px_#fde68a]',
    },
    mecha: {
      boardBg: 'bg-gradient-to-br from-emerald-50 to-teal-100 border-emerald-300',
      wallBlock: 'bg-white/60 border-emerald-200/80 shadow-2xs',
      roadBg: 'bg-[#fde047]',
      roadBorder: 'border-emerald-700/60',
      trailDot: 'bg-emerald-600/60',
      robotPrimary: 'from-violet-500 via-purple-600 to-indigo-700 border-indigo-950',
      eyeColor: 'bg-emerald-300 shadow-[0_0_6px_#6ee7b7]',
    },
  }[skin];

  const isEnergyMatched = mode === 'math' && currentEnergy === targetEnergy;
  const energyPct =
    targetEnergy > 0 ? Math.min(100, Math.max(0, Math.round((currentEnergy / targetEnergy) * 100))) : 0;

  return (
    <div className="w-full max-w-[460px] flex flex-col gap-2.5">
      {/* Live Concrete Battery Energy Meter (Only in Math Mode) */}
      {mode === 'math' && (
        <div className="bg-white rounded-2xl border-2 border-emerald-300 p-3 shadow-sm">
          <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
            <div className="flex items-center gap-1.5 text-slate-700">
              <BatteryCharging className="w-4 h-4 text-emerald-600" />
              <span>Energi Robot Saat Ini:</span>
              <span
                className={`px-2 py-0.5 rounded-lg text-sm font-black ${
                  isEnergyMatched
                    ? 'bg-emerald-100 text-emerald-700'
                    : currentEnergy > targetEnergy
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {currentEnergy}
              </span>
            </div>

            <div className="flex items-center gap-1 text-slate-600">
              <span>Target Gerbang:</span>
              <span className="bg-slate-800 text-white px-2 py-0.5 rounded-lg text-sm font-black">
                {targetEnergy}
              </span>
            </div>
          </div>

          {/* Visual Energy Bar */}
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
            <div
              className={`h-full transition-all duration-300 rounded-full ${
                isEnergyMatched
                  ? 'bg-emerald-500'
                  : currentEnergy > targetEnergy
                  ? 'bg-rose-500'
                  : 'bg-amber-400'
              }`}
              style={{ width: `${energyPct}%` }}
            />
          </div>
        </div>
      )}

      {/* 8x8 Maze Grid */}
      <div
        className={`relative w-full aspect-square rounded-2xl border-2 ${themeStyles.boardBg} shadow-md overflow-hidden select-none p-2`}
      >
        <div
          className="w-full h-full grid relative"
          style={{
            gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${numRows}, minmax(0, 1fr))`,
          }}
        >
          {grid.map((row, r) =>
            row.map((cell, c) => {
              const cellKey = `${r},${c}`;
              const pathHere = cell !== 0;
              const connUp = isPath(r - 1, c);
              const connDown = isPath(r + 1, c);
              const connLeft = isPath(r, c - 1);
              const connRight = isPath(r, c + 1);
              const isStart = cell === 2;
              const isGoal = cell === 3;
              const hasChip = mode === 'maze' && cell === 4 && !collectedChips.includes(cellKey);
              const mathOp = mode === 'math' && mathTiles ? mathTiles[cellKey] : undefined;
              const isMathCollected = collectedChips.includes(cellKey);
              const isVisited = visitedCells.includes(cellKey);

              return (
                <div key={cellKey} className="relative w-full h-full flex items-center justify-center">
                  {/* Decorative Wall Blocks */}
                  {!pathHere && shouldShowWallDecor(r, c) && (
                    <div
                      className={`w-[72%] h-[72%] rounded-lg border ${themeStyles.wallBlock} relative`}
                    >
                      {(r + c) % 2 === 0 && (
                        <div
                          className={`absolute -bottom-1 -right-1 w-1/2 h-1/2 border ${themeStyles.wallBlock} rounded-sm`}
                        />
                      )}
                    </div>
                  )}

                  {/* Connected Road Path */}
                  {pathHere && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <div
                        className={`w-[60%] h-[60%] ${themeStyles.roadBg} z-10 rounded-md relative flex items-center justify-center`}
                      >
                        {isVisited && !isStart && !isGoal && !mathOp ? (
                          <div
                            className={`w-2 h-2 rounded-full ${themeStyles.trailDot} animate-in zoom-in duration-200`}
                          />
                        ) : (
                          !mathOp && <div className="w-1.5 h-1.5 rounded-full bg-white/75" />
                        )}
                      </div>

                      {connUp && (
                        <div
                          className={`absolute top-0 w-[60%] h-[54%] ${themeStyles.roadBg} border-x-2 ${themeStyles.roadBorder} z-10 flex justify-center`}
                        >
                          <div className="w-0.5 h-2 bg-white/80 mt-1 rounded-full" />
                        </div>
                      )}
                      {!connUp && (
                        <div
                          className={`absolute top-[20%] w-[60%] h-[2px] ${themeStyles.roadBorder} bg-[#a16207]/60 z-20 rounded-full`}
                        />
                      )}

                      {connDown && (
                        <div
                          className={`absolute bottom-0 w-[60%] h-[54%] ${themeStyles.roadBg} border-x-2 ${themeStyles.roadBorder} z-10 flex justify-center items-end`}
                        >
                          <div className="w-0.5 h-2 bg-white/80 mb-1 rounded-full" />
                        </div>
                      )}
                      {!connDown && (
                        <div
                          className={`absolute bottom-[20%] w-[60%] h-[2px] ${themeStyles.roadBorder} bg-[#a16207]/60 z-20 rounded-full`}
                        />
                      )}

                      {connLeft && (
                        <div
                          className={`absolute left-0 h-[60%] w-[54%] ${themeStyles.roadBg} border-y-2 ${themeStyles.roadBorder} z-10 flex items-center`}
                        >
                          <div className="h-0.5 w-2 bg-white/80 ml-1 rounded-full" />
                        </div>
                      )}
                      {!connLeft && (
                        <div
                          className={`absolute left-[20%] h-[60%] w-[2px] ${themeStyles.roadBorder} bg-[#a16207]/60 z-20 rounded-full`}
                        />
                      )}

                      {connRight && (
                        <div
                          className={`absolute right-0 h-[60%] w-[54%] ${themeStyles.roadBg} border-y-2 ${themeStyles.roadBorder} z-10 flex items-center justify-end`}
                        >
                          <div className="h-0.5 w-2 bg-white/80 mr-1 rounded-full" />
                        </div>
                      )}
                      {!connRight && (
                        <div
                          className={`absolute right-[20%] h-[60%] w-[2px] ${themeStyles.roadBorder} bg-[#a16207]/60 z-20 rounded-full`}
                        />
                      )}

                      {/* Start Pad */}
                      {isStart && (
                        <div className="w-[46%] h-[46%] rounded-full bg-emerald-500 border-2 border-emerald-800 z-20 shadow-inner" />
                      )}

                      {/* Energy Chip (Maze Mode) */}
                      {hasChip && (
                        <div className="z-20 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-tr from-sky-500 to-cyan-300 border-2 border-white shadow-md flex items-center justify-center animate-pulse">
                          <Zap className="w-3.5 h-3.5 text-yellow-200 fill-yellow-200" />
                        </div>
                      )}

                      {/* Concrete Math Battery Badge (Math Mode) */}
                      {mathOp && (
                        <div
                          className={`z-20 px-1 sm:px-1.5 py-0.5 rounded-lg border-2 font-black ${
                            numCols >= 10 ? 'text-[9px] sm:text-[10px]' : 'text-[10px] sm:text-xs'
                          } shadow-sm transition-all ${
                            isMathCollected
                              ? 'opacity-30 scale-90 bg-slate-200 border-slate-400 text-slate-500'
                              : mathOp.op === '+'
                              ? 'bg-emerald-500 border-emerald-800 text-white animate-pulse'
                              : mathOp.op === '*'
                              ? 'bg-sky-500 border-blue-900 text-white animate-pulse'
                              : mathOp.op === '/'
                              ? 'bg-amber-500 border-amber-900 text-white animate-pulse'
                              : 'bg-rose-500 border-rose-900 text-white animate-pulse'
                          }`}
                        >
                          {mathOp.op === '*'
                            ? `×${mathOp.value}`
                            : mathOp.op === '/'
                            ? `÷${mathOp.value}`
                            : `${mathOp.op}${mathOp.value}`}
                        </div>
                      )}

                      {/* Goal Marker */}
                      {isGoal && mode === 'maze' && (
                        <div className="absolute -top-1.5 z-20 flex flex-col items-center pointer-events-none animate-bounce">
                          <svg viewBox="0 0 24 24" className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-md">
                            <path
                              d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
                              fill="#ef4444"
                              stroke="#7f1d1d"
                              strokeWidth="1.8"
                            />
                            <circle cx="12" cy="9" r="3" fill="#ffffff" />
                          </svg>
                        </div>
                      )}

                      {/* Concrete Target Energy Gate (Math Mode) */}
                      {isGoal && mode === 'math' && (
                        <div
                          className={`z-20 px-1.5 py-1 rounded-xl border-2 font-black text-[10px] sm:text-xs shadow-md flex items-center gap-0.5 transition-all ${
                            isEnergyMatched
                              ? 'bg-emerald-500 border-emerald-800 text-white scale-110 animate-bounce'
                              : 'bg-rose-600 border-rose-950 text-white'
                          }`}
                        >
                          <span>🎯</span>
                          <span>{targetEnergy}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}

        {/* Animated 3D Robot Overlay */}
        <div
          className="absolute z-30 transition-all duration-300 ease-in-out flex items-center justify-center pointer-events-none"
          style={{
            width: `${100 / numCols}%`,
            height: `${100 / numRows}%`,
            left: `${(robotCol * 100) / numCols}%`,
            top: `${(robotRow * 100) / numRows}%`,
            transform: getBumpOffset(bumpDir),
          }}
        >
          <div
            className="w-[88%] h-[88%] relative flex items-center justify-center transition-transform duration-200"
            style={{
              transform: `rotate(${getRotationDeg(robotDir)}deg)`,
            }}
          >
            <Robot3D skin={skin} status={status} variant="ground" />
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};
