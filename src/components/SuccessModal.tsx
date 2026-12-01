'use client';

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { BlockItem, DroneBlock, GameMode } from '@/types/game';
import { Star } from 'lucide-react';
import { sound } from '@/lib/audio';

interface SuccessModalProps {
  isOpen: boolean;
  mode: GameMode;
  levelId: number;
  isLastLevel: boolean;
  blocks: BlockItem[];
  droneBlocks?: DroneBlock[];
  starsEarned: number;
  chipsCollected: number;
  totalChips: number;
  usedBlocksCount: number;
  optimalBlocks: number;
  mathEquation?: string;
  onNextLevel: () => void;
  onStay: () => void;
}

function blocksToCodeLines(blocks: BlockItem[], indent = ''): string[] {
  const lines: string[] = [];
  for (const b of blocks) {
    if (b.type === 'MOVE_FORWARD') {
      lines.push(`${indent}bergerakMaju();`);
    } else if (b.type === 'TURN') {
      lines.push(
        `${indent}${b.turnDir === 'RIGHT' ? 'belokKanan();' : 'belokKiri();'}`
      );
    } else if (b.type === 'REPEAT_UNTIL_GOAL') {
      lines.push(`${indent}ulangiSampaiTujuan {`);
      lines.push(...blocksToCodeLines(b.children || [], indent + '  '));
      lines.push(`${indent}}`);
    } else if (b.type === 'IF_PATH') {
      const cond =
        b.pathDir === 'AHEAD'
          ? 'adaJalanKeDepan()'
          : b.pathDir === 'RIGHT'
          ? 'adaJalanKeKanan()'
          : 'adaJalanKeKiri()';
      lines.push(`${indent}jika (${cond}) {`);
      lines.push(...blocksToCodeLines(b.children || [], indent + '  '));
      lines.push(`${indent}}`);
    } else if (b.type === 'IF_ELSE_PATH') {
      const cond =
        b.pathDir === 'AHEAD'
          ? 'adaJalanKeDepan()'
          : b.pathDir === 'RIGHT'
          ? 'adaJalanKeKanan()'
          : 'adaJalanKeKiri()';
      lines.push(`${indent}jika (${cond}) {`);
      lines.push(...blocksToCodeLines(b.children || [], indent + '  '));
      lines.push(`${indent}} lainnya {`);
      lines.push(...blocksToCodeLines(b.elseChildren || [], indent + '  '));
      lines.push(`${indent}}`);
    }
  }
  return lines;
}

function droneBlocksToCodeLines(blocks: DroneBlock[], indent = ''): string[] {
  const lines: string[] = [];
  for (const b of blocks) {
    if (b.type === 'HEADING') {
      lines.push(`${indent}terbangArah(${b.angle ?? 45}°);`);
    } else if (b.type === 'IF' || b.type === 'IF_ELSE') {
      const c = b.condition || { type: 'NO_CHIP', value: 50 };
      const condText =
        c.type === 'NO_CHIP'
          ? 'tidakPunyaChip()'
          : c.type === 'X_LT'
          ? `x < ${c.value ?? 50}`
          : c.type === 'X_GT'
          ? `x > ${c.value ?? 50}`
          : c.type === 'Y_LT'
          ? `y < ${c.value ?? 50}`
          : `y > ${c.value ?? 50}`;
      lines.push(`${indent}jika (${condText}) {`);
      lines.push(...droneBlocksToCodeLines(b.children || [], indent + '  '));
      if (b.type === 'IF_ELSE') {
        lines.push(`${indent}} lainnya {`);
        lines.push(...droneBlocksToCodeLines(b.elseChildren || [], indent + '  '));
      }
      lines.push(`${indent}}`);
    }
  }
  return lines;
}

export const SuccessModal: React.FC<SuccessModalProps> = ({
  isOpen,
  mode,
  levelId,
  isLastLevel,
  blocks,
  droneBlocks = [],
  starsEarned,
  chipsCollected,
  totalChips,
  usedBlocksCount,
  optimalBlocks,
  mathEquation,
  onNextLevel,
  onStay,
}) => {
  useEffect(() => {
    if (isOpen) {
      sound.playWin();
      confetti({
        particleCount: 100,
        spread: 75,
        origin: { y: 0.6 },
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const codeLines =
    mode === 'drone' ? droneBlocksToCodeLines(droneBlocks) : blocksToCodeLines(blocks);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs">
      <div className="bg-white rounded-3xl border-2 border-violet-500 p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            {[1, 2, 3].map((s) => {
              const earned = s <= starsEarned;
              return (
                <div
                  key={s}
                  className={`p-2 rounded-2xl border-2 transition-transform ${
                    earned
                      ? 'bg-amber-50 border-amber-400 scale-105 shadow-sm'
                      : 'bg-slate-50 border-slate-200 opacity-40'
                  }`}
                >
                  <Star
                    className={`w-7 h-7 ${
                      earned ? 'text-amber-500 fill-amber-400' : 'text-slate-300'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <h2 className="text-xl font-black text-slate-800">
            Hebat! Level {levelId} Selesai! 🎉
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            {mode === 'math'
              ? 'Perhitungan matematika dan algoritma langkahmu tepat sasaran!'
              : 'Robot berhasil dipandu sampai ke titik tujuan!'}
          </p>
        </div>

        {/* Concrete Math Equation Box (Only in Math Mode) */}
        {mode === 'math' && mathEquation && (
          <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3 my-3 text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block mb-1">
              🧮 Hitungan Energi Robotmu:
            </span>
            <span className="text-sm sm:text-base font-black text-emerald-950 font-mono">
              {mathEquation}
            </span>
          </div>
        )}

        {/* Efficiency & Collectible Breakdown */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3 my-3 text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 font-medium">📍 Sampai di Tujuan:</span>
            <span className="font-bold text-emerald-600">Berhasil ✅</span>
          </div>
          {mode === 'maze' && totalChips > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-slate-600 font-medium">⚡ Chip Energi Terkumpul:</span>
              <span className="font-bold text-slate-800">
                {chipsCollected} / {totalChips}{' '}
                {chipsCollected >= totalChips ? '✅' : '❌'}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-slate-600 font-medium">🧩 Efisiensi Algoritma:</span>
            <span
              className={`font-bold ${
                usedBlocksCount <= optimalBlocks ? 'text-emerald-600' : 'text-amber-600'
              }`}
            >
              {usedBlocksCount} blok (Target ≤{optimalBlocks}){' '}
              {usedBlocksCount <= optimalBlocks ? '✅' : '❌'}
            </span>
          </div>
        </div>

        {/* Code Preview */}
        <div className="mb-4">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            Hasil Kode Programmu:
          </p>
          <pre className="bg-slate-900 text-emerald-300 font-mono text-xs p-3 rounded-xl overflow-x-auto border border-slate-700 leading-relaxed max-h-32">
            {codeLines.join('\n')}
          </pre>
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button
            onClick={() => {
              sound.playClick();
              onStay();
            }}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition cursor-pointer"
          >
            Ulangi Level
          </button>
          <button
            onClick={() => {
              sound.playClick();
              onNextLevel();
            }}
            className="flex-1 py-2.5 px-5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md transition cursor-pointer"
          >
            {isLastLevel ? 'Main dari Level 1 ↺' : `Lanjut Level ${levelId + 1} ▶`}
          </button>
        </div>
      </div>
    </div>
  );
};
