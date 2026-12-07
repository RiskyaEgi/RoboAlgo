'use client';

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { BlockItem, DroneBlock, GameMode } from '@/types/game';
import { Star, Zap, Clock, CheckCircle2 } from 'lucide-react';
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
  isFastWay?: boolean;
  durationSeconds?: number;
  fastTip?: string;
  stepsMoved?: number;
  optimalSteps?: number;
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
  isFastWay = false,
  durationSeconds,
  fastTip,
  stepsMoved,
  optimalSteps,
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

          {/* 2-Way Completion Method & Travel Time Badge */}
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
            {isFastWay ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-amber-100 to-yellow-100 border border-amber-400 text-amber-900 font-extrabold text-[11px] shadow-2xs">
                <Zap className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                <span>⚡ Diselesaikan dengan Cara Cepat!</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 font-extrabold text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>🟢 Berhasil dengan Cara Mudah!</span>
              </span>
            )}

            {typeof durationSeconds === 'number' && durationSeconds > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[11px]">
                <Clock className="w-3 h-3 text-slate-500" />
                <span>{durationSeconds.toFixed(1)} detik</span>
              </span>
            )}
          </div>
        </div>

        {/* Concrete Math Equation Box (Only in Math Mode) */}
        {mode === 'math' && mathEquation && (
          <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-2.5 my-2.5 text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block mb-0.5">
              🧮 Hitungan Energi Robotmu:
            </span>
            <span className="text-sm sm:text-base font-black text-emerald-950 font-mono">
              {mathEquation}
            </span>
          </div>
        )}

        {/* Efficiency & Collectible Breakdown */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3 my-2.5 text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 font-medium">📍 Sampai di Tujuan:</span>
            <span className="font-bold text-emerald-600">Berhasil ✅</span>
          </div>
          {(mode === 'maze' || mode === 'maze3d') && totalChips > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-slate-600 font-medium">⚡ Chip Energi Terkumpul:</span>
              <span className="font-bold text-slate-800">
                {chipsCollected} / {totalChips}{' '}
                {chipsCollected >= totalChips ? '✅' : '❌'}
              </span>
            </div>
          )}
          {mode === 'math' &&
            typeof stepsMoved === 'number' &&
            typeof optimalSteps === 'number' && (
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">👣 Rute Langkah:</span>
                <span
                  className={`font-bold ${
                    stepsMoved <= optimalSteps ? 'text-emerald-600' : 'text-amber-600'
                  }`}
                >
                  {stepsMoved} langkah (Pintas ≤{optimalSteps}){' '}
                  {stepsMoved <= optimalSteps ? '⚡' : '🟢'}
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

        {/* Challenge Prompt if solved with Easy Way */}
        {!isFastWay && fastTip && (
          <div className="bg-amber-50/90 border border-amber-300 rounded-2xl p-2.5 mb-3 text-[11px] text-amber-950 leading-relaxed">
            <span className="font-extrabold text-amber-800 block mb-0.5">
              ⚡ Mau Lebih Cepat Sampai &amp; Raih 3 Bintang?
            </span>
            <span>{fastTip}</span>
          </div>
        )}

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
