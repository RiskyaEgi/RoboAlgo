'use client';

import React, { useState } from 'react';
import { PathDirection, ToolboxEntry, TurnDirection } from '@/types/game';
import { ArrowUp, CornerUpLeft, CornerUpRight, Repeat, GitBranch, Trash2 } from 'lucide-react';
import { sound } from '@/lib/audio';

interface BlockPaletteProps {
  toolbox: ToolboxEntry[];
  onAddBlock: (entry: ToolboxEntry) => void;
  onRemoveExistingBlock?: (blockId: string) => void;
  disabled: boolean;
  remainingBlocks: number;
}

export const BlockPalette: React.FC<BlockPaletteProps> = ({
  toolbox,
  onAddBlock,
  onRemoveExistingBlock,
  disabled,
  remainingBlocks,
}) => {
  const [turnDirs, setTurnDirs] = useState<Record<number, TurnDirection>>({});
  const [pathDirs, setPathDirs] = useState<Record<number, PathDirection>>({});
  const [isDragReturnOver, setIsDragReturnOver] = useState(false);

  const isOutOfBlocks = remainingBlocks <= 0;

  const handleDragStart = (e: React.DragEvent, entry: ToolboxEntry) => {
    if (disabled || isOutOfBlocks) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('application/blockly-new', JSON.stringify(entry));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDropReturnToPalette = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragReturnOver(false);
    if (disabled) return;
    const existingId = e.dataTransfer.getData('application/blockly-existing');
    if (existingId && onRemoveExistingBlock) {
      sound.playClick();
      onRemoveExistingBlock(existingId);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('application/blockly-existing')) {
          e.preventDefault();
          setIsDragReturnOver(true);
        }
      }}
      onDragLeave={() => setIsDragReturnOver(false)}
      onDrop={handleDropReturnToPalette}
      className={`w-full md:w-[240px] lg:w-[260px] border-b md:border-b-0 md:border-r border-slate-200 p-4 flex flex-col gap-4 select-none shrink-0 transition-colors ${
        isDragReturnOver ? 'bg-rose-50/90 border-rose-300' : 'bg-slate-100/95'
      }`}
    >
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Balok Perintah
        </span>
        <span className="text-[10px] font-semibold text-violet-700 bg-violet-100 px-2 py-0.5 rounded-full">
          Klik / Tarik
        </span>
      </div>

      {isDragReturnOver && (
        <div className="bg-rose-100 border-2 border-dashed border-rose-400 rounded-xl p-2.5 text-xs font-bold text-rose-700 flex items-center justify-center gap-1.5 animate-pulse">
          <Trash2 className="w-4 h-4" />
          <span>Lepas di sini untuk hapus</span>
        </div>
      )}

      <div className="flex flex-col gap-4 items-start">
        {toolbox.map((item, idx) => {
          const currentTurnDir = turnDirs[idx] || item.turnDir || 'LEFT';
          const currentPathDir = pathDirs[idx] || item.pathDir || 'LEFT';

          const effectiveEntry: ToolboxEntry = {
            type: item.type,
            turnDir: item.type === 'TURN' ? currentTurnDir : undefined,
            pathDir:
              item.type === 'IF_PATH' || item.type === 'IF_ELSE_PATH'
                ? currentPathDir
                : undefined,
          };

          if (item.type === 'MOVE_FORWARD') {
            return (
              <div
                key={idx}
                draggable={!disabled && !isOutOfBlocks}
                onDragStart={(e) => handleDragStart(e, effectiveEntry)}
                onClick={() => {
                  if (disabled || isOutOfBlocks) return;
                  sound.playClick();
                  onAddBlock(effectiveEntry);
                }}
                className={`relative inline-flex items-center gap-2 bg-gradient-to-b from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white font-semibold text-sm px-3.5 py-2 rounded-lg border border-purple-800 shadow-sm transition transform active:scale-95 ${
                  disabled || isOutOfBlocks
                    ? 'opacity-45 cursor-not-allowed'
                    : 'cursor-grab active:cursor-grabbing'
                }`}
              >
                <div className="absolute -top-[4px] left-4 w-4 h-[4px] bg-slate-100 rounded-b-xs" />
                <div className="absolute -bottom-[5px] left-4 w-4 h-[5px] bg-purple-600 border-b border-x border-purple-800 rounded-b-xs z-10" />
                <ArrowUp className="w-4 h-4 text-purple-100 shrink-0" />
                <span>bergerak maju</span>
              </div>
            );
          }

          if (item.type === 'TURN') {
            return (
              <div
                key={idx}
                draggable={!disabled && !isOutOfBlocks}
                onDragStart={(e) => handleDragStart(e, effectiveEntry)}
                onClick={() => {
                  if (disabled || isOutOfBlocks) return;
                  sound.playClick();
                  onAddBlock(effectiveEntry);
                }}
                className={`relative inline-flex items-center gap-1.5 bg-gradient-to-b from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white font-semibold text-sm px-3 py-1.5 rounded-lg border border-purple-800 shadow-sm transition transform active:scale-95 ${
                  disabled || isOutOfBlocks
                    ? 'opacity-45 cursor-not-allowed'
                    : 'cursor-grab active:cursor-grabbing'
                }`}
              >
                <div className="absolute -top-[4px] left-4 w-4 h-[4px] bg-slate-100 rounded-b-xs" />
                <div className="absolute -bottom-[5px] left-4 w-4 h-[5px] bg-purple-600 border-b border-x border-purple-800 rounded-b-xs z-10" />
                {currentTurnDir === 'LEFT' ? (
                  <CornerUpLeft className="w-4 h-4 text-purple-100 shrink-0" />
                ) : (
                  <CornerUpRight className="w-4 h-4 text-purple-100 shrink-0" />
                )}
                <span>belok</span>
                <select
                  value={currentTurnDir}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    sound.playClick();
                    setTurnDirs((prev) => ({
                      ...prev,
                      [idx]: e.target.value as TurnDirection,
                    }));
                  }}
                  className="bg-purple-200/95 text-slate-900 font-bold text-xs px-2 py-0.5 rounded-md border border-purple-800/50 focus:outline-none cursor-pointer"
                >
                  <option value="LEFT">kiri ↺</option>
                  <option value="RIGHT">kanan ↻</option>
                </select>
              </div>
            );
          }

          if (item.type === 'REPEAT_UNTIL_GOAL') {
            return (
              <div
                key={idx}
                draggable={!disabled && !isOutOfBlocks}
                onDragStart={(e) => handleDragStart(e, effectiveEntry)}
                onClick={() => {
                  if (disabled || isOutOfBlocks) return;
                  sound.playClick();
                  onAddBlock(effectiveEntry);
                }}
                className={`relative bg-gradient-to-b from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-semibold text-sm rounded-lg border border-emerald-800 shadow-sm transition transform active:scale-95 ${
                  disabled || isOutOfBlocks
                    ? 'opacity-45 cursor-not-allowed'
                    : 'cursor-grab active:cursor-grabbing'
                }`}
              >
                <div className="absolute -top-[4px] left-4 w-4 h-[4px] bg-slate-100 rounded-b-xs" />
                <div className="px-3 py-1.5 flex items-center gap-1.5">
                  <Repeat className="w-4 h-4 text-emerald-100 shrink-0" />
                  <span>ulangi sampai</span>
                  <span className="text-sm leading-none">📍</span>
                </div>
                <div className="flex items-center">
                  <span className="text-xs px-2.5 py-2 text-emerald-50">kerjakan</span>
                  <div className="flex-1 bg-slate-100 h-6 rounded-l-md border-l border-y border-emerald-800 ml-1 min-w-[70px]" />
                </div>
                <div className="h-3 rounded-b-lg" />
              </div>
            );
          }

          if (item.type === 'IF_PATH') {
            return (
              <div
                key={idx}
                draggable={!disabled && !isOutOfBlocks}
                onDragStart={(e) => handleDragStart(e, effectiveEntry)}
                onClick={() => {
                  if (disabled || isOutOfBlocks) return;
                  sound.playClick();
                  onAddBlock(effectiveEntry);
                }}
                className={`relative bg-gradient-to-b from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-semibold text-sm rounded-lg border border-blue-800 shadow-sm transition transform active:scale-95 ${
                  disabled || isOutOfBlocks
                    ? 'opacity-45 cursor-not-allowed'
                    : 'cursor-grab active:cursor-grabbing'
                }`}
              >
                <div className="absolute -top-[4px] left-4 w-4 h-[4px] bg-slate-100 rounded-b-xs" />
                <div className="px-3 py-1.5 flex items-center gap-1.5 flex-wrap">
                  <GitBranch className="w-4 h-4 text-sky-100 shrink-0" />
                  <span>jika jalan</span>
                  <select
                    value={currentPathDir}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      sound.playClick();
                      setPathDirs((prev) => ({
                        ...prev,
                        [idx]: e.target.value as PathDirection,
                      }));
                    }}
                    className="bg-sky-200/95 text-slate-900 font-bold text-xs px-1.5 py-0.5 rounded-md border border-blue-800/50 focus:outline-none cursor-pointer"
                  >
                    <option value="AHEAD">ke depan</option>
                    <option value="LEFT">ke kiri ↺</option>
                    <option value="RIGHT">ke kanan ↻</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <span className="text-xs px-2.5 py-2 text-sky-50">kerjakan</span>
                  <div className="flex-1 bg-slate-100 h-6 rounded-l-md border-l border-y border-blue-800 ml-1 min-w-[70px]" />
                </div>
                <div className="h-3 rounded-b-lg" />
                <div className="absolute -bottom-[5px] left-4 w-4 h-[5px] bg-blue-600 border-b border-x border-blue-800 rounded-b-xs z-10" />
              </div>
            );
          }

          if (item.type === 'IF_ELSE_PATH') {
            return (
              <div
                key={idx}
                draggable={!disabled && !isOutOfBlocks}
                onDragStart={(e) => handleDragStart(e, effectiveEntry)}
                onClick={() => {
                  if (disabled || isOutOfBlocks) return;
                  sound.playClick();
                  onAddBlock(effectiveEntry);
                }}
                className={`relative bg-gradient-to-b from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-semibold text-sm rounded-lg border border-blue-800 shadow-sm transition transform active:scale-95 ${
                  disabled || isOutOfBlocks
                    ? 'opacity-45 cursor-not-allowed'
                    : 'cursor-grab active:cursor-grabbing'
                }`}
              >
                <div className="absolute -top-[4px] left-4 w-4 h-[4px] bg-slate-100 rounded-b-xs" />
                <div className="px-3 py-1.5 flex items-center gap-1.5 flex-wrap">
                  <GitBranch className="w-4 h-4 text-sky-100 shrink-0" />
                  <span>jika jalan</span>
                  <select
                    value={currentPathDir}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      sound.playClick();
                      setPathDirs((prev) => ({
                        ...prev,
                        [idx]: e.target.value as PathDirection,
                      }));
                    }}
                    className="bg-sky-200/95 text-slate-900 font-bold text-xs px-1.5 py-0.5 rounded-md border border-blue-800/50 focus:outline-none cursor-pointer"
                  >
                    <option value="AHEAD">ke depan</option>
                    <option value="LEFT">ke kiri ↺</option>
                    <option value="RIGHT">ke kanan ↻</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <span className="text-xs px-2.5 py-1.5 text-sky-50 w-16">kerjakan</span>
                  <div className="flex-1 bg-slate-100 h-5 rounded-l-md border-l border-y border-blue-800 ml-1 min-w-[65px]" />
                </div>
                <div className="flex items-center mt-0.5">
                  <span className="text-xs px-2.5 py-1.5 text-sky-50 w-16">lainnya</span>
                  <div className="flex-1 bg-slate-100 h-5 rounded-l-md border-l border-y border-blue-800 ml-1 min-w-[65px]" />
                </div>
                <div className="h-3 rounded-b-lg" />
                <div className="absolute -bottom-[5px] left-4 w-4 h-[5px] bg-blue-600 border-b border-x border-blue-800 rounded-b-xs z-10" />
              </div>
            );
          }

          return null;
        })}
      </div>

      <div className="mt-auto pt-3 border-t border-slate-200 text-[11px] text-slate-500 leading-relaxed">
        💡 Klik atau seret blok ke kanvas kanan. Seret kembali blok ke sini jika ingin menghapus.
      </div>
    </div>
  );
};
