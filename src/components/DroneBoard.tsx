'use client';

import React from 'react';
import { DroneWall, RobotSkinId } from '@/types/game';
import { Zap } from 'lucide-react';
import { Robot3D } from '@/components/Robot3D';

interface DroneBoardProps {
  dronePos: { x: number; y: number };
  droneAngle: number; // 0 = Right, 90 = Up, 180 = Left, 270 = Down
  hasChip: boolean;
  chipPos: { x: number; y: number } | null;
  goalPos: { x: number; y: number };
  walls: DroneWall[];
  trail: { x: number; y: number }[];
  status: 'idle' | 'running' | 'success' | 'failed';
  skin: RobotSkinId;
}

export const DroneBoard: React.FC<DroneBoardProps> = ({
  dronePos,
  droneAngle,
  hasChip,
  chipPos,
  goalPos,
  walls,
  trail,
  status,
  skin,
}) => {
  // Convert math coordinates (x: 0..100 left-to-right, y: 0..100 bottom-to-top) to SVG coordinates (0..100, y inverted)
  const toSvgY = (y: number) => 100 - y;

  // CSS rotation for Drone facing angle: 0° = right -> +90deg in CSS if drone faces UP by default
  const cssRotation = 90 - droneAngle;

  const isGoalReady = !chipPos || hasChip;

  const skinColors = {
    boti: { body: '#0ea5e9', border: '#0369a1', glow: '#38bdf8' },
    astro: { body: '#f59e0b', border: '#b45309', glow: '#fbbf24' },
    mecha: { body: '#8b5cf6', border: '#5b21b6', glow: '#a78bfa' },
  }[skin];

  const trailPoints = trail.map((pt) => `${pt.x},${toSvgY(pt.y)}`).join(' ');

  return (
    <div className="w-full max-w-[460px] flex flex-col gap-2.5">
      {/* Live Coordinate Telemetry HUD */}
      <div className="bg-white rounded-2xl border-2 border-sky-200 px-3.5 py-2 shadow-xs flex items-center justify-between text-xs font-bold text-slate-700">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-ping" />
          <span>
            Posisi: <span className="font-mono text-sky-700 font-black">({Math.round(dronePos.x)}, {Math.round(dronePos.y)})</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span>
            Arah: <span className="font-mono text-violet-700 font-black">{droneAngle}°</span>
          </span>
          {chipPos && (
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                hasChip
                  ? 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                  : 'bg-amber-100 text-amber-800 border border-amber-300'
              }`}
            >
              {hasChip ? 'Chip ⚡: Dapat!' : 'Chip ⚡: Belum'}
            </span>
          )}
        </div>
      </div>

      {/* Living 2D Sky Arena (0..100 x 0..100) */}
      <div className="relative w-full aspect-square rounded-2xl border-2 border-sky-300 bg-gradient-to-b from-sky-200 via-sky-50 to-emerald-50 shadow-md overflow-hidden select-none">
        {/* Drifting Animated Clouds */}
        <div className="absolute top-[12%] left-[10%] w-16 h-6 bg-white/70 rounded-full blur-[1px] animate-pulse pointer-events-none" />
        <div className="absolute top-[28%] right-[12%] w-20 h-7 bg-white/60 rounded-full blur-[1px] animate-pulse pointer-events-none" />
        <div className="absolute bottom-[22%] left-[25%] w-14 h-5 bg-white/50 rounded-full blur-[1px] pointer-events-none" />

        {/* Coordinate Grid Lines & Labels (20, 40, 60, 80) */}
        <svg viewBox="0 0 100 100" className="w-full h-full absolute inset-0">
          {/* Subtle Grid */}
          {[20, 40, 50, 60, 80].map((val) => (
            <React.Fragment key={val}>
              <line
                x1={val}
                y1={0}
                x2={val}
                y2={100}
                stroke={val === 50 ? '#94a3b8' : '#cbd5e1'}
                strokeWidth={val === 50 ? '0.35' : '0.2'}
                strokeDasharray={val === 50 ? '1.5,1.5' : undefined}
                opacity={0.65}
              />
              <line
                x1={0}
                y1={100 - val}
                x2={100}
                y2={100 - val}
                stroke={val === 50 ? '#94a3b8' : '#cbd5e1'}
                strokeWidth={val === 50 ? '0.35' : '0.2'}
                strokeDasharray={val === 50 ? '1.5,1.5' : undefined}
                opacity={0.65}
              />
            </React.Fragment>
          ))}

          {/* Axis Labels */}
          {[20, 50, 80].map((val) => (
            <React.Fragment key={`lbl-${val}`}>
              <text x={val - 2.2} y={98.2} fontSize="3" fill="#64748b" fontWeight="bold">
                {val}
              </text>
              <text x={1.2} y={100 - val + 1} fontSize="3" fill="#64748b" fontWeight="bold">
                {val}
              </text>
            </React.Fragment>
          ))}

          {/* Glowing Flight Trail */}
          {trail.length > 1 && (
            <polyline
              points={trailPoints}
              fill="none"
              stroke={skinColors.glow}
              strokeWidth="1.2"
              strokeDasharray="1.5,1.5"
              strokeLinecap="round"
              opacity={0.85}
            />
          )}

          {/* Hazard Laser Walls */}
          {walls.map((w, idx) => (
            <g key={idx}>
              {/* Outer Laser Glow */}
              <line
                x1={w.x1}
                y1={toSvgY(w.y1)}
                x2={w.x2}
                y2={toSvgY(w.y2)}
                stroke="#f43f5e"
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity={0.35}
              />
              {/* Core Laser Beam */}
              <line
                x1={w.x1}
                y1={toSvgY(w.y1)}
                x2={w.x2}
                y2={toSvgY(w.y2)}
                stroke="#e11d48"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {/* Metallic Anchor Caps */}
              <circle cx={w.x1} cy={toSvgY(w.y1)} r="2" fill="#334155" stroke="#ffffff" strokeWidth="0.5" />
              <circle cx={w.x2} cy={toSvgY(w.y2)} r="2" fill="#334155" stroke="#ffffff" strokeWidth="0.5" />
            </g>
          ))}
        </svg>

        {/* Landing Pad / Nest Target */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center pointer-events-none"
          style={{
            left: `${goalPos.x}%`,
            top: `${toSvgY(goalPos.y)}%`,
          }}
        >
          <div
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border-3 flex items-center justify-center shadow-md transition-all duration-300 ${
              isGoalReady
                ? 'bg-emerald-100/90 border-emerald-500 animate-pulse'
                : 'bg-amber-50/90 border-amber-400 border-dashed'
            }`}
          >
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white font-black text-sm shadow-inner ${
                isGoalReady ? 'bg-emerald-500' : 'bg-amber-400'
              }`}
            >
              🎯
            </div>
          </div>
        </div>

        {/* Floating Energy Chip Collectible (if present and not yet collected) */}
        {chipPos && !hasChip && (
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none animate-bounce"
            style={{
              left: `${chipPos.x}%`,
              top: `${toSvgY(chipPos.y)}%`,
            }}
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-300 border-2 border-white shadow-lg flex items-center justify-center ring-4 ring-amber-300/40">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-amber-900 fill-amber-900" />
            </div>
          </div>
        )}

        {/* Animated 3D Robot Drone */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none transition-all duration-75"
          style={{
            left: `${dronePos.x}%`,
            top: `${toSvgY(dronePos.y)}%`,
          }}
        >
          <div
            className="relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center transition-transform duration-150"
            style={{
              transform: `rotate(${cssRotation}deg)`,
            }}
          >
            <Robot3D
              skin={skin}
              status={status}
              variant="drone"
              hasChip={hasChip}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
