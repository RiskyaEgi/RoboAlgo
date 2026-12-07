'use client';

import React from 'react';
import { AlertTriangle, RotateCcw, Star, Puzzle } from 'lucide-react';
import { sound } from '@/lib/audio';

interface ResetAllModalProps {
  isOpen: boolean;
  totalStarsAllModes: number;
  savedProgramsCount: number;
  onCancel: () => void;
  onConfirmReset: () => void;
}

export const ResetAllModal: React.FC<ResetAllModalProps> = ({
  isOpen,
  totalStarsAllModes,
  savedProgramsCount,
  onCancel,
  onConfirmReset,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl border-2 border-rose-400 p-6 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center gap-3.5 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 border border-rose-200 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6 text-rose-600" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-800">
              Reset Semua Permainan?
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Seluruh progres tersimpan akan dimulai ulang dari awal.
            </p>
          </div>
        </div>

        {/* Summary of currently saved progress */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 my-4 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-600 font-semibold">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              Total Bintang (4 Mode):
            </span>
            <span className="font-black text-slate-800">{totalStarsAllModes} / 120 ⭐</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-600 font-semibold">
              <Puzzle className="w-4 h-4 text-violet-600" />
              Susunan Program Tersimpan:
            </span>
            <span className="font-black text-slate-800">{savedProgramsCount} Level</span>
          </div>
        </div>

        <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-xl p-3 font-medium leading-relaxed mb-5">
          Tindakan ini akan menghapus seluruh perolehan bintang, susunan balok kode yang
          tersimpan, serta mengembalikan semua mode permainan ke <strong>Level 1</strong>.
        </p>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onCancel();
            }}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onConfirmReset();
            }}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white font-bold text-xs sm:text-sm shadow-md transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ya, Reset Semua</span>
          </button>
        </div>
      </div>
    </div>
  );
};
