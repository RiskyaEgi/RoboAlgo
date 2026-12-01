'use client';

import React, { useState } from 'react';
import { Direction, RobotSkinId } from '@/types/game';
import { RotateCcw, RotateCw, Eye, Zap } from 'lucide-react';
import { Robot3D } from '@/components/Robot3D';
import { sound } from '@/lib/audio';

interface Maze3DBoardProps {
  grid: number[][];
  robotRow: number;
  robotCol: number;
  robotDir: Direction;
  status: 'idle' | 'running' | 'success' | 'failed';
  bumpDir: Direction | null;
  skin: RobotSkinId;
  visitedCells: string[];
  collectedChips: string[];
}

export const Maze3DBoard: React.FC<Maze3DBoardProps> = ({
  grid,
  robotRow,
  robotCol,
  robotDir,
  status,
  bumpDir,
  skin,
  visitedCells,
  collectedChips,
}) => {
  // Interactive 3D Camera Angles
  const [yawDeg, setYawDeg] = useState<number>(-28);
  const [tiltDeg, setTiltDeg] = useState<number>(54);

  const numRows = grid.length;
  const numCols = grid[0]?.length || 6;

  // Tile size in px for crisp 3D extrusion math
  const tileSize = numCols >= 7 ? 42 : 48;
  const wallHeight = 22;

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
    if (!dir) return { x: 0, y: 0 };
    switch (dir) {
      case 'UP':
        return { x: 0, y: -10 };
      case 'RIGHT':
        return { x: 10, y: 0 };
      case 'DOWN':
        return { x: 0, y: 10 };
      case 'LEFT':
        return { x: -10, y: 0 };
    }
  };

  const bump = getBumpOffset(bumpDir);

  return (
    <div className="w-full max-w-[460px] flex flex-col gap-2.5 select-none">
      {/* 3D Camera Controls HUD */}
      <div className="bg-white rounded-2xl border-2 border-indigo-200 px-3 py-2 shadow-xs flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700">
        <span className="flex items-center gap-1.5 text-indigo-700 font-extrabold">
          <span>🧊</span> Kamera 3D
        </span>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              sound.playClick();
              setYawDeg((y) => y - 25);
            }}
            className="flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-indigo-100 rounded-lg border border-slate-200 transition cursor-pointer"
            title="Putar Kamera ke Kiri"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Kiri</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setYawDeg((y) => y + 25);
            }}
            className="flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-indigo-100 rounded-lg border border-slate-200 transition cursor-pointer"
            title="Putar Kamera ke Kanan"
          >
            <span>Kanan</span>
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setTiltDeg((t) => (t > 45 ? 32 : 54));
            }}
            className="flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-indigo-100 rounded-lg border border-slate-200 transition cursor-pointer"
            title="Ubah Kemiringan Kamera"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{tiltDeg > 45 ? 'Atas' : '3D'}</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setYawDeg(-28);
              setTiltDeg(54);
            }}
            className="px-2 py-1 text-[11px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg border border-indigo-200 transition cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* 3D Isometric Viewport */}
      <div
        className="relative w-full aspect-square rounded-2xl border-2 border-indigo-300 bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-900 shadow-xl overflow-hidden flex items-center justify-center"
        style={{ perspective: '950px' }}
      >
        {/* Subtle Stars in 3D Sky Background */}
        <div className="absolute top-6 left-8 w-1.5 h-1.5 bg-white/70 rounded-full animate-pulse" />
        <div className="absolute top-12 right-12 w-2 h-2 bg-cyan-300/60 rounded-full animate-ping" />
        <div className="absolute bottom-10 left-12 w-1.5 h-1.5 bg-amber-300/60 rounded-full animate-pulse" />

        {/* 3D Rotated Board Base */}
        <div
          className="relative transition-transform duration-300 ease-out"
          style={{
            width: `${numCols * tileSize}px`,
            height: `${numRows * tileSize}px`,
            transform: `rotateX(${tiltDeg}deg) rotateZ(${yawDeg}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Base Slab Shadow */}
          <div
            className="absolute inset-0 bg-black/50 rounded-xl blur-md"
            style={{ transform: 'translateZ(-10px)' }}
          />

          {/* Grid Cells */}
          {grid.map((row, r) =>
            row.map((cell, c) => {
              const cellKey = `${r},${c}`;
              const isWall = cell === 0;
              const isStart = cell === 2;
              const isGoal = cell === 3;
              const hasChip = cell === 4 && !collectedChips.includes(cellKey);
              const isVisited = visitedCells.includes(cellKey);

              const leftPx = c * tileSize;
              const topPx = r * tileSize;

              if (isWall) {
                // TRUE 3D EXTRUDED WALL CUBE
                return (
                  <div
                    key={cellKey}
                    className="absolute"
                    style={{
                      width: `${tileSize}px`,
                      height: `${tileSize}px`,
                      left: `${leftPx}px`,
                      top: `${topPx}px`,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    {/* Top Face */}
                    <div
                      className="absolute inset-[1px] bg-gradient-to-br from-indigo-400 via-indigo-500 to-violet-600 border border-indigo-300/60 rounded-[3px]"
                      style={{ transform: `translateZ(${wallHeight}px)` }}
                    >
                      <div className="w-full h-full opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:6px_6px]" />
                    </div>

                    {/* Front Face (South) */}
                    <div
                      className="absolute left-[1px] right-[1px] bottom-0 bg-gradient-to-b from-indigo-700 to-indigo-900 border-x border-b border-indigo-950/60 origin-bottom"
                      style={{
                        height: `${wallHeight}px`,
                        transform: 'rotateX(-90deg)',
                      }}
                    />

                    {/* Back Face (North) */}
                    <div
                      className="absolute left-[1px] right-[1px] top-0 bg-indigo-800 border-x border-t border-indigo-950/60 origin-top"
                      style={{
                        height: `${wallHeight}px`,
                        transform: 'rotateX(90deg)',
                      }}
                    />

                    {/* Right Face (East) */}
                    <div
                      className="absolute top-[1px] bottom-[1px] right-0 bg-gradient-to-b from-violet-700 to-indigo-950 border-y border-r border-indigo-950/60 origin-right"
                      style={{
                        width: `${wallHeight}px`,
                        transform: 'rotateY(-90deg)',
                      }}
                    />

                    {/* Left Face (West) */}
                    <div
                      className="absolute top-[1px] bottom-[1px] left-0 bg-violet-600 border-y border-l border-indigo-950/60 origin-left"
                      style={{
                        width: `${wallHeight}px`,
                        transform: 'rotateY(90deg)',
                      }}
                    />
                  </div>
                );
              }

              // ILLUMINATED 3D FLOOR TILE
              return (
                <div
                  key={cellKey}
                  className="absolute flex items-center justify-center"
                  style={{
                    width: `${tileSize}px`,
                    height: `${tileSize}px`,
                    left: `${leftPx}px`,
                    top: `${topPx}px`,
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {/* Floor Slab */}
                  <div
                    className={`w-full h-full border transition-colors duration-300 flex items-center justify-center ${
                      isGoal
                        ? 'bg-emerald-400/90 border-emerald-200 shadow-[inset_0_0_12px_rgba(16,185,129,0.8)]'
                        : isStart
                        ? 'bg-sky-300 border-sky-200'
                        : isVisited
                        ? 'bg-amber-200 border-amber-300'
                        : 'bg-amber-100/95 border-amber-200/90'
                    }`}
                  >
                    {isStart && (
                      <div className="w-3.5 h-3.5 rounded-full bg-sky-600 border-2 border-white shadow" />
                    )}
                    {isVisited && !isStart && !isGoal && (
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80 shadow-[0_0_8px_#f59e0b]" />
                    )}
                  </div>

                  {/* Standing 3D Crystal Collectible */}
                  {hasChip && (
                    <div
                      className="absolute flex items-center justify-center pointer-events-none"
                      style={{
                        transform: `translateZ(18px) rotateZ(${-yawDeg}deg) rotateX(${-tiltDeg}deg)`,
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-200 border-2 border-white shadow-[0_0_12px_#fde047] flex items-center justify-center animate-bounce">
                        <Zap className="w-4 h-4 text-amber-900 fill-amber-900" />
                      </div>
                    </div>
                  )}

                  {/* Standing 3D Target Portal */}
                  {isGoal && (
                    <div
                      className="absolute flex items-center justify-center pointer-events-none"
                      style={{
                        transform: `translateZ(20px) rotateZ(${-yawDeg}deg) rotateX(${-tiltDeg}deg)`,
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-300 border-2 border-white shadow-[0_0_18px_#34d399] flex items-center justify-center animate-pulse text-base">
                        🏁
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}

          {/* STANDING 3D ROBOT CHARACTER */}
          <div
            className="absolute z-40 transition-all duration-300 ease-in-out flex items-center justify-center pointer-events-none"
            style={{
              width: `${tileSize}px`,
              height: `${tileSize}px`,
              left: `${robotCol * tileSize + bump.x}px`,
              top: `${robotRow * tileSize + bump.y}px`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Floor Direction Pointer Ring */}
            <div
              className="absolute w-[74%] h-[74%] rounded-full border-2 border-cyan-400/80 flex items-start justify-center transition-transform duration-200"
              style={{
                transform: `translateZ(2px) rotateZ(${getRotationDeg(robotDir)}deg)`,
              }}
            >
              <div className="w-2.5 h-2.5 -mt-1.5 rotate-45 bg-rose-500 border border-white" />
            </div>

            {/* Upright 3D Robot Facing Camera */}
            <div
              className="w-[46px] h-[46px] transition-transform duration-300"
              style={{
                transform: `translateZ(22px) rotateZ(${-yawDeg}deg) rotateX(${-tiltDeg}deg)`,
                transformStyle: 'preserve-3d',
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
