'use client';

import React from 'react';
import { RobotSkinId } from '@/types/game';

interface Robot3DProps {
  skin: RobotSkinId;
  status: 'idle' | 'running' | 'success' | 'failed';
  variant?: 'ground' | 'drone';
  hasChip?: boolean;
}

export const Robot3D: React.FC<Robot3DProps> = ({
  skin,
  status,
  variant = 'ground',
  hasChip = false,
}) => {
  // Color palettes with 3D highlight, midtone, and deep shadow stops
  const palettes = {
    boti: {
      light: '#67e8f9',
      mid: '#0ea5e9',
      dark: '#0369a1',
      accent: '#f59e0b',
      eye: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.55)',
    },
    astro: {
      light: '#fed7aa',
      mid: '#f97316',
      dark: '#9a3412',
      accent: '#facc15',
      eye: '#fde047',
      glow: 'rgba(251, 146, 60, 0.55)',
    },
    mecha: {
      light: '#ddd6fe',
      mid: '#8b5cf6',
      dark: '#4c1d95',
      accent: '#34d399',
      eye: '#34d399',
      glow: 'rgba(52, 211, 153, 0.55)',
    },
  }[skin];

  const stateAnimClass =
    status === 'success'
      ? 'animate-bounce scale-110'
      : status === 'failed'
      ? 'animate-pulse'
      : status === 'running'
      ? 'scale-105'
      : '';

  if (variant === 'drone') {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center ${stateAnimClass}`}
        style={{ perspective: '400px' }}
      >
        {/* Ground / Altitude Drop Shadow */}
        <div
          className="absolute -bottom-2 w-[70%] h-[22%] rounded-full bg-slate-900/25 blur-[2px] transition-transform duration-300"
          style={{
            transform: status === 'running' ? 'scale(0.85)' : 'scale(1)',
          }}
        />

        {/* 3D Tilted Drone Body */}
        <div
          className="relative w-full h-full flex items-center justify-center transition-transform duration-200"
          style={{
            transform:
              status === 'running'
                ? 'rotateX(22deg) translateZ(6px)'
                : 'rotateX(14deg)',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* 4 Spinning 3D Propellers */}
          <div className="absolute -top-1 -left-1 w-[36%] h-[36%] rounded-full border-2 border-slate-500/80 bg-white/40 animate-spin shadow-xs" />
          <div className="absolute -top-1 -right-1 w-[36%] h-[36%] rounded-full border-2 border-slate-500/80 bg-white/40 animate-spin shadow-xs" />
          <div className="absolute -bottom-1 -left-1 w-[36%] h-[36%] rounded-full border-2 border-slate-500/80 bg-white/40 animate-spin shadow-xs" />
          <div className="absolute -bottom-1 -right-1 w-[36%] h-[36%] rounded-full border-2 border-slate-500/80 bg-white/40 animate-spin shadow-xs" />

          {/* Rear Thruster Flame when flying */}
          {status === 'running' && (
            <div className="absolute -bottom-3 w-3 h-4 bg-gradient-to-b from-amber-300 via-orange-500 to-transparent rounded-full animate-pulse blur-[0.5px]" />
          )}

          {/* 3D Metallic Drone SVG */}
          <svg viewBox="0 0 64 64" className="w-[84%] h-[84%] drop-shadow-md">
            <defs>
              <radialGradient id={`droneGrad-${skin}`} cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor={palettes.light} />
                <stop offset="55%" stopColor={palettes.mid} />
                <stop offset="100%" stopColor={palettes.dark} />
              </radialGradient>
            </defs>

            {/* Front Direction Nose Cone */}
            <polygon
              points="32,2 25,14 39,14"
              fill="#f43f5e"
              stroke="#881337"
              strokeWidth="2"
            />

            {/* Main 3D Rounded Chassis */}
            <rect
              x="12"
              y="12"
              width="40"
              height="40"
              rx="14"
              fill={`url(#droneGrad-${skin})`}
              stroke={palettes.dark}
              strokeWidth="2.5"
            />

            {/* Top Glass Specular Highlight */}
            <ellipse cx="26" cy="20" rx="10" ry="4" fill="white" opacity="0.35" />

            {/* Visor Screen */}
            <rect
              x="17"
              y="22"
              width="30"
              height="18"
              rx="6"
              fill="#0f172a"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.5"
            />

            {/* Expressive Eyes */}
            {status === 'failed' ? (
              <text
                x="32"
                y="34"
                textAnchor="middle"
                fill="#fb7185"
                fontSize="11"
                fontWeight="900"
              >
                X_X
              </text>
            ) : status === 'success' ? (
              <text
                x="32"
                y="34"
                textAnchor="middle"
                fill="#34d399"
                fontSize="11"
                fontWeight="900"
              >
                ^◡^
              </text>
            ) : (
              <>
                <circle cx="25" cy="31" r="3.5" fill={palettes.eye} />
                <circle cx="39" cy="31" r="3.5" fill={palettes.eye} />
                <circle cx="24" cy="29.8" r="1.2" fill="#ffffff" />
                <circle cx="38" cy="29.8" r="1.2" fill="#ffffff" />
              </>
            )}

            {/* Carried Chip Badge */}
            {hasChip && (
              <circle
                cx="48"
                cy="48"
                r="7"
                fill="#facc15"
                stroke="#ffffff"
                strokeWidth="2"
              />
            )}
          </svg>
        </div>
      </div>
    );
  }

  // GROUND 3D ROBOT (Maze & Math Modes)
  return (
    <div
      className={`relative w-full h-full flex items-center justify-center ${stateAnimClass}`}
      style={{ perspective: '420px' }}
    >
      {/* Ground Contact Shadow */}
      <div
        className="absolute bottom-0 w-[68%] h-[20%] rounded-full bg-slate-900/30 blur-[2px] transition-all duration-300"
        style={{
          transform: status === 'running' ? 'scale(0.88)' : 'scale(1)',
        }}
      />

      {/* 3D Floating Robot Container */}
      <div
        className="relative w-full h-full flex items-center justify-center animate-[bounce_2.6s_ease-in-out_infinite]"
        style={{
          transform: 'rotateX(12deg)',
          transformStyle: 'preserve-3d',
          animationPlayState: status === 'failed' ? 'paused' : 'running',
        }}
      >
        <svg viewBox="0 0 64 64" className="w-[92%] h-[92%] drop-shadow-md">
          <defs>
            <radialGradient id={`headGrad-${skin}`} cx="32%" cy="26%" r="75%">
              <stop offset="0%" stopColor={palettes.light} />
              <stop offset="55%" stopColor={palettes.mid} />
              <stop offset="100%" stopColor={palettes.dark} />
            </radialGradient>
            <linearGradient id={`visorGrad-${skin}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
          </defs>

          {/* Front Directional Arrow Indicator */}
          <polygon
            points="32,1 26,9 38,9"
            fill="#f43f5e"
            stroke="#ffffff"
            strokeWidth="1.2"
          />

          {/* 3D Left & Right Arms / Thrusters */}
          <rect
            x="4"
            y="24"
            width="8"
            height="18"
            rx="4"
            fill={palettes.accent}
            stroke={palettes.dark}
            strokeWidth="2"
          />
          <rect
            x="52"
            y="24"
            width="8"
            height="18"
            rx="4"
            fill={palettes.accent}
            stroke={palettes.dark}
            strokeWidth="2"
          />

          {/* Mecha V-Crest Horns (Mecha Skin) */}
          {skin === 'mecha' && (
            <>
              <polygon
                points="14,16 6,6 20,12"
                fill="#34d399"
                stroke="#065f46"
                strokeWidth="1.5"
              />
              <polygon
                points="50,16 58,6 44,12"
                fill="#34d399"
                stroke="#065f46"
                strokeWidth="1.5"
              />
            </>
          )}

          {/* Main 3D Rounded Chassis */}
          <rect
            x="10"
            y="12"
            width="44"
            height="42"
            rx="14"
            fill={`url(#headGrad-${skin})`}
            stroke={palettes.dark}
            strokeWidth="2.5"
          />

          {/* 3D Bottom Rim Shadow */}
          <path
            d="M14 48 Q32 55 50 48"
            fill="none"
            stroke="rgba(0,0,0,0.22)"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* 3D Glossy Top Highlight */}
          <ellipse cx="26" cy="18" rx="11" ry="3.5" fill="#ffffff" opacity="0.4" />

          {/* Visor Screen */}
          <rect
            x="15"
            y="22"
            width="34"
            height="20"
            rx="7"
            fill={`url(#visorGrad-${skin})`}
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1.5"
          />

          {/* Expressive Animated Eyes */}
          {status === 'failed' ? (
            <text
              x="32"
              y="36"
              textAnchor="middle"
              fill="#fb7185"
              fontSize="12"
              fontWeight="900"
            >
              X_X
            </text>
          ) : status === 'success' ? (
            <text
              x="32"
              y="36"
              textAnchor="middle"
              fill="#34d399"
              fontSize="12"
              fontWeight="900"
            >
              ^◡^
            </text>
          ) : (
            <>
              {/* Glowing Eye Pupils + Gloss */}
              <circle cx="24" cy="32" r="4.2" fill={palettes.eye} />
              <circle cx="40" cy="32" r="4.2" fill={palettes.eye} />
              <circle cx="22.5" cy="30.5" r="1.4" fill="#ffffff" />
              <circle cx="38.5" cy="30.5" r="1.4" fill="#ffffff" />
              {/* Cute Rosy LED Cheeks */}
              <ellipse cx="19" cy="37.5" rx="2.2" ry="1" fill="#f472b6" opacity="0.7" />
              <ellipse cx="45" cy="37.5" rx="2.2" ry="1" fill="#f472b6" opacity="0.7" />
            </>
          )}

          {/* Chest Power Core */}
          <circle
            cx="32"
            cy="48"
            r="3"
            fill={status === 'running' ? '#34d399' : palettes.accent}
            stroke="#ffffff"
            strokeWidth="1"
          />
        </svg>
      </div>
    </div>
  );
};
