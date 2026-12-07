'use client';

import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Bot,
  Star,
  Calculator,
  Map,
  Plane,
  Box,
  Music,
  BookOpen,
  UserCircle2,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import { GameMode, RobotSkinId } from '@/types/game';
import { sound } from '@/lib/audio';

export type ActivePageView = 'game' | 'rules' | 'profile';

interface NavbarProps {
  mode: GameMode;
  onChangeMode: (mode: GameMode) => void;
  activeView: ActivePageView;
  onChangeView: (view: ActivePageView) => void;
  currentLevelId: number;
  totalLevels: number;
  levelStars: Record<number, number>;
  onSelectLevel: (id: number) => void;
  skin: RobotSkinId;
  onChangeSkin: (skin: RobotSkinId) => void;
  onOpenResetAll: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  mode,
  onChangeMode,
  activeView,
  onChangeView,
  currentLevelId,
  totalLevels,
  levelStars,
  onSelectLevel,
  skin,
  onChangeSkin,
  onOpenResetAll,
}) => {
  const [isMuted, setIsMuted] = useState(sound.getIsMuted());
  const [isMusicOn, setIsMusicOn] = useState(sound.getIsBgmEnabled());

  const handleToggleSound = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  const handleToggleMusic = () => {
    const playing = sound.toggleBgm(mode);
    setIsMusicOn(playing);
  };

  const levels = Array.from({ length: totalLevels }, (_, i) => i + 1);
  const totalStars = Object.values(levelStars).reduce((a, b) => a + b, 0);
  const maxPossibleStars = totalLevels * 3;

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-6 py-2 shadow-xs sticky top-0 z-30">
      <div className="max-w-[1440px] mx-auto flex flex-col gap-2">
        {/* ROW 1: Brand + Mode Tabs on Left | Aturan Permainan + Profil Pengembang + Audio on Top-Right */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Brand + 4-Mode Switcher */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onChangeView('game');
              }}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-200">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-800 leading-none">
                  <span className="text-violet-700">RoboAlgo</span>
                </h1>
                <span className="text-[10px] font-semibold text-slate-400 tracking-wide block">
                  CT Algoritma • SD Kelas 5
                </span>
              </div>
            </button>

            {/* 4-Mode Switcher Tabs */}
            <div className="flex flex-wrap items-center bg-slate-100 p-1 rounded-xl border border-slate-200 gap-0.5">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onChangeMode('maze');
                  onChangeView('game');
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${activeView === 'game' && mode === 'maze'
                    ? 'bg-white text-violet-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                  }`}
              >
                <Map className="w-3.5 h-3.5" />
                <span>Labirin</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onChangeMode('maze3d');
                  onChangeView('game');
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${activeView === 'game' && mode === 'maze3d'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                  }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>Labirin 3D</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onChangeMode('math');
                  onChangeView('game');
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${activeView === 'game' && mode === 'math'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                  }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Misi Matematika</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onChangeMode('drone');
                  onChangeView('game');
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${activeView === 'game' && mode === 'drone'
                    ? 'bg-white text-sky-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                  }`}
              >
                <Plane className="w-3.5 h-3.5" />
                <span>Drone Terbang</span>
              </button>
            </div>
          </div>

          {/* TOP-RIGHT (Kanan Atas): Aturan Permainan + Profil Pengembang + Musik + Suara */}
          <div className="flex items-center gap-2 ml-auto">
            {/* Halaman Aturan Permainan Button */}
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onChangeView(activeView === 'rules' ? 'game' : 'rules');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${activeView === 'rules'
                  ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200'
                }`}
              title="Buka Halaman Aturan Permainan"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Aturan Permainan</span>
            </button>

            {/* Halaman Profil Pengembang Button */}
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onChangeView(activeView === 'profile' ? 'game' : 'profile');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${activeView === 'profile'
                  ? 'bg-violet-600 text-white border-violet-700 shadow-sm'
                  : 'bg-violet-50 hover:bg-violet-100 text-violet-800 border-violet-200'
                }`}
              title="Buka Halaman Profil Pengembang"
            >
              <UserCircle2 className="w-3.5 h-3.5" />
              <span>Profil Pengembang</span>
            </button>

            {/* Cheerful BGM Music Toggle */}
            <button
              type="button"
              onClick={handleToggleMusic}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${isMusicOn && !isMuted
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300 shadow-2xs'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200 border-slate-200'
                }`}
              title="Nyalakan / Matikan Musik Ceria"
            >
              <Music className={`w-3.5 h-3.5 ${isMusicOn && !isMuted ? 'animate-bounce' : ''}`} />
              <span className="hidden sm:inline">{isMusicOn && !isMuted ? 'Musik ON' : 'Musik'}</span>
            </button>

            {/* SFX Sound Toggle */}
            <button
              type="button"
              onClick={handleToggleSound}
              className={`p-1.5 rounded-xl border transition cursor-pointer ${isMuted
                  ? 'bg-rose-50 text-rose-600 border-rose-200'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
                }`}
              title={isMuted ? 'Nyalakan Suara' : 'Matikan Suara'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* ROW 2 (Shown during Game View): Level Stepper on Left | Stars & Robot Skin on Right */}
        {activeView === 'game' && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
            <nav
              className="flex items-center gap-1 sm:gap-1.5 bg-slate-100/90 px-2.5 py-1 rounded-full border border-slate-200/80"
              aria-label="Navigasi Level"
            >
              {levels.map((lvl) => {
                const isCurrent = lvl === currentLevelId;
                const stars = levelStars[lvl] || 0;
                const isCompleted = stars > 0;
                const showNumber = isCurrent || lvl === 1 || lvl === totalLevels;

                return (
                  <button
                    type="button"
                    key={lvl}
                    onClick={() => {
                      sound.playClick();
                      onSelectLevel(lvl);
                    }}
                    title={`Level ${lvl}${stars > 0 ? ` (${stars} Bintang)` : ''}`}
                    className={`transition-all duration-200 flex items-center justify-center rounded-full font-bold cursor-pointer select-none ${showNumber
                        ? 'w-6 h-6 text-xs'
                        : 'w-3 h-3 hover:scale-125'
                      } ${isCurrent
                        ? mode === 'math'
                          ? 'bg-emerald-600 text-white ring-3 ring-emerald-200 shadow-xs scale-105'
                          : mode === 'drone'
                            ? 'bg-sky-600 text-white ring-3 ring-sky-200 shadow-xs scale-105'
                            : mode === 'maze3d'
                              ? 'bg-indigo-600 text-white ring-3 ring-indigo-200 shadow-xs scale-105'
                              : 'bg-violet-600 text-white ring-3 ring-violet-200 shadow-xs scale-105'
                        : isCompleted
                          ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                          : 'bg-slate-300/80 text-slate-600 hover:bg-slate-400/80'
                      }`}
                  >
                    {showNumber ? lvl : ''}
                  </button>
                );
              })}
            </nav>

            <div className="flex flex-wrap items-center gap-2 ml-auto">
              {/* Auto-Save Status Pill */}
              <div
                className="hidden sm:flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl text-[11px] font-bold text-emerald-700"
                title="Progres level, bintang, dan susunan balok otomatis tersimpan di perangkat ini"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tersimpan Otomatis</span>
              </div>

              <div
                className="flex items-center gap-1.5 bg-amber-50 border border-amber-200/90 px-2.5 py-1 rounded-xl text-xs font-extrabold text-amber-800 shadow-2xs"
                title="Total Bintang Terkumpul di Mode Ini"
              >
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                <span>{totalStars}</span>
                <span className="text-amber-400 font-semibold">/ {maxPossibleStars}</span>
              </div>

              <div className="flex items-center bg-slate-100 hover:bg-slate-200/70 border border-slate-200 rounded-xl px-2.5 py-1 gap-1.5 transition">
                <span className="text-sm leading-none">
                  {skin === 'boti' ? '🤖' : skin === 'astro' ? '🧑‍🚀' : '⚡'}
                </span>
                <select
                  value={skin}
                  onChange={(e) => {
                    sound.playClick();
                    onChangeSkin(e.target.value as RobotSkinId);
                  }}
                  aria-label="Pilih Karakter Robot"
                  className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer pr-0.5"
                >
                  <option value="boti">Robot Boti</option>
                  <option value="astro">Robot Astronot</option>
                  <option value="mecha">Mecha Sirkuit</option>
                </select>
              </div>

              {/* Reset All Games Button */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenResetAll();
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition cursor-pointer"
                title="Hapus seluruh progres tersimpan dan mulai ulang semua permainan dari awal"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Semua</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
